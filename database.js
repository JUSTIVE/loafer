import {DatabaseSync} from "node:sqlite"
import {readFileSync,existsSync} from "node:fs"
import {resolve} from "node:path"
import {isDeepStrictEqual} from "node:util"
import {validate} from "./model.js"
export const db=new DatabaseSync(process.env.LOAFER_DB||".loafer.db")
db.exec("PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON")
const statements=new Map()
const stmt=sql=>{
 if(!statements.has(sql))statements.set(sql,db.prepare(sql))
 return statements.get(sql)
}
const rows=sql=>stmt(sql).all()
const run=(sql,...params)=>stmt(sql).run(...params)
export function transaction(fn,write=false){
 db.exec(write?"BEGIN IMMEDIATE":"BEGIN")
 try{const result=fn();db.exec("COMMIT");return result}
 catch(e){db.exec("ROLLBACK");throw e}
}
const uid=id=>"U-"+String(id).padStart(4,"0")
const refs=value=>[...new Set((value||"").match(/U-\d+/g)?.map(s=>Number(s.slice(2))))]
const split=(s,sep)=>[...new Set((s||"").split(sep).map(x=>x.trim()).filter(Boolean))]
const fields=(object,keys)=>keys.map(k=>object[k]??null)
const execution=["queuedAt","mergedAt","worktree","localBranch","head","mergeCommit","error","mergeWait","gateOrder"]
const gateKeys=["state","slot","start","finished","step","tree","key","mergeAt","commit"]
const tasks=["agent","brief","arch","archNote","mergeCondition","blockedOn","result"]
function writeRun(t,prev){
 // Manual edits must never reopen or overwrite a finished worker run.
 if(!t.startedAt || (prev && !prev.managed && !t.managed && prev.startedAt===t.startedAt))return
 const info={...t,queuedAt:t.queuedAt??t.prAt,mergeCommit:t.mergeCommit||null}
 const id=stmt(`INSERT INTO runs(ticket,startedAt,${execution}) VALUES(?,?,${execution.map(()=>"?")})
 ON CONFLICT(ticket,startedAt) DO UPDATE SET ${execution.map(k=>k+"=excluded."+k)} RETURNING id`).get(t.id,t.startedAt,...fields(info,execution)).id
 const offset=prev?.startedAt===t.startedAt?prev.events?.length||0:0
 for(const [seq,e] of (t.events||[]).entries())if(seq>=offset)run("INSERT INTO run_events VALUES(?,?,?,?)",id,seq,e.time,e.text)
 if(!isDeepStrictEqual(t.gate,prev?.gate)){
 run("DELETE FROM gates WHERE run=?",id)
 if(t.gate){
 run("INSERT INTO gates VALUES(?,?,?,?,?,?,?,?,?,?)",id,...fields(t.gate,gateKeys))
 for(const parent of t.gate.parents||[])run("INSERT INTO gate_parents VALUES(?,?)",id,parent)
 }
 }
}
export function persist(board,previous){
 validate(board.tickets)
 run("INSERT INTO project VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,rev=excluded.rev",board.name||"Loafer",board.rev)
 const before=new Map(previous?.tickets.map(t=>[t.id,t]))
 const changed=board.tickets.filter(t=>!isDeepStrictEqual(t,before.get(t.id)))
 for(const t of changed){
 if(before.has(t.id)&&before.get(t.id).kind!==t.kind)throw Error("저장한 티켓의 유형은 변경할 수 없습니다.")
 run("INSERT OR IGNORE INTO areas VALUES(?)",t.area)
 run(`INSERT INTO tickets VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,area=excluded.area,note=excluded.note,priority=excluded.priority,status=excluded.status,canceledOn=excluded.canceledOn`,t.id,t.title,t.area,t.note||"",t.priority??9,t.status,t.status==="canceled"?t.canceledOn||null:null)
 if(t.kind==="결정"){
 run("INSERT INTO decisions VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET day=excluded.day,quote=excluded.quote,compressed=excluded.compressed",t.id,t.day||null,t.quote||null,+!!t.compressed)
 }else{
 const data={...t,arch:t.arch||null,blockedOn:t.status==="blocked"?t.blockedOn:null}
 run(`INSERT INTO tasks VALUES(?,?,${tasks.map(()=>"?")}) ON CONFLICT(id) DO UPDATE SET auto=excluded.auto,${tasks.map(k=>k+"=excluded."+k)}`,t.id,+!!t.auto,...fields(data,tasks))
 }
 }
 for(const t of changed){
 const old=before.get(t.id)
 function links(table,values){
 run("DELETE FROM "+table+" WHERE ticket=?",t.id)
 for(const value of values)run("INSERT INTO "+table+" VALUES(?,?)",t.id,value)
 }
 if(!isDeepStrictEqual(t.deps,old?.deps))links("dependencies",t.deps)
 if(t.kind==="결정"){
 const names=split(t.scopes,/[,\s]+/)
 for(const name of names)run("INSERT OR IGNORE INTO scopes VALUES(?)",name)
 links("decision_scopes",names)
 links("replacements",refs(t.supersedes))
 }else{
 if(t.paths!==old?.paths)links("write_paths",split(t.paths,","))
 if(t.decisionRef!==old?.decisionRef)links("decision_refs",refs(t.decisionRef))
 writeRun(t,old)
 }
 }
 for(const menu of board.menus.slice(previous?.menus.length||0)){
 run("INSERT OR IGNORE INTO areas VALUES(?)",menu.area)
 run("INSERT INTO menus(name,area) VALUES(?,?)",menu.name,menu.area)
 }
}
export function load(){
 const {name,rev}=stmt("SELECT name,rev FROM project").get()
 const menus=rows("SELECT id,name,area FROM menus ORDER BY id").map(m=>({...m}))
 const tickets=rows("SELECT * FROM tickets ORDER BY id").map(t=>({...t,kind:"작업",deps:[],paths:"",auto:false}))
 const byId=new Map(tickets.map(t=>[t.id,t]))
 for(const row of rows("SELECT * FROM tasks"))Object.assign(byId.get(row.id),row,{auto:!!row.auto})
 for(const row of rows("SELECT * FROM decisions"))Object.assign(byId.get(row.id),row,{kind:"결정",compressed:!!row.compressed})
 for(const {ticket,dependency} of rows("SELECT * FROM dependencies ORDER BY rowid"))byId.get(ticket).deps.push(dependency)
 for(const [table,field,attr,format] of [["write_paths","path","paths",String],["decision_scopes","scope","scopes",String],["replacements","previous","supersedes",uid],["decision_refs","decision","decisionRef",uid]]){
 for(const row of rows("SELECT * FROM "+table+" ORDER BY rowid")){
 const t=byId.get(row.ticket)
 t[attr]=[t[attr],format(row[field])].filter(Boolean).join(", ")
 }
 }
 const latest=new Map()
 for(const {id,ticket,...data} of rows("SELECT * FROM runs WHERE id IN (SELECT MAX(id) FROM runs GROUP BY ticket)")){
 const t=byId.get(ticket)
 latest.set(id,t)
 if(data.error && (t.status!=="blocked" || t.blockedOn)){
   Object.assign(t,{managed:false,events:[]})
   continue
 }
 Object.assign(t,data,{managed:["running","merging"].includes(t.status)&&!data.error&&!data.mergedAt,events:[]})
 }
 for(const {run,time,text} of rows("SELECT * FROM run_events WHERE run IN (SELECT MAX(id) FROM runs GROUP BY ticket) ORDER BY run,seq"))latest.get(run)?.events.push({time,text})
 for(const {run,...gate} of rows("SELECT * FROM gates"))if(latest.has(run))latest.get(run).gate={...gate,parents:[]}
 for(const {run,parent} of rows("SELECT * FROM gate_parents ORDER BY rowid"))latest.get(run)?.gate?.parents.push(parent)
 return {name,rev,menus,tickets}
}
function initialize(){
 const version=db.prepare("PRAGMA user_version").get().user_version
 if(version===1)return
 if(version!==0)throw Error("지원하지 않는 데이터베이스 버전")
 const legacy=db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='board'").get()
 const board=legacy?JSON.parse(db.prepare("SELECT data FROM board WHERE id=1").get().data):JSON.parse(readFileSync("project.json","utf8"))
 board.rev??=0;board.menus??=[]
 board.tickets=board.tickets.map((t,i)=>({id:i+1,status:"queued",kind:"작업",area:"기획",deps:[],note:"",paths:"",...t,startedAt:t.startedAt??(t.managed?Date.now():undefined),auto:t.kind!=="결정"&&(t.auto??!legacy)}))
 for(const t of board.tickets)if(t.managed && t.status==="merging")t.queuedAt??=t.prAt
 db.exec(readFileSync(new URL("./schema.sql",import.meta.url),"utf8"))
 persist(board)
 const runtime=resolve(process.env.LOAFER_RUNTIME||".loafer-services")
 for(const role of ["dispatchd","merged"]){
 const limit=runtime+"/dispatchd.limit"
 run("INSERT INTO service_settings VALUES(?,?,?)",role,+existsSync(runtime+"/"+role+".paused"),role==="dispatchd"&&existsSync(limit)?Number(readFileSync(limit)):null)
 }
 if(legacy)db.exec("DROP TABLE board")
}
transaction(initialize,true)
