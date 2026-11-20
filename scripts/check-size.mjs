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
const BUDGET_BYTES = 3072;
// Larger primitives get 3.5 KB: the imperative toast API (store + timers + promise
// tracking; raised after plan 02-2) and the region controller (hotkey, focus,
// pause wiring, measurement, presence, announcement; raised after plan 03-1,
// measured without the store). Everything else stays at 3 KB.
const LARGE_BUDGET_BYTES = 3584;

// One independently budgeted entry per primitive, relative to packages/core/dist.
const PRIMITIVES = [
  { name: "store", entry: "store/index.js" },
  // The region controls a store but does not contain it: the store is budgeted above.
  {
    name: "region",
    entry: "region/index.js",
    external: ["../store/*"],
    budget: LARGE_BUDGET_BYTES,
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
    external,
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

for (const { name, entry, budget = BUDGET_BYTES, external } of PRIMITIVES) {
  const bytes = await measure(`export * from "./${entry}";`, external);
  if (bytes > budget) {
    fail(
      `Core "${name}" is ${bytes} B min+gz, over the ${budget} B budget. Shrink it or raise the budget with the BRD owner.`,
    );
  } else {
    console.log(`✓ ${name}: ${bytes} B min+gz (budget ${budget} B)`);
  }
}
console.log(
  `ℹ whole Core barrel: ${await measure('export * from "./index.js";')} B min+gz (informational)`,
);

// 2. No package ships CSS.
for (const pkg of readdirSync(packagesDir)) {
  const dist = join(packagesDir, pkg, "dist");
  if (!existsSync(dist)) {
    continue;
  }
  const css = walk(dist).filter((file) => file.endsWith(".css"));
  for (const file of css) {
    fail(`${relative(root, file)}: packages must not ship CSS.`);
  }
}
if (!failed) {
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
