import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createToastStore } from "../dist/index.js";

beforeEach(() => mock.timers.enable({ apis: ["setTimeout", "Date"] }));
afterEach(() => mock.timers.reset());

test("without a region a toast never expires", () => {
  const store = createToastStore({ duration: 1000 });
  const id = store.add({});
  mock.timers.tick(60_000);
  assert.equal(store.get(id)?.state, "open");
  assert.equal(store.getTiming(id)?.running, false);
  assert.equal(store.getTiming(id)?.remaining, 1000);
});

test("connecting starts the countdown; elapsing dismisses with timeout", () => {
  const store = createToastStore({ duration: 1000 });
  const id = store.add({});
  const disconnect = store.connect();
  assert.equal(store.getTiming(id)?.running, true);
  mock.timers.tick(999);
  assert.equal(store.get(id)?.state, "open");
  mock.timers.tick(1);
  assert.equal(store.get(id)?.state, "closing");
  assert.equal(store.get(id)?.dismissReason, "timeout");
  disconnect();
});

test("disconnecting pauses and reconnecting resumes the remaining time", () => {
  const store = createToastStore({ duration: 1000 });
  const id = store.add({});
  const disconnect = store.connect();
  mock.timers.tick(400);
  disconnect();
  mock.timers.tick(10_000);
  assert.equal(store.getTiming(id)?.remaining, 600);
  store.connect();
  mock.timers.tick(600);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});

test("queued toasts do not tick; promotion starts the full duration", () => {
  const store = createToastStore({ limit: 1, duration: 1000 });
  store.connect();
  store.add({ id: "a" });
  store.add({ id: "b" });
  assert.equal(store.getTiming("b")?.running, false);
  mock.timers.tick(1000);
  assert.equal(store.get("a")?.state, "closing");
  assert.equal(store.get("b")?.state, "open");
  assert.equal(store.getTiming("b")?.remaining, 1000);
  mock.timers.tick(1000);
  assert.equal(store.get("b")?.dismissReason, "timeout");
});

test("update with a new duration or intent restarts the countdown", () => {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const id = store.add({});
  mock.timers.tick(800);
  store.update(id, { title: "same timer" });
  assert.equal(store.getTiming(id)?.remaining, 200);
  store.update(id, { duration: 2000 });
  assert.equal(store.getTiming(id)?.remaining, 2000);
  mock.timers.tick(1500);
  store.update(id, { intent: "success" });
  assert.equal(store.getTiming(id)?.remaining, 2000);
});

test("loading → success starts the default duration", () => {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const id = store.add({ intent: "loading" });
  mock.timers.tick(60_000);
  assert.equal(store.get(id)?.state, "open");
  assert.equal(store.getTiming(id)?.running, false);
  store.update(id, { intent: "success" });
  assert.equal(store.getTiming(id)?.running, true);
  mock.timers.tick(1000);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});

test("dismissing or removing stops the timer", () => {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const a = store.add({ id: "a" });
  store.dismiss(a, "close");
  mock.timers.tick(5000);
  assert.equal(store.get(a)?.dismissReason, "close");
  assert.equal(store.getTiming("missing"), undefined);
});

test("timeout still dismisses a dismissible: false toast", () => {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const id = store.add({ dismissible: false });
  mock.timers.tick(1000);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});

test("getTiming reports duration, remaining and running", () => {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const id = store.add({});
  mock.timers.tick(250);
  assert.deepEqual(store.getTiming(id), {
    duration: 1000,
    remaining: 750,
    running: true,
  });
});
