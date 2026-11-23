#!/usr/bin/env node
/**
 * Real-browser smoke for examples/{vue,svelte,nextjs} (plan 08 §4).
 * Expects preview servers already running. Needs Playwright + Chrome.
 *
 *   pnpm --filter @zealakit/notice-vue-example exec vite preview --host 127.0.0.1 --port 4173 --strictPort
 *   pnpm --filter @zealakit/notice-svelte-example exec vite preview --host 127.0.0.1 --port 4174 --strictPort
 *   pnpm --filter @zealakit/notice-nextjs-example exec next start --hostname 127.0.0.1 --port 3010
 *   NODE_PATH=… node scripts/browser-smoke.mjs
 *
 * Not part of `pnpm check`. React / Vanilla / Astro were smoked earlier; this
 * closes the Vue / Svelte / Next.js gap with real pointer, keyboard, and announcer checks.
 */
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);

const targets = [
  { name: "vue", url: "http://127.0.0.1:4173/" },
  { name: "svelte", url: "http://127.0.0.1:4174/" },
  { name: "nextjs", url: "http://127.0.0.1:3010/" },
];

const loadPlaywright = async () => {
  try {
    return require("playwright");
  } catch {
    // Fall through to an npx-installed copy under the user's cache if present.
  }
  const { createRequire: createFromPath } = await import("node:module");
  const { existsSync, readdirSync } = await import("node:fs");
  const { homedir } = await import("node:os");
  const { join } = await import("node:path");
  const npxRoot = join(homedir(), ".npm", "_npx");
  if (existsSync(npxRoot)) {
    for (const entry of readdirSync(npxRoot)) {
      const candidate = join(npxRoot, entry, "node_modules", "playwright");
      if (existsSync(candidate)) {
        return createFromPath(join(candidate, "package.json"))(candidate);
      }
    }
  }
  throw new Error(
    "playwright is not installed. Run: pnpm dlx playwright install chrome",
  );
};

const clickButton = async (page, name) => {
  await page.getByRole("button", { name, exact: true }).first().click();
};

const mainRegion = (page) =>
  page.locator("[data-notice-region]:not([data-widget])").first();

const toasts = (page) => mainRegion(page).locator("[data-notice-toast]");

const waitToast = async (page, title) => {
  await page
    .locator('[data-notice-toast] [data-notice-part="title"]', {
      hasText: title,
    })
    .first()
    .waitFor({ state: "visible", timeout: 5000 });
};

const dismissAll = async (page) => {
  const button = page.getByRole("button", { name: "Dismiss all", exact: true });
  if (await button.count()) {
    await button.click();
    await delay(400);
  }
};

const announcerText = async (page, politeness) => {
  const node = page.locator(`[data-notice-announcer="${politeness}"]`);
  await node.waitFor({ state: "attached", timeout: 3000 });
  return ((await node.textContent()) ?? "").trim();
};

