import { project as profile } from "./profiles/roche/project.js";
import { saveGraph } from "./dependencyGraph.js";
import { saveDashboard } from "./dashboard.js";
import { openSnapshotWriter, recordBounces, recordClosures, recordStarts } from "./importedProject.js";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
const response = await fetch("http://127.0.0.1:8765/api/state");
if (!response.ok) throw Error("Roche 보드 상태를 읽을 수 없습니다.");
const board = await response.json();
const root = process.argv[2] || join(homedir(), ".local", "share", "chessrogue", "queue");
const cards = new Map(board.cards.map((c) => [c.id, c]));
const queues = board.queues.map((q) => {
  if (!/^[a-z0-9_-]+$/.test(q.name)) throw Error("잘못된 큐 이름");
  return { ...q, items: JSON.parse(readFileSync(join(root, q.name + ".json"), "utf8")).tasks };
});
const metrics = await fetch("http://127.0.0.1:8765/api/metrics")
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null);
const dispatch = await fetch("http://127.0.0.1:8765/api/dispatch/status")
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null);
const directives = await fetch("http://127.0.0.1:8765/api/directives").then((r) => {
  if (!r.ok) throw Error("결정 원장 조회 실패");
  return r.json();
});
const graph = await fetch("http://127.0.0.1:8765/api/graph").then((r) => {
  if (!r.ok) throw Error("그래프 조회 실패");
  return r.json();
});
const db = openSnapshotWriter(profile.database);
db.exec(`BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS snapshot(at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS queues(name TEXT PRIMARY KEY,label TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY,code TEXT UNIQUE NOT NULL,queue TEXT REFERENCES queues,title TEXT,status TEXT,stage TEXT,priority INTEGER,agent TEXT,brief TEXT,note TEXT,result TEXT,blocked TEXT,canceled TEXT,archNote TEXT,mergeCondition TEXT,decisionRef TEXT,worktree TEXT);
CREATE TABLE IF NOT EXISTS merge_positions(ticket INTEGER PRIMARY KEY REFERENCES items,position INTEGER NOT NULL,state TEXT,slot INTEGER);
CREATE TABLE IF NOT EXISTS paths(ticket INTEGER REFERENCES items,path TEXT,PRIMARY KEY(ticket,path));
CREATE TABLE IF NOT EXISTS edges(ticket INTEGER REFERENCES items,target INTEGER REFERENCES items,kind TEXT,PRIMARY KEY(ticket,target,kind));
CREATE TABLE IF NOT EXISTS unresolved(ticket INTEGER REFERENCES items,code TEXT,kind TEXT,PRIMARY KEY(ticket,code,kind));
CREATE TABLE IF NOT EXISTS ticket_keys(code TEXT PRIMARY KEY,number INTEGER UNIQUE NOT NULL);
INSERT OR IGNORE INTO ticket_keys SELECT code,id FROM items;
CREATE TABLE IF NOT EXISTS closures(code TEXT PRIMARY KEY,at INTEGER NOT NULL);
CREATE TEMP TABLE previous AS SELECT code,stage FROM items;
DELETE FROM unresolved;DELETE FROM edges; DELETE FROM paths; DELETE FROM merge_positions; DELETE FROM items; DELETE FROM queues; DELETE FROM snapshot;`);
db.exec(
  "CREATE TABLE IF NOT EXISTS timings(tool TEXT,stage TEXT,n INTEGER,last REAL,median REAL,p90 REAL,PRIMARY KEY(tool,stage)); DELETE FROM timings",
);
saveDashboard(db, metrics);
saveGraph(db, graph);
const columns = db.prepare("PRAGMA table_info(timings)").all();
for (const [name, type] of [
  ["lastAt", "REAL"],
  ["phase", "TEXT"],
  ["host", "TEXT"],
]) {
  if (!columns.some((c) => c.name === name))
    db.exec(`ALTER TABLE timings ADD COLUMN ${name} ${type}`);
}
const record = db.prepare(
  "INSERT INTO timings(tool,stage,n,last,median,p90,lastAt,phase,host) VALUES(?,?,?,?,?,?,?,?,?)",
);
const hidden = new Set([
  "select",
  "remote_fallback",
  "vitest_compare",
  "vitest_plan",
  "wait slot",
  "tree_cache",
  "m1:fmt:check",
  "m1:lint",
  "m1:check",
  "m1:build",
  "m1:vitest+shuffle",
  "i591_local_merged",
  "vitest-shuffle",
]);
const mergeStages = ["rebase", "pr_create", "pr_merge"];
for (const { tool, stage, n, last, median, p90, last_at, host } of metrics?.stages || []) {
  if (
    tool &&
    stage &&
    Number.isInteger(n) &&
    n > 0 &&
    [last, median, p90].every((x) => Number.isFinite(x) && x >= 0)
  ) {
    const visible = tool === "train_gate" && last_at >= metrics.now - 86400 && !hidden.has(stage);
    const phase = visible ? (mergeStages.includes(stage) ? "MERGE" : "GATE") : null;
    record.run(
      tool,
      stage,
      n,
      last,
      median,
      p90,
      last_at ?? null,
      phase,
      phase === "GATE"
        ? (typeof host === "string" && host.trim()) || profile.stageHost(stage)
        : null,
    );
  }
}
const text = (v) =>
  Array.isArray(v)
    ? v.map(text).join("\n")
    : v && typeof v === "object"
      ? Object.values(v).map(text).join(" ")
      : String(v ?? "");
