import { defineConfig } from "vitest/config";

// Each package's and app's tests sit next to its code (*.test.ts). Apps run as their own project
// so their own Vite config (the @/ alias) applies.
export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "packages",
          environment: "jsdom",
          setupFiles: ["./vitest.setup.ts"],
          include: ["packages/**/*.test.{ts,tsx}"],
          exclude: ["**/node_modules/**"],
        },
      },
      "apps/admin",
    ],
  },
});
