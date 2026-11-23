#!/usr/bin/env node
/**
 * Real-browser axe-core pass over the example pages (Task 3 / a11y beyond happy-dom).
 * Colour-contrast and landmark (`region`) rules are ENABLED — happy-dom tests disable
 * them because there is no layout. Reports critical/serious violations and exits 1.
 *
 * Expects preview servers (build first). Default ports:
 *   vanilla 4175 | react 4176 | vue 4173 | svelte 4174 | nextjs 3010 | astro 4177
 *
 *   NODE_PATH=… node scripts/browser-axe.mjs
 *
 * Not part of `pnpm check` (needs Playwright + Chrome + running previews).
 */
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);

const targets = [
  { name: "vanilla", url: "http://127.0.0.1:4175/" },
  { name: "react", url: "http://127.0.0.1:4176/" },
  { name: "vue", url: "http://127.0.0.1:4173/" },
  { name: "svelte", url: "http://127.0.0.1:4174/" },
  { name: "nextjs", url: "http://127.0.0.1:3010/" },
  { name: "astro", url: "http://127.0.0.1:4177/" },
];

/** Documented exceptions: none yet. Add { id, reason } if a real rule must stay waived. */
const EXCEPTIONS = [];

const loadPlaywright = async () => {
  try {
    return require("playwright");
  } catch {
    // Fall through.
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
  throw new Error("playwright is not installed");
};

const loadAxeSource = async () => {
  try {
    const { readFileSync } = await import("node:fs");
    const axePath = require.resolve("axe-core/axe.min.js");
    return readFileSync(axePath, "utf8");
  } catch {
    // Prefer the workspace adapter copy.
  }
  const { readFileSync, existsSync } = await import("node:fs");
  const { join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
  for (const pkg of ["react", "vue", "svelte", "vanilla"]) {
    const candidate = join(
      root,
      "packages",
      pkg,
      "node_modules",
      "axe-core",
      "axe.min.js",
    );
    if (existsSync(candidate)) {
      return readFileSync(candidate, "utf8");
    }
  }
  throw new Error("axe-core not found; install a workspace adapter first");
};

const runAxe = async (page, axeSource, label) => {
  await page.evaluate(axeSource);
  const results = await page.evaluate(async () => {
    // colour-contrast + region (landmark) ENABLED — the point of this script.
    return await window.axe.run(document, {
      resultTypes: ["violations"],
      rules: {
        "color-contrast": { enabled: true },
        region: { enabled: true },
      },
    });
  });
  const blocking = results.violations
    .filter((v) => v.impact === "critical" || v.impact === "serious")
    .filter((v) => !EXCEPTIONS.some((ex) => ex.id === v.id))
    .map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.map((n) => n.html).slice(0, 3),
      label,
    }));
  return blocking;
};

const prepareState = async (page, state) => {
  if (state === "baseline") {
    return;
  }
  if (state === "toast-visible") {
    const error = page.getByRole("button", { name: "error", exact: true });
    if (await error.count()) {
      await error.first().click();
      await delay(200);
    }
    return;
  }
  if (state === "banner-closed") {
    const toggle = page.getByLabel(/banner open/i);
    if (await toggle.count()) {
      await toggle.uncheck();
      await delay(200);
    } else {
      const close = page
        .locator('[data-notice-banner] [data-notice-part="close"]')
        .first();
      if (await close.count()) {
        await close.click();
        await delay(200);
      }
    }
    return;
  }
  if (state === "alert-banner-open") {
    const reopenAlerts = page.getByRole("button", {
      name: "Reopen all alerts",
      exact: true,
    });
    if (await reopenAlerts.count()) {
      await reopenAlerts.click();
      await delay(200);
    }
    const reopenBanner = page.getByRole("button", {
      name: "Reopen (announces)",
      exact: true,
    });
    if (await reopenBanner.count()) {
      await reopenBanner.click();
      await delay(200);
    }
  }
};

const auditTarget = async (browser, axeSource, target) => {
  const page = await browser.newPage();
  const findings = [];
  try {
    await page.goto(target.url, { waitUntil: "networkidle", timeout: 15_000 });
  } catch (error) {
    await page.close();
    throw new Error(
      `[${target.name}] could not load ${target.url}: ${error.message}`,
    );
  }

  for (const state of [
    "baseline",
    "toast-visible",
    "banner-closed",
    "alert-banner-open",
  ]) {
    await prepareState(page, state);
    const blocking = await runAxe(page, axeSource, `${target.name}:${state}`);
    findings.push(...blocking);
  }

  await page.close();
  return findings;
};

const main = async () => {
  if (EXCEPTIONS.length) {
    console.log("Documented axe exceptions:");
    for (const ex of EXCEPTIONS) {
      console.log(`  - ${ex.id}: ${ex.reason}`);
    }
  }

  const playwright = await loadPlaywright();
  const axeSource = await loadAxeSource();
  const browser = await playwright.chromium.launch({
    headless: true,
    channel: "chrome",
  });

  let failed = false;
  for (const target of targets) {
    try {
      const findings = await auditTarget(browser, axeSource, target);
      if (findings.length === 0) {
        console.log(
          `✓ ${target.name}: no critical/serious axe violations (contrast + landmark on)`,
        );
      } else {
        failed = true;
        console.error(
          `✗ ${target.name}: ${findings.length} blocking violation(s)`,
        );
        for (const finding of findings) {
          console.error(
            `  [${finding.impact}] ${finding.id} @ ${finding.label}: ${finding.help}`,
          );
          for (const html of finding.nodes) {
            console.error(`    ${html.slice(0, 160)}`);
          }
        }
      }
    } catch (error) {
      failed = true;
      console.error(`✗ ${error.message}`);
    }
  }

  await browser.close();
  process.exit(failed ? 1 : 0);
};

const isDirectRun =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(process.argv[1]).href;
if (isDirectRun) {
  main();
}
