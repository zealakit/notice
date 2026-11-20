import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createToastApi, createToastStore } from "../dist/index.js";

beforeEach(() => mock.timers.enable({ apis: ["setTimeout", "Date"] }));
afterEach(() => mock.timers.reset());

function setup() {
  const store = createToastStore<string>();
  return { store, toast: createToastApi(store) };
}

test("the message becomes the title and the call is neutral", () => {
  const { store, toast } = setup();
  const id = toast("Saved");
  assert.equal(store.get(id)?.title, "Saved");
  assert.equal(store.get(id)?.intent, "neutral");
});

test("each shortcut sets its intent", () => {
  const { store, toast } = setup();
  for (const intent of [
    "info",
    "success",
    "warning",
    "error",
    "loading",
  ] as const) {
    assert.equal(store.get(toast[intent]("x"))?.intent, intent);
  }
});

test("a shortcut overrides options.intent", () => {
  const { store, toast } = setup();
  const id = toast.success("x", { intent: "error" });
  assert.equal(store.get(id)?.intent, "success");
});

test("options pass through and a plain call keeps options.intent", () => {
  const { store, toast } = setup();
  const id = toast("x", { intent: "warning", description: "d", id: "fixed" });
  assert.equal(id, "fixed");
  assert.equal(store.get(id)?.intent, "warning");
  assert.equal(store.get(id)?.description, "d");
});

test("passing the title twice throws", () => {
  const { store, toast } = setup();
  assert.throws(() => toast("a", { title: "b" }), TypeError);
  assert.equal(store.getSnapshot().toasts.length, 0);
});

test("update and dismiss delegate to the store", () => {
  const { store, toast } = setup();
  const id = toast("a");
  assert.equal(toast.update(id, { title: "b" }), true);
  assert.equal(store.get(id)?.title, "b");
  toast.dismiss(id);
  assert.equal(store.get(id), undefined); // no region: removed at once
  toast("x");
  toast("y");
  toast.dismiss();
  assert.equal(store.getSnapshot().toasts.length, 0);
});

test("dismiss uses the programmatic reason", () => {
  const { store, toast } = setup();
  store.connect();
  const id = toast("a");
  toast.dismiss(id);
  assert.equal(store.get(id)?.dismissReason, "programmatic");
});

test("exposes the store it writes to", () => {
  const { store, toast } = setup();
  assert.equal(toast.store, store);
});

test("toast.success dismisses after the default 5000 ms on a connected store", () => {
  const { store, toast } = setup();
  store.connect();
  const id = toast.success("x");
  mock.timers.tick(4999);
  assert.equal(store.get(id)?.state, "open");
  mock.timers.tick(1);
  assert.equal(store.get(id)?.dismissReason, "timeout");
});