db.exec(`CREATE TABLE IF NOT EXISTS directives(code TEXT PRIMARY KEY,day TEXT,quote TEXT,summary TEXT,compressed INTEGER);
CREATE TABLE IF NOT EXISTS directive_links(code TEXT REFERENCES directives,kind TEXT,value TEXT,PRIMARY KEY(code,kind,value));
CREATE TABLE IF NOT EXISTS specification(markdown TEXT);
DELETE FROM directive_links;DELETE FROM directives;DELETE FROM specification;`);
const directive = db.prepare("INSERT INTO directives VALUES(?,?,?,?,?)");
const link = db.prepare("INSERT OR IGNORE INTO directive_links VALUES(?,?,?)");
for (const e of directives.entries) {
  if (!/^U-\d+$/.test(e.id)) throw Error("결정 번호 오류");
  directive.run(e.id, e.day, e.quote, e.summary, Number(e.compressed));
  for (const kind of ["scopes", "refs", "supersedes"])
    for (const value of e[kind]) link.run(e.id, kind, value);
}
const sp = directives.spec;
if (sp?.sections?.length)
  db.prepare("INSERT INTO specification VALUES(?)").run(
    [
      "# " + sp.title,
      sp.meta,
      ...sp.sections.flatMap((sec) => [
        "## " + sec.heading,
        ...sec.subsections.flatMap((sub) => [
          sub.heading ? "### " + sub.heading : "",
          ...sub.items.map((i) => "- " + i),
        ]),
      ]),
    ].join("\n"),
  );
console.log(directives.entries.length, "decisions", sp?.sections?.length, "sections");
const tasks = queues.flatMap((q) => q.items);
const ids = new Map(
  db
    .prepare("SELECT code,number FROM ticket_keys")
    .all()
    .map((k) => [k.code, k.number]),
);
let next = Math.max(0, ...ids.values());
const allocate = db.prepare("INSERT INTO ticket_keys VALUES(?,?)");
for (const t of tasks)
  if (!ids.has(t.id)) {
    ids.set(t.id, ++next);
    allocate.run(t.id, next);
  }
