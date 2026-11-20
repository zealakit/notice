import assert from "node:assert/strict";
import { test } from "node:test";
import { warnOnce } from "../dist/index.js";

test("warns once per key with the notice prefix", (t) => {
  const warn = t.mock.method(console, "warn", () => {});

  warnOnce("test-once", "first message");
  warnOnce("test-once", "second message");

  assert.equal(warn.mock.callCount(), 1);
  assert.deepEqual(warn.mock.calls[0].arguments, ["[notice] first message"]);
});

test("separate keys warn separately", (t) => {
  const warn = t.mock.method(console, "warn", () => {});

  warnOnce("test-key-a", "a");
  warnOnce("test-key-b", "b");

  assert.equal(warn.mock.callCount(), 2);
});

test("stays silent in production", (t) => {
  const warn = t.mock.method(console, "warn", () => {});
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";

  try {
    warnOnce("test-production", "should not appear");
  } finally {
    process.env.NODE_ENV = previous ?? "test";
  }

  assert.equal(warn.mock.callCount(), 0);
});
