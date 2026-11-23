/**
 * Playwright config for the feature video walkthrough.
 *
 * Written as ESM (`.mjs`) because this repo's shared ESLint config treats `**\/*.js` as
 * `sourceType: "module"` — a CommonJS `.js` config here reports `require`/`module`/`__dirname`
 * as `no-undef`. Playwright resolves `playwright.config.mjs` natively, so nothing else needs to
 * know about the extension.
 *
 * The extension is loaded UNPACKED from the project root (manifest.json sits there), so there is
 * no build step before a run.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const ROOT = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  testDir: "./test",
  // The walkthrough is a single long tour: demo sheet load + 15 sections.
  timeout: 900000,
  fullyParallel: false,
  retries: 0,
  reporter: "list",
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "on",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: [
            `--disable-extensions-except=${ROOT}`,
            `--load-extension=${ROOT}`,
            "--disable-blink-features=AutomationControlled",
            "--headless=new",
          ],
        },
        recordVideo: {
          dir: "test-results/video-walkthrough/",
          size: { width: 1920, height: 1080 },
        },
      },
    },
  ],
});
