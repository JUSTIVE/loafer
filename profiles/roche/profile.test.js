import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, copyFileSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

function mergeLogs(t, command, env = {}) {
  const base = realpathSync(mkdtempSync(join(tmpdir(), "loafer-profile-")));
  t.after(() => rmSync(base, { recursive: true }));
  mkdirSync(join(base, "current/bin"), { recursive: true });
  copyFileSync(new URL("./profile.sh", import.meta.url), join(base, "profile.sh"));
  writeFileSync(join(base, "repo"), join(base, "main"));
  const bin = join(base, "current/bin", command);
  writeFileSync(bin, '#!/bin/bash\nprintf %s "${ROCHE_MQ_LOGS:-}"\n');
  chmodSync(bin, 0o755);
  const inherited = Object.fromEntries(
    Object.entries(process.env).filter(([key]) => !/^(ROCHE|Q|LOAFER)_/.test(key)),
  );
  return execFileSync("bash", [join(base, "profile.sh"), command], {
    env: { ...inherited, ...env },
    encoding: "utf8",
  }).replace(base, "");
}

test("q on the profile queue records merge events next to the worktrees", (t) => {
  assert.equal(mergeLogs(t, "q"), "/main-wt/_logs");
});

test("q on another queue leaves the merge event log alone", (t) => {
  assert.equal(mergeLogs(t, "q", { Q_QUEUE_DIR: "/tmp/other-queue" }), "");
});

test("daemons do not pass the merge event log on to the tests they run", (t) => {
  assert.equal(mergeLogs(t, "dispatchd"), "");
});
