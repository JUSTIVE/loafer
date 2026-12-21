import { expect, test } from "vitest";
import { activeSince, runningTime } from "./RunningTime";

const at = (day: number, hour: number, minute: number) =>
  new Date(2026, 11, day, hour, minute).getTime();

test("shows the entry time and elapsed time", () => {
  expect(runningTime(at(21, 0, 24), at(21, 0, 24) + 5000)).toBe("00:24 시작 · 1분 미만 경과");
  expect(runningTime(at(21, 0, 24), at(21, 1, 36))).toBe("00:24 시작 · 1시간 12분 경과");
  expect(runningTime(at(21, 0, 24), at(21, 2, 24))).toBe("00:24 시작 · 2시간 경과");
});

test("adds the date when work started on another day", () => {
  expect(runningTime(at(20, 23, 50), at(21, 0, 10))).toBe("12/20 23:50 시작 · 20분 경과");
});

test("counts merging from the queue entry, never from the native worker start", () => {
  expect(activeSince({ status: "running", startedAt: 1 })).toBe(1);
  expect(activeSince({ status: "merging", startedAt: 1, queuedAt: 2 })).toBe(2);
  expect(activeSince({ status: "merging", startedAt: 1, imported: true })).toBe(1);
  expect(activeSince({ status: "merging", startedAt: 1 })).toBeUndefined();
  expect(activeSince({ status: "done", startedAt: 1, queuedAt: 2 })).toBeUndefined();
});
