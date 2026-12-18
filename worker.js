#!/usr/bin/env node
import { inspectChanges } from "./function-locks.js";
import { splitScopes } from "./scopes.js";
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
execFileSync("git", ["worktree", "add", "--no-track", "-b", branch, cwd, "refs/heads/" + base]);
console.error("LOAFER_WORKTREE=" + cwd);
const start = git("rev-parse", "HEAD").trim();
execFileSync(
  "codex",
  [
    "exec",
    "--sandbox",
    "workspace-write",
    "Implement this ticket. Do not commit or push. Change only the listed paths. A path:function or path:Class.method entry permits edits only inside that function body. Run relevant tests. " +
      JSON.stringify(t),
  ],
  { cwd, stdio: ["ignore", "ignore", "inherit"] },
);
if (git("rev-parse", "HEAD").trim() !== start || git("branch", "--show-current").trim() !== branch)
  throw Error("Unexpected Git changes");
git("add", "-A");
inspectChanges(cwd, start, git("write-tree").trim(), splitScopes(t.paths));
git("commit", "-m", "LF-" + t.id + " " + t.title);
console.log(
  JSON.stringify({ localBranch: branch, worktree: cwd, head: git("rev-parse", "HEAD").trim() }),
);
