import {
  Clock3,
  Vote,
  CircleDashed,
  CircleDot,
  Ban,
  GitPullRequest,
  CircleCheck,
  CircleX,
} from "lucide-react";
export const statusIcons = {
  queued: Clock3,
  arch: Vote,
  ready: CircleDashed,
  running: CircleDot,
  blocked: Ban,
  merging: GitPullRequest,
  done: CircleCheck,
  canceled: CircleX,
};
import { labels } from "../model";
import type { Ticket } from "./main";
export function TicketRef({ ticket, code = ticket?.code }: { ticket?: Ticket; code?: string }) {
  const state = (ticket?.column || ticket?.status) as keyof typeof labels;
  const Icon = statusIcons[state];
  if (!Icon) return <TicketCode code={code} />;
  return (
    <em
      className="ticket-ref"
      title={labels[state]}
      style={{ color: "var(--status-" + state + ")" }}
    >
      <Icon
        className="ref-state"
        size={12}
        role="img"
        aria-label={labels[state]}
        aria-hidden={false}
      />
      <TicketCode code={code} />
    </em>
  );
}
import { useState } from "react";
const hues: Record<string, number> = { A: 16, G: 147, I: 199, M: 322, Q: 46, W: 262, LF: 235 };
const codePrefix = (code: string) => code.match(/^[A-Za-z]+/)?.[0] || "";
export function ticketHue(code = "") {
  const prefix = codePrefix(code);
  return hues[prefix] ?? ((prefix.charCodeAt(0) || 0) * 47) % 360;
}
export function TicketCode({ code = "" }: { code?: string }) {
  const prefix = codePrefix(code);
  const hue = ticketHue(code);
  return (
    <em className="identifier">
      <i style={{ color: `light-dark(hsl(${hue} 65% 36%),hsl(${hue} 84% 74%))` }}>{prefix}</i>
      {code.slice(prefix.length)}
    </em>
  );
}
import type { BoardData_reports$data } from "./__generated__/BoardData_reports.graphql";
export type Steps = BoardData_reports$data["timings"];
export function duration(n: number) {
  if (n === 0) return "0초";
  if (n < 1) return Math.max(1, Math.round(n * 1000)) + "ms";
  if (n < 60) return +n.toFixed(1) + "초";
  return Math.floor(n / 60) + "분 " + Math.floor(n % 60) + "초";
}
export function StagePanel({
  steps,
  phase,
  at,
}: {
  steps: Steps;
  phase?: "GATE" | "MERGE";
  at?: number;
}) {
  const [selected, setHost] = useState<string | null>(null);
  const hosts = [
    ...new Set(steps.flatMap((s) => (s.__typename === "GateTiming" && s.host ? [s.host] : []))),
  ].sort((a, b) => Number(a === "LOCAL") - Number(b === "LOCAL") || a.localeCompare(b));
  const host = selected && hosts.includes(selected) ? selected : null;
  const order = ["rebase", "pr_create", "pr_merge"];
  const rows = steps
    .filter((s) => !phase || s.__typename === (phase === "GATE" ? "GateTiming" : "MergeTiming"))
    .filter(
      (s) =>
        phase !== "GATE" || host === null || (s.__typename === "GateTiming" && s.host === host),
    );
  if (phase === "MERGE") rows.sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage));
  const totals = rows.filter((r) => r.stage.endsWith("_total"));
  const parts = rows.filter((r) => !r.stage.endsWith("_total"));
  const max = Math.max(0.001, ...rows.flatMap((r) => [r.last, r.median, r.p90]));
  if (phase === "GATE") parts.sort((a, b) => b.last - a.last || b.p90 - a.p90);
  function render(group: Steps) {
    return group.map((r) => {
      const age = at && r.lastAt ? Math.max(0, Math.round(at - r.lastAt)) : null;
      const recent =
        age == null
          ? r.n + "건"
          : age < 90
            ? age + "초 전"
            : age < 5400
              ? Math.round(age / 60) + "분 전"
              : Math.round(age / 3600) + "시간 전";
      return (
        <div
          className="step-row"
          key={[r.tool, r.stage, r.__typename === "GateTiming" ? r.host : ""].join(":")}
          title={
            r.stage +
            " · 표본 " +
            r.n +
            "건" +
            (r.lastAt ? " · " + new Date(r.lastAt * 1000).toLocaleString("ko-KR") : "")
          }
        >
          <span>{r.stage}</span>
          <div className="track">
            <i style={{ width: (100 * r.last) / max + "%", minWidth: r.last > 0 ? 2 : 0 }} />
            {r.median > 0 && (
              <em className="median" style={{ left: (100 * r.median) / max + "%" }} />
            )}
            {r.p90 > 0 && <em className="p90" style={{ left: (100 * r.p90) / max + "%" }} />}
          </div>
          <span>
            {duration(r.last)} · {duration(r.median)} / {duration(r.p90)}
          </span>
          <time>{recent}</time>
        </div>
      );
    });
  }
  return (
    <article className="stage-panel" data-phase={phase}>
      <div className="stage-heading">
        <h2>
          {phase === "GATE"
            ? "열차 게이트 단계별 시간"
            : phase === "MERGE"
              ? "병합 단계"
              : "단계별 소요 시간"}
        </h2>
        {phase === "GATE" && hosts.length > 0 && (
          <div role="group" aria-label="실행 위치 필터">
            {[null, ...hosts].map((h) => (
              <button key={h ?? ""} aria-pressed={host === h} onClick={() => setHost(h)}>
                {h === null ? "전체" : h === "LOCAL" ? "로컬" : h}
              </button>
            ))}
          </div>
        )}
      </div>
      <small className="stage-key">
        <span>최근</span>
        <span>중앙값</span>
        <span>P90</span>
        {phase ? "7일 성공 집계 · 최근 24시간 실행" : "전체 실행"}
      </small>
      {rows.length ? (
        <div className="step-scroll">
          {render(parts)}
          {render(totals)}
        </div>
      ) : (
        <small>{phase ? "최근 24시간 기록 없음" : "종료 시각이 기록된 단계가 없습니다."}</small>
      )}
    </article>
  );
}
export function Areas({ areas }: { areas: string[] }) {
  const counts = new Map<string, number>();
  for (const area of areas) counts.set(area, (counts.get(area) || 0) + 1);
  const ranked = Array.from(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  return (
    <article className="area-panel">
      <h2>
        영역별 티켓 <small>{counts.size > 8 ? "상위 8개" : areas.length + "건"}</small>
      </h2>
      {ranked.map(([area, count]) => (
        <div className="area-row" key={area}>
          <span>{area || "미분류"}</span>
          <div className="track">
            <i style={{ width: (count / ranked[0][1]) * 100 + "%" }} />
          </div>
          {count}
        </div>
      ))}
      {!areas.length && <small>티켓 없음</small>}
    </article>
  );
}
