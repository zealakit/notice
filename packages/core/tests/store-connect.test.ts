import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("disconnecting the last region removes closing toasts", () => {
  const store = createToastStore();
  const disconnect = store.connect();
  const a = store.add({});
  store.add({});
  store.dismiss(a);
  assert.equal(store.get(a)?.state, "closing");
  disconnect();
  assert.equal(store.get(a), undefined);
  assert.equal(store.getSnapshot().toasts.length, 1);
});

test("disconnect is idempotent and counts regions", () => {
  const store = createToastStore();
  const one = store.connect();
  const two = store.connect();
  const id = store.add({});
  store.dismiss(id);
  one();
  one();
  assert.equal(store.get(id)?.state, "closing");
  two();
  assert.equal(store.get(id), undefined);
});
