import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("the snapshot is stable until something changes", () => {
  const store = createToastStore();
  const first = store.getSnapshot();
  assert.equal(store.getSnapshot(), first);
  store.add({});
  assert.notEqual(store.getSnapshot(), first);
  const second = store.getSnapshot();
  assert.equal(store.getSnapshot(), second);
});

test("untouched records keep their identity", () => {
  const store = createToastStore();
  const a = store.add({ title: "a" });
  const b = store.add({ title: "b" });
  const recordA = store.get(a);
  store.update(b, { title: "b2" });
  assert.equal(store.get(a), recordA);
  assert.equal(store.getSnapshot().toasts[0], recordA);
});

test("the server snapshot is one frozen constant shared by every store", () => {
  const one = createToastStore();
  const two = createToastStore();
  one.add({ title: "server" });
  assert.equal(one.getServerSnapshot(), two.getServerSnapshot());
  assert.deepEqual(one.getServerSnapshot(), {
    toasts: [],
    queued: 0,
    paused: false,
  });
  assert.ok(Object.isFrozen(one.getServerSnapshot()));
});

test("each public call emits exactly once", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  let emits = 0;
  store.subscribe(() => {
    emits += 1;
  });
  store.add({ id: "a" });
  assert.equal(emits, 1);
  store.add({ id: "b" });
  assert.equal(emits, 2);
  store.update("a", { title: "x", intent: "info", duration: 10 });
  assert.equal(emits, 3);
  store.dismiss("a");
  assert.equal(emits, 4);
  store.remove("a");
  assert.equal(emits, 5);
  store.update("nope", {});
  store.dismiss("nope");
  store.remove("nope");
  assert.equal(emits, 5);
});

test("snapshot.queued counts waiting toasts and paused is false for now", () => {
  const store = createToastStore({ limit: 1 });
  store.add({});
  store.add({});
  assert.equal(store.getSnapshot().queued, 1);
  assert.equal(store.getSnapshot().paused, false);
});
