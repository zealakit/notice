import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const axe = require("axe-core") as typeof import("axe-core");

/**
 * Plan 00 checks that axe-core runs under happy-dom on an empty page before the
 * adapter audits (plans 04-07) depend on it. This test only proves the tooling
 * works; it asserts nothing about Notice components.
 */
test("axe-core runs against an empty page under happy-dom", async () => {
  document.body.innerHTML =
    '<main><h1>Notice</h1><button type="button">Go</button></main>';

  const results = await axe.run(document, { resultTypes: ["violations"] });

  assert.ok(Array.isArray(results.violations));
});
