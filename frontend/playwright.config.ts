import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e", // E2E tests live in frontend/e2e/
  use: {
    baseURL: "http://localhost:5173", // so tests can write page.goto("/")
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Start the Vite dev server before the tests (or reuse it if it is already running).
  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: true,
  },
});
