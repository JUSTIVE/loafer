import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  openSync,
  closeSync,
  existsSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { resolve, matchesGlob } from "node:path";
import { dir } from "./services.js";

export function config() {
  const path = process.env.LOAFER_GATES || "loafer.gates.json";
  const raw = JSON.parse(readFileSync(path, "utf8"));
  const slots = Number(process.env.LOAFER_MQ_PARALLEL ?? raw.slots ?? 4);
  const timeout = Number(raw.timeoutSeconds ?? 1800);
  if (
    !Number.isInteger(slots) ||
    slots < 1 ||
    !Number.isFinite(timeout) ||
    timeout <= 0 ||
    timeout > 2147483
  )
    throw Error("검증 슬롯 또는 제한 시간 오류");
  if (
    !Array.isArray(raw.steps) ||
    !raw.steps.length ||
    raw.steps.some(
      (s) =>
        !s.name ||
        !Array.isArray(s.run) ||
        !s.run.length ||
        !s.run.every((a) => typeof a === "string") ||
        (s.paths && (!Array.isArray(s.paths) || !s.paths.every((p) => typeof p === "string"))),
    )
  )
    throw Error("검증 단계 설정 오류");
  return { slots, timeout, steps: raw.steps };
}
export function selectSteps(steps, files) {
  const selected = steps.filter(
    (s) => !s.paths || files.some((f) => s.paths.some((p) => matchesGlob(f, p))),
  );
  if (!selected.length) throw Error("변경 경로에 맞는 검증 단계 없음");
  return selected;
}
export function order(tickets) {
  return tickets
    .filter(
      (t) =>
        t.status === "merging" &&
        t.managed &&
        t.deps.every((id) => tickets.some((d) => d.id === id && d.status === "done")),
    )
    .sort(
      (a, b) =>
        (a.gateOrder ?? Infinity) - (b.gateOrder ?? Infinity) ||
        (a.priority ?? 9) - (b.priority ?? 9) ||
        (a.queuedAt ?? 0) - (b.queuedAt ?? 0) ||
        a.id - b.id,
    );
}
export function freeSlot(used, limit) {
  for (let i = 1; i <= limit; i++) if (!used.has(i)) return i;
  return 0;
}
const git = (...args) =>
  execFileSync("git", args, {
    encoding: "utf8",
    timeout: 60000,
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
const baseRef = () => "refs/heads/" + (process.env.BASE_BRANCH || "main");
export function localBase() {
  git("check-ref-format", baseRef());
  return git("rev-parse", "--verify", baseRef());
}
export function localWait(plan) {
  if (process.env.AUTO_MERGE === "0") return "수동 병합 대기";
  if (git("rev-parse", "--symbolic-full-name", "HEAD") !== baseRef())
    return "기준 브랜치 체크아웃 대기";
  if (git("status", "--porcelain", "--untracked-files=no")) return "로컬 변경 정리 대기";
  if (localBase() !== plan.base) return "기준 변경 · 재검증 대기";
  return "";
}
export function integrate(plan) {
  if (!cached(plan) || localWait(plan)) return false;
  git("merge", "--ff-only", "--no-edit", plan.commit);
  return localBase() === plan.commit;
}
export function contains(head, base) {
  return /^[a-f0-9]{40,64}$/.test(head) && git("merge-base", head, base) === head;
}
export function prepare(t, base, head, policy) {
  if (!/^[a-f0-9]{40,64}$/.test(head) || !t.localBranch) throw Error("로컬 커밋 정보 오류");
  if (
    git("rev-parse", "refs/heads/" + t.localBranch) !== head ||
    (t.worktree &&
      (git("-C", t.worktree, "rev-parse", "HEAD") !== head ||
        git("-C", t.worktree, "status", "--porcelain")))
  )
    throw Error("작업 트리 또는 브랜치 변경");
  // Each synthetic commit includes the preceding train prefix without editing a worker branch.
  const tree = git("merge-tree", "--write-tree", base, head).split("\n")[0];
  const commit = git(
    "commit-tree",
    tree,
    "-p",
    base,
    "-p",
    head,
    "-m",
    "Merge LF-" + t.id + " " + t.title,
  );
  const files = git("diff", "--no-renames", "--name-only", "-z", base, commit)
    .split("\0")
    .filter(Boolean);
  const allowed = t.paths
    .split(",")
    .map((p) => p.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  if (!files.length || files.some((f) => !allowed.some((p) => f === p || f.startsWith(p + "/"))))
    throw Error("빈 변경 또는 허용 경로 밖의 변경");
  const steps = selectSteps(policy.steps, files);
  const key = createHash("sha256")
    .update(JSON.stringify([tree, git("rev-parse", base + "^{tree}"), steps]))
    .digest("hex");
  return { commit, tree, steps, key, base, head };
}
export const marker = (key) => resolve(dir, "passed-" + key);
export const cached = (plan) => existsSync(marker(plan.key));
const active = new Set();
export function stopGates() {
  for (const controller of active) controller.abort();
}
function command(step, cwd, env, fd, signal) {
  return new Promise((ok, fail) => {
    const child = spawn(step.run[0], step.run.slice(1), {
      cwd,
      env,
      detached: true,
      stdio: ["ignore", fd, fd],
    });
    const kill = () => {
      if (child.pid)
        try {
          process.kill(-child.pid, "SIGKILL");
        } catch {}
    };
    signal.addEventListener("abort", kill, { once: true });
    child.once("error", fail);
    child.once("close", (code) => {
      signal.removeEventListener("abort", kill);
      if (signal.aborted) fail(signal.reason);
      else if (code !== 0) fail(Error(step.name + " 실패 (" + code + ")"));
      else ok();
    });
  });
}
export async function verify(t, plan, slot, timeout, progress, controller) {
  active.add(controller);
  const timer = setTimeout(() => controller.abort(Error("검증 시간 초과")), timeout * 1000);
  const root = resolve(dir, "slot-" + slot);
  mkdirSync(root, { recursive: true });
  const temp = mkdtempSync(root + "/job-");
  const cwd = temp + "/checkout",
    cache = root + "/cache";
  mkdirSync(cache, { recursive: true });
  const env = {
    ...process.env,
    LOAFER_MERGE_SLOT: String(slot),
    LOAFER_GATE_BASE: plan.base,
    LOAFER_TICKET: String(t.id),
    TMPDIR: temp,
    TMP: temp,
    TEMP: temp,
    XDG_CACHE_HOME: cache,
    BUN_INSTALL_CACHE_DIR: cache + "/bun",
    npm_config_cache: cache + "/npm",
    LOAFER_RUNTIME: temp + "/services",
    LOAFER_DB: temp + "/board.db",
  };
  for (const k of ["AUTO_MERGE", "LOAFER_WORKER", "GH_TOKEN", "GITHUB_TOKEN"]) delete env[k];
  const fd = openSync(resolve(dir, "gate-" + t.id + ".log"), "a", 0o600);
  try {
    git("worktree", "add", "--detach", cwd, plan.commit);
    for (const step of plan.steps) {
      controller.signal.throwIfAborted();
      progress(step.name);
      writeFileSync(
        fd,
        "\n" + new Date().toISOString() + " [" + slot + "] " + step.name + " " + plan.tree + "\n",
      );
      await command(step, cwd, env, fd, controller.signal);
    }
    if (
      git("-C", cwd, "rev-parse", "HEAD") !== plan.commit ||
      git("-C", cwd, "status", "--porcelain", "--untracked-files=no")
    )
      throw Error("검증 중 추적 파일 변경");
    controller.signal.throwIfAborted();
    writeFileSync(marker(plan.key), plan.tree);
  } finally {
    clearTimeout(timer);
    active.delete(controller);
    closeSync(fd);
    try {
      git("worktree", "remove", "--force", cwd);
    } catch {}
    rmSync(temp, { recursive: true, force: true });
  }
}
