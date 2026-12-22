import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readDashboard, saveDashboard } from "./dashboard.js";
import { summarizeDispatch } from "./roche-sync.js";
process.env.LOAFER_DB = ":memory:";
process.env.AUTO_MERGE = "1";
process.env.BASE_BRANCH = "main";
process.env.MAX_WORKERS = "4";
const { read, save, update } = await import("./store.js");
const { claim } = await import("./runner.js");
const { state, reason } = await import("./model.js");
test("Roche dispatch counts include triage and discard stale offline workers", () => {
  const status = {
    alive: true,
    paused: true,
    max_workers: 12,
    workers: [{ mode: "work" }, { mode: "triage", log: "/local/worker.log" }],
  };
  assert.deepEqual(summarizeDispatch(status), {
    alive: true, paused: true, max: 12, work: 1, triage: 1,
  });
  assert.deepEqual(summarizeDispatch({ ...status, alive: false }), {
    alive: false, paused: true, max: 12, work: 0, triage: 0,
  });
});
test("dashboard imports both known and unknown merge wait durations", () => {
  const db = new DatabaseSync(":memory:");
  try {
    saveDashboard(db, {
      now: 100,
      merge_goal_per_hour: 1,
      merged_1h: 0,
      merged_24h: 0,
      wait: { median: null, p90: null },
      failures: {
        gate_attempts: 0, gate_failed: 0, merge_attempts: 0, merge_failed: 0,
        reasons_7d: [], top_stages: [],
      },
      concurrency: [],
      hourly_7d: [],
      timeline: [],
      by_queue: [],
      retries: [],
      slow: {
        waiting: [{ id: "W-1", wait: null }, { id: "W-2", wait: 35 }],
        open: [{ id: "W-3", kind: "gate", age: 12 }],
      },
    });
    assert.deepEqual(readDashboard(db).slow.map((row) => ({ ...row })), [
      { code: "W-2", kind: "waiting", age: 35 },
      { code: "W-3", kind: "gate", age: 12 },
      { code: "W-1", kind: "waiting", age: null },
    ]);
  } finally {
    db.close();
  }
});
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
test("claim each eligible ticket once", () => {
  update((b) => (b.tickets[9].auto = false));
  assert.equal(claim().id, 9);
  assert.throws(claim, /idle/);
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
    git("switch", "-qc", "loafer/ticket");
    writeFileSync(dir + "/README.md", "ok");
    git("add", "README.md");
    git("commit", "-qm", "work");
    const head = git("rev-parse", "HEAD");
    git("switch", "-q", "main");
    const worktree = dir + "/ticket";
    git("worktree", "add", "-q", worktree, "loafer/ticket");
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
    writeFileSync(
      env.LOAFER_WORKER,
      `#!/bin/sh
echo '${JSON.stringify({ head, worktree, localBranch: "loafer/ticket" })}'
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
    assert.equal(tickets()[8].head, head);
    writeFileSync(dir + "/staged.txt", "keep");
    git("add", "staged.txt");
    daemon("merged", "once");
    assert.equal(tickets()[8].mergeWait, "로컬 변경 정리 대기");
    assert.equal(git("diff", "--cached", "--name-only"), "staged.txt");
    git("restore", "--staged", "staged.txt");
    daemon("merged", "once");
    const l = tickets();
    assert.equal(git("rev-parse", "main"), l[8].mergeCommit);
    assert.equal(git("rev-parse", "main^2"), head);
    assert.equal(git("show", "main:README.md"), "ok");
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
      const aliases = Array.from({ length: 40 }, (_, i) => `p${i}: projects { key name }`);
      const query = `{ ${aliases.join(" ")} }`;
      const compressed = await fetch(origin + "/api/graphql", {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json", "Accept-Encoding": "gzip" },
        body: JSON.stringify({ query }),
      });
      assert.equal(compressed.headers.get("Content-Encoding"), "gzip");
      assert.equal(Object.keys((await compressed.json()).data).length, aliases.length);
      for (const encoding of ["gzip", "identity"]) {
        const deferred = await fetch(origin + "/api/graphql", {
          method: "POST",
          headers: { Origin: origin, "Content-Type": "application/json", "Accept-Encoding": encoding },
          body: JSON.stringify({
            query:
              'query{project(key:"LOCAL"){id name ...Late @defer(label:"late")}} fragment Late on Project{id ledger{code}}',
          }),
        });
        const [initial, ...later] = (await deferred.text()).trim().split("\n").map((x) => JSON.parse(x));
        assert.deepEqual(Object.keys(initial.data.project), ["id", "name"]);
        assert.deepEqual(initial.pending, [{ id: "0", path: ["project"], label: "late" }]);
        assert.equal(initial.hasNext, true);
        const parts = later.flatMap(({ incremental = [] }) => incremental);
        assert.equal(parts.length, 1);
        assert.deepEqual(Object.keys(parts[0].data), ["ledger"]);
        assert.equal(later.at(-1).hasNext, false);
      }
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

    const tickets = [];
    for (const n of [1, 2, 3]) {
      git("switch", "-qc", "task" + n, "main");
      writeFileSync(dir + "/f" + n, "ok");
      git("add", "f" + n);
      git("commit", "-qm", "task" + n);
      const head = git("rev-parse", "HEAD");

      tickets.push({
        title: "T" + n,
        status: "merging",
        managed: true,
        queuedAt: Date.now(),
        localBranch: "task" + n,
        head,
        paths: "f" + n,
      });
    }
    writeFileSync(dir + "/project.json", JSON.stringify({ tickets }));
    git("switch", "-q", "main");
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
    assert.equal(rows[1].gate ?? null, null);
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

import { timings } from "./timings.js";
test("단계별 시간은 종료된 실행만 집계하고 재시작과 워커 출력을 구분한다", () => {
  const events = [
    [0, "워커 시작"],
    [10, "로그"],
    [1000, "merging"],
    [1200, "검증 중 · 테스트"],
    [2200, "테스트 실패 (1)"],
    [3000, "검증 중 · 테스트"],
    [6000, "검증 중 · 빌드"],
    [9000, "워커 시작"],
  ].map(([time, text]) => ({ time, text }));
  const rows = timings([{ events }]);
  assert.deepEqual(
    rows.map((x) => x.stage),
    ["구현", "검증 대기", "테스트"],
  );
  assert.deepEqual(rows.at(-1), {
    tool: "로컬",
    stage: "테스트",
    last: 3,
    n: 2,
    median: 2,
    p90: 2.8,
  });
});

test("GraphQL rejects conflicting transitions, forged runtime fields and imported ticket edits", async () => {
  const { api } = await import("./graphql.js");
  const graph = api(() => JSON.stringify(read()));
  const before = read();
  const base = {
    title: "test",
    area: "test",
    priority: 1,
    note: "",
    dependencies: [],
    paths: [],
    references: [],
    dispatch: "MANUAL",
    change: { move: "QUEUE" },
  };
  for (const invalid of [
    { change: { move: "QUEUE", block: "x" } },
    { managed: true },
    { id: "ROCHE:X-1" },
  ]) {
    const result = graph.request({
      query: "mutation($input:TaskInput!,$rev:Int!){saveTask(input:$input,rev:$rev){id}}",
      variables: { input: { ...base, ...invalid }, rev: before.rev },
    });
    assert.ok(result.errors?.length);
  }
  assert.deepEqual(read(), before);
});

test("GraphQL discovers registered project keys and rejects unknown projects", async () => {
  const { api } = await import("./graphql.js");
  const graph = api(
    () => JSON.stringify(read()),
    [{ key: "DEMO", name: "Demo", database: "schema.sql" }],
  );
  const { data } = graph.request({ query: "{ projects { key name } }" });
  assert.deepEqual(
    data.projects.map((p) => p.key),
    ["LOCAL", "DEMO"],
  );
  const result = graph.request({ query: '{ project(key:"unknown") { id } }' });
  assert.ok(result.errors?.length);
});

test("Roche kanban preserves merge order and the daemon gate phase", async () => {
  const { api } = await import("./graphql.js");
  const dir = mkdtempSync(resolve(".loafer-merge-view-"));
  try {
    const path = resolve(dir, "snapshot.db");
    const db = new DatabaseSync(path);
    db.exec(`
      CREATE TABLE snapshot(at INTEGER);
      INSERT INTO snapshot VALUES (1);
      CREATE TABLE queues(name TEXT,label TEXT);
      INSERT INTO queues VALUES ('web','웹');
      CREATE TABLE items(id INTEGER,code TEXT,queue TEXT,title TEXT,stage TEXT,brief TEXT);
      INSERT INTO items VALUES (1,'W-1','web','active','merging','full detail'), (2,'W-2','web','queued','merging',NULL);
      INSERT INTO items VALUES (3,'W-3','web','completed','done',NULL), (4,'W-4','web','canceled','canceled',NULL);
      CREATE TABLE paths(ticket INTEGER,path TEXT);
      INSERT INTO paths VALUES (1,'src/a.ts'), (1,'src/b.ts');
      CREATE TABLE edges(ticket INTEGER,target INTEGER,kind TEXT);
      CREATE TABLE merge_positions(ticket INTEGER,position INTEGER,state TEXT,slot INTEGER);
      INSERT INTO merge_positions VALUES (1,1,'gated',NULL), (2,2,NULL,NULL);
    `);
    db.close();
    const graph = api(() => "{}", [{ key: "ROCHE", name: "Roche", database: path }]);
    const { data, errors } = graph.request({
      query: '{ project(key:"ROCHE") { tickets { code ... on ImportedTicket { mergePosition { position state slot } } } } }',
    });
    assert.equal(errors, undefined);
    assert.deepEqual(JSON.parse(JSON.stringify(data.project.tickets)), [
      { code: "W-1", mergePosition: { position: 1, state: "gated", slot: null } },
      { code: "W-2", mergePosition: { position: 2, state: null, slot: null } },
      { code: "W-3", mergePosition: null },
      { code: "W-4", mergePosition: null },
    ]);
    const previews = graph.request({
      query: '{ project(key:"ROCHE") { tickets { ... on ImportedTicket { briefPreview pathSummary { first count } } } } }',
    });
    assert.equal(previews.errors, undefined);
    assert.deepEqual(JSON.parse(JSON.stringify(previews.data.project.tickets[0])), {
      briefPreview: "full detail",
      pathSummary: { first: "src/a.ts", count: 2 },
    });
    const detail = graph.request({
      query: '{ node(id:"ROCHE:W-1") { ... on ImportedTicket { brief paths } } }',
    });
    assert.equal(detail.errors, undefined);
    assert.deepEqual(JSON.parse(JSON.stringify(detail.data.node)), {
      brief: "full detail",
      paths: ["src/a.ts", "src/b.ts"],
    });
    const query = 'query($after:String){project(key:"ROCHE"){boardTickets{code} ticketHistory(first:1,after:$after){totalCount edges{node{code}} pageInfo{hasNextPage endCursor}}}}';
    const first = graph.request({ query });
    assert.equal(first.errors, undefined);
    assert.deepEqual(first.data.project.boardTickets.map((t) => t.code), ["W-1", "W-2"]);
    const history = first.data.project.ticketHistory;
    assert.equal(history.totalCount, 2);
    assert.equal(history.edges[0].node.code, "W-4");
    assert.equal(history.pageInfo.hasNextPage, true);
    const second = graph.request({ query, variables: { after: history.pageInfo.endCursor } });
    assert.equal(second.errors, undefined);
    assert.equal(second.data.project.ticketHistory.edges[0].node.code, "W-3");
    assert.equal(second.data.project.ticketHistory.pageInfo.hasNextPage, false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("imported history pages resolve links across pages and stay readable during an import", async () => {
  const { api } = await import("./graphql.js");
  const { openSnapshotWriter } = await import("./importedProject.js");
  const dir = mkdtempSync(resolve(".loafer-history-"));
  let writer;
  try {
    const path = resolve(dir, "snapshot.db");
    writer = openSnapshotWriter(path);
    assert.equal(writer.prepare("PRAGMA journal_mode").get().journal_mode, "wal");
    writer.exec(`
      CREATE TABLE queues(name TEXT,label TEXT);
      INSERT INTO queues VALUES ('web','웹');
      CREATE TABLE items(id INTEGER PRIMARY KEY,code TEXT,queue TEXT,title TEXT,stage TEXT,brief TEXT);
      INSERT INTO items VALUES (1,'W-1','web','old','done',NULL),(2,'W-2','web','active','queued',NULL),(3,'W-3','web','new','done',NULL);
      CREATE TABLE paths(ticket INTEGER,path TEXT);
      INSERT INTO paths VALUES (3,'z.ts'),(3,'a.ts'),(1,'old.ts');
      CREATE TABLE edges(ticket INTEGER,target INTEGER,kind TEXT);
      INSERT INTO edges VALUES (3,1,'dependency'),(3,2,'file'),(1,3,'file');
    `);
    const graph = api(() => "{}", [{ key: "ROCHE", name: "Roche", database: path }]);
    const page = (after) =>
      graph.request({
        query:
          'query($after:String){project(key:"ROCHE"){ticketHistory(first:1,after:$after){totalCount edges{cursor node{code paths dependencies{code ... on ImportedTicket{paths}} fileDependencies{code}}} pageInfo{hasPreviousPage hasNextPage endCursor}}}}',
        variables: { after },
      });
    const read = (after) => {
      const { data, errors } = page(after);
      assert.equal(errors, undefined);
      return JSON.parse(JSON.stringify(data.project.ticketHistory));
    };
    const first = read();
    assert.equal(first.totalCount, 2);
    assert.deepEqual(first.edges[0].node, {
      code: "W-3",
      paths: ["z.ts", "a.ts"],
      dependencies: [{ code: "W-1", paths: ["old.ts"] }],
      fileDependencies: [{ code: "W-2" }],
    });
    const last = read(first.pageInfo.endCursor);
    assert.equal(last.edges[0].node.code, "W-1");
    assert.deepEqual(last.edges[0].node.fileDependencies, [{ code: "W-3" }]);
    assert.equal(last.pageInfo.hasPreviousPage, true);
    assert.equal(last.pageInfo.hasNextPage, false);
    assert.ok(page(Buffer.from("nope").toString("base64url")).errors?.length);
    assert.equal(graph.request({ query: '{node(id:"ROCHE:W-9"){id}}' }).data.node, null);

    writer.exec("PRAGMA cache_size=1;BEGIN EXCLUSIVE;DELETE FROM edges;DELETE FROM items");
    assert.deepEqual(read(), first);
    writer.exec("COMMIT");
    assert.equal(read().totalCount, 0);
  } finally {
    writer?.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("tickets that only wait for other tickets sit in the queue, not in blocked", async () => {
  const { boardStage, prerequisites } = await import("./importedProject.js");
  const waiting = { status: "blocked", depends_on: ["W-1"], wait_for: ["W-1", "Q-2"] };
  assert.equal(boardStage(waiting, { col: "blocked" }), "queued");
  assert.deepEqual(prerequisites(waiting), ["W-1", "Q-2"]);
  const needsPerson = { status: "blocked", wait_for: [] };
  assert.equal(boardStage(needsPerson, { col: "blocked" }), "blocked");
  assert.equal(boardStage({ status: "running", wait_for: ["W-1"] }, { col: "merging" }), "merging");
  assert.equal(boardStage({ status: "queued" }), "queued");
  assert.deepEqual(prerequisites({ status: "queued", wait_for: ["W-9"] }), []);
});

test("closures keep merge times, stamp unmerged transitions once, and drop reopened tickets", async () => {
  const { recordClosures } = await import("./importedProject.js");
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE items(code TEXT,stage TEXT);
    CREATE TABLE previous(code TEXT,stage TEXT);
    CREATE TABLE closures(code TEXT PRIMARY KEY,at INTEGER NOT NULL);
    INSERT INTO items VALUES ('merged','done'),('manual','canceled'),('old','done'),('reopened','queued');
    INSERT INTO previous VALUES ('merged','merging'),('manual','blocked'),('old','done'),('reopened','done');
    INSERT INTO closures VALUES ('reopened',1);
  `);
  const closures = () =>
    Object.fromEntries(
      db.prepare("SELECT code,at FROM closures").all().map(({ code, at }) => [code, at]),
    );
  recordClosures(db, [["merged", 50]], 100);
  assert.deepEqual(closures(), { merged: 50, manual: 100 });
  recordClosures(db, [["merged", 50]], 200);
  assert.deepEqual(closures(), { merged: 50, manual: 100 });
  db.close();
});

