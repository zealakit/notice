import assert from "node:assert/strict";
import { test } from "node:test";
import { toast } from "../dist/index.js";

/**
 * The `toast` export is lazily created (NQ11: no page-global state at import),
 * but it must still behave exactly like the plain API object it replaced.
 * These three assertions are the contract: identity, `in`, and own keys.
 */

const API_KEYS = [
  "info",
  "success",
  "warning",
  "error",
  "loading",
  "promise",
  "update",
  "dismiss",
  "store",
];

test("[NQ11] toast.success === toast.success", () => {
  assert.equal(
    toast.success,
    toast.success,
    "the same method, not a fresh bound copy",
  );
  assert.equal(toast.info, toast.info);
  assert.equal(toast.dismiss, toast.dismiss);
  assert.equal(toast.store, toast.store);
});

test("[NQ11] every API member answers the in operator", () => {
  for (const key of API_KEYS) {
    assert.ok(key in toast, `${key} in toast`);
  }
  assert.ok(!("nope" in toast), "an unknown key is absent");
});

test("[NQ11] Object.keys(toast) is the unchanged public API", () => {
  assert.deepEqual(Object.keys(toast).sort(), [...API_KEYS].sort());
  assert.equal(typeof toast, "function", "toast is still callable");
});
