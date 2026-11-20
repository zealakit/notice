import assert from "node:assert/strict";
import { test } from "node:test";
import * as names from "../dist/attributes/names.js";
import { boolAttr, ms, px, ratio } from "../dist/index.js";

test("boolAttr writes an empty string when true and omits when false", () => {
  assert.equal(boolAttr(true), "");
  assert.equal(boolAttr(false), undefined);
});

test("px formats pixels and trims float noise", () => {
  assert.equal(px(12), "12px");
  assert.equal(px(12.3456), "12.35px");
  assert.equal(px(0.5), "0.5px");
});

test("ms formats milliseconds", () => {
  assert.equal(ms(5000), "5000ms");
  assert.equal(ms(99.999), "100ms");
});

test("ratio clamps to 0-1 and keeps four decimals", () => {
  assert.equal(ratio(0.123456), "0.1235");
  assert.equal(ratio(0.42), "0.42");
  assert.equal(ratio(1.5), "1");
  assert.equal(ratio(-0.5), "0");
  assert.equal(ratio(0.00004), "0");
});

test("formatters never emit NaN or Infinity into CSS", () => {
  assert.equal(px(Number.NaN), "0px");
  assert.equal(ms(Number.POSITIVE_INFINITY), "0ms");
  assert.equal(ratio(Number.NaN), "0");
});

test("attribute and CSS-variable constants are unique", () => {
  const entries = Object.entries(names).filter(
    ([name]) => name.startsWith("ATTR_") || name.startsWith("VAR_"),
  );
  assert.ok(entries.length > 0);

  const keys = entries.map(([name]) => name);
  assert.equal(new Set(keys).size, keys.length);

  const values = entries.map(([, value]) => value);
  assert.equal(new Set(values).size, values.length);
});

test("the vocabulary uses the documented prefixes", () => {
  assert.equal(names.ATTR_REGION, "data-notice-region");
  assert.equal(names.ATTR_PART, "data-notice-part");
  assert.equal(names.ATTR_TIMER, "data-timer");
  assert.equal(names.VAR_INDEX, "--notice-index");
  assert.equal(names.VAR_PROGRESS, "--notice-progress");
});
