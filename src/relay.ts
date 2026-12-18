import { useEffect, useMemo, useState } from "react";
import { fetchQuery, useLazyLoadQuery } from "react-relay";
import {
  Environment,
  Network,
  RecordSource,
  Store,
  Observable,
  commitMutation,
  requestSubscription,
} from "relay-runtime";
import type { ConcreteRequest, GraphQLResponse, MutationParameters } from "relay-runtime";
import query, {
  type BoardDataQuery,
  type BoardDataQuery$data,
} from "./__generated__/BoardDataQuery.graphql";
import subscription from "./__generated__/BoardDataSubscription.graphql";
import task, {
  type BoardDataTaskMutation,
  type TaskChange,
} from "./__generated__/BoardDataTaskMutation.graphql";
import decision, {
  type BoardDataDecisionMutation,
} from "./__generated__/BoardDataDecisionMutation.graphql";
import menu, { type BoardDataMenuMutation } from "./__generated__/BoardDataMenuMutation.graphql";
import pause, { type BoardDataPauseMutation } from "./__generated__/BoardDataPauseMutation.graphql";
import limit, { type BoardDataLimitMutation } from "./__generated__/BoardDataLimitMutation.graphql";
import type { Ticket } from "./main";
import { project as profile } from "../profiles/roche/project.js";
export const projectKey =
  new URLSearchParams(location.search).get("project")?.toUpperCase() || "LOCAL";
export const imported = projectKey !== "LOCAL";
const adapter = [profile].find((source) => source.key === projectKey);
export const panel = adapter?.panel;
export const readOnly = imported || location.hostname.endsWith(".ts.net");
const network = Network.create(
  async (op, variables) => {
    const res = await fetch("/api/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: op.text, variables }),
    });
    if (!res.ok) throw Error((await res.json()).error || res.statusText);
    const response = await res.json();
    if (response.errors?.length) throw Error(response.errors[0].message);
    return response;
  },
  (op) =>
    Observable.create<GraphQLResponse>((sink) => {
      const events = new EventSource("/api/graphql?query=" + encodeURIComponent(op.text!));
      events.onmessage = (e) => {
        window.dispatchEvent(new Event("loafer-live"));
        sink.next(JSON.parse(e.data));
      };
      events.onerror = () => window.dispatchEvent(new Event("loafer-offline"));
      return () => events.close();
    }),
);
export const environment = new Environment({ network, store: new Store(new RecordSource()) });
type Data = BoardDataQuery$data["project"]["tickets"][number];
const opt = <T>(x: T | null | undefined) => x ?? undefined;
function row(t: Data): Ticket & { id: number } {
  const r: Ticket & { id: number } = {
    id: t.number,
    code: t.code,
    title: t.title,
    area: t.area,
    kind: t.__typename === "Decision" ? "결정" : "작업",
    priority: t.priority,
    note: t.note,
    writePaths: t.paths,
    paths: t.paths?.join(", ") || "",
    deps: t.dependencies.map((x) => x.number),
    fileDeps: t.fileDependencies?.map((x) => x.number),
    agent: opt(t.agent),
    brief: opt(t.brief),
    status: "queued",
    archNote: opt(t.archNote),
    mergeCondition: opt(t.mergeCondition),
    decisionRef:
      t.decisionRef ||
      t.references?.map((x) => "U-" + String(x.number).padStart(4, "0")).join(", "),
    auto: t.dispatch === "AUTOMATIC",
    events: t.events?.map((x) => ({ ...x })),
  };
  if (t.importedPhase) {
    const p = t.importedPhase;
    const item = { ...r, imported: true, worktree: opt(t.worktree) };
    switch (p.__typename) {
      case "ImportedActive":
        return {
          ...item,
          column: p.stage,
          status: p.stage === "ready" || p.stage === "arch" ? "queued" : p.stage,
        };
      case "Blocked":
        return { ...item, status: "blocked", blockedOn: p.reason, wait: p.reason };
      case "Canceled":
        return { ...item, status: "canceled", canceledOn: p.reason, wait: p.reason };
      case "Completed":
        return { ...item, status: "done", result: opt(p.result) };
      default:
        throw Error("지원하지 않는 외부 작업 상태");
    }
  }
  if (t.resolution) {
    const d = t.resolution;
    return {
      ...r,
      quote: opt(t.quote),
      scopes: t.scopes?.join(", "),
      compressed: t.compressed,
      supersedes: t.replaces?.map((x) => "U-" + String(x.number).padStart(4, "0")).join(", "),
      status:
        d.__typename === "ResolvedDecision"
          ? "done"
          : d.__typename === "WithdrawnDecision"
            ? "canceled"
            : "queued",
      day: d.__typename === "ResolvedDecision" ? opt(d.day) : undefined,
      wait: d.__typename === "PendingDecision" ? d.reason : undefined,
    };
  }
  const p = t.phase;
  if (!p) throw Error("작업 상태가 없습니다");
  switch (p.__typename) {
    case "Ready":
      return { ...r, column: "ready", wait: opt(p.dispatchHold) };
    case "Waiting":
      return { ...r, wait: p.reason };
    case "Reviewing":
      return { ...r, column: "arch", arch: "pending", wait: p.reason };
    case "Running":
      return {
        ...r,
        status: "running",
        managed: !!p.worker,
        startedAt: p.worker?.startedAt,
        worktree: opt(p.worker?.worktree),
      };
    case "Blocked":
      return {
        ...r,
        status: "blocked",
        blockedOn: p.reason,
        error: r.events?.length ? p.reason : undefined,
      };
    case "Canceled":
      return { ...r, status: "canceled", canceledOn: p.reason };
    case "Completed":
      return { ...r, status: "done", result: opt(p.result) };
    case "Merged":
      return {
        ...r,
        status: "done",
        result: opt(p.result),
        mergeCommit: p.commit,
        mergedAt: p.mergedAt,
        startedAt: p.startedAt,
        localBranch: p.branch,
        worktree: opt(p.worktree),
      };
    case "ManualMerge":
      return { ...r, status: "merging", mergeWait: p.message };
    case "MergeQueued":
    case "Verifying":
    case "Verified":
    case "Integrating": {
      const c = p.candidate;
      return {
        ...r,
        status: "merging",
        managed: true,
        localBranch: c.branch,
        worktree: opt(c.worktree),
        queuedAt: c.queuedAt,
        gateOrder: opt(c.position),
        mergeWait: c.message,
        gate:
          p.__typename === "Verifying"
            ? { state: "gate", slot: p.slot, step: p.step, start: p.startedAt }
            : p.__typename === "MergeQueued"
              ? undefined
              : { state: p.__typename === "Verified" ? "gated" : "merge" },
      };
    }
    default:
      throw Error("지원하지 않는 상태");
  }
}
export function useBoard() {
  const [live, connected] = useState(true);
  const { project, projects } = useLazyLoadQuery<BoardDataQuery>(query, {
    key: projectKey,
  });
  useEffect(() => {
    if (imported) {
      if (!adapter) return;
      const source = new EventSource(adapter.events);
      let request:
        | ReturnType<ReturnType<typeof fetchQuery<BoardDataQuery>>["subscribe"]>
        | undefined;
      source.onerror = () => connected(false);
      source.onmessage = (e) => {
        const update = JSON.parse(e.data);
        if (update.snapshot) {
          source.close();
          return;
        }
        if (!update.online) {
          connected(false);
          return;
        }
        request?.unsubscribe();
        request = fetchQuery<BoardDataQuery>(
          environment,
          query,
          { key: projectKey },
          { fetchPolicy: "network-only" },
        ).subscribe({ next: () => connected(true), error: () => connected(false) });
      };
      return () => {
        source.close();
        request?.unsubscribe();
      };
    }
    const online = () => connected(true),
      offline = () => connected(false);
    window.addEventListener("loafer-live", online);
    window.addEventListener("loafer-offline", offline);
    const sub = requestSubscription(environment, { subscription, variables: {}, onError: offline });
    return () => {
      sub.dispose();
      window.removeEventListener("loafer-live", online);
      window.removeEventListener("loafer-offline", offline);
    };
  }, []);
  const b = useMemo(() => ({ ...project, tickets: project.tickets.map(row) }), [project]);
  return { b, projects, live };
}
function mutate<T extends MutationParameters>(
  mutation: ConcreteRequest,
  variables: T["variables"],
) {
  return new Promise<T["response"]>((resolve, reject) => {
    if (readOnly) return reject(Error("읽기 전용 프로젝트입니다"));
    commitMutation<T>(environment, {
      mutation,
      variables,
      onCompleted: (data, errors) =>
        errors?.length ? reject(Error(errors[0].message)) : resolve(data),
      onError: reject,
    });
  });
}
export function control(service: string, paused?: boolean, max?: number) {
  return max != null
    ? mutate<BoardDataLimitMutation>(limit, { max })
    : mutate<BoardDataPauseMutation>(pause, {
        service: service === "merged" ? "merged" : "dispatchd",
        paused: !!paused,
      });
}
const ids = (s?: string) =>
  (s || "")
    .split(/[,\s]+/)
    .filter(Boolean)
    .map((id) => {
      if (!/^U-\d+$/.test(id)) throw Error("U-0001 형식으로 입력하세요.");
      return Number(id.slice(2));
    });
