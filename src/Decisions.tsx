import { useState, useEffect } from "react";
import type { Ticket } from "./main";
import { labels } from "../model";
export const uid = (id: number) => "U-" + String(id).padStart(4, "0");
const lf = (id: number) => "LF-" + String(id).padStart(3, "0");
type Row = Ticket & { id: number };
const scopes = (t: Ticket) => (t.scopes || "common").split(/[, ]+/).filter(Boolean);
export function Decisions({
  tickets,
  spec,
  show,
  initial,
}: {
  tickets: Row[];
  spec?: string;
  show: (t: Ticket) => void;
  initial?: number;
}) {
  const [mode, change] = useState("원장"),
    [scope, choose] = useState("전체"),
    [q, search] = useState(""),
    [focus, setFocus] = useState(initial);
  const needle = q.trim().toLowerCase();
  const decisions = tickets.filter((t) => t.kind === "결정");
  function jump(id: number) {
    change("원장");
    choose("전체");
    search("");
    setFocus(id);
  }
  useEffect(() => {
    if (focus) document.getElementById(uid(focus))?.scrollIntoView?.({ block: "center" });
  }, [focus, mode, q, scope]);
  useEffect(() => {
    if (initial) jump(initial);
  }, [initial]);
  function inline(text: string) {
    return text.split(/(U-\d+|LF-\d+|`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
      if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
      if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
      const t = tickets.find((t) => t.id === Number(part.split("-")[1]));
      if (!t || !/^(U|LF)-\d+$/.test(part) || (part.startsWith("U") && t.kind !== "결정"))
        return part;
      return (
        <button
          key={i}
          className="ref"
          onClick={() => (part.startsWith("U") ? jump(t.id) : show(t))}
        >
          {part}
        </button>
      );
    });
  }
  const refs = (d: Row) =>
    tickets.filter(
      (t) =>
        t.id !== d.id &&
        (t.deps.includes(d.id) ||
          [t.note, t.decisionRef, t.brief].join(" ").match(/U-\d+/g)?.includes(uid(d.id))),
    );
  const replaces = (t: Ticket) => t.supersedes?.match(/U-\d+/g) || [];
  const rows = decisions
    .filter(
      (d) =>
        (scope === "전체" || scopes(d).includes(scope)) &&
        [uid(d.id), d.title, d.quote, d.note, d.supersedes, ...refs(d).map((t) => lf(t.id))]
          .join(" ")
          .toLowerCase()
          .includes(needle),
    )
    .reverse();
  const packed = rows.filter((t) => t.compressed);
  function row(d: Row) {
    const newer = decisions.filter((t) => replaces(t).some((id) => id === uid(d.id)));
    return (
      <article key={d.id} id={uid(d.id)} className={focus === d.id ? "hit" : ""}>
        <div className="line">
          <button className="ref" onClick={() => show(d)}>
            {uid(d.id)}
          </button>
          <small>{d.day || "날짜 미기록"}</small>
          {scopes(d).map((s) => (
            <code key={s}>{s}</code>
          ))}
          {d.compressed && <code>압축</code>}
          <small>{labels[d.status as keyof typeof labels]}</small>
        </div>
        <button className="decision-title" onClick={() => show(d)}>
          {d.title}
        </button>
        {d.quote && <blockquote>{d.quote}</blockquote>}
        <div>{inline(d.note)}</div>
        {newer.length > 0 && <div>대체됨 → {inline(newer.map((t) => uid(t.id)).join(" "))}</div>}
        {d.supersedes && <div>대체한 결정 {inline(d.supersedes)}</div>}
        {refs(d).length > 0 && (
          <div>
            참조 티켓{" "}
            {inline(
              refs(d)
                .map((t) => lf(t.id))
                .join(" "),
            )}
          </div>
        )}
      </article>
    );
  }
  const [intro, ...parts] = (spec || "").split(/^## /m);
  const sections = parts
    .map((part, i) => {
      const [heading, ...body] = part.split("\n");
      let sub = "";
      const items = body.flatMap((line) => {
        if (line.startsWith("### ")) {
          sub = line.slice(4);
          return [];
        }
        return line.trim() && [heading, sub, line].join(" ").toLowerCase().includes(needle)
          ? [{ sub, text: line.replace(/^[-*] /, "") }]
          : [];
      });
      return { heading, items, i };
    })
    .filter((s) => s.items.length);
  return (
    <div className="ledger">
      <div className="line">
        {["원장", "스펙 사양서"].map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => change(m)}>
            {m}
          </button>
        ))}
        <input
          type="search"
          placeholder={
            mode === "원장" ? "번호·원문·요약·티켓 ID 검색" : "스펙 규칙·U-번호·키워드 검색"
          }
          value={q}
          onChange={(e) => {
            search(e.target.value);
            setFocus(undefined);
          }}
        />
      </div>
      {mode === "원장" ? (
        <>
          <div className="line">
            {[
              ...new Set([
                "전체",
                "common",
                "art",
                "sound",
                "design",
                "dev",
                ...decisions.flatMap(scopes),
              ]),
            ].map((s) => (
              <button key={s} aria-pressed={scope === s} onClick={() => choose(s)}>
                {s}
              </button>
            ))}
          </div>
          {!rows.length && <p>맞는 결정이 없습니다.</p>}
          {rows.filter((t) => !t.compressed).map(row)}
          {!!packed.length && (
            <details open={!!needle || !!focus}>
              <summary>
                압축 요약 {packed.length}건 · {uid(packed.at(-1)!.id)} ~ {uid(packed[0].id)}
              </summary>
              {packed.map(row)}
            </details>
          )}
        </>
      ) : (
        <>
          <h2>{intro.split("\n")[0].replace(/^# /, "") || "스펙 사양서"}</h2>
          {inline(intro.split("\n").slice(1).join(" "))}
          <div className="line">
            {sections.map((s) => (
              <a key={s.i} href={"#spec-" + s.i}>
                {s.heading}
              </a>
            ))}
          </div>
          {!sections.length && (
            <p>{spec ? "검색 결과가 없습니다." : "docs/feedback/spec.md를 찾을 수 없습니다."}</p>
          )}
          {sections.map((s) => (
            <article key={s.i} id={"spec-" + s.i}>
              <h2>{s.heading}</h2>
              {s.items.map((item, i) => (
                <div key={i}>
                  {item.sub && s.items[i - 1]?.sub !== item.sub && <h4>{item.sub}</h4>}
                  <p>· {inline(item.text)}</p>
                </div>
              ))}
            </article>
          ))}
        </>
      )}
    </div>
  );
}
