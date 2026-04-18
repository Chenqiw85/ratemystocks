import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: "http://localhost:5173"
  },
  webServer: [
    {
      command: "npm run dev --workspace @ratemystocks/api",
      port: 3000,
      reuseExistingServer: true
    },
    {
      command: "npm run dev --workspace @ratemystocks/web -- --host localhost --port 5173",
      port: 5173,
      reuseExistingServer: true
    }
  ]
});
