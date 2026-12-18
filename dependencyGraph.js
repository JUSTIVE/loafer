export function saveGraph(db, graph) {
  db.exec(`CREATE TABLE IF NOT EXISTS graph_nodes(code TEXT PRIMARY KEY,layer INTEGER NOT NULL,ready INTEGER NOT NULL,frontier INTEGER,ghost TEXT);
 CREATE TABLE IF NOT EXISTS graph_reasons(code TEXT REFERENCES graph_nodes,reason TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS graph_edges(source TEXT REFERENCES graph_nodes,target TEXT REFERENCES graph_nodes,kind TEXT,PRIMARY KEY(source,target,kind));
 DELETE FROM graph_edges;DELETE FROM graph_reasons;DELETE FROM graph_nodes;`);
  const node = db.prepare("INSERT INTO graph_nodes VALUES(?,?,?,?,?)");
  const reason = db.prepare("INSERT INTO graph_reasons VALUES(?,?)");
  const edge = db.prepare("INSERT OR IGNORE INTO graph_edges VALUES(?,?,?)");
  const frontier = new Map(graph.frontier.map((x, i) => [x.id, { ...x, index: i }]));
  const ghosts = new Map(graph.ghosts.map((g) => [g.id, g.reason]));
  for (const n of graph.nodes) {
    const f = frontier.get(n.id);
    node.run(
      n.id,
      n.layer,
      Number(f?.ready ?? n.ready),
      f?.index ?? null,
      ghosts.get(n.id) ?? null,
    );
    for (const why of f?.why ?? []) reason.run(n.id, why);
  }
  for (const [a, b] of graph.edges) edge.run(a, b, "DEPENDENCY");
  for (const [a, b] of graph.file_edges) edge.run(a, b, "FILE");
}
export function readGraph(db) {
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name='graph_nodes'").get()) return null;
  const nodes = db
    .prepare("SELECT * FROM graph_nodes ORDER BY rowid")
    .all()
    .map((n) => ({ ...n, ready: !!n.ready, reasons: [] }));
  const lookup = new Map(nodes.map((n) => [n.code, n]));
  for (const r of db.prepare("SELECT * FROM graph_reasons").iterate())
    lookup.get(r.code).reasons.push(r.reason);
  return { nodes, edges: db.prepare("SELECT * FROM graph_edges").all() };
}