test("running tickets take the worker start, then the observed entry, and lose it when they leave", async () => {
  const { recordStarts } = await import("./importedProject.js");
  const db = new DatabaseSync(":memory:");
  db.exec(`
    CREATE TABLE items(code TEXT,stage TEXT);
    CREATE TABLE previous(code TEXT,stage TEXT);
    INSERT INTO items VALUES ('worker','running'),('manual','running'),('unknown','running'),('queued','queued');
    INSERT INTO previous VALUES ('worker','running'),('manual','ready'),('unknown','running'),('queued','running');
  `);
  const starts = () =>
    Object.fromEntries(db.prepare("SELECT code,at FROM starts").all().map((r) => [r.code, r.at]));
  recordStarts(db, { workers: [["worker", 50], ["queued", 60]], pinned: [] }, 100);
  assert.deepEqual(starts(), { worker: 50, manual: 100 });
  db.exec("UPDATE previous SET stage='running'");
  recordStarts(db, { workers: [["worker", 150]], pinned: [] }, 200);
  assert.deepEqual(starts(), { worker: 150, manual: 100 });
  db.exec("UPDATE items SET stage='blocked' WHERE code='manual'");
  recordStarts(db, { workers: [], pinned: [] }, 300);
  assert.deepEqual(starts(), { worker: 150 });
  db.exec("UPDATE items SET stage='merging' WHERE code IN ('worker','unknown')");
  db.exec("UPDATE previous SET stage='merging' WHERE code='unknown'");
  recordStarts(db, { workers: [["worker", 150]], pinned: [["unknown", 350]] }, 400);
  assert.deepEqual(starts(), { unknown: 350 });
  db.exec("UPDATE previous SET stage='merging'");
  recordStarts(db, { workers: [], pinned: [["worker", 450], ["unknown", 460]] }, 500);
  assert.deepEqual(starts(), { worker: 450, unknown: 350 });
  recordStarts(db, { workers: [], pinned: [["worker", NaN]] }, 600);
  assert.deepEqual(starts(), { worker: 450 });
  recordStarts(db, { workers: [], pinned: [["unknown", NaN]] }, 700);
  assert.deepEqual(starts(), { unknown: 700 });
  db.close();
});

