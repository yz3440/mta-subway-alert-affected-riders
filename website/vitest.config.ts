import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ["worker/**/*.test.ts", "src/**/*.test.ts"] },
});
