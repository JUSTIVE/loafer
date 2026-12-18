import { project as profile } from "./profiles/roche/project.js";
import { joinRoche, requestedLimit, summarizeDispatch } from "./roche-sync.js";
import { api } from "./graphql.js";
import { createServer } from "node:http";
import {
  openSync,
  closeSync,
  fstatSync,
  readSync,
  watch,
  readFileSync,
  existsSync,
  mkdirSync,
} from "node:fs";
import { dirname, basename, join, resolve, extname } from "node:path";
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { createGzip, gzip } from "node:zlib";
import { setImmediate as nextTurn } from "node:timers/promises";
import { setWorkerLimit, services, pause, dir } from "./services.js";
import { read, save } from "./store.js";
import { state, reason, fileDependencies } from "./model.js";
const port = Number(process.env.LOAFER_PORT || 4317);
const db = resolve(process.env.LOAFER_DB || ".loafer.db");
const clients = new Set();
const graph = api(snapshot, [profile]);
const compress = promisify(gzip);
function acceptsGzip(value = "") {
  const encodings = new Map(value.split(",").map((entry) => {
    const [name, ...params] = entry.trim().toLowerCase().split(";");
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    return [name, q ? Number(q.slice(2)) : 1];
  }));
  return (encodings.get("gzip") ?? encodings.get("*") ?? 0) > 0;
}
async function sendPayload(req, res, payload) {
  if (Buffer.byteLength(payload) < 1024) return res.end(payload);
  res.setHeader("Vary", "Accept-Encoding");
  if (!acceptsGzip(req.headers["accept-encoding"])) return res.end(payload);
  const compressed = await compress(payload, { level: 4 });
  res.setHeader("Content-Encoding", "gzip");
  return res.end(compressed);
}
async function sendIncremental(req, res, { initialResult, subsequentResults }) {
  res.setHeader("Content-Type", "application/jsonl; charset=utf-8");
  res.setHeader("X-Accel-Buffering", "no");
  res.setHeader("Vary", "Accept-Encoding");
  const closed = new Promise((resolve) => res.once("close", resolve));
  const gz = acceptsGzip(req.headers["accept-encoding"]) ? createGzip({ level: 4 }) : null;
  if (gz) {
    res.setHeader("Content-Encoding", "gzip");
    gz.pipe(res);
  }
  async function send(payload) {
    const line = JSON.stringify(payload) + "\n";
    const flushed = new Promise((resolve) => {
      if (!gz) return res.write(line, resolve);
      gz.write(line);
      gz.flush(resolve);
    });
    await Promise.race([flushed, closed]);
    // Deferred fields run synchronously, so let the previous chunk reach the socket first.
    await nextTurn();
  }
  await send(initialResult);
  for await (const payload of subsequentResults) {
    if (res.destroyed) break;
    await send(payload);
  }
  if (res.destroyed) gz?.destroy();
  else (gz ?? res).end();
}
const run = promisify(execFile);
const rocheProfile = join(homedir(), ".local/share/loafer/projects/roche/profile.sh");
const tailnetHost = existsSync(".loafer-tailnet-host")
  ? readFileSync(".loafer-tailnet-host", "utf8").trim()
  : "";
function snapshot() {
  const b = read();
  const machines = services(),
    d = machines.dispatchd;
  const busy = b.tickets.filter((t) => t.managed && t.status === "running").length;
  return JSON.stringify({
    ...b,
    services: machines,
    spec: existsSync("docs/feedback/spec.md") ? readFileSync("docs/feedback/spec.md", "utf8") : "",
    tickets: b.tickets.map((t) => ({
      ...t,
      column: state(t, b.tickets),
      fileDeps: t.status === "queued" ? fileDependencies(t, b.tickets) : [],
      wait:
        t.status === "queued"
          ? reason(t, b.tickets) ||
            [
              !t.auto && "자동 투입 꺼짐",
              !t.paths.trim() && "작업 경로 없음",
              t.auto &&
                (!d.online
                  ? "데몬 오프라인"
                  : d.paused
                    ? "자동 투입 일시정지"
                    : d.unavailable || d.error || (busy >= d.max ? "워커 한도 도달" : "")),
            ]
              .filter(Boolean)
              .join(" · ")
          : "",
    })),
  });
}
let last = "",
  timer;
