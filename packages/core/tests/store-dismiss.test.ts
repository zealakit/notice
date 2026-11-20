import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore, type ToastDismissReason } from "../dist/index.js";

function track() {
  const calls: Array<[string, ToastDismissReason, string]> = [];
  return {
    calls,
    onDismiss: (
      toast: { id: string; state: string },
      reason: ToastDismissReason,
    ) => {
      calls.push([toast.id, reason, toast.state]);
    },
  };
}

test("dismiss(id) closes an open toast once and reports the reason", () => {
  const store = createToastStore();
  store.connect();
  const { calls, onDismiss } = track();
  const id = store.add({ id: "a", onDismiss });
  store.dismiss(id, "close");
  store.dismiss(id, "close");
  assert.equal(store.get(id)?.state, "closing");
  assert.equal(store.get(id)?.dismissReason, "close");
  assert.deepEqual(calls, [["a", "close", "closing"]]);
});

test("the default reason is programmatic", () => {
  const store = createToastStore();
  store.connect();
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id)?.dismissReason, "programmatic");
});

test("dismiss() closes every open and queued toast with one emit", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  const { calls, onDismiss } = track();
  store.add({ id: "a", onDismiss });
  store.add({ id: "b", onDismiss });
  let emits = 0;
  store.subscribe(() => {
    emits += 1;
  });

  store.dismiss();
  assert.equal(emits, 1);
  assert.equal(store.getSnapshot().queued, 0);
  assert.equal(store.get("a")?.state, "closing");
  assert.equal(store.get("b"), undefined);
  assert.deepEqual(calls.map(([id]) => id).sort(), ["a", "b"]);
});

test("a queued toast is never shown but still reports its dismissal", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  const { calls, onDismiss } = track();
  store.add({});
  const queued = store.add({ id: "q", onDismiss });
  store.dismiss(queued, "programmatic");
  assert.equal(store.get(queued), undefined);
  assert.equal(store.getSnapshot().queued, 0);
  assert.equal(calls.length, 1);
});

test("dismissible: false ignores close, escape and swipe only", () => {
  const store = createToastStore();
  store.connect();
  const id = store.add({ dismissible: false });
  for (const reason of ["close", "escape", "swipe"] as const) {
    store.dismiss(id, reason);
    assert.equal(store.get(id)?.state, "open");
  }
  store.dismiss(id, "timeout");
  assert.equal(store.get(id)?.state, "closing");

  const other = store.add({ dismissible: false });
  store.dismiss(other, "programmatic");
  assert.equal(store.get(other)?.state, "closing");
});

test("without a connected region a dismissed toast is removed immediately", () => {
  const store = createToastStore();
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id), undefined);
  assert.equal(store.getSnapshot().toasts.length, 0);
});

test("remove drops a closing toast without firing onDismiss again", () => {
  const store = createToastStore();
  store.connect();
  const { calls, onDismiss } = track();
  const id = store.add({ onDismiss });
  store.dismiss(id, "close");
  store.remove(id);
  assert.equal(store.get(id), undefined);
  assert.equal(calls.length, 1);
});

test("remove on an open toast reports programmatic dismissal and promotes", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  const { calls, onDismiss } = track();
  const a = store.add({ id: "a", onDismiss });
  store.add({ id: "b" });
  store.remove(a);
  assert.deepEqual(calls, [["a", "programmatic", "closing"]]);
  assert.equal(store.get("b")?.state, "open");
});

test("clear removes everything, fires onDismiss once, and emits once", () => {
  const store = createToastStore({ limit: 1 });
  store.connect();
  const { calls, onDismiss } = track();
  store.add({ onDismiss });
  store.add({ onDismiss });
  let emits = 0;
  store.subscribe(() => {
    emits += 1;
  });
  store.clear();
  assert.equal(emits, 1);
  assert.equal(calls.length, 2);
  assert.equal(store.getSnapshot().toasts.length, 0);
  assert.equal(store.getSnapshot().queued, 0);
});

/** Collect errors the store rethrows on a microtask instead of throwing synchronously. */
function captureRethrown(run: () => void): unknown[] {
  const original = globalThis.queueMicrotask;
  const errors: unknown[] = [];
  globalThis.queueMicrotask = (callback: () => void) => {
    try {
      callback();
    } catch (error) {
      errors.push(error);
    }
  };
  try {
    run();
  } finally {
    globalThis.queueMicrotask = original;
  }
  return errors;
}

test("a throwing onDismiss does not break the store", () => {
  const store = createToastStore();
  store.connect();
  const id = store.add({
    onDismiss() {
      throw new Error("boom");
    },
  });
  const errors = captureRethrown(() => store.dismiss(id));
  assert.equal(store.get(id)?.state, "closing");
  assert.equal((errors[0] as Error).message, "boom");
});
