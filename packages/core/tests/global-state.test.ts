import assert from "node:assert/strict";
import { test } from "node:test";
import { getGlobalState } from "../dist/index.js";

test("the same name returns the same object and creates once", () => {
  let creations = 0;
  const first = getGlobalState("test-same-name", () => {
    creations += 1;
    return { id: "first" };
  });
  const second = getGlobalState("test-same-name", () => {
    throw new Error("create must not run when state exists");
  });

  assert.equal(second, first);
  assert.equal(creations, 1);
});

test("different names are isolated", () => {
  const a = getGlobalState("test-name-a", () => ({ value: "a" }));
  const b = getGlobalState("test-name-b", () => ({ value: "b" }));

  assert.notEqual(a, b);
  assert.equal(a.value, "a");
  assert.equal(b.value, "b");
});

test("state is stored under a versioned Symbol.for key", () => {
  getGlobalState("test-versioned", () => "stored");
  const key = Symbol.for("@zealakit/notice-core/v1/test-versioned");
  const store = globalThis as unknown as Record<symbol, unknown>;

  assert.equal(store[key], "stored");
});

test("works with no window or document globals", () => {
  const globals = globalThis as unknown as {
    window?: unknown;
    document?: unknown;
  };
  const savedWindow = globals.window;
  const savedDocument = globals.document;
  delete globals.window;
  delete globals.document;

  try {
    const value = getGlobalState("test-without-dom", () => 42);
    assert.equal(value, 42);
  } finally {
    globals.window = savedWindow;
    globals.document = savedDocument;
  }
});
