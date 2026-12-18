import { inspectChanges } from "./function-locks.js";
import { splitScopes } from "./scopes.js";
import { execFile, execFileSync } from "node:child_process";
import { read, update } from "./store.js";
import { fileDependencies, state } from "./model.js";
import { createWriteStream } from "node:fs";
import { resolve } from "node:path";
import { dir, workerLimit } from "./services.js";
export function claim() {
  let picked;
  update(({ tickets: l }) => {
    if (l.filter((t) => t.status === "running" && t.managed).length >= workerLimit())
      throw Error("idle");
    picked = [...l]
      .sort((a, b) => (a.priority ?? 9) - (b.priority ?? 9))
      .find((t) => t.auto && t.paths.trim() && state(t, l) === "ready");
    if (!picked) throw Error("idle");
    Object.assign(picked, {
      events: [{ time: Date.now(), text: "워커 시작" }],
      worktree: "",
      managed: true,
      startedAt: Date.now(),
      mergedAt: null,
      queuedAt: null,
      mergeWait: "",
      status: "running",
      error: "",
      mergeCommit: null,
      localBranch: null,
      head: null,
      gate: null,
      gateOrder: null,
    });
  });
  return picked;
}
export function patch(id, changes) {
  console.log(new Date(), id, changes.status || changes.mergeWait || "PR 확인");
  update((b) => {
    const ticket = b.tickets.find((t) => t.id === id);
    Object.assign(ticket, changes);
    const text =
      changes.error || changes.mergeWait || changes.status || changes.worktree || "PR 확인";
    ticket.events = [...(ticket.events || []), { time: Date.now(), text }];
  });
}
const block = (id, error) =>
  patch(id, {
    status: "blocked",
    gateOrder: null,
    gate: null,
    mergeWait: "",
    error: String(error).slice(0, 500),
    managed: false,
  });
