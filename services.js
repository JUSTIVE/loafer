import { existsSync, readFileSync, writeFileSync, renameSync, rmSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
export const roles = ["dispatchd", "merged"];
export const dir = resolve(process.env.LOAFER_RUNTIME || ".loafer-services");
export function file(role, ext) {
  if (!roles.includes(role) && role !== "boardd") throw Error("잘못된 서비스");
  return resolve(dir, role + "." + ext);
}
export function pause(role, value) {
  if (!roles.includes(role)) throw Error("잘못된 서비스");
  mkdirSync(dir, { recursive: true });
  if (value) writeFileSync(file(role, "paused"), "");
  else rmSync(file(role, "paused"), { force: true });
}
export const paused = (role) => existsSync(file(role, "paused"));
export function heartbeat(role, data) {
  const temp = file(role, "tmp");
  writeFileSync(temp, JSON.stringify({ ...data, pid: process.pid, at: Date.now() }));
  renameSync(temp, file(role, "json"));
}
export function services() {
  return Object.fromEntries(
    roles.map((role) => {
      let data = {};
      try {
        data = JSON.parse(readFileSync(file(role, "json"), "utf8"));
      } catch {}
      if (role === "dispatchd") data.max = workerLimit(data.max);
      return [
        role,
        { ...data, online: !data.stopped && Date.now() - data.at < 35000, paused: paused(role) },
      ];
    }),
  );
}
export function workerLimit(fallback = Number(process.env.MAX_WORKERS || 4)) {
  const path = file("dispatchd", "limit");
  return existsSync(path) ? Number(readFileSync(path, "utf8")) : fallback;
}
export function setWorkerLimit(n) {
  if (!Number.isSafeInteger(n) || n < 1) throw Error("동시 투입 한도는 1 이상의 정수입니다");
  mkdirSync(dir, { recursive: true });
  const target = file("dispatchd", "limit"),
    tmp = target + "." + process.pid;
  writeFileSync(tmp, String(n));
  renameSync(tmp, target);
}