function broadcast() {
  if (!clients.size) return;
  const next = snapshot();
  if (next === last) return;
  last = next;
  for (const res of clients) {
    if (res.writableLength > 4000000) res.destroy();
    else res.write("data: " + res.payload(next) + "\n\n");
  }
}
function schedule() {
  clearTimeout(timer);
  timer = setTimeout(broadcast, 40);
}
mkdirSync(dir, { recursive: true });
watch(dirname(db), (_, name) => {
  if (!name || name.startsWith(basename(db))) schedule();
});
watch(dir, schedule);
if (existsSync("docs/feedback")) watch("docs/feedback", schedule);
setInterval(() => {
  broadcast();
  for (const res of clients) res.write(": keepalive\n\n");
}, 15000);
const server = createServer(async (req, res) => {
  try {
    const url = req.url.startsWith("/?") ? "/" : req.url;
    const remote = !!tailnetHost && req.headers.host === tailnetHost;
    if (!remote && !/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host || ""))
      throw Error("Host");
    if (req.method === "GET" && url === profile.events) return joinRoche(res);
    if (
      req.method === "POST" &&
      ["/api/roche/dispatch/pause", "/api/roche/dispatch/limit"].includes(url)
    ) {
      const origin = (remote ? "https://" : "http://") + req.headers.host;
      if (req.headers.origin !== origin || req.headers["content-type"] !== "application/json")
        throw Error("잘못된 요청");
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 128) throw Error("요청 크기 초과");
      }
      const { paused, max } = JSON.parse(raw);
      if (url.endsWith("/limit")) {
        if (!Number.isInteger(max) || max < 1 || max > 64)
          throw Error("워커 수는 1~64 사이여야 합니다");
        await run(rocheProfile, ["limit", String(max)], { timeout: 3000 });
        res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        return res.end(JSON.stringify({ max }));
      }
      if (typeof paused !== "boolean") throw Error("일시정지 값이 필요합니다");
      const upstream = await fetch("http://127.0.0.1:8765/api/dispatch/pause", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paused }),
        signal: AbortSignal.timeout(3000),
      });
      if (!upstream.ok) throw Error("자동 투입 상태를 변경하지 못했습니다");
      const status = summarizeDispatch({ ...(await upstream.json()), ...requestedLimit() });
      if (!status) throw Error("자동 투입 상태를 확인하지 못했습니다");
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify(status));
    }
    if (req.method === "GET" && url.startsWith("/api/roche/log?")) {
      const id = new URL(url, "http://localhost").searchParams.get("id");
      if (!id || !/^[A-Z]+-\d+[a-z]*$/.test(id)) throw Error("잘못된 티켓 번호");
      const upstream = await fetch("http://127.0.0.1:8765/api/dispatch/log?id=" + id, {
        signal: AbortSignal.timeout(3000),
      });
      if (!upstream.ok) {
        res.writeHead(upstream.status === 404 ? 404 : 502);
        return res.end();
      }
      const { text } = await upstream.json();
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      return res.end(text || "(빈 로그)");
    }
    if (req.method === "GET" && ["/api/roche/progress", "/api/roche/pyexit"].includes(url)) {
      const signal = AbortSignal.timeout(10000);
      const upstream = await fetch("http://127.0.0.1:8765/api/" + url.split("/").at(-1), {
        signal,
      });
      if (!upstream.ok) throw Error("로체 보고서를 불러오지 못했습니다");
      const report = await upstream.json();
      if (url === "/api/roche/progress") {
        const state = await fetch("http://127.0.0.1:8765/api/state", { signal });
        if (state.ok) report.commits = (await state.json()).commits;
      }
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      return res.end(JSON.stringify(report));
    }
    if (
      remote &&
      url.startsWith("/api/") &&
      url !== "/api/graphql" &&
      !url.startsWith("/api/graphql?")
    )
      throw Error("읽기 전용");
    res.setHeader("Cache-Control", "no-store");
    if (req.method === "GET" && (url === "/api/events" || url.startsWith("/api/graphql?"))) {
      res.payload =
        url === "/api/events"
          ? (data) => data
          : graph.stream(new URL(url, "http://localhost").searchParams.get("query"));
      res.writeHead(200, {
        "Content-Type": "text/event-stream; charset=utf-8",
        "X-Accel-Buffering": "no",
      });
      res.write("retry: 1500\ndata: " + res.payload(snapshot()) + "\n\n");
      clients.add(res);
      res.on("close", () => clients.delete(res));
      return;
    }
    res.setHeader("Content-Type", "application/json");
    if (req.method === "GET" && /^\/api\/log\/[0-9]+$/.test(url)) {
      const id = Number(url.split("/").at(-1));
      const logs = ["worker", "gate"].map((name) => {
        const path = resolve(dir, name + "-" + id + ".log");
        if (!existsSync(path)) return "";
        const fd = openSync(path, "r");
        try {
          const size = fstatSync(fd).size,
            buf = Buffer.alloc(Math.min(size, 32768));
          readSync(fd, buf, 0, buf.length, size - buf.length);
          return name + "\n" + buf.toString("utf8");
        } finally {
          closeSync(fd);
        }
      });
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.end(logs.filter(Boolean).join("\n") || "실행 로그가 없습니다.");
    }
    if (url === "/api/board" || url === "/api/graphql") {
      if (url === "/api/board" && req.method === "GET") return res.end(snapshot());
      if (
        req.method !== "POST" ||
        req.headers["content-type"] !== "application/json" ||
        new URL(req.headers.origin).host !== req.headers.host
      )
        throw Error("잘못된 요청");
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 1000000) throw Error("요청 크기 초과");
      }
      const body = JSON.parse(raw);
      if (url === "/api/graphql") {
        const result = graph.request(body, remote);
        if ("initialResult" in result) await sendIncremental(req, res, result);
        else await sendPayload(req, res, JSON.stringify(result));
      } else if (body.service === "dispatchd" && "max" in body) {
        setWorkerLimit(body.max);
        res.end(JSON.stringify(services()));
      } else if (body.service && typeof body.paused === "boolean") {
        pause(body.service, body.paused);
        res.end(JSON.stringify(services()));
      } else {
        if (!Number.isInteger(body.rev)) throw Error("버전 필요");
        save(body);
        res.end(snapshot());
      }
      broadcast();
      return;
    }
    const path = url === "/" ? "dist/index.html" : "dist" + url;
    if (
      req.method === "GET" &&
      (url === "/" || /^\/(assets\/[\w.-]+|stylex.css)$/.test(url)) &&
      existsSync(path)
    ) {
      res.setHeader(
        "Content-Type",
        {
          ".svg": "image/svg+xml",
          ".html": "text/html; charset=utf-8",
          ".css": "text/css",
          ".js": "text/javascript",
        }[extname(path)] || "application/octet-stream",
      );
      if (/^\/assets\/[\w.-]+-[\w-]{8}\.(js|css)$/.test(url))
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return await sendPayload(req, res, readFileSync(path));
    }
    res.writeHead(404);
    res.end();
  } catch (e) {
    if (res.headersSent) return res.destroy();
    res.statusCode = 400;
    res.end(JSON.stringify({ error: e.message }));
  }
}).listen(port, "127.0.0.1", () => console.log("Loafer http://127.0.0.1:" + server.address().port));
