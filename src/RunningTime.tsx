import { useEffect, useState } from "react";
import { Clock3 } from "lucide-react";

const MINUTE = 60_000;

function clock(at: number, now: number) {
  const start = new Date(at);
  const time = start.toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return start.toDateString() === new Date(now).toDateString()
    ? time
    : `${start.getMonth() + 1}/${start.getDate()} ${time}`;
}

const STAGES = {
  running: { event: "시작", suffix: "경과", label: "진행 시작" },
  merging: { event: "진입", suffix: "경과", label: "비선점 큐 진입" },
  done: { event: "완료", suffix: "전", label: "완료 시각" },
  canceled: { event: "취소", suffix: "전", label: "취소 시각" },
} as const;

type Stage = keyof typeof STAGES;
type Timed = {
  status: string;
  startedAt?: number;
  gate?: { start?: number };
  closedAt?: number;
  imported?: boolean;
};

function duration(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  if (minutes < 1) return "1분 미만";
  const hours = Math.floor(minutes / 60);
  if (hours >= 24) return `${Math.floor(hours / 24)}일`;
  return [hours && `${hours}시간`, minutes % 60 && `${minutes % 60}분`].filter(Boolean).join(" ");
}

function entered(t: Timed, stage: Stage) {
  switch (stage) {
    case "running":
      return t.startedAt;
    case "merging":
      return t.gate && (t.imported ? t.startedAt : t.gate.start);
    case "done":
    case "canceled":
      return t.closedAt;
  }
}

const isStage = (status: string): status is Stage => Object.hasOwn(STAGES, status);

export function stageTime(t: Timed) {
  const at = isStage(t.status) ? entered(t, t.status) : undefined;
  return isStage(t.status) && at ? { stage: t.status, at } : undefined;
}

type StageTime = NonNullable<ReturnType<typeof stageTime>>;

function parts({ stage, at }: StageTime, now: number) {
  const { event, suffix } = STAGES[stage];
  const length =
    suffix === "전" && now - at < MINUTE ? "방금" : `${duration(now - at)} ${suffix}`;
  return [`${clock(at, now)} ${event}`, length] as const;
}

export function stageRow(time: StageTime, now: number) {
  return [STAGES[time.stage].label, parts(time, now).join(" · ")] as const;
}

export function RunningTime({ time }: { time: StageTime }) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), MINUTE / 2);
    return () => clearInterval(timer);
  }, []);
  const [entry, length] = parts(time, now);
  return (
    <div className="running-time" data-stage={time.stage}>
      <Clock3 />
      <span>{entry}</span>
      <strong>{length}</strong>
    </div>
  );
}
