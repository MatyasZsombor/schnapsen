import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 20_000,
    env: {
      DATABASE_PATH: ":memory:",
      DATA_DIR: "test-data",
    },
  },
});
