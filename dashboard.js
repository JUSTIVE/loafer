export function saveDashboard(db, m) {
  if (!m || m.error) throw Error("Roche 지표 조회 실패로 스냅샷 갱신을 중단했습니다.");
  db.exec(`
 CREATE TABLE IF NOT EXISTS throughput(at REAL, merged INTEGER, failures INTEGER, peak INTEGER, PRIMARY KEY(at));
 CREATE TABLE IF NOT EXISTS hourly_items(at REAL REFERENCES throughput,code TEXT,outcome TEXT);
 CREATE TABLE IF NOT EXISTS timeline(code TEXT,attempts INTEGER,result TEXT,reason TEXT,gateStart REAL,gateEnd REAL,waitStart REAL,waitEnd REAL,mergeStart REAL,mergeEnd REAL);
 CREATE TABLE IF NOT EXISTS queue_stats(name TEXT PRIMARY KEY,day INTEGER,week INTEGER,median REAL,p90 REAL,failed INTEGER,attempts INTEGER);
 CREATE TABLE IF NOT EXISTS failure_stats(kind TEXT,name TEXT,n INTEGER,PRIMARY KEY(kind,name));
 CREATE TABLE IF NOT EXISTS retry_stats(code TEXT PRIMARY KEY,attempts INTEGER,failed INTEGER,merges INTEGER);
 CREATE TABLE IF NOT EXISTS slow_items(code TEXT,kind TEXT,age REAL);
 CREATE TABLE IF NOT EXISTS dashboard(at REAL PRIMARY KEY,goal INTEGER,hour INTEGER,day INTEGER,waitMedian REAL,waitP90 REAL,gateAttempts INTEGER,gateFailed INTEGER,mergeAttempts INTEGER,mergeFailed INTEGER);
 DELETE FROM hourly_items;DELETE FROM throughput;DELETE FROM timeline;DELETE FROM queue_stats;DELETE FROM failure_stats;DELETE FROM retry_stats;DELETE FROM slow_items;DELETE FROM dashboard;`);
  const f = m.failures;
  db.prepare("INSERT INTO dashboard VALUES(?,?,?,?,?,?,?,?,?,?)").run(
    m.now,
    m.merge_goal_per_hour,
    m.merged_1h,
    m.merged_24h,
    m.wait.median,
    m.wait.p90,
    f.gate_attempts,
    f.gate_failed,
    f.merge_attempts,
    f.merge_failed,
  );
  const peaks = new Map(m.concurrency.map((x) => [x.t, x.max]));
  const hour = db.prepare("INSERT INTO throughput VALUES(?,?,?,?)");
  const item = db.prepare("INSERT INTO hourly_items VALUES(?,?,?)");
  for (const h of m.hourly_7d) {
    hour.run(h.t, h.n, h.fails.length, peaks.get(h.t) ?? null);
    for (const x of h.items) item.run(h.t, x.id, "merged");
    for (const x of h.fails) item.run(h.t, x.id, "failed");
  }
  const segment = db.prepare("INSERT INTO timeline VALUES(?,?,?,?,?,?,?,?,?,?)");
  for (const t of m.timeline)
    segment.run(
      t.id,
      t.attempts,
      t.result,
      t.reason ?? null,
      ...[t.gate, t.wait, t.merge].flatMap((span) => span ?? [null, null]),
    );
  const queue = db.prepare("INSERT INTO queue_stats VALUES(?,?,?,?,?,?,?)");
  for (const q of m.by_queue)
    queue.run(q.queue, q.merged_24h, q.merged_7d, q.lead_median, q.lead_p90, q.gate_fail, q.gate_n);
  const failure = db.prepare("INSERT INTO failure_stats VALUES(?,?,?)");
  for (const x of f.reasons_7d) failure.run("reason", x.reason, x.n);
  for (const x of f.top_stages) failure.run("stage", x.tool + " · " + x.stage, x.n);
  for (const x of m.retries)
    db.prepare("INSERT INTO retry_stats VALUES(?,?,?,?)").run(x.id, x.gate, x.gate_fail, x.merge);
  const slow = db.prepare("INSERT INTO slow_items VALUES(?,?,?)");
  for (const x of m.slow.waiting) slow.run(x.id, "waiting", x.wait);
  for (const x of m.slow.open) slow.run(x.id, x.kind, x.age);
}
export function readDashboard(db) {
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='dashboard'").get()) return null;
  const rows = (sql) => db.prepare("SELECT * FROM " + sql).all();
  const hours = rows("throughput ORDER BY at").map((h) => ({
    ...h,
    mergedCodes: [],
    failedCodes: [],
  }));
  const index = new Map(hours.map((h) => [h.at, h]));
  for (const x of rows("hourly_items")) index.get(x.at)[x.outcome + "Codes"].push(x.code);
  return {
    ...rows("dashboard")[0],
    hours,
    timeline: rows("timeline ORDER BY gateStart"),
    queues: rows("queue_stats ORDER BY week DESC"),
    failures: rows("failure_stats ORDER BY n DESC"),
    retries: rows("retry_stats ORDER BY failed DESC"),
    slow: rows("slow_items ORDER BY age DESC"),
  };
}
