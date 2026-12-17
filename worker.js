#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync } from "node:fs";
import { resolve } from "node:path";
const t = JSON.parse(process.argv[2]);
const base = process.env.BASE_BRANCH || "main";
const root = resolve(".loafer-work");
mkdirSync(root, { recursive: true });
const cwd = mkdtempSync(root + "/lf-" + t.id + "-");
const branch = "loafer/" + cwd.split("/").pop();
const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
execFileSync("git", [
  "fetch",
  "--no-tags",
  "origin",
  "+refs/heads/" + base + ":refs/remotes/origin/" + base,
]);
execFileSync("git", ["worktree", "add", "-b", branch, cwd, "refs/remotes/origin/" + base]);
console.error("LOAFER_WORKTREE=" + cwd);
const start = git("rev-parse", "HEAD").trim();
execFileSync(
  "codex",
  [
    "exec",
    "--sandbox",
    "workspace-write",
    "Implement this ticket. Do not commit or push. Change only the listed paths. Run relevant tests. " +
      JSON.stringify(t),
  ],
  { cwd, stdio: ["ignore", "ignore", "inherit"] },
);
if (git("rev-parse", "HEAD").trim() !== start || git("branch", "--show-current").trim() !== branch)
  throw Error("Unexpected Git changes");
git("add", "-A");
const allowed = t.paths
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const files = git("diff", "--cached", "--no-renames", "--name-only", "-z")
  .split("\0")
  .filter(Boolean);
if (!files.length || files.some((f) => !allowed.some((p) => f === p || f.startsWith(p + "/"))))
  throw Error("Empty or out-of-scope changes");
git("commit", "-m", "LF-" + t.id + " " + t.title);
console.log(
  JSON.stringify({ localBranch: branch, worktree: cwd, head: git("rev-parse", "HEAD").trim() }),
);
