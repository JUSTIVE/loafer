import test from "node:test";
import assert from "node:assert/strict";
process.env.LOAFER_DB = ":memory:";
process.env.AUTO_MERGE = "1";
process.env.BASE_BRANCH = "main";
process.env.MAX_WORKERS = "4";
const { read, save, update } = await import("./store.js");
const { claim, merge } = await import("./runner.js");
const { state, reason } = await import("./model.js");
test("queue dependencies and directory collisions", () => {
  const l = read().tickets;
  assert.equal(state(l[8], l), "ready");
  assert.match(reason(l[7], l), /#3/);
  assert.match(reason(l[5], l), /#4, #5/);
});
test("cycle and stale edits roll back", () => {
  const b = read();
  assert.throws(() => save({ ticket: { ...b.tickets[2], deps: [7], status: "queued" } }), /순환/);
  assert.throws(() => save({ ticket: b.tickets[0], rev: 99 }), /새로고침/);
  assert.deepEqual(read(), b);
});
test("claim once, require CI and approval, verify merge before release", () => {
  update((b) => (b.tickets[8].auto = true));
  assert.equal(claim().id, 9);
  assert.throws(claim, /idle/);
  update((b) => Object.assign(b.tickets[8], { status: "merging", pr: 23 }));
  let count = 0;
  const p = {
    state: "OPEN",
    baseRefName: "main",
    headRefOid: "abc",
    mergeStateStatus: "CLEAN",
    statusCheckRollup: [],
  };
  const run = (...args) => {
    if (args[1] === "view") return JSON.stringify(p);
    assert.equal(args.at(-1), "abc");
    count++;
  };
  merge(run);
  p.reviewDecision = "APPROVED";
  merge(run);
  assert.equal(count, 0);
  p.statusCheckRollup = [{ conclusion: "SUCCESS" }];
  merge(run);
  assert.equal(count, 1);
  assert.equal(read().tickets[8].status, "merging");
  p.state = "MERGED";
  merge(run);
  assert.equal(read().tickets[8].status, "done");
});

import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
test("daemon pause, dispatch, merge, release dependency across processes", () => {
  const dir = mkdtempSync(resolve(".loafer-test-"));
  try {
    const env = {
      ...process.env,
      LOAFER_RUNTIME: dir,
      LOAFER_DB: dir + "/test.db",
      LOAFER_WORKER: dir + "/worker",
      PATH: dir + ":" + process.env.PATH,
    };
    const call = (...args) => execFileSync(process.execPath, args, { env, encoding: "utf8" });
    writeFileSync(env.LOAFER_WORKER, "#!/bin/sh\necho 73\n", { mode: 0o755 });
    writeFileSync(
      dir + "/gh",
      `#!/bin/sh
if [ "$2" = merge ]; then touch "$LOAFER_RUNTIME/merged-ok"; exit 0; fi
state=OPEN
if [ -f "$LOAFER_RUNTIME/merged-ok" ]; then state=MERGED; fi
echo '{"state":"'${"$"}state'","baseRefName":"main","headRefOid":"abc","reviewDecision":"APPROVED","mergeStateStatus":"CLEAN","statusCheckRollup":[{"conclusion":"SUCCESS"}]}'
`,
      { mode: 0o755 },
    );
    const tickets = () =>
      JSON.parse(
        call(
          "--input-type=module",
          "-e",
          "import {read} from './store.js'; console.log(JSON.stringify(read().tickets))",
        ),
      );
    call("q.js", "edit", "9", '{"auto":true}');
    call("q.js", "edit", "10", '{"deps":[9]}');
    call("daemon.js", "dispatchd", "pause");
    call("daemon.js", "dispatchd", "once");
    assert.equal(tickets()[8].status, "queued");
    call("daemon.js", "dispatchd", "resume");
    call("daemon.js", "dispatchd", "once");
    assert.equal(tickets()[8].pr, 73);
    call("daemon.js", "merged", "once");
    assert.equal(tickets()[8].status, "merging");
    call("daemon.js", "merged", "once");
    const l = tickets();
    assert.ok(l[8].mergedAt >= l[8].startedAt);
    assert.equal(state(l[9], l), "ready");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { spawn } from "node:child_process";
import { once } from "node:events";
test(
  "local HTTP writes and CLI changes stream over SSE; stale revision rejected",
  { timeout: 10000 },
  async () => {
    const dir = mkdtempSync(resolve(".loafer-test-"));
    const env = {
      ...process.env,
      LOAFER_RUNTIME: dir,
      LOAFER_DB: dir + "/test.db",
      LOAFER_PORT: "0",
    };
    const child = spawn(process.execPath, ["server.js"], { env });
    const abort = new AbortController();
    try {
      const [message] = await once(child.stdout, "data");
      const origin = message.toString().trim().split(" ").at(-1);
      const res = await fetch(origin + "/api/events", { signal: abort.signal });
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let raw = "";
      async function next(min) {
        while (true) {
          while (!raw.includes("\n\n")) raw += (await reader.read()).value;
          const n = raw.indexOf("\n\n"),
            msg = raw.slice(0, n);
          raw = raw.slice(n + 2);
          const data = msg.split("data: ")[1];
          if (data && JSON.parse(data).rev >= min) return JSON.parse(data);
        }
      }
      const b = await next(0);
      const ticket = { ...b.tickets[8], title: "SSE 변경", arch: "pending" };
      const post = () =>
        fetch(origin + "/api/board", {
          method: "POST",
          headers: { Origin: origin, "Content-Type": "application/json" },
          body: JSON.stringify({ rev: b.rev, ticket }),
        });
      assert.ok((await post()).ok);
      assert.equal((await next(1)).tickets[8].column, "arch");
      assert.equal((await post()).status, 400);
      execFileSync(process.execPath, ["q.js", "edit", "9", '{"arch":"approved"}'], { env });
      assert.equal((await next(2)).tickets[8].column, "ready");
    } finally {
      abort.abort();
      child.kill();
      if (child.exitCode === null) await once(child, "exit");
      rmSync(dir, { recursive: true, force: true });
    }
  },
);
