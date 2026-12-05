import { defineConfig } from "vitest/config";

// Tests live in code/test/ (organiser requirement) and must pass with no network.
export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
  },
});