export function dispatch() {
  while (true) {
    let t;
    try {
      t = claim();
    } catch (e) {
      if (e.message === "idle") return;
      throw e;
    }
    console.log(new Date(), "dispatch", t.id);
    const child = execFile(
      process.env.LOAFER_WORKER,
      [JSON.stringify(t)],
      { timeout: 1800000, maxBuffer: 32 * 1024 * 1024 },
      (err, out) => {
        if (err) return block(t.id, "워커 실행 실패 · " + (err.code || err.signal || "오류"));
        const result = { status: "merging", queuedAt: Date.now() };

        try {
          const { localBranch, head, worktree } = JSON.parse(out);
          if (!/^loafer\/[a-zA-Z0-9_-]+$/.test(localBranch) || !worktree || !head) throw Error();
          if (process.env.LOAFER_WORKER === resolve("worker.js")) {
            if (!/^[a-f0-9]{40,64}$/.test(head)) throw Error("커밋 정보 오류");
            const base = execFileSync(
              "git",
              ["merge-base", "refs/heads/" + (process.env.BASE_BRANCH || "main"), head],
              { encoding: "utf8" },
            ).trim();
            result.paths = inspectChanges(process.cwd(), base, head, splitScopes(t.paths), {
              infer: true,
            }).join(", ");
          }
          patch(t.id, { ...result, localBranch, head, worktree });
        } catch {
          block(t.id, "워커 결과 형식 오류");
        }
      },
    );
    const log = createWriteStream(resolve(dir, "worker-" + t.id + ".log"), {
      flags: "a",
      mode: 0o600,
    });
    child.stderr.pipe(log);
    let stderr = "";
    child.stderr?.on("data", (chunk) => {
      stderr += chunk;
      const lines = stderr.split("\n");
      stderr = lines.pop();
      for (const line of lines)
        if (line.startsWith("LOAFER_WORKTREE=")) patch(t.id, { worktree: line.slice(16) });
    });
  }
}
import {
  config,
  order,
  freeSlot,
  localBase,
  prepare,
  cached,
  verify,
  contains,
  localWait,
  integrate,
} from "./gates.js";
const jobs = new Map();
function setGate(t, gate, mergeWait) {
  if (JSON.stringify(t.gate) === JSON.stringify(gate) && t.mergeWait === mergeWait) return;
  patch(t.id, { gate, mergeWait });
}
function invalidate(id) {
  for (const t of read().tickets) {
    if (!t.managed || !t.gate?.parents?.includes(id)) continue;
    jobs.get(t.id)?.controller.abort();
    patch(t.id, { gate: null, gateOrder: null, mergeWait: "선행 변경 · 재검증 대기" });
  }
}
function failGate(id, e) {
  invalidate(id);
  block(id, e.message);
}
function start(t, plan, slot, parents, policy) {
  const controller = new AbortController();
  const start = Date.now();
  const gate = { state: "gate", slot, start, parents, tree: plan.tree, key: plan.key };
  const job = { controller, slot };
  jobs.set(t.id, job);
  job.done = verify(
    t,
    plan,
    slot,
    policy.timeout,
    (step) => setGate(t, { ...gate, step }, "검증 중 · " + step),
    controller,
  )
    .then(() => {
      if (!controller.signal.aborted)
        setGate(t, { ...gate, state: "gated", slot: null, finished: Date.now() }, "검증 통과");
    })
    .catch((e) => {
      if (!controller.signal.aborted || controller.signal.reason?.name !== "AbortError")
        failGate(t.id, e);
    })
    .finally(() => jobs.delete(t.id));
}
function complete(t, commit) {
  patch(t.id, {
    managed: false,
    status: "done",
    gateOrder: null,
    gate: null,
    mergeWait: "",
    mergedAt: Date.now(),
    mergeCommit: commit,
    pr: null,
  });
}
export function merge(enabled = () => true, report = () => {}) {
  const policy = config();
  const queue = order(read().tickets);
  if (!queue.length || !enabled()) return;
  const tip = localBase();
  let base = tip;
  const prefix = [];
  let seq = Math.max(0, ...queue.map((t) => t.gateOrder || 0));
  for (const t of queue) {
    report();
    if (!enabled()) return;
    if (fileDependencies(t, prefix).length) break;
    const existing = jobs.get(t.id);
    const slot = freeSlot(new Set([...jobs.values()].map((job) => job.slot)), policy.slots);
    if (!existing && !slot && t.gate?.state !== "gated" && t.gate?.state !== "merge") break;
    try {
      const head = t.head;
      if (contains(head, tip)) {
        existing?.controller.abort();
        complete(t, t.gate?.commit && contains(t.gate.commit, tip) ? t.gate.commit : head);
        return;
      }
      if (!t.gateOrder) patch(t.id, { gateOrder: ++seq });
      const plan = prepare(t, base, head, policy);
      const parents = prefix.map((x) => x.id);
      if (existing && t.gate?.key !== plan.key) {
        existing.controller.abort();
        invalidate(t.id);
        patch(t.id, { gate: null, mergeWait: "기준 변경 · 재검증 대기" });
        return;
      }
      if (!existing) {
        if (!cached(plan)) {
          if (!slot) break;
          start(t, plan, slot, parents, policy);
        } else {
          const gate = {
            ...(t.gate?.key === plan.key ? t.gate : {}),
            key: plan.key,
            tree: plan.tree,
            parents,
            slot: null,
            state: "gated",
          };
          if (prefix.length) setGate(t, gate, "검증 통과 · 순서 대기");
          else {
            const wait = localWait(plan);
            if (wait) setGate(t, gate, wait);
            else if (enabled()) {
              setGate(
                t,
                { ...gate, state: "merge", commit: plan.commit, mergeAt: Date.now() },
                "로컬 병합 중",
              );
              if (integrate(plan)) complete(t, plan.commit);
              return;
            }
          }
        }
      }
      prefix.push(t);
      base = plan.commit;
    } catch (e) {
      existing?.controller.abort();
      failGate(t.id, e);
      return;
    }
  }
}
export async function settleGates() {
  await Promise.all([...jobs.values()].map((job) => job.done));
}
