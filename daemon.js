import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createHash } from "node:crypto";
import { config, stopGates } from "./gates.js";
import {
  workerLimit,
  setWorkerLimit,
  dir,
  roles,
  file,
  heartbeat,
  services,
  pause,
  paused,
} from "./services.js";
import { read, update } from "./store.js";
import { dispatch, merge, settleGates } from "./runner.js";
const [role, cmd = "status"] = process.argv.slice(2);
if (!roles.includes(role) && role !== "boardd") throw Error("dispatchd | merged");
mkdirSync(dir, { recursive: true });
const domain = "gui/" + process.getuid();
const label =
  "local.loafer." + createHash("sha256").update(dir).digest("hex").slice(0, 10) + "." + role;
const ctl = (...args) => execFileSync("launchctl", args, { stdio: "inherit" });
const escape = (s) =>
  String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const str = (s) => "<string>" + escape(s) + "</string>";
function start() {
  const env = { PATH: dirname(process.execPath) + ":" + process.env.PATH, LOAFER_RUNTIME: dir };
  for (const key of [
    "LOAFER_PORT",
    "LOAFER_DB",
    "LOAFER_WORKER",
    "BASE_BRANCH",
    "AUTO_MERGE",
    "MAX_WORKERS",
    "LOAFER_MQ_PARALLEL",
    "LOAFER_GATES",
  ])
    if (process.env[key]) env[key] = process.env[key];
  const plist = file(role, "plist");
  writeFileSync(
    plist,
    `<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>Label</key>${str(label)}
<key>ProgramArguments</key><array>${(role === "boardd" ? [process.execPath, resolve("server.js")] : [process.execPath, resolve("daemon.js"), role, "run"]).map(str).join("")}</array>
<key>WorkingDirectory</key>${str(process.cwd())}
<key>EnvironmentVariables</key><dict>${Object.entries(env)
      .map(([k, v]) => "<key>" + k + "</key>" + str(v))
      .join("")}</dict>
<key>KeepAlive</key><true/><key>ThrottleInterval</key><integer>10</integer>
<key>StandardOutPath</key>${str(file(role, "log"))}
<key>StandardErrorPath</key>${str(file(role, "log"))}
</dict></plist>`,
  );
  ctl("bootstrap", domain, plist);
}
function run(once) {
  const lock = new DatabaseSync(file(role, "lock"));
  lock.exec("BEGIN EXCLUSIVE");
  process.env.LOAFER_WORKER ||= resolve("worker.js");
  const info = {
    max: Number(process.env.MAX_WORKERS || 4),
    autoMerge: process.env.AUTO_MERGE !== "0",
    base: process.env.BASE_BRANCH || "main",
  };
  if (!Number.isInteger(info.max) || info.max < 1) throw Error("MAX_WORKERS must be positive");
  const report = () => heartbeat(role, info);
  if (role === "dispatchd") {
    const lost = read().tickets.filter((t) => t.managed && t.status === "running");
    if (lost.length)
      update((b) => {
        for (const t of b.tickets)
          if (t.managed && t.status === "running")
            Object.assign(t, {
              managed: false,
              status: "blocked",
              error: "자동 투입 중단 · 워크트리와 커밋 확인 필요",
            });
      });
  }
  async function tick() {
    report();
    if (paused(role)) return;
    try {
      if (role === "dispatchd") {
        info.max = workerLimit();
        if (process.env.LOAFER_WORKER === resolve("worker.js")) {
          try {
            execFileSync("git", ["rev-parse", "--verify", "refs/heads/" + info.base], {
              stdio: "ignore",
            });
            info.unavailable = "";
          } catch {
            info.unavailable = "기준 커밋 없음 · " + info.base + " 준비 필요";
          }
        }
        if (!info.unavailable) dispatch();
      } else {
        info.slots = config().slots;
        merge(() => !paused(role), report);
        if (once) {
          await settleGates();
          merge(() => !paused(role), report);
          await settleGates();
        }
      }
      info.lastRun = Date.now();
      info.error = "";
    } catch (e) {
      info.error = e.message;
      console.error(new Date(), e.message);
      if (once) process.exitCode = 1;
    }
    report();
  }
  console.log(new Date(), role, "started");
  process.on("exit", () => {
    heartbeat(role, { ...info, stopped: true });
    lock.close();
  });
  for (const sig of ["SIGTERM", "SIGINT"])
    process.on(sig, async () => {
      stopGates();
      await settleGates();
      process.exit(0);
    });
  tick();
  if (!once) setInterval(tick, 10000);
}
if (role === "boardd" && !["start", "stop", "log", "status"].includes(cmd))
  throw Error("start | stop | log | status");
switch (cmd) {
  case "limit":
    if (role !== "dispatchd") throw Error("dispatchd limit");
    setWorkerLimit(Number(process.argv[4]));
    break;
  case "start":
    start();
    break;
  case "stop":
    ctl("bootout", domain + "/" + label);
    break;
  case "status":
    if (role === "boardd") ctl("print", domain + "/" + label);
    else console.log(services()[role]);
    break;
  case "pause":
  case "resume":
    pause(role, cmd === "pause");
    break;
  case "log":
    console.log(readFileSync(file(role, "log"), "utf8").split("\n").slice(-60).join("\n"));
    break;
  case "run":
  case "once":
    run(cmd === "once");
    break;
  default:
    throw Error("start | stop | status | pause | resume | log | run | once");
}
