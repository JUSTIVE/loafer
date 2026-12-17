export const labels = {
  queued: "대기",
  arch: "검토 대기",
  ready: "준비",
  running: "진행 중",
  blocked: "막힘",
  merging: "병합 대기",
  done: "완료",
  canceled: "취소",
};
export function reason(t, list) {
  const pending = t.deps.filter((id) => list.find((x) => x.id === id)?.status !== "done");
  if (pending.length) return "선행 " + pending.map((id) => "#" + id).join(", ");
  if (t.arch === "pending") return "아키텍트 검토 대기";
  if (t.kind === "결정") return "결정 필요";
  const conflicts = fileDependencies(t, list);
  return conflicts.length ? "경로 중복 " + conflicts.map((id) => "#" + id).join(", ") : "";
}
export function fileDependencies(t, list) {
  const paths = (x) =>
    x.paths
      .split(",")
      .map((p) => p.trim().replace(/\/+$/, ""))
      .filter(Boolean);
  const clash = list.filter(
    (x) =>
      x.id !== t.id &&
      ["running", "merging"].includes(x.status) &&
      (!paths(t).length ||
        !paths(x).length ||
        paths(x).some((a) =>
          paths(t).some((b) => (a + "/").startsWith(b + "/") || (b + "/").startsWith(a + "/")),
        )),
  );
  return clash.map((x) => x.id);
}
export const state = (t, l) =>
  t.status === "queued" && t.arch === "pending"
    ? "arch"
    : t.status === "queued" && !reason(t, l)
      ? "ready"
      : t.status;
export function validate(l) {
  const seen = new Set(),
    stack = new Set();
  function visit(id) {
    if (stack.has(id)) throw Error("순환 의존성입니다");
    if (seen.has(id)) return;
    const t = l.find((x) => x.id === id);
    if (!t || !t.title.trim() || !Object.hasOwn(labels, t.status) || t.status === "ready")
      throw Error("티켓 정보를 확인하세요");
    stack.add(id);
    t.deps.forEach(visit);
    stack.delete(id);
    seen.add(id);
  }
  l.forEach((t) => visit(t.id));
}
