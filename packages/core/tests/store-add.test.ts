import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("add applies defaults", () => {
  const store = createToastStore();
  const id = store.add({ title: "Saved" });
  const record = store.get(id);
  assert.ok(record);
  assert.equal(record.state, "open");
  assert.equal(record.intent, "neutral");
  assert.equal(record.dismissible, true);
  assert.equal(record.politeness, "polite");
  assert.equal(record.duration, 5000);
  assert.equal(record.revision, 0);
  assert.equal(record.createdAt, record.updatedAt);
  assert.equal(record.dismissReason, undefined);
});

test("add validates the intent", () => {
  const store = createToastStore();
  assert.throws(
    () => store.add({ intent: "nope" as never }),
    (error: unknown) => error instanceof TypeError,
  );
  assert.equal(store.getSnapshot().toasts.length, 0);
});

test("add validates duration; Infinity is allowed", () => {
  const store = createToastStore();
  for (const duration of [0, -1, Number.NaN]) {
    assert.throws(() => store.add({ duration }), RangeError);
  }
  const id = store.add({ duration: Number.POSITIVE_INFINITY });
  assert.equal(store.get(id)?.duration, Number.POSITIVE_INFINITY);
});

test("loading defaults to a persistent duration", () => {
  const store = createToastStore({ duration: 1000 });
  const loading = store.add({ intent: "loading" });
  const info = store.add({ intent: "info" });
  assert.equal(store.get(loading)?.duration, Number.POSITIVE_INFINITY);
  assert.equal(store.get(info)?.duration, 1000);
});

test("politeness follows the intent unless explicit", () => {
  const store = createToastStore();
  assert.equal(
    store.get(store.add({ intent: "error" }))?.politeness,
    "assertive",
  );
  assert.equal(
    store.get(store.add({ intent: "warning" }))?.politeness,
    "assertive",
  );
  assert.equal(
    store.get(store.add({ intent: "error", politeness: "polite" }))?.politeness,
    "polite",
  );
});

test("a custom id is used and reused as an upsert for open and queued toasts", () => {
  const store = createToastStore({ limit: 1 });
  store.add({ id: "a", title: "one" });
  store.add({ id: "b", title: "two" });
  assert.equal(store.getSnapshot().queued, 1);

  assert.equal(store.add({ id: "a", title: "one!" }), "a");
  assert.equal(store.add({ id: "b", title: "two!" }), "b");
  assert.equal(store.get("a")?.title, "one!");
  assert.equal(store.get("b")?.title, "two!");
  assert.equal(store.getSnapshot().toasts.length, 1);
  assert.equal(store.getSnapshot().queued, 1);
});

test("re-adding over a closing id replaces it immediately", () => {
  const store = createToastStore();
  store.connect();
  store.add({ id: "a", title: "old" });
  store.dismiss("a");
  assert.equal(store.get("a")?.state, "closing");

  store.add({ id: "a", title: "new" });
  const record = store.get("a");
  assert.equal(record?.state, "open");
  assert.equal(record?.title, "new");
  assert.equal(record?.revision, 0);
  assert.equal(store.getSnapshot().toasts.length, 1);
});

test("generated ids are unique", () => {
  const store = createToastStore();
  assert.notEqual(store.add({}), store.add({}));
});
