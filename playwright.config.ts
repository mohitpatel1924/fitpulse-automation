import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 120000,
  use: {
    video: { mode: "on", size: { width: 1440, height: 900 } },
    viewport: { width: 1440, height: 900 },
    launchOptions: { slowMo: process.env.QA_RECORD === "1" ? 350 : 0 },
    baseURL: "http://localhost:3197",
  },
  webServer: {
    command: "npm run start -- -p 3197 -H 127.0.0.1",
    url: "http://localhost:3197",
    reuseExistingServer: false,
  },
});