test("merge bounces keep a readable reason and the failing tests of the latest gate", async () => {
  const { recordBounces } = await import("./importedProject.js");
  const db = new DatabaseSync(":memory:");
  const first = { ts: "2026-12-21T00:45:12+09:00", reason: "daemon: train-gate rc=1: FAIL m1:vitest ⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯" };
  const second = { ts: "2026-12-21T01:02:28+09:00", reason: "daemon: 로컬 병합 rc=1: 제출 상태 오류" };
  const log = "\x1b[41m FAIL \x1b[49m  fast  tests/a.test.ts > removes\n FAIL  fast  tests/a.test.ts > removes\nok";
  const rows = () => db.prepare("SELECT code,reason FROM bounces ORDER BY at").all().map((r) => ({ ...r }));
  recordBounces(db, [{ id: "W-1", merge_failures: [first] }, { id: "W-2" }], () => log);
  const kept = { code: "W-1", reason: "FAIL m1:vitest Failed Tests 1\ntests/a.test.ts > removes" };
  assert.deepEqual(rows(), [kept]);
  recordBounces(db, [{ id: "W-1", merge_failures: [first, second] }], () => "");
  assert.deepEqual(rows(), [kept, { code: "W-1", reason: "로컬 병합 rc=1: 제출 상태 오류" }]);
  db.close();
});

