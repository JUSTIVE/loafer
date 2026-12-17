import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { validate, reason } from "./model.js";
const db = new DatabaseSync(process.env.LOAFER_DB || ".loafer.db");
db.exec(
  "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS board (id INTEGER PRIMARY KEY,data TEXT)",
);
const seed = JSON.parse(readFileSync("project.json"));
seed.tickets = seed.tickets.map((t, i) => ({
  id: i + 1,
  status: "queued",
  kind: "작업",
  area: "기획",
  deps: [],
  note: "",
  paths: "",
  ...t,
  auto: t.kind !== "결정" && (t.auto ?? true),
}));
seed.rev = 0;
db.prepare("INSERT OR IGNORE INTO board VALUES(1,?)").run(JSON.stringify(seed));
export const read = () => JSON.parse(db.prepare("SELECT data FROM board").get().data);
export function update(fn, rev) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const b = read();
    if (rev != null && rev !== b.rev) throw Error("변경 사항이 있습니다. 새로고침해 주세요.");
    fn(b);
    validate(b.tickets);
    b.rev++;
    db.prepare("UPDATE board SET data=?").run(JSON.stringify(b));
    db.exec("COMMIT");
    return b;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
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
    if (old && old.kind === "결정" && kind !== "결정" && l.some((x) => x.deps.includes(old.id)))
      throw Error("참조 중인 결정입니다");
    if (old) Object.assign(old, t, { error: status === "blocked" ? old.error : "" });
    else l.push(t);
  }, rev);
}
