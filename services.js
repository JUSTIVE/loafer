import {db} from "./database.js"
import { resolve } from "node:path";
export const roles = ["dispatchd", "merged"];
export const dir = resolve(process.env.LOAFER_RUNTIME || ".loafer-services");
export function file(role, ext) {
  if (!roles.includes(role) && role !== "boardd") throw Error("잘못된 서비스");
  return resolve(dir, role + "." + ext);
}
export function pause(role,value){
 if(!roles.includes(role))throw Error("잘못된 서비스")
 db.prepare("UPDATE service_settings SET paused=? WHERE role=?").run(+value,role)
}
export const paused=role=>!!db.prepare("SELECT paused FROM service_settings WHERE role=?").get(role)?.paused
export function heartbeat(role,data){
 const keys=["pid","at","lastRun","stopped","autoMerge","base","slots","error","unavailable","max"]
 const row={...data,pid:process.pid,at:Date.now(),stopped:+!!data.stopped,autoMerge:+!!data.autoMerge}
 db.prepare(`INSERT INTO service_status(role,${keys}) VALUES(?,${keys.map(()=>"?")}) ON CONFLICT(role) DO UPDATE SET ${keys.map(k=>k+"=excluded."+k)}`).run(role,...keys.map(k=>row[k]??null))
}
export function services(){
 return Object.fromEntries(db.prepare("SELECT * FROM service_settings LEFT JOIN service_status USING(role)").all().map(({role,workerLimit:limit,...s})=>[role,{...s,max:limit??s.max??4,online:!s.stopped&&Date.now()-s.at<35000,paused:!!s.paused,autoMerge:!!s.autoMerge}]))
}
export function workerLimit(fallback=Number(process.env.MAX_WORKERS||4)){
 return db.prepare("SELECT workerLimit FROM service_settings WHERE role='dispatchd'").get().workerLimit??fallback
}
export function setWorkerLimit(n){
 if(!Number.isSafeInteger(n)||n<1)throw Error("동시 투입 한도는 1 이상의 정수입니다")
 db.prepare("UPDATE service_settings SET workerLimit=? WHERE role='dispatchd'").run(n)
}
