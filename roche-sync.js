import { execFile } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const clients = new Set();
const root = join(homedir(), ".local/share/loafer/projects/roche/queue");
let updating = false,
  signature = "",
  last = 0,
  online = false;
let checkingDispatch = false,
  dispatchEvent = "";

export function summarizeDispatch({ alive, paused, max_workers, workers }) {
  if (
    typeof alive !== "boolean" ||
    typeof paused !== "boolean" ||
    !Number.isInteger(max_workers) ||
    max_workers < 1 ||
    !Array.isArray(workers)
  )
    return null;
  const active = alive ? workers : [];
  const triage = active.filter((worker) => worker.mode === "triage").length;
  return { alive, paused, max: max_workers, work: active.length - triage, triage };
}

export function requestedLimit() {
  try {
    const repo = readFileSync(join(root, "../repo"), "utf8").trim();
    const max = Number(readFileSync(join(repo + "-wt", "_locks/loafer.limit"), "utf8"));
    return Number.isInteger(max) && max >= 1 && max <= 64 ? { max_workers: max } : {};
  } catch {
    return {};
  }
}
async function refreshDispatch() {
  if (checkingDispatch || !clients.size) return;
  checkingDispatch = true;
  let status = null;
  try {
    const response = await fetch("http://127.0.0.1:8765/api/dispatch/status", {
      signal: AbortSignal.timeout(2000),
    });
    if (response.ok) status = summarizeDispatch({ ...(await response.json()), ...requestedLimit() });
  } catch {
    status = null;
  } finally {
    checkingDispatch = false;
  }
  const event = "event: dispatch\ndata: " + JSON.stringify(status) + "\n\n";
  if (event === dispatchEvent) return;
  dispatchEvent = event;
  for (const res of clients) res.write(event);
}
function emit(res) {
  res.write("data: " + JSON.stringify({ at: last, online }) + "\n\n");
}
async function refresh() {
  if (updating || !clients.size) return;
  updating = true;
  try {
    const response = await fetch("http://127.0.0.1:8765/api/state", {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw Error("Roche API");
    const { cards, queues, queue_mtime, page_version } = await response.json();
    const key = JSON.stringify([
      queue_mtime,
      page_version,
      ...queues.map((q) => statSync(join(root, q.name + ".json")).mtimeMs),
      cards.filter((c) => c.col === "merging").map((c) => [
        c.id, c.merge_rank, c.gate_state, c.gate_slot,
      ]),
    ]);
    if (online && key === signature && Date.now() - last < 60000) return;
    await new Promise((resolve, reject) =>
      execFile(
        process.execPath,
        [fileURLToPath(new URL("./import-roche.js", import.meta.url)), root],
        { timeout: 30000 },
        (err) => (err ? reject(err) : resolve()),
      ),
    );
    signature = key;
    last = Date.now();
    online = true;
  } catch (e) {
    if (online || !last) console.error("Roche 동기화 실패", e.code || e.name);
    online = false;
  } finally {
    updating = false;
  }
  for (const res of clients) emit(res);
}
export function joinRoche(res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-store",
    "X-Accel-Buffering": "no",
  });
  res.write("retry: 3000\n\n");
  if (!existsSync(root)) {
    res.end('data: {"snapshot":true}\n\n');
    return;
  }
  clients.add(res);
  res.on("close", () => {
    clients.delete(res);
    if (!clients.size) dispatchEvent = "";
  });
  if (last) emit(res);
  if (dispatchEvent) res.write(dispatchEvent);
  refreshDispatch();
  refresh();
}
setInterval(refresh, 1000).unref();
setInterval(refreshDispatch, 1000).unref();
setInterval(() => {
  for (const res of clients) res.write(": keepalive\n\n");
}, 15000).unref();
