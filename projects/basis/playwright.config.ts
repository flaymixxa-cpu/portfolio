import { defineConfig, devices } from "@playwright/test";

const chromium = process.env.BASIS_CHROMIUM;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 4,
  timeout: 55_000,
  reporter: [["list"], ["json", { outputFile: "artifacts/playwright.json" }]],
  use: {
    baseURL: process.env.BASIS_TEST_URL || "http://127.0.0.1:4321",
    reducedMotion: "no-preference",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: { executablePath: chromium },
      },
    },
    ...(process.env.BASIS_TEST_WEBKIT === "1"
      ? [
          {
            name: "webkit",
            testIgnore: "**/visual.spec.ts",
            use: {
              ...devices["iPhone 11"],
              browserName: "webkit" as const,
            },
          },
        ]
      : []),
  ],
});