function change(t: Ticket): TaskChange {
  switch (t.status) {
    case "blocked":
      return { block: t.blockedOn || "" };
    case "canceled":
      return { cancel: t.canceledOn || "" };
    case "done":
      return { complete: t.result || "" };
    case "running":
      return { move: "START" };
    case "merging":
      return { move: "SUBMIT" };
    case "arch":
      return { move: "REQUEST_REVIEW" };
    default:
      return { move: t.arch === "pending" ? "REQUEST_REVIEW" : "QUEUE" };
  }
}
export async function saveTicket(t: Ticket, rev: number) {
  if (t.menu)
    return (
      await mutate<BoardDataMenuMutation>(menu, {
        rev,
        input: { area: t.area, name: t.name || "" },
      })
    ).addMenu.menus.length;
  const base = {
    id: t.id ? "LOCAL:" + t.id : undefined,
    title: t.title,
    note: t.note,
    priority: Number(t.priority ?? 9),
    area: t.area,
    dependencies: t.deps,
  };
  if (t.kind === "결정") {
    await mutate<BoardDataDecisionMutation>(decision, {
      rev,
      input: {
        ...base,
        action: t.status === "done" ? "RESOLVE" : t.status === "canceled" ? "WITHDRAW" : "OPEN",
        scopes: t.scopes?.split(/[,\s]+/).filter(Boolean) || [],
        day: t.day,
        quote: t.quote,
        compressed: !!t.compressed,
        replaces: ids(t.supersedes),
      },
    });
  } else
    await mutate<BoardDataTaskMutation>(task, {
      rev,
      input: {
        ...base,
        change: change(t),
        paths: t.paths
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        references: ids(t.decisionRef),
        dispatch: t.auto === false ? "MANUAL" : "AUTOMATIC",
        brief: t.brief,
        agent: t.agent,
        archNote: t.archNote,
        mergeCondition: t.mergeCondition,
      },
    });
}
