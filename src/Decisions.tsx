import { BookOpen, List, Search, Link2 } from "lucide-react";
import { TicketRef } from "./Insights";
import { useState, useEffect } from "react";
import type { Ticket } from "./main";
import { labels } from "../model";
export const uid = (id: number) => "U-" + String(Math.abs(id)).padStart(4, "0");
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
  const [expanded, toggle] = useState(new Set<number>());
  const needle = q.trim().toLowerCase();
  const decisions = tickets.filter((t) => t.kind === "결정");
  const codes = new Map(tickets.map((t) => [t.code, t]));
  for (const d of decisions) codes.set(uid(d.id), d);
  const options = [...new Set(decisions.flatMap(scopes))];
  const selected = options.length > 1 && options.includes(scope) ? scope : "전체";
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
    return text.split(/([A-Z]+-\d+|`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
      if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
      if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
      const t = codes.get(part);
      if (!t) return part;
      return (
        <button
          key={i}
          className="ref"
          onClick={() => (part.startsWith("U") ? jump(t.id) : show(t))}
        >
          <TicketRef code={part} ticket={t} />
        </button>
      );
    });
  }
  const links = new Map<string, Set<string>>();
  for (const t of tickets) {
    const code = t.code || lf(t.id);
    for (const key of [
      ...t.deps.map(uid),
      ...([t.note, t.decisionRef, t.brief].join(" ").match(/U-\d+/g) || []),
    ]) {
      if (key === uid(t.id) && t.kind === "결정") continue;
      if (!links.has(key)) links.set(key, new Set());
      links.get(key)!.add(code);
    }
  }
  const refs = (d: Row) => [...new Set([...(d.refCodes || []), ...(links.get(uid(d.id)) || [])])];
  const replaces = (t: Ticket) => t.supersedes?.match(/U-\d+/g) || [];
  const replaced = new Map<string, Row[]>();
  for (const d of decisions)
    for (const code of replaces(d)) replaced.set(code, [...(replaced.get(code) || []), d]);
  const rows = decisions
    .filter(
      (d) =>
        (selected === "전체" || scopes(d).includes(selected)) &&
        [uid(d.id), d.title, d.quote, d.note, d.supersedes, ...refs(d)]
          .join(" ")
          .toLowerCase()
          .includes(needle),
    )
    .reverse();
  const packed = rows.filter((t) => t.compressed);
  function row(d: Row) {
    const newer = replaced.get(uid(d.id)) || [];
    const related = refs(d);
    const open = expanded.has(d.id);
    const heading = d.imported ? d.quote || d.note : d.title;
    return (
      <article key={d.id} id={uid(d.id)} className={"entry" + (focus === d.id ? " hit" : "")}>
        <div className="entry-index">
          <button className="ref" onClick={() => show(d)}>
            {uid(d.id)}
          </button>
          <time>{d.day || "날짜 미기록"}</time>
        </div>
        <div className="entry-body">
          <div className="entry-tags">
            {scopes(d).map((s) => (
              <span key={s} data-scope={s}>
                {s}
              </span>
            ))}
            {d.compressed && <span>압축</span>}
            {!d.imported && <span>{labels[d.status as keyof typeof labels]}</span>}
          </div>
          <button className="decision-title" onClick={() => show(d)}>
            {heading || uid(d.id)}
          </button>
          {!d.imported && d.quote && <blockquote>{d.quote}</blockquote>}
          {d.note && d.note !== heading && <div className="entry-summary">{inline(d.note)}</div>}
          {newer.length > 0 && <div>대체됨 → {inline(newer.map((t) => uid(t.id)).join(" "))}</div>}
          {d.supersedes && <div>대체한 결정 {inline(d.supersedes)}</div>}
          {!!related.length && (
            <div className="entry-links">
              <Link2 size={14} aria-label="참조 티켓" />
              {(open ? related : related.slice(0, 4)).map((code) => (
                <span key={code}>{inline(code)}</span>
              ))}
              {related.length > 4 && (
                <button
                  aria-expanded={open}
                  onClick={() =>
                    toggle((prev) => {
                      const next = new Set(prev);
                      if (open) next.delete(d.id);
                      else next.add(d.id);
                      return next;
                    })
                  }
                >
                  {open ? "접기" : "+" + (related.length - 4)}
                </button>
              )}
            </div>
          )}
        </div>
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
      <div className="ledger-tools">
        {(parts.length ? ["원장", "스펙 사양서"] : ["원장"]).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => change(m)}>
            {m === "원장" ? <List /> : <BookOpen />}
            {m}
          </button>
        ))}
        <div className="ledger-search">
          <Search />
          <input
            aria-label="결정 검색"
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
      </div>
      {mode === "원장" ? (
        <>
          {options.length > 1 && (
            <div className="ledger-scopes">
              {["전체", ...options].map((s) => (
                <button key={s} aria-pressed={selected === s} onClick={() => choose(s)}>
                  {s}
                  <span>
                    {s === "전체"
                      ? decisions.length
                      : decisions.filter((d) => scopes(d).includes(s)).length}
                  </span>
                </button>
              ))}
            </div>
          )}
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
          <div className="line spec-index">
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
                  <p className="spec-item">{inline(item.text)}</p>
                </div>
              ))}
            </article>
          ))}
        </>
      )}
    </div>
  );
}
