import { TicketDetail } from "./TicketDetail";
import { Decisions, uid } from "./Decisions";
import { Command as Palette } from "cmdk";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Folder,
  UserRound,
  LayoutDashboard,
  GitFork,
  Columns3,
  Vote,
  Plus,
  Search,
  CircleDashed,
  CircleDot,
  Clock3,
  CircleCheck,
  GitPullRequest,
  Ban,
  CircleX,
  Layers,
  ArrowRight,
  Bot,
  X,
  SlidersHorizontal,
  Command,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import { labels } from "../model";
import "./style.css";
import * as stylex from "@stylexjs/stylex";
const styles = stylex.create({
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
});
export type Ticket = {
  fileDeps?: number[];
  events?: { time: number; text: string }[];
  priority?: number;
  gate?: { slot?: number; state: string; start?: number; step?: string };
  gateOrder?: number;
  arch?: string;
  agent?: string;
  brief?: string;
  blockedOn?: string;
  canceledOn?: string;
  result?: string;
  archNote?: string;
  mergeCondition?: string;
  decisionRef?: string;
  day?: string;
  quote?: string;
  scopes?: string;
  supersedes?: string;
  compressed?: boolean;
  column?: string;
  wait?: string;
  worktree?: string;
  id?: number;
  title: string;
  area: string;
  kind: string;
  deps: number[];
  status: string;
  note: string;
  paths: string;
  auto?: boolean;
  managed?: boolean;
  startedAt?: number;
  mergedAt?: number;
  queuedAt?: number;
  mergeWait?: string;
  mergeCommit?: string;
  localBranch?: string;
  error?: string;
  rev?: number;
  menu?: boolean;
  name?: string;
};
type Service = {
  online: boolean;
  paused: boolean;
  autoMerge?: boolean;
  max?: number;
  slots?: number;
  unavailable?: string;
  lastRun?: number;
  error?: string;
  base?: string;
};
type Board = {
  spec?: string;
  services?: Record<"dispatchd" | "merged", Service>;
  tickets: (Ticket & { id: number })[];
  menus: { name: string; area: string }[];
  rev: number;
  name: string;
};
const icons = [Clock3, Vote, CircleDashed, CircleDot, Ban, GitPullRequest, CircleCheck, CircleX];
const colors = [
  "light-dark(#74798a, #b0b7c6)",
  "light-dark(#a23789,#ed93da)",
  "light-dark(#137baf, #69cafa)",
  "light-dark(#5744dd, #ad9aff)",
  "light-dark(#ca4045, #ff888e)",
  "light-dark(#b06109, #f6bd71)",
  "light-dark(#15805c, #5edbb0)",
  "light-dark(#777, #a9adb8)",
];
const keys = Object.keys(labels);
const columnOrder = [
  "queued",
  "blocked",
  ...keys.filter((key) => key !== "queued" && key !== "blocked"),
];
const views = ["대시보드", "결정", "의존", "칸반"];
const blank = {
  title: "",
  area: "일반",
  kind: "작업",
  deps: [],
  status: "queued",
  note: "",
  paths: "",
  auto: true,
};
function App() {
  const [live, connected] = useState(true);
  const [detail, inspect] = useState<number>();
  const [off, hide] = useState<string[]>([]);
  const [more, expandColumn] = useState<string[]>([]);
  const [focus, focusDecision] = useState<number>();
  const [expanded, expand] = useState(false);
  const [dark, setDark] = useState(document.documentElement.style.colorScheme !== "light");
  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.style.colorScheme = next;
    localStorage.setItem("loafer-theme", next);
    setDark(!dark);
  }
  const [b, set] = useState<Board>(),
    [v, view] = useState(3),
    [q, search] = useState(""),
    [filter, select] = useState(""),
    [edit, open] = useState<Ticket | null>(null),
    [err, error] = useState("");
  useEffect(() => {
    const stream = new EventSource("/api/events");
    stream.onmessage = (event) => {
      const data = JSON.parse(event.data);
      set(data);
      open((prev) =>
        prev?.managed
          ? { ...(data.tickets.find((t: Ticket) => t.id === prev.id) || prev), rev: data.rev }
          : prev,
      );
      connected(true);
    };
    stream.onerror = () => connected(false);
    return () => stream.close();
  }, []);
  const [palette, setPalette] = useState(false);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        edit ||
        detail ||
        e.isComposing ||
        !(e.metaKey || e.ctrlKey) ||
        (e.code !== "KeyK" && e.key.toLowerCase() !== "k")
      )
        return;
      e.preventDefault();
      if (!e.repeat) setPalette((prev) => !prev);
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [edit, detail]);
  function navigate(index: number) {
    expand(false);
    focusDecision(undefined);

    hide([]);
    view(index);
    select("");
    search("");
  }
  function run(action: () => void) {
    setPalette(false);
    expand(false);
    action();
  }
  if (!b) return live ? "불러오는 중…" : "로컬 서버 재연결 중…";
  const rev = b.rev;
  const l = b.tickets,
    menus = [...views, ...b.menus.map((m) => m.name)],
    area = b.menus[v - 4]?.area;
  const status = (t: Ticket) => t.column || t.status;
  const selected = l.find((t) => t.id === detail);
  const queues = [...new Set(l.filter((t) => !area || t.area === area).map((t) => t.area))];
  const list = l.filter(
    (t) =>
      (v < 3 || !off.includes(t.area)) &&
      (!area || t.area === area) &&
      (v !== 1 || t.kind === "결정") &&
      (!filter || status(t) === filter) &&
      (
        "LF-" +
        String(t.id).padStart(3, "0") +
        " #" +
        t.id +
        " " +
        t.title +
        " " +
        t.area +
        " " +
        t.note
      )
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const group = (s: string) => list.filter((t) => status(t) === s);
  const running = l.filter((t) => t.managed && t.status === "running");
  const merging = l
    .filter((t) => t.managed && t.status === "merging")
    .sort(
      (a, b) =>
        (a.gateOrder ?? Infinity) - (b.gateOrder ?? Infinity) ||
        (a.priority ?? 9) - (b.priority ?? 9) ||
        (a.queuedAt ?? 0) - (b.queuedAt ?? 0) ||
        a.id - b.id,
    );
  const ready = l.filter((t) => status(t) === "ready" && t.auto && t.paths.trim());
  const delays = l.filter((t) => t.status === "queued").map((t) => t.wait || "");
  const completed = l.filter((t) => t.mergedAt && t.startedAt && t.status === "done");
  const avg = completed.reduce((n, t) => n + (t.mergedAt! - t.startedAt!), 0) / completed.length;
  const metrics = [
    ["자동 투입 가능", ready.length],
    ["선행 작업 대기", delays.filter((d) => d.startsWith("선행")).length],
    ["경로 충돌", delays.filter((d) => d.startsWith("경로")).length],
    [
      "미결 결정",
      l.filter((t) => t.kind === "결정" && !["done", "canceled"].includes(t.status)).length,
    ],
    ["자동화 실패", l.filter((t) => t.status === "blocked" && t.error).length],
    ["최근 24시간 병합", completed.filter((t) => Date.now() - t.mergedAt! < 86400000).length],
    ["평균 투입 → 병합", completed.length ? Math.max(1, Math.round(avg / 60000)) + "분" : "—"],
  ];
  async function toggle(service: string, paused?: boolean, max?: number) {
    error("");
    try {
      const r = await fetch("/api/board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service, paused, max }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
    } catch (e) {
      error(String(e));
    }
  }
  const max = b.services?.dispatchd.max ?? 4;
  const controls = (
    <div className="worker-limit">
      <button
        aria-label="자동 투입 한도 줄이기"
        disabled={max <= 1}
        onClick={() => toggle("dispatchd", undefined, max - 1)}
      >
        −
      </button>
      <span>한도 {max}</span>
      <button
        aria-label="자동 투입 한도 늘리기"
        onClick={() => toggle("dispatchd", undefined, max + 1)}
      >
        +
      </button>
    </div>
  );
  function show(t: Ticket) {
    if (t.id) {
      open(null);
      inspect(t.id);
      return;
    }
    error("");
    open({ ...t, rev });
  }
  function add(s = "queued") {
    show({
      ...blank,

      status: s,
      area: area || "일반",
      kind: v === 1 ? "결정" : "작업",
    });
  }
  async function save(t: Ticket) {
    try {
      const r = await fetch("/api/board", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rev: t.rev ?? rev,
          [t.menu ? "menu" : "ticket"]: t,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      open(null);
      error("");
      if (t.menu) view(data.menus.length + 3);
    } catch (e) {
      error(e instanceof Error ? e.message : String(e));
    }
  }
  function badge(s: string) {
    const i = keys.indexOf(s),
      Icon = icons[i];
    return (
      <strong {...stylex.props(styles.badge)} style={{ color: colors[i] }}>
        <Icon size={16} />
        {labels[s as keyof typeof labels]}
      </strong>
    );
  }
  function priority(n: number) {
    return n === -100 ? "px" : n < -100 ? "px+" + (-100 - n) : "p" + n;
  }
  function card(t: Ticket) {
    const s = status(t),
      why = t.error || (s === "blocked" ? t.blockedOn : s === "canceled" ? t.canceledOn : t.wait);
    const deps = l.filter((x) => t.deps.includes(x.id));
    const downstream = l.filter((x) => t.id && x.deps.includes(t.id));
    const since = t.gate?.start || t.queuedAt || t.startedAt;
    const elapsed = since
      ? Math.max(0, Math.floor(((t.mergedAt || Date.now()) - since) / 60000))
      : 0;
    const preview = t.result || t.brief || t.note || t.quote;
    return (
      <button
        className="card ticket"
        key={t.id}
        draggable={!t.managed}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(t.id))}
        onClick={() => show(t)}
      >
        <small>
          LF-{String(t.id).padStart(3, "0")}
          <code className={(t.priority ?? 9) <= 1 ? "urgent" : ""}>
            {priority(t.priority ?? 9)}
          </code>
          <span>{t.area}</span>
        </small>
        <b>{t.title}</b>
        {preview && <div className="excerpt">{preview}</div>}
        <div className="ticket-meta">
          <footer>
            {t.auto ? <Bot /> : <UserRound />}
            {t.agent || (t.startedAt ? "Codex" : t.auto ? "자동 투입" : "미지정")}
            {v < 3 && badge(s)}
          </footer>
          {t.kind === "결정" && (
            <small>
              <Vote />
              {uid(t.id!)} · {t.scopes || "common"}
            </small>
          )}
          {t.paths && (
            <small title={t.paths}>
              <Folder />
              {t.paths}
            </small>
          )}
          {deps.length > 0 && (
            <small title={deps.map((x) => x.title).join(", ")}>
              <GitFork />
              선행 {deps.filter((d) => d.status === "done").length}/{deps.length} ·{" "}
              {deps.map((x) => "#" + x.id).join(", ")}
            </small>
          )}
          {downstream.length > 0 && (
            <small>
              <ArrowRight />
              후속 {downstream.map((d) => "#" + d.id).join(", ")}
            </small>
          )}
          {t.mergeCommit && (
            <small>
              <GitPullRequest />
              {t.mergeCommit.slice(0, 8)}
            </small>
          )}
          {s === "merging" && (
            <small>
              {t.gate?.slot && "슬롯 " + t.gate.slot + " · "}
              {t.mergeWait || "순서 대기"} ·{" "}
              {(t.managed ? merging : l.filter((x) => x.status === "merging")).findIndex(
                (x) => x.id === t.id,
              ) + 1}
              번째
            </small>
          )}
          {since && (
            <small>
              <Clock3 />
              {elapsed < 1 ? "1분 미만" : elapsed + "분"}
              {t.mergedAt ? " 소요" : " 경과"}
            </small>
          )}
        </div>
        {!!t.fileDeps?.length && !why?.startsWith("경로 중복") && (
          <aside>파일 대기 {t.fileDeps.map((id) => "#" + id).join(", ")}</aside>
        )}
        {why && <aside>{why}</aside>}
      </button>
    );
  }
  function column(s: string) {
    const rows = group(s).sort((a, b) =>
      s === "done" || s === "canceled"
        ? (b.mergedAt || 0) - (a.mergedAt || 0) || b.id - a.id
        : s === "merging"
          ? (a.gateOrder ?? Infinity) - (b.gateOrder ?? Infinity) ||
            (a.priority ?? 9) - (b.priority ?? 9) ||
            a.id - b.id
          : (a.priority ?? 9) - (b.priority ?? 9) || a.id - b.id,
    );
    const shown = more.includes(s) || q ? rows : rows.slice(0, 20);
    const hints: Record<string, string> = {
      queued: "선행 작업 · 경로 · 결정 대기",
      ready: "선행 조건 충족",
      arch: "아키텍트 승인 필요",
      running: "동시 실행 한도 " + (b?.services?.dispatchd.max ?? "—"),
      blocked: "외부 조건 해결 필요",
      merging: "검증 · 승인 · 병합 대기",
      done: "최근 완료순",
      canceled: "취소 · 대체된 작업",
    };
    return (
      <section
        key={s}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const t = l.find((x) => x.id === +e.dataTransfer.getData("text/plain"));
          if (t && !t.managed) {
            save({
              ...t,
              status: s,
              arch: s === "arch" ? "pending" : t.arch === "pending" ? "approved" : t.arch,
            });
          }
        }}
      >
        <h3>
          {badge(s)}{" "}
          <small>
            {rows.length}
            {s === "running" && b?.services?.dispatchd.max ? " / " + b.services.dispatchd.max : ""}
          </small>
          <button
            aria-label={labels[s as keyof typeof labels] + " 추가"}
            onClick={() => add(s === "ready" ? "queued" : s)}
          >
            <Plus />
          </button>
        </h3>
        <small className="hint">{hints[s]}</small>
        {s === "merging"
          ? [true, false].map((pinned) => {
              const subset = shown.filter((t) => (t.gate ? pinned : !pinned));
              return subset.length ? (
                <div key={String(pinned)}>
                  <small className="hint">
                    {pinned ? "검증 진행 · 통과" : "순서 대기"} {subset.length}
                  </small>
                  {subset.map(card)}
                </div>
              ) : null;
            })
          : shown.map(card)}
        {shown.length < rows.length && (
          <button onClick={() => expandColumn([...more, s])}>
            {rows.length - shown.length}건 더 보기
          </button>
        )}
        {!rows.length && <div className="empty">티켓 없음</div>}
      </section>
    );
  }
  function field(
    key:
      | "priority"
      | "arch"
      | "agent"
      | "brief"
      | "result"
      | "blockedOn"
      | "canceledOn"
      | "archNote"
      | "mergeCondition"
      | "decisionRef"
      | "quote"
      | "day"
      | "scopes"
      | "supersedes"
      | "name"
      | "title"
      | "area"
      | "kind"
      | "status"
      | "note"
      | "paths",
    label: string,
    type = "text",
    opts?: Record<string, string>,
  ) {
    if (!edit) return null;
    const props = {
      value: edit[key] ?? "",
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
      ) => open({ ...edit, [key]: e.target.value }),
    };
    return (
      <label>
        {label}
        {opts ? (
          <select {...props}>
            {Object.entries(opts).map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        ) : type === "textarea" ? (
          <textarea {...props} />
        ) : (
          <input
            type={type || "text"}
            required={["area", "name", "title"].includes(key)}
            {...props}
          />
        )}
      </label>
    );
  }
  return (
    <>
      <header className={expanded ? "expanded" : ""}>
        <div className="brand">
          <i>
            <Command />
          </i>
          {b.name}
          <button
            className="menu-toggle"
            aria-label="메인 메뉴"
            aria-expanded={expanded}
            aria-controls="navigation"
            onClick={() => expand(!expanded)}
          >
            {expanded ? <X /> : <Menu />}
          </button>
        </div>
        <button
          className="quick"
          aria-keyshortcuts="Meta+k Control+k"
          onClick={() => setPalette(true)}
        >
          <Search />
          빠른 검색<kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}</kbd>
        </button>
        <nav id="navigation" aria-label="메인 메뉴">
          {menus.map((name, i) => {
            const Icon = [LayoutDashboard, Vote, GitFork, Columns3][i] || Layers;
            return (
              <button
                key={i}
                aria-current={v === i ? "page" : undefined}
                className={v === i ? "active" : ""}
                onClick={() => navigate(i)}
              >
                <Icon />
                {name}
              </button>
            );
          })}
          <button
            aria-label="메뉴 추가"
            onClick={() => {
              expand(false);
              show({ ...blank, menu: true, name: "", area: "" });
            }}
          >
            <Plus /> 메뉴 추가
          </button>
        </nav>
        <button className="theme" onClick={toggleTheme}>
          {dark ? <Sun /> : <Moon />}
          {dark ? "라이트 테마" : "다크 테마"}
        </button>
      </header>
      {palette && (
        <dialog
          className="palette"
          aria-label="빠른 검색"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => setPalette(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPalette(false);
          }}
        >
          <Palette loop label="명령 및 티켓 검색">
            <div className="palette-input">
              <Search />
              <Palette.Input autoFocus placeholder="메뉴, 명령 또는 티켓 검색…" />
              <button aria-label="검색 닫기" onClick={() => setPalette(false)}>
                <kbd>Esc</kbd>
              </button>
            </div>
            <Palette.List>
              <Palette.Empty>검색 결과가 없습니다.</Palette.Empty>
              <Palette.Group heading="이동">
                {menus.map((name, i) => {
                  const Icon = [LayoutDashboard, Vote, GitFork, Columns3][i] || Layers;
                  return (
                    <Palette.Item
                      key={i}
                      value={"view-" + i}
                      keywords={[name]}
                      onSelect={() => run(() => navigate(i))}
                    >
                      <Icon />
                      {name}
                    </Palette.Item>
                  );
                })}
              </Palette.Group>
              <Palette.Group heading="명령">
                <Palette.Item onSelect={() => run(() => add())}>
                  <Plus />
                  {v === 1 ? "새 결정" : "새 티켓"}
                </Palette.Item>
                <Palette.Item
                  onSelect={() => run(() => show({ ...blank, menu: true, name: "", area: "" }))}
                >
                  <Layers />
                  메뉴 추가
                </Palette.Item>
                <Palette.Item keywords={["테마 전환", "theme"]} onSelect={() => run(toggleTheme)}>
                  {dark ? <Sun /> : <Moon />}
                  {dark ? "라이트 테마" : "다크 테마"}
                </Palette.Item>
              </Palette.Group>
              <Palette.Group heading="티켓">
                {l.map((t) => (
                  <Palette.Item
                    key={t.id}
                    value={"LF-" + String(t.id).padStart(3, "0")}
                    keywords={["#" + t.id, t.title, t.area, t.note]}
                    onSelect={() => run(() => show(t))}
                  >
                    <small>LF-{String(t.id).padStart(3, "0")}</small>
                    {t.title}
                  </Palette.Item>
                ))}
              </Palette.Group>
            </Palette.List>
          </Palette>
        </dialog>
      )}
      <main>
        <div className="toolbar">
          <h1>
            {menus[v]} <small>{list.length}</small>
          </h1>
          {v !== 1 && (
            <>
              <div className="search">
                <Search />
                <input placeholder="티켓 검색" value={q} onChange={(e) => search(e.target.value)} />
              </div>
              <div className="filter">
                <SlidersHorizontal />
                <select
                  aria-label="상태 필터"
                  value={filter}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">전체 상태</option>
                  {keys.map((s) => (
                    <option key={s} value={s}>
                      {labels[s as keyof typeof labels]}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}
          <button className="primary" onClick={() => add()}>
            <Plus />
            {v === 1 ? "새 결정" : "새 티켓"}
          </button>
        </div>
        {!live && <p role="alert">로컬 서버 재연결 중 · 마지막 수신 상태입니다.</p>}
        {!edit && err && <p role="alert">{err}</p>}
        {v === 0 && (
          <>
            <h2>
              프로젝트 진행률 · {Math.round((group("done").length * 100) / (list.length || 1))}%
            </h2>
            <div className="bar">
              {keys.map((s, i) => (
                <div key={s} style={{ flex: group(s).length, background: colors[i] }} />
              ))}
            </div>
            <div className="grid">
              {keys.map((s) => (
                <button
                  className="card"
                  key={s}
                  onClick={() => {
                    select(s);
                    view(3);
                  }}
                >
                  {badge(s)}
                  <h2>{group(s).length}</h2>
                </button>
              ))}
            </div>
            <h2>
              자동화 <small>프로젝트 전체</small>
            </h2>
            <div className="machines">
              {(["dispatchd", "merged"] as const).map((role) => {
                const service = b.services?.[role];
                const dispatch = role === "dispatchd";
                const jobs = dispatch ? running : merging;
                const Icon = dispatch ? Bot : GitPullRequest;
                return (
                  <article key={role}>
                    <div className="machine-title">
                      <Icon />
                      {dispatch ? "자동 투입" : "병합기계"}
                      <span data-live={service?.online && !service.paused}>
                        {!service?.online
                          ? "오프라인"
                          : service.paused
                            ? "일시정지"
                            : service.error
                              ? "오류"
                              : "가동 중"}
                      </span>
                      <button
                        disabled={!service?.online}
                        onClick={() => toggle(role, !service?.paused)}
                      >
                        {service?.paused ? "재개" : "일시정지"}
                      </button>
                    </div>
                    <h2>
                      {dispatch
                        ? jobs.length + " / " + (service?.max ?? "—") + " 워커"
                        : jobs.length +
                          "건 · 검증 " +
                          jobs.filter((t) => t.gate?.slot).length +
                          "/" +
                          (service?.slots ?? 4)}
                      <small>
                        {dispatch
                          ? "준비 " + ready.length + "건"
                          : service?.autoMerge
                            ? "자동 병합"
                            : "수동 병합"}
                      </small>
                    </h2>
                    <small>
                      {service?.base || "—"} · 마지막 확인{" "}
                      {service?.lastRun
                        ? new Date(service.lastRun).toLocaleTimeString("ko-KR")
                        : "—"}
                    </small>
                    {dispatch ? (
                      controls
                    ) : (
                      <div className="slots">
                        {Array.from({ length: service?.slots || 4 }, (_, i) => {
                          const item = jobs.find((t) => t.gate?.slot === i + 1);
                          return (
                            <button key={i} disabled={!item} onClick={() => item && show(item)}>
                              슬롯 {i + 1} ·{" "}
                              {item ? "LF-" + item.id + " " + item.gate?.step : "비어 있음"}
                            </button>
                          );
                        })}
                      </div>
                    )}
                    {service?.unavailable && <aside>{service.unavailable}</aside>}
                    {service?.error && <aside>{service.error}</aside>}
                    {jobs.map((t) => (
                      <button className="job" key={t.id} onClick={() => show(t)}>
                        #{t.id} {t.title}
                        <small>{dispatch ? "진행 중" : t.mergeWait || "확인 대기"}</small>
                      </button>
                    ))}
                  </article>
                );
              })}
            </div>
            <div className="metrics">
              {metrics.map(([title, n]) => (
                <div key={title}>
                  <small>{title}</small>
                  <strong>{n}</strong>
                </div>
              ))}
            </div>
            {l.some((t) => t.status === "blocked" && t.error) && (
              <>
                <h2>자동화 실패</h2>
                <div className="grid">
                  {l.filter((t) => t.status === "blocked" && t.error).map(card)}
                </div>
              </>
            )}
            <h2>바로 시작할 수 있는 작업</h2>
            <div className="grid">{group("ready").map(card)}</div>
          </>
        )}
        {v === 1 && <Decisions spec={b.spec} tickets={l} show={show} initial={focus} />}
        {v === 2 && (
          <>
            {list
              .filter((t) => t.deps.length)
              .map((t) => (
                <div className="edge" key={t.id}>
                  <div>
                    {t.deps.map((id) => {
                      const x = l.find((a) => a.id === id);
                      if (!x) return null;
                      return (
                        <button key={id} onClick={() => show(x)}>
                          {badge(status(x))} #{id} {x.title}
                        </button>
                      );
                    })}
                  </div>
                  <ArrowRight />
                  {card(t)}
                </div>
              ))}
            {!list.some((t) => t.deps.length) && "연결된 티켓이 없습니다."}
          </>
        )}
        {v >= 3 && (
          <div className="line board-controls">
            {queues.map((name) => (
              <button
                key={name}
                aria-pressed={!off.includes(name)}
                onClick={() =>
                  hide(off.includes(name) ? off.filter((n) => n !== name) : [...off, name])
                }
              >
                {name}
              </button>
            ))}
            <button
              className="dispatch"
              disabled={!b.services?.dispatchd.online}
              onClick={() => toggle("dispatchd", !b.services?.dispatchd.paused)}
            >
              <Bot />
              자동투입{" "}
              {b.services?.dispatchd.online
                ? b.services.dispatchd.paused
                  ? "OFF"
                  : "ON"
                : "오프라인"}{" "}
              · {running.length}/{max}
            </button>
            {controls}
          </div>
        )}
        {v >= 3 && !b.services?.dispatchd.online && running.length > 0 && (
          <aside>
            실행 확인 필요{" "}
            {running.map((t) => (
              <button key={t.id} onClick={() => show(t)}>
                #{t.id} {t.title}
              </button>
            ))}
          </aside>
        )}
        {v >= 3 && (
          <div className="board">
            {columnOrder.filter((s) => !filter || s === filter).map(column)}
          </div>
        )}
        {v !== 1 && !list.length && <p>일치하는 티켓이 없습니다.</p>}
      </main>
      {selected && (
        <TicketDetail
          key={selected.id}
          t={selected}
          list={l}
          close={() => inspect(undefined)}
          show={show}
          decision={(id) => {
            inspect(undefined);
            navigate(1);
            focusDecision(id);
          }}
          edit={() => {
            inspect(undefined);
            open({ ...selected, rev });
          }}
        />
      )}
      {edit && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => open(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save(edit);
            }}
          >
            <h2>
              {edit.menu ? "분류별 메뉴 추가" : edit.id ? "LF-" + edit.id : "새 티켓"}
              <button type="button" aria-label="닫기" onClick={() => open(null)}>
                <X />
              </button>
            </h2>
            <fieldset disabled={edit.managed}>
              {edit.menu ? (
                <>
                  {field("name", "메뉴 이름")}
                  {field("area", "표시할 티켓 분류")}
                </>
              ) : (
                <>
                  {field("title", "제목")}
                  <div className="pair">
                    {field("area", "분류")}
                    {field("kind", "유형", "", { 작업: "작업", 결정: "결정" })}
                  </div>
                  {field("status", "상태", "", {
                    ...Object.fromEntries(
                      keys
                        .filter((s) => s !== "ready")
                        .map((s) => [s, labels[s as keyof typeof labels]]),
                    ),
                    queued: "대기 · 조건 충족 시 준비",
                  })}
                  {field("note", edit.kind === "결정" ? "요약 및 결정 결과" : "메모", "textarea")}
                  {edit.kind === "결정" ? (
                    <>
                      {field("day", "결정일", "date")}
                      {field("scopes", "범위 · common, art, sound, design, dev")}
                      {field("quote", "원문", "textarea")}
                      {field("supersedes", "대체한 결정 번호 · U-0001")}
                      <label>
                        <input
                          type="checkbox"
                          checked={!!edit.compressed}
                          onChange={(e) => open({ ...edit, compressed: e.target.checked })}
                        />
                        압축 요약
                      </label>
                    </>
                  ) : (
                    <>
                      <div className="pair">{field("priority", "우선순위", "number")}</div>
                      {field("brief", "작업 브리프", "textarea")}
                      {edit.status === "blocked" && field("blockedOn", "막힌 이유")}
                      {edit.status === "canceled" && field("canceledOn", "취소 사유")}
                      <details>
                        <summary>담당 · 검토 · 결과</summary>
                        {field("agent", "담당")}
                        {field("arch", "아키텍트 검토", "", {
                          "": "해당 없음",
                          pending: "검토 대기",
                          approved: "승인",
                        })}
                        {field("archNote", "아키텍트 메모", "textarea")}
                        {field("mergeCondition", "병합 조건")}
                        {field("result", "결과", "textarea")}
                        {field("decisionRef", "결정 참조 · U-0001")}
                      </details>
                    </>
                  )}

                  <details>
                    <summary>선행 티켓 ({edit.deps.length})</summary>
                    {l
                      .filter((t) => t.id !== edit.id)
                      .map((t) => (
                        <label key={t.id}>
                          <input
                            type="checkbox"
                            checked={edit.deps.includes(t.id)}
                            onChange={(e) =>
                              open({
                                ...edit,
                                deps: e.target.checked
                                  ? [...edit.deps, t.id]
                                  : edit.deps.filter((x) => x !== t.id),
                              })
                            }
                          />
                          #{t.id} {t.title}
                        </label>
                      ))}
                  </details>
                  {field("paths", "작업 경로 (쉼표로 구분)")}
                  {edit.kind === "작업" && (
                    <label>
                      <input
                        type="checkbox"
                        checked={edit.auto ?? true}
                        onChange={(e) => open({ ...edit, auto: e.target.checked })}
                      />
                      자동 투입 허용 · 작업 경로 필요
                    </label>
                  )}
                  {edit.error && <aside>{edit.error}</aside>}
                </>
              )}
              <button className="primary">{edit.managed ? "자동화 처리 중" : "저장"}</button>
            </fieldset>
            {err && <p role="alert">{err}</p>}
          </form>
        </dialog>
      )}
    </>
  );
}
createRoot(document.querySelector("#root")!).render(<App />);
