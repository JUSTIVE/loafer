export const project = {
  key: "ROCHE",
  name: "Roche",
  database: ".loafer-roche.db",
  events: "/api/roche-events",
  stageHost: (stage) => (/^m1[:_]/i.test(stage) ? "M1" : "LOCAL"),
  panel: { local: 8765, tailnet: 8443, path: "/?legacy=1" },
};
