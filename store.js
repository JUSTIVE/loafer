import {reason} from "./model.js"
import {load,persist,transaction} from "./database.js"
export const read=()=>transaction(load)
export function update(fn,rev){
 return transaction(()=>{
 const before=load()
 if(rev!=null&&rev!==before.rev)throw Error("변경 사항이 있습니다. 새로고침해 주세요.")
 const board=structuredClone(before)
 fn(board)
 board.rev++
 persist(board,before)
 return load()
 },true)
}
export function save({ ticket, menu, rev }) {
  return update((b) => {
    if (menu) {
      if (!menu.name.trim() || !menu.area.trim()) throw Error("메뉴 이름과 분류가 필요합니다");
      b.menus.push(menu);
      return;
    }
    const l = b.tickets;
    const old = l.find((x) => x.id === ticket.id);
    if(ticket.id!=null&&!old)throw Error("없는 티켓입니다")
    if (old?.managed) throw Error("자동화 처리 중입니다");
    const { title, kind, area, status, paths, deps, note, auto } = ticket;
    if (
      ![title, kind, area, status, paths, note].every((v) => typeof v === "string") ||
      !Array.isArray(deps) ||
      !deps.every(Number.isInteger) ||
      !area.trim() ||
      !["작업", "결정"].includes(kind) ||
      (auto != null && typeof auto !== "boolean")
    )
      throw Error("티켓 형식 오류");
    const extra = {};
    for (const k of [
      "quote",
      "scopes",
      "supersedes",
      "day",
      "decisionRef",
      "agent",
      "arch",
      "brief",
      "blockedOn",
      "canceledOn",
      "result",
      "archNote",
      "mergeCondition",
    ]) {
      if (ticket[k] != null && typeof ticket[k] !== "string") throw Error(k);
      extra[k] = ticket[k] || "";
    }
    if (kind === "결정" && !extra.day && !old) extra.day = new Date().toLocaleDateString("sv-SE");
    if (status === "arch") {
      extra.arch = "pending";
    }
    const priority = Number(ticket.priority ?? 9);
    if (!Number.isSafeInteger(priority)) throw Error("우선순위 오류");
    const t = {
      ...extra,
      priority,
      compressed: ticket.compressed === true,
      id: old?.id ?? l.length + 1,
      title,
      kind,
      area,
      status: ["arch", "ready"].includes(status) ? "queued" : status,
      paths,
      deps,
      note,
      auto: kind === "작업" && (auto ?? old?.auto ?? true),
    };
    if (["running", "merging", "ready"].includes(status) && reason(t, l)) throw Error(reason(t, l));
    if (status === "done" && deps.some((id) => l.find((x) => x.id === id)?.status !== "done"))
      throw Error("선행 작업이 남았습니다");
    if (!["", "pending", "approved"].includes(extra.arch)) throw Error("트랙 또는 검토 상태 오류");
    if(kind==="결정"&&!["queued","done","canceled"].includes(status))throw Error("결정 상태 오류")
    if(kind==="작업"&&extra.arch==="pending"&&["done","running","merging"].includes(status))throw Error("검토 대기 중입니다")
    if(old?.status==="done"&&status!=="done"&&l.some(x=>x.deps.includes(old.id)&&["done","running","merging"].includes(x.status)))throw Error("진행 중이거나 완료된 후속 티켓이 있습니다")
    if(old?.mergeCommit&&status!=="done")throw Error("병합 완료된 작업입니다")
    for(const k of kind==="작업"?["decisionRef"]:["supersedes"]){
      if(extra[k]&&!/^\s*U-\d+(?:[,\s]+U-\d+)*\s*$/.test(extra[k]))throw Error("결정 번호 형식 오류")
      for(const ref of extra[k].match(/U-\d+/g)||[]){
        const target=l.find(x=>x.id===Number(ref.slice(2))&&x.kind==="결정")
        if(!target||target.id===t.id)throw Error("유효하지 않은 결정 참조")
      }
    }
    if (old) Object.assign(old, t, { error: status === "blocked" ? old.error : "" });
    else l.push(t);
  }, rev);
}
