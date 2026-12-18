// @vitest-environment happy-dom
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { StagePanel, type Steps } from "./Insights";

test("실행 위치는 게이트에만 적용하고 병합 단계는 따로 표시한다", async () => {
  const base = { tool: "train_gate", lastAt: 100, n: 3, last: 2, median: 3, p90: 4 };
  const steps: Steps = [
    { ...base, stage: "install", __typename: "GateTiming", host: "runner-42" },
    { ...base, stage: "lint", __typename: "GateTiming", host: "LOCAL" },
    { ...base, stage: "pr_merge", __typename: "MergeTiming" },
    { ...base, stage: "select", __typename: "GeneralTiming" },
  ];
  const el = document.createElement("div");
  const root = createRoot(el);
  root.render(
    <>
      <StagePanel steps={steps} phase="GATE" at={150} />
      <StagePanel steps={steps} phase="MERGE" at={150} />
    </>,
  );
  await vi.waitFor(() => expect(el.querySelectorAll(".step-row")).toHaveLength(3));
  const tabs = el.querySelectorAll("button");
  expect(Array.from(tabs, (t) => t.textContent)).toEqual(["전체", "runner-42", "로컬"]);
  for (const [i, name] of [
    [1, "install"],
    [2, "lint"],
  ] as const) {
    tabs[i].click();
    await vi.waitFor(() =>
      expect(el.querySelector(".step-row")?.firstChild?.textContent).toBe(name),
    );
    expect(el.querySelectorAll(".step-row")).toHaveLength(2);
    expect(el.lastElementChild?.textContent).toContain("pr_merge");
  }
  root.unmount();
});
