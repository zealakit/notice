import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("update returns false for unknown and closing toasts", () => {
  const store = createToastStore();
  store.connect();
  assert.equal(store.update("missing", { title: "x" }), false);

  const id = store.add({ title: "a" });
  store.dismiss(id);
  assert.equal(store.update(id, { title: "b" }), false);
  assert.equal(store.get(id)?.title, "a");
});

test("update merges shallowly and keeps untouched fields", () => {
  const store = createToastStore();
  const id = store.add({ title: "t", description: "d", meta: { a: 1 } });
  assert.equal(store.update(id, { description: "d2" }), true);
  const record = store.get(id);
  assert.equal(record?.title, "t");
  assert.equal(record?.description, "d2");
  assert.deepEqual(record?.meta, { a: 1 });
});

test("a present key with undefined clears the field", () => {
  const store = createToastStore();
  const id = store.add({ title: "t", description: "d" });
  store.update(id, { title: undefined });
  assert.equal(store.get(id)?.title, undefined);
  assert.equal(store.get(id)?.description, "d");
});

test("revision bumps only for content or intent changes", () => {
  const store = createToastStore();
  const id = store.add({ title: "t" });
  store.update(id, { duration: 9000 });
  assert.equal(store.get(id)?.revision, 0);
  store.update(id, { title: "t2" });
  assert.equal(store.get(id)?.revision, 1);
  store.update(id, { intent: "success" });
  assert.equal(store.get(id)?.revision, 2);
  store.update(id, { title: "t2" });
  assert.equal(store.get(id)?.revision, 2);
});

test("politeness follows the new intent unless it was explicit", () => {
  const store = createToastStore();
  const auto = store.add({ intent: "info" });
  store.update(auto, { intent: "error" });
  assert.equal(store.get(auto)?.politeness, "assertive");

  const explicit = store.add({ intent: "info", politeness: "assertive" });
  store.update(explicit, { intent: "success" });
  assert.equal(store.get(explicit)?.politeness, "assertive");

  const patched = store.add({ intent: "info" });
  store.update(patched, { politeness: "assertive" });
  store.update(patched, { intent: "success" });
  assert.equal(store.get(patched)?.politeness, "assertive");
});

test("leaving loading resets the duration to the store default", () => {
  const store = createToastStore({ duration: 4000 });
  const id = store.add({ intent: "loading" });
  store.update(id, { intent: "success" });
  assert.equal(store.get(id)?.duration, 4000);
});

test("an explicit duration wins over the loading reset", () => {
  const store = createToastStore({ duration: 4000 });
  const id = store.add({ intent: "loading" });
  store.update(id, { intent: "success", duration: 1500 });
  assert.equal(store.get(id)?.duration, 1500);
});

test("update validates the patch", () => {
  const store = createToastStore();
  const id = store.add({});
  assert.throws(() => store.update(id, { intent: "nope" as never }), TypeError);
  assert.throws(() => store.update(id, { duration: -5 }), RangeError);
});

test("update works on queued toasts and bumps updatedAt", () => {
  const store = createToastStore({ limit: 1 });
  store.add({});
  const id = store.add({ title: "q" });
  assert.equal(store.get(id)?.state, "queued");
  assert.equal(store.update(id, { title: "q2" }), true);
  assert.equal(store.get(id)?.title, "q2");
  assert.ok((store.get(id)?.updatedAt ?? 0) >= (store.get(id)?.createdAt ?? 1));
});
