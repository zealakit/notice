#!/usr/bin/env node
// Checks the shared animation contract (plans/01-core-contracts.md §6).
// Notice copies a subset of @zealakit/overlay's animation types between two
// markers in packages/core/src/types/animation.ts. This script compares that
// block with ../overlay when the sibling repo is checked out.
//
// Until plan 01 writes the file, the check exits 0 with a notice.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const noticePath = join(
  root,
  "packages",
  "core",
  "src",
  "types",
  "animation.ts",
);
const normalizePath = join(
  root,
  "packages",
  "core",
  "src",
  "animation",
  "normalize.ts",
);
const overlayPath = resolve(
  root,
  "../overlay/packages/core/src/types/animation.ts",
);

const OVERLAY_ONLY_FIELDS = new Set(["type", "direction", "custom"]);
const SHARED_TYPES = [
  "AnimationTimingFunction",
  "AnimationEasing",
  "AnimationConfig",
  "AnimationSetting",
  "ResolvedAnimationConfig",
];
const SHARED_CONSTANTS = [
  "DEFAULT_ANIMATION_DURATION",
  "DEFAULT_ANIMATION_DELAY",
  "DEFAULT_ANIMATION_EASING",
];

let failed = false;
const fail = (message) => {
  failed = true;
  console.error(`✗ ${message}`);
};
const read = (path) => readFileSync(path, "utf8");

if (!existsSync(noticePath)) {
  console.log(
    "ℹ packages/core/src/types/animation.ts is not implemented yet; skipping animation parity check.",
  );
  process.exit(0);
}

function sharedBlock(text) {
  const start = text.indexOf("// ── shared with @zealakit/overlay");
  const end = text.indexOf("// ── end shared");
  if (start === -1 || end === -1) {
    throw new Error(
      "shared-block markers not found in packages/core/src/types/animation.ts",
    );
  }
  return text.slice(start, end);
}

function extractDeclaration(text, name) {
  const start = text.search(new RegExp(`^export type ${name}\\b`, "m"));
  if (start === -1) {
    return null;
  }
  // Include the JSDoc directly above the declaration.
  const before = text.slice(0, start);
  const docStart = before.lastIndexOf("/**");
  const hasDoc =
    docStart !== -1 && /^\/\*\*[\s\S]*?\*\/\s*$/.test(before.slice(docStart));
  const from = hasDoc ? docStart : start;
  // The declaration ends at the first `;` outside braces/parens.
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    const char = text[index];
    if (char === "{" || char === "(") depth += 1;
    else if (char === "}" || char === ")") depth -= 1;
    else if (char === ";" && depth === 0) {
      return text.slice(from, index + 1);
    }
  }
  return null;
}

function dropOverlayOnlyFields(declaration) {
  const lines = declaration.split("\n");
  const out = [];
  let pending = [];
  for (const line of lines) {
    const field = line.match(/^\s+(\w+)\??:/);
    if (/^\s*(\/\*\*|\*)/.test(line) || /^\s*\*\//.test(line)) {
      if (line.trim().startsWith("/**") && line.includes("*/")) {
        pending = [line];
      } else {
        pending.push(line);
      }
      continue;
    }
    if (field) {
      if (!OVERLAY_ONLY_FIELDS.has(field[1])) {
        out.push(...pending, line);
      }
      pending = [];
      continue;
    }
    out.push(...pending, line);
    pending = [];
  }
  return out.join("\n");
}

function canonical(declaration) {
  return dropOverlayOnlyFields(declaration)
    .replace(/Defaults to \d+\./g, "Defaults to N.")
    .replace(/\s+/g, " ")
    .trim();
}

const notice = read(noticePath);
const block = sharedBlock(notice);

if (!existsSync(overlayPath)) {
  console.log(
    "ℹ ../overlay not checked out; skipping cross-repo animation check.",
  );
  process.exit(0);
}

const overlay = read(overlayPath);
const before = failed;
for (const name of SHARED_TYPES) {
  const expected = extractDeclaration(overlay, name);
  const actual = extractDeclaration(block, name);
  if (!expected || !actual) {
    fail(`${name}: missing in ${expected ? "notice" : "overlay"}`);
    continue;
  }
  if (canonical(expected) !== canonical(actual)) {
    fail(
      `${name}: differs from @zealakit/overlay\n  overlay: ${canonical(expected)}\n  notice:  ${canonical(actual)}`,
    );
  }
}

for (const constant of SHARED_CONSTANTS) {
  const inOverlay = new RegExp(`export const ${constant}\\b`).test(overlay);
  const inNotice = new RegExp(`export const ${constant}\\b`).test(block);
  if (!inOverlay || !inNotice) {
    fail(`${constant}: missing in ${inOverlay ? "notice" : "overlay"}`);
  }
}

if (existsSync(normalizePath)) {
  if (
    !/export function normalizeAnimationConfig\(\s*setting: AnimationSetting \| undefined,?\s*\): ResolvedAnimationConfig/.test(
      read(normalizePath),
    )
  ) {
    fail("normalizeAnimationConfig signature changed or is missing");
  }
} else {
  console.log(
    "ℹ packages/core/src/animation/normalize.ts is not implemented yet; skipping the signature check.",
  );
}

if (failed === before) {
  console.log("✓ shared animation types match @zealakit/overlay");
}

process.exit(failed ? 1 : 0);
