// Only transitions with a known end contribute a sample. Worker output is not a transition.
export function timings(tickets) {
  const groups = new Map();
  for (const { events = [] } of tickets) {
    let active;
    for (const { time, text } of events) {
      const name = text.startsWith("검증 중 · ")
        ? text.slice("검증 중 · ".length)
        : text.endsWith("재검증 대기")
          ? "검증 대기"
          : {
              "워커 시작": "구현",
              merging: "검증 대기",
              "검증 통과": "병합 대기",
              "검증 통과 · 순서 대기": "병합 대기",
              "로컬 병합 중": "로컬 병합",
            }[text];
      if (!name && !/^(done|blocked|canceled|검증 통과 · PR 생성)|실패 \(\d+\)$/.test(text))
        continue;
      if (active && active.name === name && text !== "워커 시작") continue;
      if (active && time >= active.time && text !== "워커 시작") {
        const samples = groups.get(active.name) || [];
        samples.push({ time, seconds: (time - active.time) / 1000 });
        groups.set(active.name, samples);
      }
      active = name ? { name, time } : null;
    }
  }
  return Array.from(groups, ([stage, samples]) => {
    const last = samples.sort((a, b) => a.time - b.time).at(-1).seconds;
    const values = samples.map((x) => x.seconds).sort((a, b) => a - b);
    const at = (p) => {
      const i = (values.length - 1) * p;
      return values[Math.floor(i)] + (values[Math.ceil(i)] - values[Math.floor(i)]) * (i % 1);
    };
    return { tool: "로컬", stage, n: values.length, last, median: at(0.5), p90: at(0.9) };
  });
}
export function timing(row) {
  if (row.phase === "GATE" && row.host?.trim()) return { ...row, __typename: "GateTiming" };
  if (row.phase === "MERGE" && row.host == null) return { ...row, __typename: "MergeTiming" };
  if (row.phase == null && row.host == null) return { ...row, __typename: "GeneralTiming" };
  throw Error("단계와 실행 위치가 일치하지 않습니다");
}
