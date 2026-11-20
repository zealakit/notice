import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastStore } from "../dist/index.js";

test("unsubscribe is idempotent", () => {
  const store = createToastStore();
  let calls = 0;
  const unsubscribe = store.subscribe(() => {
    calls += 1;
  });
  store.add({});
  unsubscribe();
  unsubscribe();
  store.add({});
  assert.equal(calls, 1);
});

test("a mutation inside a listener emits after the current round", () => {
  const store = createToastStore();
  store.connect();
  const seen: number[] = [];
  const first = store.subscribe(() => {
    seen.push(store.getSnapshot().toasts.length);
    const open = store.getSnapshot().toasts.find((t) => t.state === "open");
    if (open) {
      store.dismiss(open.id);
    }
  });
  const second = store.subscribe(() => {
    seen.push(-store.getSnapshot().toasts.length);
  });

  store.add({ id: "a" });
  first();
  second();
  // Round 1 shows the open toast to both listeners; round 2 shows it closing.
  assert.deepEqual(seen, [1, -1, 1, -1]);
  assert.equal(store.get("a")?.state, "closing");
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

test("a throwing listener does not stop the others", () => {
  const store = createToastStore();
  let reached = false;
  store.subscribe(() => {
    throw new Error("listener");
  });
  store.subscribe(() => {
    reached = true;
  });
  const errors = captureRethrown(() => store.add({}));
  assert.equal(reached, true);
  assert.equal((errors[0] as Error).message, "listener");
  assert.equal(store.getSnapshot().toasts.length, 1);
});
