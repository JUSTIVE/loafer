import { Dependencies } from "./Dependencies";
import { MergeDashboard } from "./MergeDashboard";
import { Areas, StagePanel, TicketCode, TicketRef, statusIcons } from "./Insights";
import { RelayEnvironmentProvider } from "react-relay";
import {
  useBoard,
  saveTicket,
  control,
  environment,
  imported,
  readOnly,
  projectKey,
  panel,
} from "./relay";
import { TicketDetail } from "./TicketDetail";
import { Decisions, uid } from "./Decisions";
import { Command as Palette } from "cmdk";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  FolderLock,
  UserRound,
  LayoutDashboard,
  GitFork,
  Columns3,
  Vote,
  Plus,
  Search,
  Clock3,
  GitPullRequest,
  Layers,
  ArrowRight,
  Bot,
  X,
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
  code?: string;
  writePaths?: readonly string[];
  imported?: boolean;
  refCodes?: readonly string[];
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

const keys = Object.keys(labels);
const colors = keys.map((key) => "var(--status-" + key + ")");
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
const scrollTimers = new WeakMap<HTMLElement, number>();
function showScrollbar({ target }: React.UIEvent<HTMLDivElement>) {
  if (!(target instanceof HTMLElement) || !target.matches(".board, .lane-scroll")) return;
  window.clearTimeout(scrollTimers.get(target));
  target.classList.add("is-scrolling");
  scrollTimers.set(
    target,
    window.setTimeout(() => target.classList.remove("is-scrolling"), 800),
  );
}

