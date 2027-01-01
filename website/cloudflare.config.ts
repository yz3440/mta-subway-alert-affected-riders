import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./worker/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "mta-subway-alert-affected-riders",
    entrypoint,
    compatibilityDate: "2026-12-31",
    domains: ["mta-subway-alert-affected-riders.yufeng.place"],
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/api/*"],
    },
    env: {
      DB: bindings.d1({ id: "76ee191d-dcfc-47b2-8cd5-9148b3e81ead" }),
    },
    observability: { logs: { enabled: true } },
  },
});
