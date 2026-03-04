import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    include: ["__tests__/**/*.test.ts"],
    setupFiles: ["./__tests__/setup.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "@leadkit/db": path.resolve(__dirname, "./__tests__/mocks/db.ts"),
      "drizzle-orm": path.resolve(__dirname, "./__tests__/mocks/db.ts"),
    },
  },
});