test("invalid run, gate, and replacement graphs roll back atomically", () => {
  const before = read();
  const task = {
    id: before.tickets.length + 1,
    kind: "작업",
    title: "test",
    area: "test",
    paths: "",
    deps: [],
    status: "queued",
  };
  for (const [patch, pattern] of [
    [{ managed: true, startedAt: 1 }, /자동 실행/],
    [{ status: "merging", managed: true, startedAt: 1 }, /병합 후보/],
    [{ gate: { state: "gate" } }, /병합 대기/],
    [{ mergeCommit: "abc", status: "done" }, /병합 완료/],
    [{ mergedAt: 2, status: "done" }, /병합 완료/],
    [{ status: "running", managed: true, startedAt: 1, error: "failed" }, /자동 실행/],
  ]) {
    assert.throws(() => update((b) => b.tickets.push({ ...task, ...patch })), pattern);
  }
  assert.throws(
    () =>
      update((b) => {
        const d = { ...task, kind: "결정" };
        b.tickets.push(
          { ...d, supersedes: "U-" + (d.id + 1) },
          { ...d, id: d.id + 1, supersedes: "U-" + d.id },
        );
      }),
    /대체 관계가 순환/,
  );
  assert.deepEqual(read(), before);
});

test("resuming a failed worker manually does not resurrect its run", () => {
  const id = read().tickets.length + 1;
  const task = {
    id,
    kind: "작업",
    title: "manual",
    area: "test",
    paths: "unique/manual",
    deps: [],
    note: "",
    auto: false,
    status: "blocked",
    startedAt: 123,
    error: "failed",
    events: [{ time: 123, text: "failed" }],
  };
  update((b) => b.tickets.push(task));
  const manual = save({ ticket: { ...task, status: "running" } }).tickets.at(-1);
  assert.equal(manual.managed, false);
  assert.equal(manual.startedAt, undefined);
  assert.equal(manual.events.length, 1);
  const merging = save({ ticket: { ...manual, status: "merging" } }).tickets.at(-1);
  assert.equal(merging.managed, false);
});

