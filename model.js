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
  const decisions = new Map(l.filter((t) => t.kind === "결정").map((t) => [t.id, t]));
  const checked = new Set();
  function replacement(id) {
    if (checked.has(id)) return;
    if (stack.has(id)) throw Error("결정 대체 관계가 순환합니다");
    const decision = decisions.get(id);
    if (!decision) throw Error("유효하지 않은 결정 참조");
    stack.add(id);
    for (const code of decision.supersedes?.match(/U-\d+/g) || [])
      replacement(Number(code.slice(2)));
    stack.delete(id);
    checked.add(id);
  }
  for (const id of decisions.keys()) replacement(id);
  for (const t of l) {
    if (
      t.managed &&
      (t.kind !== "작업" ||
        !["running", "merging"].includes(t.status) ||
        !t.startedAt ||
        t.error ||
        t.mergedAt)
    )
      throw Error("자동 실행 상태 오류");
    if (t.managed && t.status === "merging" && (!t.head || !t.localBranch || !t.queuedAt))
      throw Error("병합 후보 정보가 없습니다");
    if (t.gate && (!t.managed || t.status !== "merging"))
      throw Error("병합 대기 중인 자동 작업만 검증할 수 있습니다");
    if (t.gate && t.gate.state !== "merge" && (t.gate.commit || t.gate.mergeAt))
      throw Error("병합 시작 전에는 병합 커밋을 지정할 수 없습니다");
    if (t.mergedAt && !t.mergeCommit) throw Error("병합 완료 커밋이 없습니다");
    if (t.mergeCommit && (t.status !== "done" || !t.mergedAt || !t.startedAt || !t.localBranch))
      throw Error("병합 완료 기록 오류");
  }
}
