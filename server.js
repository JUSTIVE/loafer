import { project as profile } from "./profiles/roche/project.js";
import { joinRoche } from "./roche-sync.js";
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
import { dirname, basename, resolve, extname } from "node:path";
import { setWorkerLimit, services, pause, dir } from "./services.js";
import { read, save } from "./store.js";
import { state, reason, fileDependencies } from "./model.js";
const port = Number(process.env.LOAFER_PORT || 4317);
const db = resolve(process.env.LOAFER_DB || ".loafer.db");
const clients = new Set();
const graph = api(snapshot, [profile]);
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
        res.end(JSON.stringify(graph.request(body, remote)));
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
      return res.end(readFileSync(path));
    }
    res.writeHead(404);
    res.end();
  } catch (e) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: e.message }));
  }
}).listen(port, "127.0.0.1", () => console.log("Loafer http://127.0.0.1:" + server.address().port));
