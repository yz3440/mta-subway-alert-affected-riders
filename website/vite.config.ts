import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), cloudflare({ viteEnvironment: { name: "worker" } })],
  resolve: { tsconfigPaths: true },
  environments: {
    worker: { build: { sourcemap: true } },
  },
});
