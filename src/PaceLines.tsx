import { useState } from "react";
type Run = { readonly gateStart?: number | null };
const hour = 3600;
export function forecast(rows: readonly Run[], size: number, at: number) {
  const times = rows
    .map((r) => r.gateStart)
    .filter((t): t is number => t != null && t <= at && t >= at - 24 * hour)
    .slice(-size);
  const start = times[0],
    last = times.at(-1);
  if (times.length < size || last == null || last <= start) return null;
  const rate = ((size - 1) * hour) / (last - start);
  return { last, rate, projected: rows.length + ((at + 3 * hour - last) * rate) / hour };
}
export function usePaceLines(rows: readonly Run[], at: number) {
  const [hidden, toggle] = useState<number[]>([]);
  const lines = [5, 10].map((size) => ({ size, trend: forecast(rows, size, at) }));
  const scale = Math.max(1, rows.length, ...lines.map((l) => l.trend?.projected ?? 0));
  const x = (v: number) => Math.max(0, Math.min(100, (100 * (v - at + 24 * hour)) / (27 * hour)));
  const height = (100 * rows.length) / scale;
  const legend = (
    <div className="pace-key" role="group" aria-label="페이스선 표시">
      {[{ size: 0, trend: null }, ...lines].map(({ size, trend }) => (
        <button
          key={size}
          className={"pace-" + size}
          disabled={size > 0 && !trend}
          aria-pressed={!hidden.includes(size) && (!size || !!trend)}
          title={
            size
              ? trend
                ? "마지막 게이트 시작 시점부터 같은 속도로 계속 실행할 경우 · 집계 3시간 후 예상 누적 " +
                  Math.round(trend.projected) +
                  "건"
                : "서로 다른 시작 시각이 필요합니다"
              : "24시간 균등 처리 기준"
          }
          onClick={() =>
            toggle((old) => (old.includes(size) ? old.filter((n) => n !== size) : [...old, size]))
          }
        >
          {size ? "최근 " + size + "건" : "24시간 평균"}{" "}
          {size && !trend ? "—" : (trend?.rate ?? rows.length / 24).toFixed(1) + "건/h"}
        </button>
      ))}
    </div>
  );
  const plot = (
    <svg className="pace-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <rect x={x(at)} width={100 - x(at)} height="100" fill="currentColor" opacity=".045" />
      <line
        x1={x(at)}
        x2={x(at)}
        y2="100"
        stroke="currentColor"
        strokeOpacity=".4"
        vectorEffect="non-scaling-stroke"
      />
      {!hidden.includes(0) && (
        <line
          className="pace-0"
          x1="0"
          y1="0"
          x2={x(at)}
          y2={height}
          stroke="currentColor"
          vectorEffect="non-scaling-stroke"
        />
      )}
      {lines.map(
        ({ size, trend }) =>
          trend &&
          !hidden.includes(size) && (
            <line
              key={size}
              className={"pace-" + size}
              x1={x(trend.last)}
              y1={height}
              x2={100}
              y2={(100 * trend.projected) / scale}
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
            />
          ),
      )}
    </svg>
  );
  return { legend, plot, height, x };
}
