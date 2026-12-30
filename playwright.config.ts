import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  timeout: 60000,
  use: { video: "on", baseURL: "http://localhost:3197" },
  webServer: {
    command: "npm run start -- -p 3197 -H 127.0.0.1",
    url: "http://localhost:3197",
    reuseExistingServer: false,
  },
});
