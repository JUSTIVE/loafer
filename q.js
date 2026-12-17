import { read, save } from "./store.js";
import { state, reason } from "./model.js";
const b = read(),
  [command, arg, json] = process.argv.slice(2);
if (command === "add" || command === "edit") {
  const t =
    command === "add"
      ? {
          title: arg,
          status: "queued",
          area: "일반",
          kind: "작업",
          paths: "",
          deps: [],
          note: "",
        }
      : b.tickets.find((t) => t.id === Number(arg));
  if (!t) throw Error("없는 티켓");
  save({ ticket: { ...t, ...JSON.parse(json || "{}"), id: t.id }, rev: b.rev });
}
const { tickets } = read();
console.table(
  tickets.map((t) => ({
    id: t.id,
    title: t.title,
    state: state(t, tickets),
    reason: t.error || (t.status === "queued" ? reason(t, tickets) : ""),
    commit: t.mergeCommit?.slice(0, 10),
  })),
);
