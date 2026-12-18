import { expect, test } from "vitest";
import { forecast } from "./PaceLines";
test("forecast uses N-1 intervals and projects from the latest start", () => {
  const runs = Array.from({ length: 10 }, (_, i) => ({ gateStart: i * 3600 }));
  expect(forecast(runs, 5, 36000)).toEqual({ last: 32400, rate: 1, projected: 14 });
  expect(forecast(runs, 10, 36000)?.rate).toBe(1);
  expect(forecast(runs.slice(0, 4), 5, 36000)).toBeNull();
  expect(forecast(Array(5).fill({ gateStart: 100 }), 5, 36000)).toBeNull();
});
