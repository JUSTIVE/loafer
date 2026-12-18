// @vitest-environment happy-dom
// @vitest-environment-options { "url": "http://localhost/?project=ROCHE" }
import { expect, test, vi } from "vitest";

const board = {
  id: "ROCHE",
  name: "Roche",
  rev: 0,
  importedAt: 1,
  menus: [],
  services: null,
  tickets: [],
  ticketHistory: null,
};
const reports = {
  id: "ROCHE",
  graph: null,
  dashboard: null,
  timings: [],
  spec: null,
  ledger: [
    {
      code: "U-0001",
      day: "2026-12-19",
      quote: "원문",
      summary: "늦게 온 결정",
      compressed: false,
      scopes: ["dev"],
      refs: [],
      supersedes: [],
    },
  ],
};

test("칸반은 나머지 데이터를 기다리지 않고, 결정은 도착한 뒤 표시한다", async () => {
  document.body.innerHTML = '<div id="root"></div>';
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested: string[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: { body: string }) => {
    const { query } = JSON.parse(init.body) as { query: string };
    requested.push(/^query (\w+)/.exec(query)?.[1] ?? "");
    const label = /@defer\(label: "([^"]+)"/.exec(query)?.[1];
    const { id: _sentFirst, ...data } = reports;
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (text: string) => controller.enqueue(encoder.encode(text));
        const first = JSON.stringify({
          data: { project: board, projects: [{ key: "ROCHE", name: "Roche" }] },
          pending: [{ id: "0", path: ["project"], label }],
          hasNext: true,
        });
        send(first.slice(0, 20));
        send(first.slice(20) + "\n");
        await held;
        const rest = { incremental: [{ id: "0", data }], completed: [{ id: "0" }], hasNext: false };
        send(JSON.stringify(rest) + "\n");
        controller.close();
      },
    });
    return new Response(body, { headers: { "Content-Type": "application/jsonl; charset=utf-8" } });
  });
  vi.stubGlobal(
    "EventSource",
    class {
      addEventListener() {}
      close() {}
    },
  );
  await import("./main");
  await vi.waitFor(() => expect(document.querySelector("h1")?.textContent).toContain("칸반"));
  expect(requested).toEqual(["BoardDataQuery"]);
  document.querySelectorAll<HTMLButtonElement>("nav button")[1].click();
  await vi.waitFor(() =>
    expect(document.querySelector('main [role="status"]')?.textContent).toBe("불러오는 중…"),
  );
  expect(document.querySelector(".ledger")).toBeNull();
  release();
  await vi.waitFor(() =>
    expect(document.querySelector(".ledger")?.textContent).toContain("늦게 온 결정"),
  );
  vi.unstubAllGlobals();
});