const smoke = async (browser, target) => {
  const logs = [];
  const page = await browser.newPage();
  page.on("console", (msg) => {
    if (msg.type() !== "error") {
      return;
    }
    const text = msg.text();
    if (/Failed to load resource:.*404/i.test(text) || /favicon/i.test(text)) {
      return;
    }
    logs.push(`console.error: ${text}`);
  });
  page.on("pageerror", (error) => {
    logs.push(`pageerror: ${error.message}`);
  });
  page.on("response", (response) => {
    if (response.status() === 404 && !/favicon\.ico$/i.test(response.url())) {
      logs.push(`http 404: ${response.url()}`);
    }
  });

  const fail = (message) => {
    throw new Error(`[${target.name}] ${message}`);
  };

  await page.goto(target.url, { waitUntil: "networkidle" });
  // Empty regions are present but CSS-hidden; wait for attachment, not visibility.
  await page
    .locator("[data-notice-region]:not([data-widget])")
    .waitFor({ state: "attached" });

  if (target.name === "nextjs") {
    const serverAlert = page.locator(
      "[data-notice-alert][data-server-rendered]",
    );
    if ((await serverAlert.count()) === 0) {
      fail("missing server-rendered Alert markup");
    }
  }

  // 1. Intents + announcer routing
  await clickButton(page, "error");
  await waitToast(page, "A error toast");
  if (
    (await toasts(page)
      .filter({ has: page.locator('[data-intent="error"]') })
      .count()) === 0
  ) {
    fail("error intent toast missing data-intent=error");
  }
  await delay(150);
  const assertiveAfterError = await announcerText(page, "assertive");
  if (!/error toast/i.test(assertiveAfterError)) {
    fail(
      `error toast should land in assertive announcer; got "${assertiveAfterError}"`,
    );
  }
  await clickButton(page, "info");
  await waitToast(page, "A info toast");
  await delay(150);
  const politeAfterInfo = await announcerText(page, "polite");
  if (!/info toast/i.test(politeAfterInfo)) {
    fail(
      `info toast should land in polite announcer; got "${politeAfterInfo}"`,
    );
  }
  await dismissAll(page);

  // 2. Promise success + failure
  const succeed = page.getByLabel(/request succeeds/i);
  if (!(await succeed.isChecked())) {
    await succeed.check();
  }
  await clickButton(page, "toast.promise()");
  await waitToast(page, "Changes saved");
  await dismissAll(page);
  await succeed.uncheck();
  await clickButton(page, "toast.promise()");
  await waitToast(page, /Could not save/);
  await delay(150);
  const assertivePromise = await announcerText(page, "assertive");
  if (!/Could not save|offline/i.test(assertivePromise)) {
    fail(`promise error not assertive; got "${assertivePromise}"`);
  }
  await dismissAll(page);
  await succeed.check();

  // 3. Update / dismiss
  await clickButton(page, "Create persistent");
  await waitToast(page, "Working…");
  await clickButton(page, "Update it");
  await waitToast(page, "All done");
  await clickButton(page, "Dismiss all");
  await delay(300);

  // 4. Action + prevented dismiss
  await clickButton(page, "Archive with Undo");
  await waitToast(page, "Message archived");
  await page
    .locator('[data-notice-toast] [data-notice-part="action"]', {
      hasText: "Undo",
    })
    .first()
    .click();
  await waitToast(page, "Message restored");
  await dismissAll(page);
  await clickButton(page, "Retry that keeps the toast");
  await waitToast(page, "Sync failed");
  await page
    .locator('[data-notice-toast] [data-notice-part="action"]', {
      hasText: "Retry",
    })
    .first()
    .click();
  await waitToast(page, "Retrying…");
  if (
    (await page
      .locator('[data-notice-toast] [data-notice-part="title"]', {
        hasText: "Sync failed",
      })
      .count()) === 0
  ) {
    fail("prevented-dismiss Retry removed the original toast");
  }
  await dismissAll(page);

  // 5. Limits
  await page
    .locator("label", { hasText: "limit" })
    .locator("select")
    .selectOption("1");
  await page
    .locator("label", { hasText: "overflow" })
    .locator("select")
    .selectOption("dismiss-oldest");
  await clickButton(page, "Fire 6 toasts");
  await delay(400);
  const visibleAfterOldest = await toasts(page).count();
  if (visibleAfterOldest !== 1) {
    fail(
      `limit=1 dismiss-oldest should show 1 toast, got ${visibleAfterOldest}`,
    );
  }
  await page
    .locator("label", { hasText: "overflow" })
    .locator("select")
    .selectOption("queue");
  await page
    .locator("label", { hasText: "limit" })
    .locator("select")
    .selectOption("3");
  await dismissAll(page);
  await clickButton(page, "Fire 6 toasts");
  await delay(400);
  const visibleQueued = await toasts(page).count();
  if (visibleQueued !== 3) {
    fail(`limit=3 queue should show 3 toasts, got ${visibleQueued}`);
  }
  await dismissAll(page);

  // 6. Scoped store
  await clickButton(page, "Toast in this card");
  await page
    .locator("[data-notice-region][data-widget] [data-notice-toast]")
    .first()
    .waitFor({ state: "visible" });
  if ((await toasts(page).count()) !== 0) {
    fail("widget toast leaked into the main region");
  }

  // 7. Alert timed + Progress + hover pause
  await clickButton(page, "Reopen all alerts");
  await delay(300);
  const timed = page.locator("[data-notice-alert]").filter({
    has: page.locator('[data-notice-part="title"]', { hasText: "Timed" }),
  });
  await timed.waitFor({ state: "visible" });
  await timed.locator('[data-notice-part="progress"]').waitFor({
    state: "visible",
  });
  await timed.hover();
  await delay(200);
  if ((await timed.getAttribute("data-paused")) === null) {
    fail("hover did not pause the timed Alert Progress");
  }
  await page.mouse.move(0, 0);
  await delay(100);

  // 8. Banner checkbox + reopen
  const bannerToggle = page.getByLabel(/banner open/i);
  await bannerToggle.uncheck();
  await delay(200);
  const banner = page.locator("[data-notice-banner]");
  const hidden =
    (await banner.count()) === 0 ||
    (await banner.first().getAttribute("hidden")) !== null ||
    (await banner.first().getAttribute("data-state")) === "closed";
  if (!hidden) {
    fail("unchecking banner open left the Banner visible");
  }
  await clickButton(page, "Reopen (announces)");
  await delay(250);
  if (
    (await page.locator('[data-notice-banner][data-state="open"]').count()) ===
    0
  ) {
    fail("Reopen (announces) did not open the Banner");
  }

  // 9. Announce
  await page.getByLabel("Message to announce").fill("Smoke announce");
  await page
    .getByRole("button", { name: /useAnnounce\(\)|announce\(\)/ })
    .first()
    .click();
  await delay(150);
  if (!/Smoke announce/.test(await announcerText(page, "polite"))) {
    fail("polite announce missing from polite region");
  }
  await page.getByRole("button", { name: "assertive", exact: true }).click();
  await delay(150);
  if (!/Smoke announce/.test(await announcerText(page, "assertive"))) {
    fail("assertive announce missing from assertive region");
  }

  // 10. Region options + keyboard + swipe
  await page
    .locator("label", { hasText: "position" })
    .locator("select")
    .selectOption("top-left");
  await delay(100);
  if ((await mainRegion(page).getAttribute("data-position")) !== "top-left") {
    fail("position select did not update data-position");
  }
  await page
    .locator("label", { hasText: "swipe" })
    .locator("select")
    .selectOption("right");
  const expanded = page.getByLabel("expanded", { exact: true });
  if (!(await expanded.isChecked())) {
    await expanded.check();
  }
  await delay(100);
  if ((await mainRegion(page).getAttribute("data-expanded")) === null) {
    fail("expanded checkbox did not set data-expanded");
  }

  await clickButton(page, "success");
  await waitToast(page, "A success toast");
  await clickButton(page, "warning");
  await waitToast(page, "A warning toast");

  await page.keyboard.press("F8");
  await delay(100);
  const listFocused = await page.evaluate(() => {
    const list = document.querySelector(
      "[data-notice-region]:not([data-widget]) [data-notice-list]",
    );
    const region = document.querySelector(
      "[data-notice-region]:not([data-widget])",
    );
    const active = document.activeElement;
    return active === list || active === region;
  });
  if (!listFocused) {
    fail("F8 did not focus the toast list/region");
  }
  await page.keyboard.press("Tab");
  await delay(100);
  const toastFocused = await page.evaluate(
    () => !!document.activeElement?.closest?.("[data-notice-toast]"),
  );
  if (!toastFocused) {
    fail("Tab from the list did not focus a toast");
  }
  const beforeEscape = await toasts(page).count();
  await page.keyboard.press("Escape");
  await delay(500);
  const afterEscape = await toasts(page).count();
  if (!(afterEscape < beforeEscape)) {
    fail("Escape did not dismiss the focused toast");
  }
  const focusHanded = await page.evaluate(() => {
    const active = document.activeElement;
    return (
      !!active?.closest?.("[data-notice-toast]") ||
      !!active?.closest?.("[data-notice-list]") ||
      !!active?.closest?.("[data-notice-region]")
    );
  });
  if (!focusHanded) {
    fail("after Escape, focus was not handed to another toast/list/region");
  }

  await dismissAll(page);
  await clickButton(page, "info");
  await waitToast(page, "A info toast");
  const toast = toasts(page).first();
  const box = await toast.boundingBox();
  if (!box) {
    fail("could not measure toast for swipe");
  }
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width * 0.5 + 220,
    box.y + box.height * 0.5,
    {
      steps: 12,
    },
  );
  await page.mouse.up();
  await delay(700);
  if ((await toasts(page).count()) !== 0) {
    fail("pointer swipe did not dismiss the toast");
  }

  const hydration = logs.filter((line) =>
    /hydrat|mismatch|Minified React error/i.test(line),
  );
  if (hydration.length) {
    fail(`hydration/console issues:\n${hydration.join("\n")}`);
  }
  if (logs.length) {
    fail(`console/page errors:\n${logs.join("\n")}`);
  }

  await page.close();
  console.log(`✓ ${target.name} browser smoke passed`);
};

const main = async () => {
  const playwright = await loadPlaywright();
  const browser = await playwright.chromium.launch({
    headless: true,
    channel: "chrome",
  });
  let failed = false;
  for (const target of targets) {
    try {
      await smoke(browser, target);
    } catch (error) {
      failed = true;
      console.error(`✗ ${error.message}`);
    }
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
};

export { targets, loadPlaywright, mainRegion, toasts };

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main();
}