test("GraphQL restricts host, result and reason to their respective variants", async () => {
  const { api } = await import("./graphql.js");
  const graph = api(() => JSON.stringify(read()));
  for (const fields of [
    "timings { host }",
    "timings { ... on MergeTiming { host } }",
    "tickets { ... on ImportedTicket { importedPhase { ... on Completed { reason } } } }",
    "tickets { ... on ImportedTicket { importedPhase { ... on Blocked { result } } } }",
  ]) {
    const response = graph.request({ query: '{project(key:"LOCAL"){' + fields + "}}" });
    assert.match(response.errors?.[0].message, /Cannot query field/);
  }
});

import { changedScopes, inspectChanges } from "./function-locks.js";
import { fileDependencies } from "./model.js";
test("function locks separate sibling methods but respect enclosing locks", () => {
  const pending = { id: 1, paths: "src/a.ts:Cart.add" };
  const blockers = [
    "src/a.ts:Cart.add",
    "src/a.ts:Cart.clear",
    "src/a.ts",
    "src/",
    "src/b.ts:Cart.add",
    "src/a.ts:Other.add",
    "src/a.ts:*",
  ].map((paths, i) => ({ paths, id: i + 2, status: "running" }));
  assert.deepEqual(fileDependencies(pending, blockers), [2, 4, 5, 8]);
  assert.deepEqual(
    fileDependencies({ ...pending, paths: "src/a.ts" }, blockers),
    [2, 3, 4, 5, 7, 8],
  );
});
test("AST fingerprints narrow body edits only, including multiple TSX functions", () => {
  const file = "src/ui.tsx";
  const source = "function a(){return 0}\nconst b=()=> <div/>;\nclass C { draw(){ return 2 } }";
  const next = source.replace("0", "1").replace("div", "span").replace("2", "3");
  assert.deepEqual(changedScopes(file, source, next), [file + ":a", file + ":b", file + ":C.draw"]);
  for (const after of [
    next + "\nconst shared = true;",
    next.replace("a()", "a(x:number)"),
    next + "{",
    next.replace("draw", "render"),
  ]) {
    assert.deepEqual(changedScopes(file, source, after), [file]);
  }
});
test("Git scope verification rejects sibling and file-wide edits", () => {
  const cwd = mkdtempSync(resolve(".loafer-test-"));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  try {
    git("init", "-q");
    const source = "function a(){return 1}\nfunction b(){return 2}";
    const tree = (text) => {
      writeFileSync(resolve(cwd, "a.ts"), text);
      git("add", "a.ts");
      return git("write-tree");
    };
    const base = tree(source),
      next = tree(source.replace("2", "3"));
    assert.deepEqual(inspectChanges(cwd, base, next, ["a.ts"], { infer: true }), ["a.ts:b"]);
    assert.deepEqual(inspectChanges(cwd, base, next, ["a.ts:b"]), ["a.ts:b"]);
    assert.throws(() => inspectChanges(cwd, base, next, ["a.ts:a"]), /함수/);
    assert.throws(
      () => inspectChanges(cwd, base, tree(source + "\nexport {}"), ["a.ts:b"]),
      /함수/,
    );
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("숫자가 아닌 우선순위도 보드가 읽을 정수로 바꾼다", async () => {
  const { ticketPriority } = await import("./importedProject.js");
  assert.deepEqual(["px", -100, 0, "ppx", undefined, null, 1.5].map(ticketPriority), [-100, -100, 0, 9, 9, 9, 9]);
});
