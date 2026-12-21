import { closeOnScrim } from "./scrim";
import { TicketCode, TicketRef } from "./Insights";
import { useEffect, useState } from "react";
import { X, Pencil } from "lucide-react";
import type { Ticket } from "./main";
import { labels } from "../model";
import { activeSince, runningTime } from "./RunningTime";
import { uid } from "./Decisions";
import { fetchImportedDetails } from "./relay";
type Row = Ticket & { id: number };

export function TicketDetail({
  t,
  list,
  close,
  show,
  decision,
  edit,
}: {
  t: Row;
  list: Row[];
  close: () => void;
  show: (t: Row) => void;
  decision: (id: number) => void;
  edit: () => void;
}) {
  const lf = (id: number) => list.find((x) => x.id === id)?.code || "#" + id;
  const [log, setLog] = useState("");
  const [loading, busy] = useState(false);
  const [full, setFull] = useState<{
    brief?: string | null;
    paths?: readonly string[];
    bounces?: readonly { readonly at: number; readonly reason: string }[];
  }>();
  const [detailError, setDetailError] = useState(false);
  const code = t.imported && t.id > 0 ? t.code : undefined;
  useEffect(() => {
    if (!code) return;
    const sub = fetchImportedDetails(code).subscribe({
      next: ({ node }) => {
        if (node?.paths) setFull(node);
        else setDetailError(true);
      },
      error: () => setDetailError(true),
    });
    return () => sub.unsubscribe();
  }, [code]);
  async function load() {
    busy(true);
    try {
      const res = await fetch(t.imported
        ? "/api/roche/log?id=" + encodeURIComponent(t.code ?? "")
        : "/api/log/" + t.id);
      setLog(res.ok ? await res.text() : "로그를 읽을 수 없습니다.");
    } catch {
      setLog("서버 연결 실패");
    } finally {
      busy(false);
    }
  }
  function rich(text: string) {
    return text
      .split(/([A-Z]+-\d+|#[0-9]+|`[^`]+`|\*\*[^*]+\*\*|https?:\/\/[^\s]+)/g)
      .map((part, i) => {
        if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
        if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (/^https?:\/\//.test(part))
          return (
            <a key={i} target="_blank" rel="noreferrer" href={part}>
              {part}
            </a>
          );
        const x = list.find(
          (x) =>
            x.code === part ||
            (!t.imported &&
              /^(?:U-|#)\d+$/.test(part) &&
              x.id === Number(part.replace(/^(U-|#)/, "")) &&
              (!part.startsWith("U-") || x.kind === "결정")),
        );
        if (!x || !/^([A-Z]+-|#)\d+$/.test(part)) return part;
        return (
          <button
            key={i}
            className="ref"
            onClick={() => (part.startsWith("U-") ? decision(x.id) : show(x))}
          >
            <TicketRef code={part} ticket={x} />
          </button>
        );
      });
  }
  const since = activeSince(t);
  const ids = (a: number[] = []) => a.map((id) => lf(id)).join(" ");
  const fields = [
    ["대기 사유", t.wait],
    ["막힌 이유", t.error || t.blockedOn],
    ["취소 사유", t.canceledOn],
    ["선행 티켓", ids(t.deps)],
    ["잠금 대기", ids(t.fileDeps)],
    ["후속 티켓", ids(list.filter((x) => x.deps.includes(t.id)).map((x) => x.id))],
    ["쓰기 범위", (full?.paths ?? t.writePaths ?? t.paths.split(",")).map((v) => v.trim()).join("\n")],
    [t.status === "merging" ? "병합 진입" : "진행 시작", since ? runningTime(since, Date.now()) : ""],
    ["담당", t.agent || (t.startedAt && !t.imported ? "Codex" : "")],
    ["로컬 브랜치", t.localBranch],
    ["병합 커밋", t.mergeCommit],
    ["병합", t.mergeWait],
    ["작업 트리", t.worktree],
    ["결과", t.result],
    ["아키텍트 메모", t.archNote],
    ["병합 조건", t.mergeCondition],
    ["메모", t.note],
    ["원문", t.quote],
    ["참조 티켓", t.refCodes?.join(" ")],
    [
      "결정 참조",
      [
        t.decisionRef,
        ...list.filter((x) => x.kind === "결정" && t.deps.includes(x.id)).map((x) => uid(x.id)),
      ]
        .filter(Boolean)
        .join(" "),
    ],
  ];
  return (
    <dialog
      className="ticket-detail"
      aria-label="티켓 상세"
      ref={(el) => {
        if (el && !el.open) el.showModal();
      }}
      onCancel={close}
      {...closeOnScrim(close)}
    >
      <div className="line detail-header">
        <code>
          <TicketCode code={lf(t.id)} />
        </code>
        <span>{t.area}</span>
        <span>{labels[(t.column || t.status) as keyof typeof labels]}</span>
        {t.priority != null && (
          <code className="rank" data-rank={t.priority < 0 ? "x" : Math.min(4, t.priority)}>
            {t.priority <= -100
              ? "px" + (t.priority < -100 ? "+" + (-100 - t.priority) : "")
              : "p" + t.priority}
          </code>
        )}
        {t.arch && <span>검토 {t.arch === "approved" ? "승인" : "대기"}</span>}
        {!t.imported && !location.hostname.endsWith(".ts.net") && (
          <button className="detail-edit" disabled={t.managed} onClick={edit}>
            <Pencil />
            편집
          </button>
        )}
        <button className="detail-close" aria-label="닫기" onClick={close}>
          <X />
        </button>
      </div>
      <h2>{rich(t.title)}</h2>
      {!!full?.bounces?.length && (
        <section className="bounces" aria-label="병합 튕김 이력">
          <h4>병합에서 튕김 {full.bounces.length}번</h4>
          {full.bounces.map(({ at, reason }) => (
            <p key={at}>
              <time>{new Date(at).toLocaleString("ko-KR", { dateStyle: "short", timeStyle: "short" })}</time>
              <span>{reason}</span>
            </p>
          ))}
        </section>
      )}
      {code && !full && (
        detailError ? <p role="alert">티켓 상세를 불러오지 못했습니다.</p> : <p>티켓 상세 불러오는 중…</p>
      )}
      {(full ? full.brief : t.brief)?.split(/(?=배경:|할 일:|범위 밖:|완료 조건:|참고:)/).map((part, i) => {
        const heading = part.match(/^(배경|할 일|범위 밖|완료 조건|참고):/);
        return (
          <div key={i}>
            <h4>{heading?.[1] || "설명"}</h4>
            {part
              .slice(heading?.[0].length || 0)
              .trim()
              .replace(/\s+(?=\(\d+\) )/g, "\n")
              .split("\n")
              .map((line, j) => (
                <p key={j}>{rich(line.replace(/^[-•] /, "• "))}</p>
              ))}
          </div>
        );
      })}
      {t.gate && (
        <p>
          {t.gate.slot && "슬롯 " + t.gate.slot + " · "}
          {t.gate.step} {t.gate.start && new Date(t.gate.start).toLocaleString("ko-KR")}
        </p>
      )}
      {t.imported ? (
        <details>
          <summary>워커 실행 로그</summary>
          <button onClick={load} disabled={loading}>
            {loading ? "불러오는 중…" : "로그 불러오기"}
          </button>
          {log && <pre>{log}</pre>}
        </details>
      ) : t.events?.length ? (
        <details>
          <summary>자동 투입 · 병합 로그</summary>
          {t.events.map((e, i) => (
            <p key={i}>
              {new Date(e.time).toLocaleString("ko-KR")} · {e.text}
            </p>
          ))}
          <button onClick={load} disabled={loading}>
            {loading ? "읽는 중…" : "워커 및 검증 로그 보기"}
          </button>
          {log && <pre>{log}</pre>}
        </details>
      ) : null}
      <dl>
        {fields.map(([name, value]) =>
          value ? (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {name === "병합 커밋" || name === "쓰기 범위" || name === "작업 트리"
                  ? value
                  : rich(String(value))}
              </dd>
            </div>
          ) : null,
        )}
      </dl>
    </dialog>
  );
}
