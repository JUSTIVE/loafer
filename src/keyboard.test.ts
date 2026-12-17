// @vitest-environment happy-dom
import { afterAll, beforeAll, expect, test, vi } from "vitest";

beforeAll(async () => {
  document.body.innerHTML = '<div id="root"></div>';
  vi.stubGlobal(
    "EventSource",
    class {
      set onmessage(cb: (event: { data: string }) => void) {
        cb({
          data: JSON.stringify({ rev: 0, name: "Loafer", spec: "", menus: [], tickets: [] }),
        });
      }
      close() {}
    },
  );
  await import("./main");
  await vi.waitFor(() => expect(document.querySelector("h1")?.textContent).toContain("칸반"));
});

afterAll(() => vi.unstubAllGlobals());

async function openPalette(modifier: KeyboardEventInit) {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ...modifier }));
  return vi.waitFor(() => {
    const dialog = document.querySelector<HTMLDialogElement>(".palette");
    expect(dialog?.open).toBe(true);
    return dialog!;
  });
}

function press(dialog: HTMLDialogElement, key: string) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  dialog.querySelector("input")!.dispatchEvent(event);
  // happy-dom doesn't perform the browser's default Escape action for modal dialogs.
  if (key === "Escape" && !event.defaultPrevented) {
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
  }
}

test("Ctrl+K opens the palette and Escape dismisses it without navigating", async () => {
  const dialog = await openPalette({ ctrlKey: true });
  press(dialog, "Escape");
  await vi.waitFor(() => expect(document.querySelector(".palette")).toBeNull());
  expect(document.querySelector("h1")?.textContent).toContain("칸반");
});

test("Cmd+K opens the palette and Enter activates the arrow-selected view", async () => {
  const dialog = await openPalette({ metaKey: true });
  const selected = () => dialog.querySelector('[cmdk-item][aria-selected="true"]')?.textContent;
  await vi.waitFor(() => expect(selected()).toBe("대시보드"));
  press(dialog, "ArrowDown");
  await vi.waitFor(() => expect(selected()).toBe("결정"));
  press(dialog, "ArrowDown");
  await vi.waitFor(() => expect(selected()).toBe("의존"));
  press(dialog, "ArrowUp");
  await vi.waitFor(() => expect(selected()).toBe("결정"));
  press(dialog, "Enter");
  await vi.waitFor(() => expect(document.querySelector("h1")?.textContent).toContain("결정"));
  expect(document.querySelector(".palette")).toBeNull();
});
