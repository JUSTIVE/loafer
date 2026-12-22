import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { readDashboard } from "./dashboard.js";
import { readGraph } from "./dependencyGraph.js";
import { timing } from "./timings.js";

const SELECT_ITEMS =
  "SELECT items.*,queues.label AS area FROM items JOIN queues ON queues.name=items.queue ";
const ARCHIVED = "items.stage IN ('done','canceled')";

export function openSnapshotWriter(file) {
  const db = new DatabaseSync(file, { timeout: 5000 });
  db.exec("PRAGMA journal_mode=WAL;PRAGMA foreign_keys=ON");
  return db;
}

export function recordClosures(db, merges, now) {
  const merged = db.prepare("INSERT OR REPLACE INTO closures VALUES(?,?)");
  for (const [code, at] of merges) merged.run(code, at);
  db.prepare(
    `INSERT OR IGNORE INTO closures SELECT items.code,? FROM items JOIN previous USING(code) WHERE ${ARCHIVED} AND previous.stage NOT IN ('done','canceled')`,
  ).run(now);
  db.exec(`DELETE FROM closures WHERE code NOT IN (SELECT code FROM items WHERE ${ARCHIVED})`);
}

const list = (value) => [value || []].flat().map((ref) => ref.id || ref);

export function boardStage(task, card) {
  if (task.status === "blocked" && list(task.wait_for).length) return "queued";
  return card?.col || task.status;
}

export const prerequisites = (task) => [
  ...new Set([...list(task.depends_on), ...(task.status === "blocked" ? list(task.wait_for) : [])]),
];

