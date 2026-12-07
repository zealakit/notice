import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

const states = (store: ReturnType<typeof createToastStore>) =>
  store.getSnapshot().toasts.map((toast) => `${toast.id}:${toast.state}`);

test("limit 1 admits one toast and queues the rest FIFO", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  store.add({ id: "a" });
  store.add({ id: "b" });
  store.add({ id: "c" });
  assert.deepEqual(states(store), ["a:open"]);
  assert.equal(store.getSnapshot().queued, 2);

  store.dismiss("a");
  assert.deepEqual(states(store), ["a:closing", "b:open"]);
  assert.equal(store.getSnapshot().queued, 1);
});

test("the default limit is 3", () => {
  const store = createToastStore();
  for (const id of ["a", "b", "c", "d"]) {
    store.add({ id });
  }
  assert.equal(store.getSnapshot().toasts.length, 3);
  assert.equal(store.getSnapshot().queued, 1);
});

test("a promoted toast keeps createdAt but appears as the newest", () => {
  const store = createToastStore({ limit: 2 });
  store.connect();
  store.add({ id: "a" });
  store.add({ id: "b" });
  store.add({ id: "c" });
  const createdAt = store.get("c")?.createdAt;
  store.dismiss("a");
  store.remove("a");
  assert.deepEqual(states(store), ["b:open", "c:open"]);
  assert.equal(store.get("c")?.createdAt, createdAt);
});

test("dismiss-oldest closes the oldest open toast with reason limit", () => {
  const store = createToastStore({ limit: 2, overflow: "dismiss-oldest" });
  store.connect();
  store.add({ id: "a" });
  store.add({ id: "b" });
  store.add({ id: "c" });
  assert.equal(store.get("a")?.state, "closing");
  assert.equal(store.get("a")?.dismissReason, "limit");
  assert.equal(store.get("c")?.state, "open");
  assert.equal(store.getSnapshot().queued, 0);
});

test("dismiss-oldest ignores dismissible: false", () => {
  const store = createToastStore({ limit: 1, overflow: "dismiss-oldest" });
  store.connect();
  store.add({ id: "a", dismissible: false });
  store.add({ id: "b" });
  assert.equal(store.get("a")?.state, "closing");
  assert.equal(store.get("b")?.state, "open");
});

test("closing toasts do not count toward the limit", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  store.add({ id: "a" });
  store.dismiss("a");
  store.add({ id: "b" });
  assert.deepEqual(states(store), ["a:closing", "b:open"]);
});

test("raising the limit promotes queued toasts immediately", () => {
  const store = createToastStore({ limit: 1 });
  store.add({ id: "a" });
  store.add({ id: "b" });
  store.add({ id: "c" });
  store.configure({ limit: 3 });
  assert.equal(store.getSnapshot().queued, 0);
  assert.equal(store.getSnapshot().toasts.length, 3);
});

test("lowering the limit keeps open toasts and pauses promotion", () => {
  const store = createToastStore({ limit: 3 });
  store.connect();
  for (const id of ["a", "b", "c", "d"]) {
    store.add({ id });
  }
  store.configure({ limit: 1 });
  assert.equal(store.getSnapshot().toasts.length, 3);
  store.dismiss("a");
  store.remove("a");
  assert.equal(store.getSnapshot().queued, 1);
  store.dismiss("b");
  store.remove("b");
  store.dismiss("c");
  store.remove("c");
  assert.equal(store.get("d")?.state, "open");
});

test("configure validates and getOptions reflects the result", () => {
  const store = createToastStore();
  assert.deepEqual(store.getOptions(), {
    limit: 3,
    overflow: "queue",
    duration: 5000,
    maxQueue: 100,
  });
  assert.throws(() => store.configure({ limit: 0 }), RangeError);
  assert.throws(() => store.configure({ limit: 1.5 }), RangeError);
  assert.throws(() => store.configure({ duration: 0 }), RangeError);
  assert.throws(() => store.configure({ overflow: "x" as never }), TypeError);
  assert.throws(() => createToastStore({ limit: -1 }), RangeError);
  store.configure({ duration: 100 });
  assert.equal(store.getOptions().duration, 100);
  assert.equal(store.getOptions().limit, 3);
});

test("a changed default duration only affects later toasts", () => {
  const store = createToastStore({ duration: 1000 });
  const before = store.add({});
  store.configure({ duration: 2000 });
  const after = store.add({});
  assert.equal(store.get(before)?.duration, 1000);
  assert.equal(store.get(after)?.duration, 2000);
});

test("[TEST-NT-02] 1,000-toast synchronous burst is bounded under queue and dismiss-oldest", () => {
  assert.throws(() => createToastStore({ maxQueue: -1 }), RangeError);
  assert.throws(() => createToastStore({ maxQueue: 1.5 }), RangeError);

  const queuedStore = createToastStore({
    limit: 3,
    overflow: "queue",
    maxQueue: 20,
  });
  queuedStore.connect();
  for (let i = 0; i < 1000; i += 1) {
    queuedStore.add({ id: `q-${i}` });
  }
  assert.equal(queuedStore.getSnapshot().toasts.length, 3);
  assert.equal(queuedStore.getSnapshot().queued, 20);
  queuedStore.destroy();

  const evictStore = createToastStore({
    limit: 3,
    overflow: "dismiss-oldest",
  });
  evictStore.connect();
  for (let i = 0; i < 1000; i += 1) {
    evictStore.add({ id: `d-${i}` });
  }
  const snap = evictStore.getSnapshot();
  assert.ok(
    snap.toasts.length <= 9,
    `expected <= 9 toasts (3 open + 6 closing cap), got ${snap.toasts.length}`,
  );
  assert.equal(snap.toasts.filter((t) => t.state === "open").length, 3);
  evictStore.destroy();
});
