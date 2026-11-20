import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createToastStore } from "../dist/index.js";

beforeEach(() => mock.timers.enable({ apis: ["setTimeout", "Date"] }));
afterEach(() => mock.timers.reset());

function setup() {
  const store = createToastStore({ duration: 1000 });
  store.connect();
  const id = store.add({});
  return { store, id };
}

test("pause freezes timers and resume continues them", () => {
  const { store, id } = setup();
  mock.timers.tick(400);
  store.pause("hover");
  mock.timers.tick(10_000);
  assert.equal(store.getTiming(id)?.remaining, 600);
  assert.equal(store.getSnapshot().paused, true);
  store.resume("hover");
  assert.equal(store.getSnapshot().paused, false);
  mock.timers.tick(600);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});

test("each source is idempotent: one resume per source", () => {
  const { store, id } = setup();
  store.pause("hover");
  store.pause("hover");
  store.resume("hover");
  mock.timers.tick(1000);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});

test("every active source must resume before timers run", () => {
  const { store, id } = setup();
  store.pause("hover");
  store.pause("focus");
  store.resume("hover");
  assert.equal(store.getSnapshot().paused, true);
  mock.timers.tick(5000);
  assert.equal(store.get(id)?.state, "open");
  store.resume("focus");
  mock.timers.tick(1000);
  assert.equal(store.get(id)?.state, "closing");
});

test("the default source is manual", () => {
  const { store } = setup();
  store.pause();
  assert.equal(store.getSnapshot().paused, true);
  store.resume("hover"); // a different source does not release it
  assert.equal(store.getSnapshot().paused, true);
  store.resume();
  assert.equal(store.getSnapshot().paused, false);
});

test("snapshot.paused emits only when it changes", () => {
  const { store } = setup();
  let emits = 0;
  store.subscribe(() => {
    emits += 1;
  });
  store.pause("hover");
  assert.equal(emits, 1);
  store.pause("focus");
  assert.equal(emits, 1);
  store.resume("hover");
  assert.equal(emits, 1);
  store.resume("focus");
  assert.equal(emits, 2);
  store.resume("focus");
  assert.equal(emits, 2);
});

test("toasts opened while paused wait for the resume", () => {
  const { store } = setup();
  store.pause("hidden");
  const late = store.add({});
  mock.timers.tick(5000);
  assert.equal(store.get(late)?.state, "open");
  store.resume("hidden");
  mock.timers.tick(1000);
  assert.equal(store.get(late)?.state, "closing");
});
