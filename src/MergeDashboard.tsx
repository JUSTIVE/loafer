import { usePaceLines } from "./PaceLines";
import { useState } from "react";
import type { BoardData_reports$data } from "./__generated__/BoardData_reports.graphql";
import { duration, StagePanel, Areas, type Steps } from "./Insights";
type Data = NonNullable<BoardData_reports$data["dashboard"]>;
const clock = (at: number) =>
  new Date(at * 1000).toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
const elapsed = (s: number | null | undefined) => (s == null ? "—" : duration(s));
function Bars({
  hours,
  title,
  peak = false,
}: {
  hours: Data["hours"];
  title: string;
  peak?: boolean;
}) {
  const [hover, set] = useState<number>();
  const values = hours.map((h) => (peak ? h.peak : h.merged));
  const failures = hours.map((h) => (peak ? 0 : h.failures));
  const max = Math.max(1, ...values.map((v, i) => (v ?? 0) + failures[i]));
  const index = hover ?? hours.length - 1;
  const current = hours[index];
  return (
    <article className="hour-panel">
      <h2>
        {title}
        {peak ? (
          <small>최대 {max}</small>
        ) : (
          <span className="chart-key hour-key">
            <span>병합</span>
            <span>실패</span>
          </span>
        )}
      </h2>
      <div
        className="hour-plot"
        role="img"
        aria-label={title}
        onPointerLeave={() => set(undefined)}
      >
        {hours.map((h, i) => {
          const n = values[i];
          return (
            <div
              key={h.at}
              onPointerEnter={() => set(i)}
              onPointerDown={() => set(i)}
              title={[
                clock(h.at),
                peak ? "최대 동시 게이트 " + (n ?? "—") : "병합 " + n + " · 실패 " + h.failures,
                ...(peak
                  ? []
                  : [
                      h.mergedCodes.join(", "),
                      h.failedCodes.length ? "실패 " + h.failedCodes.join(", ") : "",
                    ]),
              ].join("\n")}
            >
              {failures[i] > 0 && (
                <i className="failed" style={{ height: (100 * failures[i]) / max + "%" }} />
              )}
              <i
                style={{
                  height: n ? (100 * n) / max + "%" : 0,
                  background: peak ? "var(--status-running)" : "var(--status-ready)",
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="axis hour-axis">
        {hours.map((h, i) => {
          const date = new Date(h.at * 1000);
          const day = hours.length > 24;
          if (day ? date.getHours() !== 0 : i % 4 !== 0) return null;
          return (
            <span key={h.at} style={{ left: (100 * (i + (day ? 0 : 0.5))) / hours.length + "%" }}>
              {day ? date.getDate() + "일" : date.getHours() + "시"}
            </span>
          );
        })}
      </div>
      {current && (
        <small>
          {clock(current.at)} ·{" "}
          {peak
            ? "최대 " + (current.peak ?? "—") + "개"
            : "병합 " + current.merged + "건 · 실패 " + current.failures + "건"}
        </small>
      )}
    </article>
  );
}
export function MergeDashboard({
  data: d,
  open,
  steps,
  areas,
}: {
  data: Data;
  steps: Steps;
  areas: string[];
  open: (code: string) => void;
}) {
  const day = d.hours.slice(-24);
  const pace = usePaceLines(d.timeline, d.at);
  const time = pace.x;
  const [selected, select] = useState<number>();
  const item = selected == null ? undefined : d.timeline[selected];
  const stages = ["gate", "wait", "merge"] as const;
  const names = { gate: "게이트", wait: "대기", merge: "병합" };
  const summary = (row: Data["timeline"][number]) =>
    [
      row.code,
      row.attempts + "회차",
      ...stages.map((s) => {
        const a = row[`${s}Start` as const],
          b = row[`${s}End` as const];
        return a != null && b != null ? names[s] + " " + elapsed(b - a) : null;
      }),
      row.reason,
    ]
      .filter(Boolean)
      .join(" · ");
  return (
    <div className="merge-charts">
      <div className="chart-kpis">
        {[
          ["최근 1시간 / 목표", d.hour + " / " + d.goal],
          ["24시간 병합", d.day + "건"],
          ["7일 병합", d.hours.reduce((sum, h) => sum + h.merged, 0) + "건"],
          ["병합 대기 중앙값", elapsed(d.waitMedian)],
          ["대기 P90", elapsed(d.waitP90)],
          ["게이트 실패 / 시도", d.gateFailed + " / " + d.gateAttempts],
          ["병합 실패 / 시도", d.mergeFailed + " / " + d.mergeAttempts],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <strong>{v}</strong>
          </div>
        ))}
      </div>
      <article className="timeline-panel">
        <div className="timeline-heading">
          <h2>
            최근 24시간 타임라인 <small>{d.timeline.length}건</small>
          </h2>
          <div className="chart-key">
            <span>게이트</span>
            <span>대기</span>
            <span>병합</span>
            <span>실패</span>
            {pace.legend}
          </div>
        </div>
        {d.timeline.length ? (
          <>
            <div
              className="run-plot"
              style={{ height: Math.min(672, Math.max(192, d.timeline.length * 8)) }}
            >
              {pace.plot}
              <div className="observations" style={{ height: pace.height + "%" }}>
                {d.timeline.map((r, i) => (
                  <button
                    key={i}
                    title={summary(r)}
                    aria-label={summary(r)}
                    onFocus={() => select(i)}
                    onPointerEnter={() => select(i)}
                    onClick={() => open(r.code)}
                  >
                    {stages.map((s) => {
                      const a = r[`${s}Start` as const],
                        b = r[`${s}End` as const];
                      if (a == null || b == null || b < d.at - 86400 || a > d.at) return null;
                      return (
                        <i
                          key={s}
                          className={r.result === "fail" ? "failure" : s}
                          style={{
                            left: time(a) + "%",
                            width: Math.max(0, time(b) - time(a)) + "%",
                          }}
                        />
                      );
                    })}
                  </button>
                ))}
              </div>
            </div>
            <div className="axis forecast-axis">
              {Array.from({ length: 10 }, (_, i) => (
                <span key={i} style={{ left: (100 * i) / 9 + "%" }}>
                  {i === 9
                    ? "+3시간"
                    : i === 8
                      ? "집계 시각"
                      : new Date((d.at - (8 - i) * 10800) * 1000).getHours() + "시"}
                </span>
              ))}
            </div>
          </>
        ) : null}
        <small>
          {item
            ? summary(item)
            : d.timeline.length
              ? "추세선은 마지막 게이트 시작 이후 같은 속도로 실행했을 때의 예상치입니다."
              : "최근 실행 기록 없음"}
        </small>
      </article>
      <Bars title="시간당 병합 · 24시간" hours={day} />
      <Bars title="시간당 병합 · 7일" hours={d.hours} />
      <StagePanel steps={steps} phase="GATE" at={d.at} />
      <article className="queue-panel">
        <h2>큐별 처리량과 리드타임 · 7일</h2>
        <table>
          <thead>
            <tr>
              {["큐", "24시간", "7일", "중앙값", "P90", "실패 / 시도"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {d.queues.map((q) => (
              <tr key={q.name}>
                <td>{q.name}</td>
                <td>{q.day}</td>
                <td>{q.week}</td>
                <td>{elapsed(q.median)}</td>
                <td>{elapsed(q.p90)}</td>
                <td>
                  {q.failed} / {q.attempts}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </article>
      <Bars title="동시 게이트 · 24시간" hours={day} peak />
      {["reason", "stage"].map((kind) => {
        const rows = d.failures.filter((r) => r.kind === kind);
        return (
          <article className="failure-panel" key={kind}>
            <h2>{kind === "reason" ? "실패 원인 · 7일" : "단계별 실패 · 24시간"}</h2>
            {!rows.length && <small>기록 없음</small>}
            {rows.map((r) => (
              <div key={r.name} className="area-row">
                <span>{r.name}</span>
                <div className="track">
                  <i
                    style={{
                      width: (100 * r.n) / Math.max(1, rows[0].n) + "%",
                      background: "var(--status-blocked)",
                    }}
                  />
                </div>
                {r.n}
              </div>
            ))}
          </article>
        );
      })}
      <article>
        <h2>재시도 · 7일</h2>
        {d.retries.map((r) => (
          <button className="run-link" key={r.code} onClick={() => open(r.code)}>
            {r.code}
            <small>
              게이트 실패 {r.failed} / {r.attempts} · 병합 시도 {r.merges}
            </small>
          </button>
        ))}
        {!d.retries.length && <small>기록 없음</small>}
      </article>
      <article>
        <h2>장기 대기 및 실행</h2>
        {d.slow.map((r) => (
          <button key={r.code + r.kind} className="run-link" onClick={() => open(r.code)}>
            {r.code}
            <small>
              {r.kind} · {elapsed(r.age)}
            </small>
          </button>
        ))}
        {!d.slow.length && <small>해당 항목 없음</small>}
      </article>
      <StagePanel steps={steps} phase="MERGE" at={d.at} />
      <Areas areas={areas} />
    </div>
  );
}
