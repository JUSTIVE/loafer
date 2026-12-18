import { vi } from "vitest";
export function mockBoard() {
  const project = {
    id: "LOCAL",
    rev: 0,
    name: "Loafer",
    spec: "# Loafer 사양서\n## 규칙\n- U-0001 메뉴",
    menus: [],
    graph: null,
    dashboard: null,
    timings: [],
    ledger: [],
    importedAt: null,
    services: null,
    tickets: [
      {
        __typename: "Decision",
        id: "LOCAL:1",
        number: 1,
        code: "LF-001",
        title: "메뉴 구성",
        note: "메뉴",
        area: "기획",
        dependencies: [],
        priority: 1,
        scopes: [],
        quote: null,
        compressed: false,
        replaces: [],
        resolution: { __typename: "ResolvedDecision", summary: "메뉴", day: null },
      },
    ],
    ticketHistory: null,
  };
  vi.stubGlobal("fetch", async () =>
    Response.json({ data: { project, projects: [{ key: project.id, name: project.name }] } }),
  );
  vi.stubGlobal(
    "EventSource",
    class {
      set onmessage(cb: (event: { data: string }) => void) {
        cb({ data: JSON.stringify({ data: { projectChanged: project } }) });
      }
      close() {}
    },
  );
}