function App() {
  const { b, live, projects } = useBoard();
  const [detail, inspect] = useState<number>();
  const [off, hide] = useState<string[]>([]);
  const [more, expandColumn] = useState<string[]>([]);
  const [focus, focusDecision] = useState<number>();
  const [expanded, expand] = useState(false);
  const [dark, setDark] = useState(document.documentElement.style.colorScheme !== "light");
  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    localStorage.setItem("loafer-theme", next);
    setDark(!dark);
  }
  const [v, view] = useState(
      new URLSearchParams(location.search).get("view") === "decisions"
        ? 1
        : new URLSearchParams(location.search).get("view") === "dependencies"
          ? 2
          : new URLSearchParams(location.search).get("view") === "dashboard"
            ? 0
            : 3,
    ),
    [q, search] = useState(""),
    [edit, open] = useState<Ticket | null>(null),
    [err, error] = useState("");
  const [palette, setPalette] = useState(false);
  React.useLayoutEffect(() => {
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

    search("");
  }
  function run(action: () => void) {
    setPalette(false);
    expand(false);
    action();
  }

  const rev = b.rev;
  const l = b.tickets,
    menus = [...views, ...b.menus.map((m) => m.name)],
    area = b.menus[v - 4]?.area;
  const status = (t: Ticket) => t.column || t.status;
  const all = React.useMemo(
    () => [
      ...l,
      ...b.ledger.map((d): Ticket & { id: number } => ({
        id: -Number(d.code.slice(2)),
        code: d.code,
        imported: true,
        kind: "결정",
        status: "done",
        area: "결정",
        title: d.summary || d.code,
        note: d.summary,
        quote: d.quote,
        compressed: d.compressed,
        day: d.day,
        scopes: d.scopes.join(", "),
        supersedes: d.supersedes.join(", "),
        refCodes: d.refs,
        paths: "",
        deps: [],
      })),
    ],
    [l, b.ledger],
  );
  const byId = new Map(all.map((t) => [t.id, t]));
  const dependents = new Map<number, typeof l>();
  for (const t of l)
    for (const id of t.deps) {
      if (!dependents.has(id)) dependents.set(id, []);
      dependents.get(id)!.push(t);
    }
  const selected = detail ? byId.get(detail) : undefined;
  const queues = [...new Set(l.filter((t) => !area || t.area === area).map((t) => t.area))];
  const list = l.filter(
    (t) =>
      (v < 3 || !off.includes(t.area)) &&
      (!area || t.area === area) &&
      (v !== 1 || t.kind === "결정") &&
      (t.code + " #" + t.id + " " + t.title + " " + t.area + " " + t.note)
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
      await control(service, paused, max);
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
      const count = await saveTicket(t, t.rev ?? rev);
      open(null);
      error("");
      if (count) view(count + 3);
    } catch (e) {
      error(e instanceof Error ? e.message : String(e));
    }
  }
  function badge(s: string) {
    const i = keys.indexOf(s),
      Icon = statusIcons[s as keyof typeof statusIcons];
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
      why = s === "blocked" ? t.error || t.blockedOn || t.wait : undefined;
    const deps = t.deps.map((id) => byId.get(id)!).filter(Boolean);
    const downstream = dependents.get(t.id!) || [];
    const since = t.gate?.start || t.queuedAt || t.startedAt;
    const elapsed = since
      ? Math.max(0, Math.floor(((t.mergedAt || Date.now()) - since) / 60000))
      : 0;
    const preview = t.result || t.brief || t.note || t.quote;
    const files = t.writePaths || t.paths.split(", ").filter(Boolean);
    const path = files[0] || "";
    const slash = path.lastIndexOf("/", path.length - 2);
    const split =
      slash > 0
        ? slash
        : Array.from(path)
            .slice(0, Math.ceil(Array.from(path).length / 2))
            .join("").length;
    const owner = t.agent || (t.startedAt ? "Codex" : t.auto ? "자동 투입" : "미지정");
    const rank = t.priority ?? 9;
    const more = (n: number) => (n > 1 ? <em className="more">+{n - 1}</em> : null);
    return (
      <button
        className="card ticket"
        key={t.id}
        draggable={!readOnly && !t.managed}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(t.id))}
        onClick={() => show(t)}
      >
        <small className="ticket-head">
          <TicketCode code={t.code} />
          <code className="rank" data-rank={rank < 0 ? "x" : Math.min(rank, 4)}>
            {priority(rank)}
          </code>
          <span className="owner" title={owner}>
            {t.auto ? <Bot /> : <UserRound />}
            <em>{owner}</em>
          </span>
        </small>
        <b>{t.title}</b>
        {preview && <div className="excerpt">{preview}</div>}
        <div className="ticket-meta">
          {t.kind === "결정" && (
            <small>
              <Vote />
              {uid(t.id!)} · {t.scopes || "common"}
            </small>
          )}
          {deps.length > 0 && (
            <small className="relation" title={deps.map((x) => x.title).join(", ")}>
              <GitFork />
              선행 {deps.filter((d) => d.status === "done").length}/{deps.length} ·{" "}
              <TicketRef ticket={deps[0]} />
              {more(deps.length)}
            </small>
          )}
          {downstream.length > 0 && (
            <small className="relation" title={downstream.map((d) => d.code).join(", ")}>
              <ArrowRight />
              후속 <TicketRef ticket={downstream[0]} />
              {more(downstream.length)}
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
          {t.paths && (
            <small
              className="path-row"
              title={`잠금 범위 ${files.length}개 · ${t.paths}`}
              style={
                {
                  "--lock-tint": `${10 + Math.min(18, 4 * Math.log2(Math.max(1, files.length)))}%`,
                } as React.CSSProperties
              }
            >
              <FolderLock />
              <em className="first-path" dir="ltr">
                <bdi>{path.slice(0, split)}</bdi>
                <bdi>{path.slice(split)}</bdi>
              </em>
              {more(files.length)}
            </small>
          )}
        </div>
        {s === "blocked" && !!t.fileDeps?.length && (
          <aside title={t.fileDeps.map((id) => byId.get(id)?.code || "#" + id).join(", ")}>
            잠금 대기{" "}
            <TicketRef
              ticket={byId.get(t.fileDeps[0])}
              code={byId.get(t.fileDeps[0])?.code || "#" + t.fileDeps[0]}
            />
            {more(t.fileDeps.length)}
          </aside>
        )}
        {why && !(t.fileDeps?.length && why.startsWith("경로 중복")) && <aside>{why}</aside>}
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
      running: b.services ? "동시 실행 한도 " + b.services.dispatchd.max : "작업 진행 중",
      blocked: "외부 조건 해결 필요",
      merging: "검증 · 병합 대기",
      done: "최근 완료순",
      canceled: "취소 · 대체된 작업",
    };
    return (
      <section
        id={"lane-" + s}
        style={{ "--lane": colors[keys.indexOf(s)] } as React.CSSProperties}
        key={s}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const t = l.find((x) => x.id === +e.dataTransfer.getData("text/plain"));
          if (!readOnly && t && !t.managed) {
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
          {!readOnly && (
            <button
              aria-label={labels[s as keyof typeof labels] + " 추가"}
              onClick={() => add(s === "ready" ? "queued" : s)}
            >
              <Plus />
            </button>
          )}
        </h3>
        <small className="hint">{hints[s]}</small>
        <div
          className="lane-scroll"
          role="region"
          aria-label={labels[s as keyof typeof labels] + " 티켓"}
          tabIndex={0}
        >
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
        </div>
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
          <select {...props} disabled={key === "kind" && edit.id != null}>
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
          <img src="/assets/loafer.svg" width="30" height="30" alt="" />
          {projects.length > 1 ? (
            <select
              aria-label="프로젝트 선택"
              value={projectKey}
              onChange={(e) =>
                location.assign(
                  e.target.value === "LOCAL"
                    ? "/"
                    : "/?project=" + encodeURIComponent(e.target.value.toLowerCase()),
                )
              }
            >
              {projects.map(({ key, name }) => (
                <option key={key} value={key}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            b.name
          )}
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
          {!readOnly && (
            <button
              aria-label="메뉴 추가"
              onClick={() => {
                expand(false);
                show({ ...blank, menu: true, name: "", area: "" });
              }}
            >
              <Plus /> 메뉴 추가
            </button>
          )}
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
                {!readOnly && (
                  <>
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
                  </>
                )}
                <Palette.Item keywords={["테마 전환", "theme"]} onSelect={() => run(toggleTheme)}>
                  {dark ? <Sun /> : <Moon />}
                  {dark ? "라이트 테마" : "다크 테마"}
                </Palette.Item>
              </Palette.Group>
              <Palette.Group heading="티켓">
                {l.map((t) => (
                  <Palette.Item
                    key={t.id}
                    value={t.code}
                    keywords={["#" + t.id, t.title, t.area, t.note]}
                    onSelect={() => run(() => show(t))}
                  >
                    <small>
                      <TicketRef ticket={t} />
                    </small>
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
            {menus[v]} <small>{v === 1 && imported ? b.ledger.length : list.length}</small>
          </h1>
          {v !== 1 && (
            <>
              <div className="search">
                <Search />
                <input placeholder="티켓 검색" value={q} onChange={(e) => search(e.target.value)} />
              </div>
            </>
          )}
          {readOnly ? (
            <small>
              {panel && (
                <a
                  className="project-controls"
                  href={
                    new URL(
                      panel.path,
                      location.protocol +
                        "//" +
                        location.hostname +
                        ":" +
                        (location.hostname.endsWith(".ts.net") ? panel.tailnet : panel.local),
                    ).href
                  }
                >
                  {b.name} 운영 패널 ↗
                </a>
              )}{" "}
              읽기 전용 {b.importedAt && new Date(b.importedAt).toLocaleString("ko-KR")}
            </small>
          ) : (
            <button className="primary" onClick={() => add()}>
              <Plus />
              {v === 1 ? "새 결정" : "새 티켓"}
            </button>
          )}
        </div>
        {!live && <p role="alert">로컬 서버 재연결 중 · 마지막 수신 상태입니다.</p>}
        {!edit && err && <p role="alert">{err}</p>}
        {v === 0 && (
          <>
            <div className="progress-line">
              <h2>진행률 {Math.round((group("done").length * 100) / (list.length || 1))}%</h2>
              <div className="bar">
                {keys.map((s, i) => (
                  <div key={s} style={{ flex: group(s).length, background: colors[i] }} />
                ))}
              </div>
            </div>
            <div className="state-strip">
              {keys.map((s) => (
                <button
                  className="card"
                  key={s}
                  onClick={() => {
                    navigate(3);
                    requestAnimationFrame(() =>
                      document
                        .getElementById("lane-" + s)
                        ?.scrollIntoView({ inline: "center", block: "nearest" }),
                    );
                  }}
                >
                  {badge(s)}
                  <span>{group(s).length}</span>
                </button>
              ))}
            </div>
            {b.dashboard && (
              <MergeDashboard
                data={b.dashboard}
                steps={b.timings}
                areas={list.map((t) => t.area)}
                open={(code) => {
                  const ticket = l.find((t) => t.code === code);
                  if (ticket) show(ticket);
                }}
              />
            )}
            {!b.dashboard && (
              <div className="merge-charts">
                <StagePanel steps={b.timings} />
                <Areas areas={list.map((t) => t.area)} />
              </div>
            )}
            {!readOnly && (
              <>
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
                                  {item ? (
                                    <>
                                      <TicketRef ticket={item} /> {item.gate?.step}
                                    </>
                                  ) : (
                                    "비어 있음"
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {service?.unavailable && <aside>{service.unavailable}</aside>}
                        {service?.error && <aside>{service.error}</aside>}
                        {jobs.map((t) => (
                          <button className="job" key={t.id} onClick={() => show(t)}>
                            <TicketRef ticket={t} /> {t.title}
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
              </>
            )}
            <h2>바로 시작할 수 있는 작업</h2>
            <div className="grid">{group("ready").map(card)}</div>
          </>
        )}
        {v === 1 && (
          <Decisions spec={b.spec ?? undefined} tickets={all} show={show} initial={focus} />
        )}
        {v === 2 && <Dependencies graph={b.graph} rows={l} visible={list} show={show} />}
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
            {!readOnly && (
              <>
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
              </>
            )}
          </div>
        )}
        {v >= 3 && !b.services?.dispatchd.online && running.length > 0 && (
          <aside>
            실행 확인 필요{" "}
            {running.map((t) => (
              <button key={t.id} onClick={() => show(t)}>
                <TicketRef ticket={t} /> {t.title}
              </button>
            ))}
          </aside>
        )}
        {v >= 3 && (
          <div className="board" onScrollCapture={showScrollbar}>
            {columnOrder.map(column)}
          </div>
        )}
        {v !== 1 && !list.length && <p>일치하는 티켓이 없습니다.</p>}
      </main>
      {selected && (
        <TicketDetail
          key={selected.id}
          t={selected}
          list={all}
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
                        .filter(
                          (s) =>
                            s !== "ready" &&
                            (edit.kind !== "결정" || ["done", "canceled", "queued"].includes(s)),
                        )
                        .map((s) => [s, labels[s as keyof typeof labels]]),
                    ),
                    queued: "대기 · 조건 충족 시 준비",
                  })}
                  {field("note", edit.kind === "결정" ? "요약 및 결정 결과" : "메모", "textarea")}
                  {edit.kind === "결정" ? (
                    <>
                      {field("day", "결정일", "date")}
                      {field("scopes", "범위 · 쉼표로 구분")}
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
                          <TicketRef ticket={t} /> {t.title}
                        </label>
                      ))}
                  </details>
                  {edit.kind === "작업" &&
                    field("paths", "작업 범위 (파일:함수 또는 파일, 쉼표로 구분)")}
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
createRoot(document.querySelector("#root")!).render(
  <RelayEnvironmentProvider environment={environment}>
    <React.Suspense fallback="불러오는 중…">
      <App />
    </React.Suspense>
  </RelayEnvironmentProvider>,
);
