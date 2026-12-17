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
      prAt: null,
      mergeWait: "",
      status: "running",
      error: "",
      pr: null,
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
    ticket.events = [...(ticket.events || []), { time: Date.now(), text }].slice(-60);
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
        const result = { status: "merging", prAt: Date.now() };
        if (/^\d+$/.test(out.trim())) return patch(t.id, { ...result, pr: Number(out) });
        try {
          const { localBranch, head, worktree } = JSON.parse(out);
          if (!/^loafer\/[a-zA-Z0-9_-]+$/.test(localBranch) || !worktree || !head) throw Error();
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
const gh = (...args) => execFileSync("gh", args, { encoding: "utf8", timeout: 30000 }).trim();
import { config, order, freeSlot, fetchBase, prepare, cached, verify } from "./gates.js";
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
function viewPR(run, t) {
  const p = JSON.parse(
    run(
      "pr",
      "view",
      String(t.pr),
      "--json",
      "state,baseRefName,headRefOid,isDraft,reviewDecision,mergeStateStatus,statusCheckRollup",
    ),
  );
  if (p.baseRefName !== (process.env.BASE_BRANCH || "main") || (t.head && t.head !== p.headRefOid))
    throw Error("대상 브랜치 또는 커밋 변경");
  if (p.state === "MERGED") return p;
  if (
    p.state !== "OPEN" ||
    p.mergeStateStatus === "DIRTY" ||
    p.reviewDecision === "CHANGES_REQUESTED"
  )
    throw Error("PR 확인 필요");
  if (
    (p.statusCheckRollup || []).some((c) =>
      ["FAILURE", "ERROR", "CANCELLED", "TIMED_OUT"].includes(c.conclusion || c.state),
    )
  )
    throw Error("CI 실패");
  return p;
}
export function reviewWait(p) {
  const checks = p.statusCheckRollup || [];
  return p.isDraft
    ? "초안"
    : p.reviewDecision !== "APPROVED"
      ? "리뷰 승인 대기"
      : !checks.length
        ? "CI 미등록"
        : !checks.every((c) => (c.conclusion || c.state) === "SUCCESS")
          ? "CI 진행 중"
          : p.mergeStateStatus !== "CLEAN"
            ? "병합 조건 대기"
            : process.env.AUTO_MERGE !== "1"
              ? "수동 병합 대기"
              : "";
}
function publish(t, run) {
  execFileSync("git", ["push", "origin", t.head + ":refs/heads/" + t.localBranch], {
    timeout: 60000,
  });
  const url = run(
    "pr",
    "create",
    "--base",
    process.env.BASE_BRANCH || "main",
    "--head",
    t.localBranch,
    "--title",
    "LF-" + t.id + " " + t.title,
    "--body",
    t.note || t.title,
  );
  const pr = Number(url.split("/").at(-1));
  if (!Number.isSafeInteger(pr) || pr < 1) throw Error("PR 번호 확인 필요");
  patch(t.id, { pr, prAt: Date.now(), mergeWait: "PR 생성 완료" });
}
export function merge(run = gh, enabled = () => true, report = () => {}) {
  const policy = config();
  const queue = order(read().tickets);
  if (!queue.length || !enabled()) return;
  let base = fetchBase();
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
      const p = t.pr ? viewPR(run, t) : null;
      if (p?.state === "MERGED") {
        existing?.controller.abort();
        patch(t.id, {
          managed: false,
          status: "done",
          gateOrder: null,
          gate: null,
          mergeWait: "",
          mergedAt: Date.now(),
        });
        return;
      }
      const head = p?.headRefOid || t.head;
      if (!t.gateOrder || !t.head) patch(t.id, { head, gateOrder: t.gateOrder || ++seq });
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
          else if (!p) {
            setGate(t, gate, "검증 통과 · PR 생성");
            if (enabled() && fetchBase() === base) publish(t, run);
          } else {
            const wait = reviewWait(p);
            if (wait) setGate(t, gate, wait);
            else if (t.gate?.state !== "merge" && enabled() && fetchBase() === base) {
              setGate(t, { ...gate, state: "merge", mergeAt: Date.now() }, "병합 요청 중");
              run("pr", "merge", String(t.pr), "--squash", "--match-head-commit", head);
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
