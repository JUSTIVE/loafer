import { DatabaseSync } from "node:sqlite"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { homedir } from "node:os"
const response=await fetch("http://127.0.0.1:8765/api/state")
if(!response.ok)throw Error("Roche 보드 상태를 읽을 수 없습니다.")
const board=await response.json()
const root=process.argv[2]||join(homedir(),".local","share","chessrogue","queue")
const cards=new Map(board.cards.map(c=>[c.id,c]))
const queues=board.queues.map(q=>{
 if(!/^[a-z0-9_-]+$/.test(q.name))throw Error("잘못된 큐 이름")
 return {...q,items:JSON.parse(readFileSync(join(root,q.name+".json"),"utf8")).tasks}
})
const db=new DatabaseSync(".loafer-roche.db")
db.exec(`PRAGMA foreign_keys=ON;BEGIN IMMEDIATE;
CREATE TABLE IF NOT EXISTS snapshot(at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS queues(name TEXT PRIMARY KEY,label TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS items(id INTEGER PRIMARY KEY,code TEXT UNIQUE NOT NULL,queue TEXT REFERENCES queues,title TEXT,status TEXT,stage TEXT,priority INTEGER,agent TEXT,brief TEXT,note TEXT,result TEXT,blocked TEXT,canceled TEXT,archNote TEXT,mergeCondition TEXT,decisionRef TEXT,worktree TEXT);
CREATE TABLE IF NOT EXISTS paths(ticket INTEGER REFERENCES items,path TEXT,PRIMARY KEY(ticket,path));
CREATE TABLE IF NOT EXISTS edges(ticket INTEGER REFERENCES items,target INTEGER REFERENCES items,kind TEXT,PRIMARY KEY(ticket,target,kind));
CREATE TABLE IF NOT EXISTS unresolved(ticket INTEGER REFERENCES items,code TEXT,kind TEXT,PRIMARY KEY(ticket,code,kind));
DELETE FROM unresolved;DELETE FROM edges; DELETE FROM paths; DELETE FROM items; DELETE FROM queues; DELETE FROM snapshot;`)
const text=v=>Array.isArray(v)?v.map(text).join("\n"):v&&typeof v==="object"?Object.values(v).map(text).join(" "):String(v??"")
const tasks=queues.flatMap(q=>q.items)
const ids=new Map(tasks.map((t,i)=>[t.id,i+1]))
const missing=new Set()
const unresolved=db.prepare("INSERT OR IGNORE INTO unresolved VALUES(?,?,?)")
const expectedEdges=new Set()
const insert=db.prepare("INSERT INTO items VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
for(const q of queues){
 db.prepare("INSERT INTO queues VALUES(?,?)").run(q.name,q.label)
 for(const t of q.items){
 const c=cards.get(t.id)
 insert.run(ids.get(t.id),t.id,q.name,text(t.title),t.status,c?.col||t.status,Number(t.priority??9),...[t.agent||t.assignee,t.brief,t.note,t.result,t.blocked_on,t.canceled_on,t.arch_note,t.merge_condition,t.decision_ref,t.worktree].map(text))
 }
}
const path=db.prepare("INSERT OR IGNORE INTO paths VALUES(?,?)")
const edge=db.prepare("INSERT OR IGNORE INTO edges VALUES(?,?,?)")
for(const t of tasks){
 for(const p of [t.writes||[]].flat())path.run(ids.get(t.id),text(p))
 for(const [kind,refs] of [["dependency",t.depends_on],["file",cards.get(t.id)?.file_deps]]){
 for(const ref of [refs||[]].flat()){
 const code=ref.id||ref
 expectedEdges.add(JSON.stringify([t.id,code,kind]))
 if(ids.has(code))edge.run(ids.get(t.id),ids.get(code),kind)
 else {missing.add(code);unresolved.run(ids.get(t.id),String(code),kind)}
 }
 }
}
db.prepare("INSERT INTO snapshot VALUES(?)").run(Date.now())
const items=db.prepare("SELECT id,code,status FROM items").all()
if(items.length!==tasks.length||items.some(i=>tasks[i.id-1].id!==i.code||tasks[i.id-1].status!==i.status))throw Error("티켓 검증 실패")
const links=db.prepare("SELECT a.code AS source,b.code AS target,e.kind FROM edges e JOIN items a ON a.id=e.ticket JOIN items b ON b.id=e.target UNION ALL SELECT a.code,u.code,u.kind FROM unresolved u JOIN items a ON a.id=u.ticket").all()
if(links.length!==expectedEdges.size||links.some(x=>!expectedEdges.has(JSON.stringify([x.source,x.target,x.kind])))||db.prepare("PRAGMA foreign_key_check").all().length)throw Error("관계 검증 실패")
db.exec("COMMIT")
console.log("verified",links.length,"links")
console.log(tasks.length,"tickets",db.prepare("SELECT stage,count(*) AS n FROM items GROUP BY stage").all(),missing.size,"unresolved links")
db.close()
