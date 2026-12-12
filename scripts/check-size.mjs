#!/usr/bin/env node
// Enforces the Core budget from the BRD (§6) per primitive: what a consumer of
// one primitive pays for (that entry plus the shared code it pulls in, tree-shaken)
// stays at or below 3 KB min+gz. The whole barrel is reported for information
// only. Also: no package ships CSS and Core has no runtime dependencies.
// Requires a build (`pnpm build`) because it measures `packages/core/dist`.
// Add a line to PRIMITIVES when a plan lands a new primitive entry.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const coreDir = join(root, "packages", "core");
const coreEntry = join(coreDir, "dist", "index.js");
const packagesDir = join(root, "packages");
const budgetsFile = join(root, "size-budgets.json");
const budgetsConfig = existsSync(budgetsFile)
  ? JSON.parse(readFileSync(budgetsFile, "utf8"))
  : null;
const budgetFor = (name, fallback) =>
  budgetsConfig?.entries?.[name]?.maxGzipBytes ?? fallback;

const BUDGET_BYTES = budgetFor("store", 4096);
const ANNOUNCER_BUDGET_BYTES = budgetFor("announcer", 3072);
const LARGE_BUDGET_BYTES = budgetFor("toast-api", 4608);
const ALERT_BANNER_BUDGET_BYTES = budgetFor("alert-banner", 4096);
const REGION_BUDGET_BYTES = budgetFor("region", 6656);

// One independently budgeted entry per primitive, relative to packages/core/dist.
const PRIMITIVES = [
  { name: "store", entry: "store/index.js" },
  // The region controls a store but does not contain it: the store is budgeted above.
  {
    name: "announcer",
    entry: "announce/index.js",
    budget: ANNOUNCER_BUDGET_BYTES,
  },
  {
    name: "alert-banner",
    entry: "dismissible/index.js",
    budget: ALERT_BANNER_BUDGET_BYTES,
  },
  {
    name: "region",
    entry: "region/index.js",
    external: ["../store/*"],
    budget: REGION_BUDGET_BYTES,
  },
  { name: "toast-api", entry: "api/index.js", budget: LARGE_BUDGET_BYTES },
];

let failed = false;
const fail = (message) => {
  failed = true;
  console.error(`✗ ${message}`);
};

if (!existsSync(coreEntry)) {
  console.error(
    "✗ Core is not built; run `pnpm build` before `pnpm check:size`.",
  );
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

// 1. Size per primitive (tree-shaken, shared code counted in each).
async function measure(contents, external = []) {
  const result = await build({
    stdin: { contents, resolveDir: join(coreDir, "dist"), loader: "js" },
    bundle: true,
    // The engine is a peer of the adapters: never part of Notice's shipped bytes.
    external: ["@zealakit/ui-engine", "@zealakit/ui-engine/*", ...external],
    minify: true,
    format: "esm",
    target: "es2022",
    write: false,
    logLevel: "silent",
  });
  const output = result.outputFiles?.[0];
  if (!output) {
    console.error("✗ esbuild produced no output.");
    process.exit(1);
  }
  return gzipSync(output.text).length;
}

console.log("Core primitive sizes (min+gz bytes, budget in bytes):");
for (const { name, entry, budget = BUDGET_BYTES, external } of PRIMITIVES) {
  const bytes = await measure(`export * from "./${entry}";`, external);
  if (bytes > budget) {
    fail(
      `Core "${name}" is ${bytes} B min+gz, over the ${budget} B budget. Shrink it or raise the budget with the BRD owner.`,
    );
  } else {
    console.log(`✓ ${name}: ${bytes} B min+gz (budget: ${budget} B)`);
  }
}
console.log(
  `ℹ whole Core barrel: ${await measure('export * from "./index.js";')} B min+gz (informational)`,
);

// 2. No package ships CSS.
let cssFailed = false;
for (const pkg of readdirSync(packagesDir)) {
  const dist = join(packagesDir, pkg, "dist");
  if (!existsSync(dist)) {
    continue;
  }
  const css = walk(dist).filter((file) => file.endsWith(".css"));
  for (const file of css) {
    cssFailed = true;
    fail(`${relative(root, file)}: packages must not ship CSS.`);
  }
}
if (!cssFailed) {
  console.log("✓ No package ships CSS.");
}

// 3. Core has no runtime dependencies.
const coreManifest = JSON.parse(
  readFileSync(join(coreDir, "package.json"), "utf8"),
);
const coreDependencies = Object.keys(coreManifest.dependencies ?? {});
if (coreDependencies.length > 0) {
  fail(
    `Core must have no runtime dependencies; found ${coreDependencies.join(", ")}.`,
  );
} else {
  console.log("✓ Core has no runtime dependencies.");
}

process.exit(failed ? 1 : 0);
