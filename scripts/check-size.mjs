#!/usr/bin/env node
// Enforces the Core budget from the BRD (§6): the whole Core bundle stays at or
// below 3 KB min+gz, no package ships CSS, and Core has no runtime dependencies.
// Requires a build (`pnpm build`) because it measures `packages/core/dist`.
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

// 1. Core bundle size.
const result = await build({
  entryPoints: [coreEntry],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  write: false,
  logLevel: "silent",
});
const output = result.outputFiles?.[0];
if (!output) {
  console.error("✗ esbuild produced no output for the Core bundle.");
  process.exit(1);
}
const minified = output.text;
const gzipped = gzipSync(minified).length;

if (gzipped > BUDGET_BYTES) {
  fail(
    `Core is ${gzipped} B min+gz, over the ${BUDGET_BYTES} B budget. Raise the budget with the maintainer instead of shipping an oversized bundle.`,
  );
} else {
  console.log(`✓ Core: ${gzipped} B min+gz (budget ${BUDGET_BYTES} B)`);
}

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
