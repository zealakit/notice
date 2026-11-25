#!/usr/bin/env node
/**
 * Real-browser check of the toast region keys (plan 05-2, NQ10): F8 (notice's jump key) and F6
 * (the engine's region cycle) on Chromium, Firefox and WebKit. Not part of `pnpm check`.
 *
 *   pnpm build && pnpm --filter @zealakit/notice-vanilla-example run build
 *   pnpm --filter @zealakit/notice-vanilla-example exec vite preview --port 4175 --strictPort
 *   PLAYWRIGHT_PACKAGE=/path/to/node_modules/playwright node scripts/browser-region.mjs
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const playwright = require(process.env.PLAYWRIGHT_PACKAGE ?? "playwright");
const url = process.env.NOTICE_URL ?? "http://localhost:4175/";

const focusIsInToasts = () =>
  document.activeElement?.closest("[data-notice-region]:not([data-widget])") !==
    null && document.activeElement !== document.body;

let failed = 0;
for (const name of ["chromium", "firefox", "webkit"]) {
  const browser = await playwright[name].launch();
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    const trigger = page
      .getByRole("button", { name: "info", exact: true })
      .first();
    await trigger.click();
    await page.locator("[data-notice-toast]").first().waitFor();

    const report = (passed, what) => {
      console.log(`${passed ? "ok  " : "FAIL"} ${name}: ${what}`);
      failed += passed ? 0 : 1;
    };

    await trigger.focus();
    await page.keyboard.press("F8");
    report(
      await page.evaluate(focusIsInToasts),
      "F8 moves focus into the toasts",
    );

    // F6 walks every registered region in document order, and the example has a second
    // (empty) toast region before the main one, so follow the cycle until it is reached.
    await trigger.focus();
    const regions = await page.locator("[data-notice-region]").count();
    let reached = false;
    for (let press = 0; press < regions && !reached; press += 1) {
      await page.keyboard.press("F6");
      reached = await page.evaluate(focusIsInToasts);
    }
    report(reached, `F6 reaches the toasts within ${regions} presses`);
  } finally {
    await browser.close();
  }
}
process.exit(failed === 0 ? 0 : 1);
