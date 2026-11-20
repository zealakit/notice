import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("destroy clears toasts, drops listeners, and rejects add", () => {
  const store = createToastStore();
  let calls = 0;
  store.subscribe(() => {
    calls += 1;
  });
  store.add({});
  assert.equal(calls, 1);

  store.destroy();
  assert.equal(calls, 2); // clear() emitted before listeners were dropped
  assert.equal(store.getSnapshot().toasts.length, 0);
  assert.throws(() => store.add({}), /store destroyed/);
  assert.equal(store.update("x", {}), false);
  store.dismiss();
  store.remove("x");
  store.clear();
  store.configure({ limit: 1 });
  store.destroy();
  const unsubscribe = store.subscribe(() => {
    calls += 1;
  });
  unsubscribe();
  store.connect()();
  assert.equal(calls, 2);
});

test("destroying one store does not affect another", () => {
  const one = createToastStore();
  const two = createToastStore();
  one.destroy();
  two.add({});
  assert.equal(two.getSnapshot().toasts.length, 1);
});
