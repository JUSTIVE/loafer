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

function elapsed(ms: number) {
  const minutes = Math.max(0, Math.floor(ms / MINUTE));
  if (minutes < 1) return "1분 미만";
  const hours = Math.floor(minutes / 60);
  return [hours && `${hours}시간`, minutes % 60 && `${minutes % 60}분`].filter(Boolean).join(" ");
}

export function runningTime(startedAt: number, now: number) {
  return `${clock(startedAt, now)} 시작 · ${elapsed(now - startedAt)} 경과`;
}

type Timed = {
  status: string;
  startedAt?: number;
  queuedAt?: number;
  imported?: boolean;
};

export function activeSince(t: Timed) {
  if (t.status === "running") return t.startedAt;
  if (t.status === "merging") return t.queuedAt ?? (t.imported ? t.startedAt : undefined);
}

export function RunningTime({
  startedAt,
  stage,
}: {
  startedAt: number;
  stage: "running" | "merging";
}) {
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), MINUTE / 2);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="running-time" data-stage={stage}>
      <Clock3 />
      <span>{clock(startedAt, now)} 시작</span>
      <strong>{elapsed(now - startedAt)} 경과</strong>
    </div>
  );
}
