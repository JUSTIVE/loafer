import { expect, test } from "vitest";
import { stageRow, stageTime } from "./RunningTime";

const at = (day: number, hour: number, minute: number) =>
  new Date(2026, 11, day, hour, minute).getTime();
const running = (start: number, now: number) => stageRow({ stage: "running", at: start }, now)[1];

test("shows the entry time and elapsed time", () => {
  expect(running(at(21, 0, 24), at(21, 0, 24) + 5000)).toBe("00:24 시작 · 1분 미만 경과");
  expect(running(at(21, 0, 24), at(21, 1, 36))).toBe("00:24 시작 · 1시간 12분 경과");
  expect(running(at(21, 0, 24), at(21, 2, 24))).toBe("00:24 시작 · 2시간 경과");
});

test("adds the date when work started on another day", () => {
  expect(running(at(20, 23, 50), at(21, 0, 10))).toBe("12/20 23:50 시작 · 20분 경과");
});

test("tells closed tickets how long ago they closed, in days when it is long", () => {
  const now = at(21, 11, 30);
  expect(stageRow({ stage: "done", at: at(21, 11, 3) }, now)).toEqual([
    "완료 시각",
    "11:03 완료 · 27분 전",
  ]);
  expect(stageRow({ stage: "done", at: now - 5000 }, now)[1]).toBe("11:29 완료 · 방금");
  expect(stageRow({ stage: "canceled", at: at(18, 9, 10) }, now)).toEqual([
    "취소 시각",
    "12/18 09:10 취소 · 3일 전",
  ]);
});

test("times merging tickets only once they are in the non-preemptive queue", () => {
  const since = (t: Parameters<typeof stageTime>[0]) => stageTime(t)?.at;
  expect(since({ status: "running", startedAt: 1 })).toBe(1);
  expect(since({ status: "merging", startedAt: 1, gate: { start: 2 } })).toBe(2);
  expect(since({ status: "merging", startedAt: 1, gate: {}, imported: true })).toBe(1);
  expect(since({ status: "merging", startedAt: 1, imported: true })).toBeUndefined();
  expect(since({ status: "merging", startedAt: 1 })).toBeUndefined();
  expect(since({ status: "done", startedAt: 1, closedAt: 3 })).toBe(3);
  expect(since({ status: "canceled", startedAt: 1 })).toBeUndefined();
  expect(since({ status: "queued", startedAt: 1 })).toBeUndefined();
});