const byCode = new Map(tasks.map((t) => [t.id, t]));
const missing = new Set();
const unresolved = db.prepare("INSERT OR IGNORE INTO unresolved VALUES(?,?,?)");
const expectedEdges = new Set();
const insert = db.prepare("INSERT INTO items VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
const insertMerge = db.prepare("INSERT INTO merge_positions VALUES(?,?,?,?)");
for (const q of queues) {
  db.prepare("INSERT INTO queues VALUES(?,?)").run(q.name, q.label);
  for (const t of q.items) {
    const c = cards.get(t.id);
    insert.run(
      ids.get(t.id),
      t.id,
      q.name,
      text(t.title),
      t.status,
      c?.col || t.status,
      Number(t.priority ?? 9),
      ...[
        t.agent || t.assignee,
        t.brief,
        t.note,
        t.result,
        t.blocked_on,
        t.canceled_on,
        t.arch_note,
        t.merge_condition,
        t.decision_ref,
        t.worktree,
      ].map(text),
    );
    if (c?.col === "merging" && Number.isInteger(c.merge_rank))
      insertMerge.run(ids.get(t.id), c.merge_rank, c.gate_state ?? null, c.gate_slot ?? null);
  }
}
recordClosures(
  db,
  board.cards.filter((c) => c.merged_ts).map((c) => [c.id, c.merged_ts * 1000]),
  Date.now(),
);
const GATE_LOG_WINDOW = 10 * 60_000;
const repoFile = join(root, "../repo");
const logs = existsSync(repoFile)
  ? join(readFileSync(repoFile, "utf8").trim() + "-wt", "_logs")
  : undefined;
const gateLogs = logs && join(logs, "remote_gate");
function submittedAt(t) {
  const file = logs && join(logs, "dispatchd", `${t.id}.supervise.last/submit.log`);
  const at = file && statSync(file, { throwIfNoEntry: false })?.mtimeMs;
  const bounced = Date.parse(t.merge_failures?.at(-1)?.ts) || 0;
  return at > bounced ? Math.round(at) : undefined;
}
recordBounces(db, tasks, (code, at) => {
  const file = gateLogs && join(gateLogs, `pmg-${code}.log`);
  return file && existsSync(file) && Math.abs(statSync(file).mtimeMs - at) < GATE_LOG_WINDOW
    ? readFileSync(file, "utf8")
    : "";
});
recordStarts(
  db,
  {
    workers: (dispatch?.alive ? dispatch.workers : [])
      .filter((w) => w.mode === "work")
      .map((w) => [w.id, Date.parse(w.started_at)]),
    merges: [
      ...board.cards.filter((c) => c.gate_started_ts).map((c) => [c.id, c.gate_started_ts * 1000]),
      ...tasks.filter((t) => t.status === "merging").map((t) => [t.id, submittedAt(t)]),
    ],
  },
  Date.now(),
);
const path = db.prepare("INSERT OR IGNORE INTO paths VALUES(?,?)");
const edge = db.prepare("INSERT OR IGNORE INTO edges VALUES(?,?,?)");
for (const t of tasks) {
  for (const p of [t.writes || []].flat()) path.run(ids.get(t.id), text(p));
  for (const [kind, refs] of [
    ["dependency", t.depends_on],
    ["file", cards.get(t.id)?.file_deps],
  ]) {
    for (const ref of [refs || []].flat()) {
      const code = ref.id || ref;
      expectedEdges.add(JSON.stringify([t.id, code, kind]));
      if (byCode.has(code)) edge.run(ids.get(t.id), ids.get(code), kind);
      else {
        missing.add(code);
        unresolved.run(ids.get(t.id), String(code), kind);
      }
    }
  }
}
db.prepare("INSERT INTO snapshot VALUES(?)").run(Date.now());
const items = db.prepare("SELECT id,code,status FROM items").all();
if (
  items.length !== tasks.length ||
  items.some((i) => ids.get(i.code) !== i.id || byCode.get(i.code)?.status !== i.status)
)
  throw Error("티켓 검증 실패");
const links = db
  .prepare(
    "SELECT a.code AS source,b.code AS target,e.kind FROM edges e JOIN items a ON a.id=e.ticket JOIN items b ON b.id=e.target UNION ALL SELECT a.code,u.code,u.kind FROM unresolved u JOIN items a ON a.id=u.ticket",
  )
  .all();
if (
  links.length !== expectedEdges.size ||
  links.some((x) => !expectedEdges.has(JSON.stringify([x.source, x.target, x.kind]))) ||
  db.prepare("PRAGMA foreign_key_check").all().length
)
  throw Error("관계 검증 실패");
db.exec("COMMIT");
console.log("verified", links.length, "links");
console.log(
  tasks.length,
  "tickets",
  db.prepare("SELECT stage,count(*) AS n FROM items GROUP BY stage").all(),
  missing.size,
  "unresolved links",
);
db.close();
