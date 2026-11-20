import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("a second region warns once", () => {
  const original = console.warn;
  const messages: string[] = [];
  console.warn = (message: string) => {
    messages.push(message);
  };
  try {
    const store = createToastStore();
    store.connect();
    store.connect();
    store.connect();
    assert.equal(
      messages.filter((m) => m.includes("Two ToastRegions")).length,
      1,
    );
  } finally {
    console.warn = original;
  }
});
