// @vitest-environment happy-dom
import { expect, test, vi } from "vitest";
test("renders the four project views and opens ticket creation", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  vi.stubGlobal(
    "EventSource",
    class {
      set onmessage(cb: (event: { data: string }) => void) {
        cb({
          data: JSON.stringify({
            rev: 0,
            name: "Loafer",
            spec: "# Loafer 사양서\n## 규칙\n- U-0001 메뉴",
            menus: [],
            tickets: [
              {
                id: 1,
                kind: "결정",
                title: "메뉴 구성",
                note: "메뉴",
                area: "기획",
                deps: [],
                status: "done",
                column: "done",
                paths: "",
              },
            ],
          }),
        });
      }
      close() {}
    },
  );
  await import("./main");
  await vi.waitFor(() => expect(document.querySelector("h1")?.textContent).toContain("칸반"));
  expect(document.querySelector("nav")?.textContent).toBe("대시보드결정의존칸반 메뉴 추가");
  expect(
    Array.from(document.querySelectorAll(".board h3 strong"), (node) => node.textContent).slice(
      0,
      2,
    ),
  ).toEqual(["대기", "막힘"]);
  expect(document.querySelector(".board-controls")?.textContent).not.toContain("프로젝트");
  document.querySelector<HTMLButtonElement>(".ticket")!.click();
  await vi.waitFor(() =>
    expect(document.querySelector(".ticket-detail")?.textContent).toContain("메뉴 구성"),
  );
  document.querySelector<HTMLButtonElement>(".detail-edit")!.click();
  await vi.waitFor(() => expect(document.querySelector("dialog form")).toBeTruthy());
  document.querySelector<HTMLButtonElement>('dialog [aria-label="닫기"]')!.click();
  await vi.waitFor(() => expect(document.querySelector("dialog")).toBeNull());
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
  await vi.waitFor(() =>
    expect(document.querySelector<HTMLDialogElement>(".palette")?.open).toBe(true),
  );
  document.querySelector<HTMLElement>("[cmdk-item]")!.click();
  await vi.waitFor(() => expect(document.querySelector("h1")?.textContent).toContain("대시보드"));
  expect(document.querySelector(".palette")).toBeNull();
  expect(document.querySelector(".machines")?.textContent).toContain("병합기계");
  document.querySelectorAll<HTMLButtonElement>("nav button")[1].click();
  await vi.waitFor(() =>
    expect(document.querySelector(".ledger")?.textContent).toContain("U-0001"),
  );
  document.querySelectorAll<HTMLButtonElement>(".ledger button")[1].click();
  await vi.waitFor(() =>
    expect(document.querySelector(".ledger")?.textContent).toContain("Loafer 사양서"),
  );
  document.querySelector<HTMLButtonElement>(".ledger .ref")!.click();
  await vi.waitFor(() =>
    expect(document.querySelector(".ledger .hit")?.textContent).toContain("메뉴 구성"),
  );
  const theme = document.querySelector<HTMLButtonElement>(".theme")!;
  theme.click();
  expect(localStorage.getItem("loafer-theme")).toBe("light");
  await vi.waitFor(() => expect(theme.textContent).toBe("다크 테마"));
  theme.click();
  expect(document.documentElement.style.colorScheme).toBe("dark");
  document.querySelector<HTMLButtonElement>(".primary")!.click();
  await vi.waitFor(() => expect(document.querySelector("dialog")?.open).toBe(true));
});
