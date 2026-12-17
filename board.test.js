import test from "node:test";
import assert from "node:assert/strict";
process.env.LOAFER_DB = ":memory:";
process.env.AUTO_MERGE = "1";
process.env.BASE_BRANCH = "main";
process.env.MAX_WORKERS = "4";
const { read, save, update } = await import("./store.js");
const { claim, reviewWait } = await import("./runner.js");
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
  update((b) => (b.tickets[9].auto = false));
  assert.equal(claim().id, 9);
  assert.throws(claim, /idle/);
  update((b) => Object.assign(b.tickets[8], { status: "merging", pr: 23 }));
  const p = { mergeStateStatus: "CLEAN", statusCheckRollup: [] };
  assert.equal(reviewWait(p), "리뷰 승인 대기");
  p.reviewDecision = "APPROVED";
  assert.equal(reviewWait(p), "CI 미등록");
  p.statusCheckRollup = [{ conclusion: "SUCCESS" }];
  assert.equal(reviewWait(p), "");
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
    const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.email", "test@example.invalid");
    git("config", "user.name", "Test");
    git("commit", "-qm", "base", "--allow-empty");
    git("switch", "-qc", "ticket");
    writeFileSync(dir + "/README.md", "ok");
    git("add", "README.md");
    git("commit", "-qm", "work");
    const head = git("rev-parse", "HEAD");
    git("update-ref", "refs/pull/73/head", head);
    git("remote", "add", "origin", dir);
    env.LOAFER_GATES = dir + "/policy.json";
    writeFileSync(
      env.LOAFER_GATES,
      JSON.stringify({
        steps: [{ name: "check", run: ["git", "diff", "--check", "HEAD^", "HEAD"] }],
      }),
    );
    const daemon = (...args) =>
      execFileSync(process.execPath, [resolve("daemon.js"), ...args], { env, cwd: dir });
    writeFileSync(dir + "/project.json", JSON.stringify({ tickets: [] }));
    writeFileSync(env.LOAFER_WORKER, "#!/bin/sh\necho 73\n", { mode: 0o755 });
    writeFileSync(
      dir + "/gh",
      `#!/bin/sh
if [ "$2" = merge ]; then touch "$LOAFER_RUNTIME/merged-ok"; exit 0; fi
state=OPEN
if [ -f "$LOAFER_RUNTIME/merged-ok" ]; then state=MERGED; fi
echo '{"state":"'${"$"}state'","baseRefName":"main","headRefOid":"${head}","reviewDecision":"APPROVED","mergeStateStatus":"CLEAN","statusCheckRollup":[{"conclusion":"SUCCESS"}]}'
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
    daemon("merged", "once");
    assert.equal(tickets()[8].status, "merging");
    daemon("merged", "once");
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

test("parallel gates use isolated slots and cumulative trees; upstream failure invalidates descendants", () => {
  const dir = mkdtempSync(resolve(".loafer-test-"));
  try {
    const env = {
      ...process.env,
      LOAFER_RUNTIME: dir + "/.runtime",
      LOAFER_DB: dir + "/.db",
      LOAFER_GATES: dir + "/policy.json",
      LOAFER_MQ_PARALLEL: "2",
      AUTO_MERGE: "0",
      PATH: dir + ":" + process.env.PATH,
    };
    const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q", "-b", "main");
    git("config", "user.email", "test@example.invalid");
    git("config", "user.name", "Test");
    git("commit", "-qm", "base", "--allow-empty");
    git("remote", "add", "origin", dir);
    const tickets = [];
    for (const n of [1, 2, 3]) {
      git("switch", "-qc", "task" + n, "main");
      writeFileSync(dir + "/f" + n, "ok");
      git("add", "f" + n);
      git("commit", "-qm", "task" + n);
      const head = git("rev-parse", "HEAD");
      git("update-ref", "refs/pull/" + n + "/head", head);
      tickets.push({
        title: "T" + n,
        status: "merging",
        managed: true,
        pr: n,
        head,
        paths: "f" + n,
      });
    }
    writeFileSync(dir + "/project.json", JSON.stringify({ tickets }));
    writeFileSync(
      dir + "/gh",
      `#!/bin/sh
test "$2" = view || exit 1
echo '{"state":"OPEN","baseRefName":"main","headRefOid":"'"$(git rev-parse refs/pull/$3/head)"'","mergeStateStatus":"CLEAN","reviewDecision":"APPROVED","statusCheckRollup":[{"conclusion":"SUCCESS"}]}'
`,
      { mode: 0o755 },
    );
    const command = `
 const fs=require("node:fs"),env=process.env,n=+env.LOAFER_TICKET
 for(let i=1;i<=n;i++)if(!fs.existsSync("f"+i))process.exit(12)
 const path=${JSON.stringify(dir)}+"/seen"
 fs.appendFileSync(path,n+":"+env.LOAFER_MERGE_SLOT+"\\n")
 if(n===1){
 const end=Date.now()+5000
 while(!fs.readFileSync(path,"utf8").includes("2:2")&&Date.now()<end)Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,20)
 if(!fs.readFileSync(path,"utf8").includes("2:2"))process.exit(11)
 if(env.FAIL_FIRST)process.exit(13)
 }
 `;
    writeFileSync(
      dir + "/policy.json",
      JSON.stringify({ steps: [{ name: "fixture", run: [process.execPath, "-e", command] }] }),
    );
    const run = (script) =>
      execFileSync(process.execPath, ["--input-type=module", "-e", script], {
        cwd: dir,
        env,
        encoding: "utf8",
      });
    const script = `import {merge,settleGates} from "${resolve("runner.js")}";import {read} from "${resolve("store.js")}";import {mkdirSync} from "node:fs";mkdirSync(process.env.LOAFER_RUNTIME,{recursive:true});merge();await settleGates();console.log(JSON.stringify(read().tickets))`;
    const result = () => JSON.parse(run(script).trim().split("\n").at(-1));
    let rows = result();
    assert.equal(rows[0].gate.state, "gated");
    assert.equal(rows[1].gate.state, "gated");
    assert.deepEqual(rows[1].gate.parents, [1]);
    assert.equal(rows[2].gate, undefined);
    rows = result();
    assert.equal(rows[2].gate.state, "gated");
    assert.equal(rows[0].mergeWait, "수동 병합 대기");
    assert.equal(rows[1].mergeWait, "검증 통과 · 순서 대기");
    env.LOAFER_DB = dir + "/.db2";
    env.LOAFER_RUNTIME = dir + "/.runtime2";
    env.FAIL_FIRST = "1";
    writeFileSync(dir + "/seen", "");
    rows = result();
    assert.equal(rows[0].status, "blocked");
    assert.equal(rows[1].gate, null);
    assert.equal(rows[1].gateOrder, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("new tasks default to dispatch, decisions and opt-outs stay manual", () => {
  const input = {
    title: "test",
    kind: "작업",
    status: "queued",
    area: "테스트",
    paths: "src/test",
    deps: [],
    note: "",
  };
  for (const [fields, expected] of [
    [{}, true],
    [{ auto: false }, false],
    [{ kind: "결정", auto: true }, false],
  ]) {
    const b = save({ ticket: { ...input, ...fields } });
    assert.equal(b.tickets.at(-1).auto, expected);
  }
});