const plain = (text) => text.replace(/\x1b\[[0-9;]*m/g, "");

export function bounceReason(reason) {
  return plain(String(reason ?? ""))
    .replace(/^daemon: /, "")
    .replace(/^train-gate rc=\d+: /, "")
    .replace(/[⎯─-]{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function failedTests(log) {
  const names = plain(log)
    .split("\n")
    .map((line) => line.match(/^\s*FAIL\s+(?:\|?\w+\|?\s+)?(\S+\.test\.tsx?.*)$/)?.[1].trim())
    .filter(Boolean);
  return [...new Set(names)].slice(0, 5);
}

export function recordBounces(db, tasks, gateLog) {
  db.exec(
    "CREATE TABLE IF NOT EXISTS bounces(code TEXT,at INTEGER,reason TEXT NOT NULL,PRIMARY KEY(code,at))",
  );
  const known = db.prepare("SELECT 1 FROM bounces WHERE code=? AND at=?");
  const insert = db.prepare("INSERT INTO bounces VALUES(?,?,?)");
  for (const { id, merge_failures = [] } of tasks)
    for (const [i, { ts, reason }] of merge_failures.entries()) {
      const at = Date.parse(ts);
      if (!Number.isFinite(at) || known.get(id, at)) continue;
      const latest = i === merge_failures.length - 1;
      const tests = latest ? failedTests(gateLog(id, at)) : [];
      insert.run(id, at, [bounceReason(reason), ...tests].filter(Boolean).join("\n"));
    }
}

export function recordStarts(db, { workers, pinned }, now) {
  db.exec("CREATE TABLE IF NOT EXISTS starts(code TEXT PRIMARY KEY,at INTEGER NOT NULL)");
  db.prepare(
    "INSERT OR REPLACE INTO starts SELECT items.code,? FROM items JOIN previous USING(code) WHERE items.stage IN ('running','merging') AND previous.stage<>items.stage",
  ).run(now);
  const worker = db.prepare(
    "INSERT OR REPLACE INTO starts SELECT code,? FROM items WHERE code=? AND stage='running'",
  );
  for (const [code, at] of workers) if (Number.isFinite(at)) worker.run(at, code);
  db.prepare(
    "DELETE FROM starts WHERE code IN (SELECT code FROM items WHERE stage='merging') AND code NOT IN (SELECT value FROM json_each(?))",
  ).run(JSON.stringify(pinned.map(([code]) => code)));
  const merge = db.prepare(
    "INSERT INTO starts SELECT code,? FROM items WHERE code=? AND stage='merging' ON CONFLICT(code) DO UPDATE SET at=min(at,excluded.at)",
  );
  for (const [code, at] of pinned) merge.run(Number.isFinite(at) ? at : now, code);
  db.exec(
    "DELETE FROM starts WHERE code NOT IN (SELECT code FROM items WHERE stage IN ('running','merging'))",
  );
}

export function openSnapshots() {
  const opened = new Map();
  return {
    open(file) {
      if (!existsSync(file)) throw Error("프로젝트 스냅샷 없음");
      if (!opened.has(file)) {
        const db = new DatabaseSync(file, { readOnly: true, timeout: 1000 });
        opened.set(file, db);
        db.exec("BEGIN");
      }
      return opened.get(file);
    },
    close() {
      for (const db of opened.values()) db.close();
    },
  };
}

function lazy(read) {
  let value;
  return () => (value ??= read());
}
const hasTable = (db, name) =>
  !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name);

function phase(t, startedAt) {
  switch (t.stage) {
    case "done":
      return { __typename: "Completed", result: t.result };
    case "blocked":
      return { __typename: "Blocked", reason: t.blocked };
    case "canceled":
      return { __typename: "Canceled", reason: t.canceled };
    default:
      return { __typename: "ImportedActive", stage: t.stage, startedAt };
  }
}

function ticketReader(db, key) {
  const loaded = new Map();
  const mergePositions = lazy(
    () =>
      new Map(
        hasTable(db, "merge_positions")
          ? db.prepare("SELECT * FROM merge_positions").all().map((row) => [row.ticket, row])
          : [],
      ),
  );
  const closures = lazy(
    () =>
      new Map(
        hasTable(db, "closures")
          ? db.prepare("SELECT code,at FROM closures").all().map(({ code, at }) => [code, at])
          : [],
      ),
  );
  const starts = lazy(
    () =>
      new Map(
        hasTable(db, "starts")
          ? db.prepare("SELECT code,at FROM starts").all().map(({ code, at }) => [code, at])
          : [],
      ),
  );
  function select(clause, ...params) {
    const rows = db.prepare(SELECT_ITEMS + clause).all(...params);
    const batch = rows.filter((row) => !loaded.has(row.id)).map((row) => row.id);
    const collect = (sql) => {
      const byTicket = new Map(batch.map((id) => [id, []]));
      for (const row of db
        .prepare(sql + " WHERE ticket IN (SELECT value FROM json_each(?)) ORDER BY rowid")
        .iterate(JSON.stringify(batch)))
        byTicket.get(row.ticket).push(row);
      return byTicket;
    };
    const paths = lazy(() => collect("SELECT ticket,path FROM paths"));
    const edges = lazy(() => {
      const links = collect("SELECT ticket,target,kind FROM edges");
      const targets = new Set([...links.values()].flat().map((edge) => edge.target));
      byIds([...targets].filter((id) => !loaded.has(id)));
      return links;
    });
    const related = (id, file) =>
      edges()
        .get(id)
        .filter((edge) => (edge.kind === "file") === file)
        .map((edge) => loaded.get(edge.target))
        .filter(Boolean);
    for (const row of rows) {
      if (loaded.has(row.id)) continue;
      const ownPaths = () => paths().get(row.id).map((entry) => entry.path);
      loaded.set(row.id, {
        ...row,
        __typename: "ImportedTicket",
        id: key + ":" + row.code,
        number: row.id,
        importedPhase: phase(row, () => starts().get(row.code)),
        briefPreview: row.brief?.slice(0, 240),
        bounces: () =>
          hasTable(db, "bounces")
            ? db.prepare("SELECT at,reason FROM bounces WHERE code=? ORDER BY at DESC").all(row.code)
            : [],
        closedAt: () => closures().get(row.code),
        mergePosition: () => mergePositions().get(row.id),
        paths: ownPaths,
        pathSummary: () => ({ first: ownPaths()[0], count: ownPaths().length }),
        dependencies: () => related(row.id, false),
        fileDependencies: () => related(row.id, true),
      });
    }
    return rows.map((row) => loaded.get(row.id));
  }
  const byIds = (ids) =>
    ids.length
      ? select("WHERE items.id IN (SELECT value FROM json_each(?))", JSON.stringify(ids))
      : [];
  return select;
}

const encodeCursor = (number) => Buffer.from(String(number)).toString("base64url");
function decodeCursor(after) {
  const number = Number(Buffer.from(after, "base64url").toString());
  if (!Number.isSafeInteger(number) || number < 1) throw Error("잘못된 이력 커서");
  return number;
}
function ticketHistory(db, select, { first, after }) {
  if (first < 1 || first > 600) throw Error("이력 페이지 크기 오류");
  const before = after == null ? Number.MAX_SAFE_INTEGER : decodeCursor(after);
  const nodes = select(
    `WHERE ${ARCHIVED} AND items.id < ? ORDER BY items.id DESC LIMIT ?`,
    before,
    first + 1,
  );
  const edges = nodes
    .slice(0, first)
    .map((node) => ({ node, cursor: encodeCursor(node.number) }));
  return {
    edges,
    totalCount: () => db.prepare(`SELECT count(*) AS n FROM items WHERE ${ARCHIVED}`).get().n,
    pageInfo: {
      startCursor: edges[0]?.cursor,
      endCursor: edges.at(-1)?.cursor,
      hasPreviousPage: after != null,
      hasNextPage: nodes.length > first,
    },
  };
}

function readLedger(db) {
  if (!hasTable(db, "directives")) return [];
  const ledger = new Map();
  for (const entry of db
    .prepare("SELECT * FROM directives ORDER BY CAST(substr(code,3) AS INTEGER)")
    .iterate())
    ledger.set(entry.code, {
      ...entry,
      compressed: !!entry.compressed,
      scopes: [],
      refs: [],
      supersedes: [],
    });
  for (const row of db.prepare("SELECT * FROM directive_links").iterate())
    ledger.get(row.code)[row.kind].push(row.value);
  return [...ledger.values()];
}

export function importedProject({ key, name, database }, { open }) {
  const db = open(database);
  const select = ticketReader(db, key);
  return {
    __typename: "Project",
    id: key,
    name,
    rev: 0,
    menus: [],
    importedAt: () => db.prepare("SELECT at FROM snapshot").get().at,
    ledger: () => readLedger(db),
    spec: () =>
      hasTable(db, "specification")
        ? db.prepare("SELECT markdown FROM specification").get()?.markdown
        : null,
    dashboard: () => readDashboard(db),
    graph: () => readGraph(db),
    timings: () =>
      hasTable(db, "timings")
        ? db.prepare("SELECT * FROM timings ORDER BY rowid").all().map(timing)
        : [],
    tickets: () => select("ORDER BY items.id"),
    boardTickets: () => select(`WHERE NOT ${ARCHIVED} ORDER BY items.id`),
    ticketHistory: (args) => ticketHistory(db, select, args),
    ticket: (code) => select("WHERE items.code = ?", code)[0] ?? null,
  };
}

export const ticketPriority = (value) => {
  if (value === "px") return -100;
  return Number.isSafeInteger(value) ? value : 9;
};
