import { useEffect, useState } from "react";
import { labels } from "../model";

type ProgressRow = { label: string; done: number; total: number; detail?: string };
type Progress = {
  ref: string;
  generated: string;
  commits?: { hash: string; when: string; subject: string }[];
  queue_total: { done: number; total: number };
  first_playable: { enabled: boolean; rooms: string[] };
  facts: { label: string; value: string | number }[];
  groups: { title: string; note: string; rows: ProgressRow[] }[];
  areas: {
    area: string;
    avg: number | null;
    date: string;
    rubric: string;
    scored_by: string;
    scored: number;
    parts: {
      group: string;
      part: string;
      state: string;
      done: number;
      total: number;
      goty: number | null;
      gap?: string;
      source?: string;
    }[];
  }[];
};
type Python = {
  head: string;
  go: { files: number; lines: number; test_files: number; test_lines: number };
  progress: {
    percent: number;
    go_lines: number;
    py_lines: number;
    baseline: number | null;
    py_lines_by_status: Record<string, number>;
  };
  areas: { area: string; status: string; py_files: number; py_lines: number }[];
  tickets: { list: { id: string; title: string; status: string }[] };
};
export type ReportKind = "progress" | "pyexit";
export const reportLabels = { progress: "공정 진척도", pyexit: "탈 Python" };

function ProgressValue({ done, total }: { done: number; total: number }) {
  return (
    <>
      <progress aria-label="진척도" value={done} max={total || 1} /> {done}/{total}
    </>
  );
}

function ProjectProgress({ data }: { data: Progress }) {
  return (
    <>
      <div className="metrics">
        <div>
          <small>등록 작업 완료</small>
          <ProgressValue {...data.queue_total} />
        </div>
        <div>
          <small>첫 플레이 빌드 {data.first_playable.enabled ? "켜짐" : "꺼짐"}</small>
          <strong>{data.first_playable.rooms.join(", ") || "등록된 방 없음"}</strong>
        </div>
        {data.facts.map((f) => (
          <div key={f.label}>
            <small>{f.label}</small>
            <strong>{f.value}</strong>
          </div>
        ))}
      </div>
      {data.areas.map((a) => (
        <section key={a.area}>
          <h2>
            {a.area} {a.avg?.toFixed(2)}
          </h2>
          <p>
            {a.scored_by} · {a.rubric} · {a.date} · 채점 {a.scored}/{a.parts.length}
          </p>
          <table>
            <thead>
              <tr>
                <th>파트</th>
                <th>진척</th>
                <th>GOTY</th>
                <th>상태와 근거</th>
              </tr>
            </thead>
            <tbody>
              {a.parts.map((p) => (
                <tr key={p.group + p.part}>
                  <th scope="row">
                    {p.group} · {p.part}
                  </th>
                  <td>
                    <ProgressValue {...p} />
                  </td>
                  <td>{p.goty?.toFixed(2) ?? "미채점"}</td>
                  <td>
                    {p.state} {p.gap} {p.source && <code>{p.source}</code>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      {data.groups.map((g) => (
        <section key={g.title}>
          <h2>{g.title}</h2>
          <p>{g.note}</p>
          <table>
            <tbody>
              {g.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td>
                    <ProgressValue {...r} />
                  </td>
                  <td>{r.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      {!!data.commits?.length && (
        <section>
          <h2>main 최근 커밋</h2>
          <ul>
            {data.commits.map((commit) => (
              <li key={commit.hash}>
                <code>{commit.hash}</code> {commit.subject} · {commit.when}
              </li>
            ))}
          </ul>
        </section>
      )}
      <small>
        기준 <code>{data.ref}</code> · {data.generated}
      </small>
    </>
  );
}

function PythonProgress({ data, open }: { data: Python; open: (id: string) => void }) {
  const p = data.progress;
  return (
    <>
      <div className="metrics">
        <div>
          <small>전환 진척도</small>
          <strong>{p.percent.toFixed(1)}%</strong>
        </div>
        <div>
          <small>
            Go {data.go.files}개 · 시험 {data.go.test_files}개 ({data.go.test_lines}줄)
          </small>
          <strong>{p.go_lines}줄</strong>
        </div>
        <div>
          <small>남은 Python</small>
          <strong>{p.py_lines}줄</strong>
        </div>
      </div>
      <ProgressValue done={p.go_lines} total={p.go_lines + p.py_lines} />
      <p>
        {Object.entries(p.py_lines_by_status)
          .map(([label, lines]) => `${label} ${lines}줄`)
          .join(" · ")}
        {p.baseline != null && ` · 기준선 ${p.baseline}줄`}
      </p>
      <h2>영역별 Python</h2>
      <table>
        <thead>
          <tr>
            <th>영역</th>
            <th>상태</th>
            <th>파일</th>
            <th>줄</th>
          </tr>
        </thead>
        <tbody>
          {data.areas.map((a) => (
            <tr key={a.area}>
              <th scope="row">{a.area}</th>
              <td>{a.status}</td>
              <td>{a.py_files}</td>
              <td>{a.py_lines}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>전환 티켓</h2>
      <table>
        <tbody>
          {data.tickets.list.map((t) => (
            <tr key={t.id}>
              <td>
                <button onClick={() => open(t.id)}>{t.id}</button>
              </td>
              <td>{t.title}</td>
              <td>{labels[t.status as keyof typeof labels] ?? t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>
        기준 <code>{data.head.slice(0, 12)}</code>
      </small>
    </>
  );
}

export function RocheReport({ kind, open }: { kind: ReportKind; open: (id: string) => void }) {
  const [data, setData] = useState<Progress | Python>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/roche/" + kind, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error("보고서 조회 실패");
        return r.json();
      })
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [kind]);
  if (failed) return <p role="alert">보고서를 불러오지 못했습니다.</p>;
  if (!data) return <p>불러오는 중…</p>;
  return (
    <div className="roche-report">
      {"queue_total" in data ? (
        <ProjectProgress data={data} />
      ) : (
        <PythonProgress data={data} open={open} />
      )}
    </div>
  );
}
