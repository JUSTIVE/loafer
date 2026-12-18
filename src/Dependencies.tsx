import { useState } from "react";
import type { Ticket } from "./main";
import { TicketRef } from "./Insights";
import type { BoardDataQuery$data } from "./__generated__/BoardDataQuery.graphql";
import { labels } from "../model";
type Row = Ticket & { id: number };
type Graph = NonNullable<BoardDataQuery$data["project"]["graph"]>;
function localGraph(rows: Row[]): Graph {
  const lookup = new Map(rows.map((t) => [t.id, t]));
  const layers = new Map<number, number>();
  function depth(t: Row): number {
    if (layers.has(t.id)) return layers.get(t.id)!;
    layers.set(t.id, 0);
    const level = Math.max(
      0,
      ...t.deps.map((id) => (lookup.has(id) ? 1 + depth(lookup.get(id)!) : 0)),
    );
    layers.set(t.id, level);
    return level;
  }
  const nodes = rows.map((t) => {
    const state = t.column || t.status;
    const eligible =
      !["done", "canceled", "merging", "running"].includes(state) &&
      t.deps.every((id) => lookup.get(id)?.status === "done");
    return {
      code: t.code!,
      layer: depth(t),
      ready: state === "ready",
      frontier: eligible ? (t.priority ?? 9) : null,
      ghost: null,
      reasons: [t.error || t.blockedOn || t.wait || ""].filter(Boolean),
    };
  });
  const edges = rows.flatMap((t) =>
    [...t.deps, ...(t.fileDeps || [])].flatMap((id, i) => {
      const source = lookup.get(id)?.code;
      return source
        ? [
            {
              source,
              target: t.code!,
              kind: i < t.deps.length ? ("DEPENDENCY" as const) : ("FILE" as const),
            },
          ]
        : [];
    }),
  );
  return { nodes, edges };
}
export function Dependencies({
  graph,
  rows,
  visible,
  show,
}: {
  graph: Graph | null | undefined;
  rows: Row[];
  visible: Row[];
  show: (row: Row) => void;
}) {
  const data = graph ?? localGraph(rows);
  const lookup = new Map(rows.map((t) => [t.code, t]));
  const matches = new Set(visible.map((t) => t.code));
  const keep = new Set(matches);
  const [active, setActive] = useState("");
  const related = new Set([active]);
  for (const { source, target } of data.edges) {
    if (matches.has(source)) keep.add(target);
    if (matches.has(target)) keep.add(source);
    if (source === active || target === active) {
      related.add(source);
      related.add(target);
    }
  }
  const levels = new Map<number, number>();
  const nodes = data.nodes
    .filter((n) => keep.has(n.code) || visible.length === rows.length)
    .map((n) => {
      const y = levels.get(n.layer) ?? 0;
      levels.set(n.layer, y + 1);
      return { ...n, t: lookup.get(n.code), y: 12 + y * 52, x: 12 + n.layer * 244 };
    });
  const pos = new Map(nodes.map((n) => [n.code, n]));
  const front = nodes
    .filter((n) => n.frontier != null && matches.has(n.code))
    .sort((a, b) => a.frontier! - b.frontier!);
  const width = Math.max(240, ...nodes.map((n) => n.x + 200)),
    height = Math.max(80, ...nodes.map((n) => n.y + 56));
  const events = (code: string) => ({
    onPointerEnter: () => setActive(code),
    onPointerLeave: () => setActive(""),
    onFocus: () => setActive(code),
    onBlur: () => setActive(""),
    onClick: () => {
      const t = lookup.get(code);
      if (t) show(t);
    },
  });
  function group(title: string, items: typeof nodes) {
    return (
      <div>
        <h2>
          {title}
          <small>{items.length}건</small>
        </h2>
        {items.map((n) => (
          <button key={n.code} {...events(n.code)}>
            <TicketRef ticket={n.t} code={n.code} />
            {n.t?.title}
            {[...n.reasons, n.ghost].map((s, i) => s && <small key={i}>{s}</small>)}
          </button>
        ))}
        {!items.length && <small>없음</small>}
      </div>
    );
  }
  return (
    <div className="dependency-view">
      <div className="frontier">
        {group(
          "바로 갈 수 있음",
          front.filter((n) => n.ready),
        )}
        {group(
          "선행 완료 · 투입 대기",
          front.filter((n) => !n.ready),
        )}
        {nodes.some((n) => n.ghost) &&
          group(
            "유령 running 의심",
            nodes.filter((n) => n.ghost),
          )}
      </div>
      <div className="graph-pane">
        <div className="graph-key">
          <strong>의존 그래프 · {nodes.length}건</strong>
          <span>선행 → 후속</span>
          <span>잠금 대기</span>
        </div>
        <div className="graph-scroll">
          {!nodes.length ? (
            <p>일치하는 티켓이 없습니다.</p>
          ) : (
            <div style={{ width, height, position: "relative" }}>
              <svg aria-hidden="true" style={{ width, height }}>
                {data.edges.map((e, i) => {
                  const a = pos.get(e.source),
                    b = pos.get(e.target);
                  if (!a || !b) return null;
                  const x = a.x + 184,
                    y = a.y + 21,
                    end = b.y + 21,
                    mid = (x + b.x) / 2;
                  const on = active === e.source || active === e.target;
                  return (
                    <path
                      key={i}
                      fill="none"
                      stroke={
                        on
                          ? "var(--status-ready)"
                          : e.kind === "FILE"
                            ? "var(--status-merging)"
                            : "currentColor"
                      }
                      strokeWidth={on ? 2 : 1.2}
                      opacity={on ? 1 : active ? 0.09 : 0.42}
                      strokeDasharray={e.kind === "FILE" ? "5 4" : undefined}
                      d={
                        b.x > x
                          ? `M${x} ${y} C${mid} ${y},${mid} ${end},${b.x} ${end}`
                          : `M${x} ${y} C${x + 40} ${y},${x + 40} ${end},${b.x + 184} ${end}`
                      }
                    />
                  );
                })}
              </svg>
              {nodes.map((n) => {
                const state = (
                  n.ready ? "ready" : n.t?.column || n.t?.status || "queued"
                ) as keyof typeof labels;
                return (
                  <button
                    key={n.code}
                    className="graph-node"
                    style={{
                      left: n.x,
                      top: n.y,
                      borderColor:
                        "color-mix(in srgb, var(--status-" +
                        state +
                        ") var(--border-opacity), transparent)",
                      opacity: active && !related.has(n.code) ? 0.38 : 1,
                    }}
                    title={n.code + " " + (n.t?.title || "")}
                    {...events(n.code)}
                  >
                    <strong style={{ color: "var(--status-" + state + ")" }}>
                      {n.code} · {labels[state]}
                      {n.ghost ? " ⚠" : ""}
                    </strong>
                    <span>{n.t?.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
