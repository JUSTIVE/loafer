import { importedProject, openSnapshots } from "./importedProject.js";
import {
  buildSchema,
  executeSync,
  experimentalExecuteIncrementally,
  getOperationAST,
  GraphQLError,
  GraphQLSchema,
  parse,
  validate,
} from "graphql";
import { readFileSync, existsSync } from "node:fs";
import { save } from "./store.js";
import { setWorkerLimit, pause } from "./services.js";
const deferSchema = buildSchema(readFileSync(new URL("./schema.graphql", import.meta.url), "utf8"));
// graphql 17's plain execute() refuses any schema that declares @defer.
const schema = new GraphQLSchema({
  ...deferSchema.toConfig(),
  directives: deferSchema.getDirectives().filter(({ name }) => name !== "defer"),
});
function parseQuery(query) {
  try {
    return { document: parse(query, { maxTokens: 2500 }), errors: [] };
  } catch (error) {
    if (error instanceof GraphQLError) return { errors: [error] };
    throw error;
  }
}
async function* closeAfter(results, snapshots) {
  try {
    yield* results;
  } finally {
    snapshots.close();
  }
}
const uid = (id) => "U-" + String(id).padStart(4, "0");
const numbers = (s) => (s?.match(/U-\d+/g) || []).map((x) => Number(x.slice(2)));
function phase(t) {
  const reason = t.error || t.wait || t.blockedOn || t.canceledOn || t.note;
  switch (t.column) {
    case "ready":
      return { __typename: "Ready", dispatchHold: t.wait };
    case "arch":
      return { __typename: "Reviewing", reason };
    case "queued":
      return { __typename: "Waiting", reason };
    case "running":
      return { __typename: "Running", worker: t.managed ? t : null };
    case "blocked":
      return { __typename: "Blocked", reason };
    case "canceled":
      return { __typename: "Canceled", reason };
    case "done":
      return t.mergeCommit
        ? {
            __typename: "Merged",
            commit: t.mergeCommit,
            mergedAt: t.mergedAt,
            startedAt: t.startedAt,
            branch: t.localBranch,
            worktree: t.worktree,
            result: t.result,
          }
        : { __typename: "Completed", result: t.result };
    case "merging": {
      if (!t.managed)
        return { __typename: "ManualMerge", message: t.mergeWait || "수동 병합 대기" };
      const candidate = {
        branch: t.localBranch,
        head: t.head,
        worktree: t.worktree,
        queuedAt: t.queuedAt,
        position: t.gateOrder,
        message: t.mergeWait || "",
      };
      const g = t.gate;
      if (g?.state === "gate")
        return {
          __typename: "Verifying",
          candidate,
          slot: g.slot,
          step: g.step,
          startedAt: g.start,
        };
      if (g?.state === "gated") return { __typename: "Verified", candidate, tree: g.tree };
      if (g?.state === "merge") return { __typename: "Integrating", candidate, commit: g.commit };
      return { __typename: "MergeQueued", candidate };
    }
    default:
      throw Error("알 수 없는 작업 상태");
  }
}
function relate(project, tickets) {
  const byId = new Map(tickets.map((t) => [t.number, t]));
  for (const t of tickets) {
    const lookup = (ids) => ids.map((id) => byId.get(id)).filter(Boolean);
    t.dependencies = () => lookup(t.deps);
    t.fileDependencies = () => lookup(t.fileDeps || []);
    t.references = () => lookup(numbers(t.decisionRef));
    t.replaces = () => lookup(numbers(t.supersedes));
  }
  return { ledger: [], boardTickets: tickets, ...project, __typename: "Project", tickets };
}
import { timing, timings } from "./timings.js";
function local(b) {
  const tickets = b.tickets.map((t) => {
    const base = {
      ...t,
      id: "LOCAL:" + t.id,
      number: t.id,
      code: "LF-" + String(t.id).padStart(3, "0"),
    };
    if (t.kind === "결정") {
      const resolution =
        t.status === "done"
          ? { __typename: "ResolvedDecision", summary: t.note, day: t.day }
          : t.status === "canceled"
            ? { __typename: "WithdrawnDecision", reason: t.canceledOn || t.note }
            : { __typename: "PendingDecision", reason: t.wait || "결정 필요" };
      return { ...base, __typename: "Decision", resolution, scopes: t.scopes?.split(", ") || [] };
    }
    return {
      ...base,
      __typename: "Task",
      phase: phase(t),
      paths: t.paths ? t.paths.split(", ") : [],
      dispatch: t.auto ? "AUTOMATIC" : "MANUAL",
      events: t.events || [],
    };
  });
  return relate(
    {
      ...b,
      timings: timings(b.tickets).map(timing),
      id: "LOCAL",
      menus: b.menus.map((m) => ({ ...m, id: "menu:" + m.id, __typename: "Menu" })),
    },
    tickets,
  );
}
function write(rev, input, kind) {
  const { id: key, dependencies: deps, action, change, ...data } = input;
  if (key != null && !/^LOCAL:[1-9]\d*$/.test(key)) throw Error("읽기 전용 티켓입니다");
  const id = key ? Number(key.slice(6)) : undefined;
  const ticket = { ...data, id, deps, kind, paths: "", auto: false };
  if (kind === "결정") {
    Object.assign(ticket, {
      status: { OPEN: "queued", RESOLVE: "done", WITHDRAW: "canceled" }[action],
      scopes: data.scopes.join(", "),
      supersedes: data.replaces.map(uid).join(", "),
    });
  } else {
    const status = change.move
      ? { QUEUE: "queued", REQUEST_REVIEW: "arch", START: "running", SUBMIT: "merging" }[
          change.move
        ]
      : change.block != null
        ? "blocked"
        : change.cancel != null
          ? "canceled"
          : "done";
    Object.assign(ticket, {
      status,
      result: change.complete,
      auto: data.dispatch === "AUTOMATIC",
      paths: data.paths.join(", "),
      decisionRef: data.references.map(uid).join(", "),
      blockedOn: change.block,
      canceledOn: change.cancel,
    });
  }
  save({ ticket, rev });
}
export function api(snapshot, profiles = []) {
  const sources = new Map(profiles.map((source) => [source.key, source]));
  const current = () => local(JSON.parse(snapshot()));
  const resolveProject = (key, snapshots) => {
    if (key === "LOCAL") return current();
    const source = sources.get(key);
    if (!source) throw Error("등록되지 않은 프로젝트입니다");
    return importedProject(source, snapshots);
  };
  const rootValue = {
    projects: () => [
      { key: "LOCAL", name: JSON.parse(snapshot()).name },
      ...Array.from(sources.values()).filter((source) => existsSync(source.database)),
    ],
    project: ({ key }, snapshots) => resolveProject(key, snapshots),
    node: ({ id }, snapshots) => {
      const [key, code] = id.split(":");
      if (!["LOCAL", "menu"].includes(key) && !sources.has(key)) return null;
      const project = resolveProject(key === "menu" ? "LOCAL" : key, snapshots);
      if (sources.has(key)) return code === undefined ? project : project.ticket(code);
      return [project, ...project.menus, ...project.tickets].find((x) => x.id === id);
    },
    saveTask: ({ rev, input }) => {
      write(rev, input, "작업");
      return current();
    },
    saveDecision: ({ rev, input }) => {
      write(rev, input, "결정");
      return current();
    },
    addMenu: ({ rev, input }) => {
      save({ rev, menu: input });
      return current();
    },
    setPaused: ({ service, paused }) => {
      pause(service, paused);
      return current();
    },
    setWorkerLimit: ({ max }) => {
      setWorkerLimit(max);
      return current();
    },
  };
  return {
    request: ({ query, variables, operationName }, readOnly = false) => {
      const { document, errors } = parseQuery(query);
      if (readOnly && (!document || getOperationAST(document, operationName)?.operation !== "query"))
        throw Error("읽기 전용");
      if (document) errors.push(...validate(deferSchema, document));
      if (errors.length) return { errors };
      const snapshots = openSnapshots();
      let streaming = false;
      try {
        const result = experimentalExecuteIncrementally({
          schema: deferSchema,
          document,
          rootValue,
          contextValue: snapshots,
          variableValues: variables,
          operationName,
        });
        if (!("initialResult" in result)) return result;
        streaming = true;
        return { ...result, subsequentResults: closeAfter(result.subsequentResults, snapshots) };
      } finally {
        if (!streaming) snapshots.close();
      }
    },
    stream: (query) => {
      const document = parse(query, { maxTokens: 2500 });
      const errors = validate(schema, document);
      if (errors.length || getOperationAST(document)?.operation !== "subscription")
        throw Error(errors[0]?.message || "구독 요청 필요");
      return (data) =>
        JSON.stringify(
          executeSync({
            schema,
            document,
            rootValue: { projectChanged: () => local(JSON.parse(data)) },
          }),
        );
    },
  };
}
