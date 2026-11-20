import assert from "node:assert/strict";
import { test } from "node:test";
import { createToastApi, createToastStore } from "../dist/index.js";
import { isToastUpdate } from "../dist/api/promise.js";

function setup() {
  const store = createToastStore<unknown>({ duration: 1000 });
  store.connect();
  return { store, toast: createToastApi(store) };
}

const tick = () => new Promise((resolve) => setImmediate(resolve));

test("resolve moves loading → success with the content as title", async () => {
  const { store, toast } = setup();
  const { id, result } = toast.promise(Promise.resolve(7), {
    loading: "Saving",
    success: "Saved",
    error: "Failed",
  });
  assert.equal(store.get(id)?.intent, "loading");
  assert.equal(store.get(id)?.title, "Saving");
  assert.equal(store.get(id)?.duration, Number.POSITIVE_INFINITY);
  assert.equal(await result, 7);
  await tick();
  assert.equal(store.get(id)?.intent, "success");
  assert.equal(store.get(id)?.title, "Saved");
  assert.equal(store.get(id)?.duration, 1000);
});

test("reject moves to error and the result still rejects", async () => {
  const { store, toast } = setup();
  const failure = new Error("nope");
  const { id, result } = toast.promise(Promise.reject(failure), {
    loading: "Saving",
    error: (error: unknown) => (error as Error).message,
  });
  await assert.rejects(result, failure);
  await tick();
  assert.equal(store.get(id)?.intent, "error");
  assert.equal(store.get(id)?.title, "nope");
});

test("a function input is called once, synchronously", async () => {
  const { toast } = setup();
  let calls = 0;
  const { result } = toast.promise(
    () => {
      calls += 1;
      return Promise.resolve("ok");
    },
    { loading: "…" },
  );
  assert.equal(calls, 1);
  assert.equal(await result, "ok");
});

test("a sync throw is treated as a rejection", async () => {
  const { store, toast } = setup();
  const { id, result } = toast.promise(
    () => {
      throw new Error("sync");
    },
    { loading: "…", error: "Failed" },
  );
  await assert.rejects(result, /sync/);
  await tick();
  assert.equal(store.get(id)?.intent, "error");
});

test("an omitted state dismisses the toast", async () => {
  const { store, toast } = setup();
  const { id, result } = toast.promise(Promise.resolve(1), { loading: "…" });
  await result;
  await tick();
  assert.equal(store.get(id)?.state, "closing");
  assert.equal(store.get(id)?.dismissReason, "programmatic");
});

test("a toast dismissed before settling is not resurrected", async () => {
  const { store, toast } = setup();
  let resolve!: (value: number) => void;
  const { id, result } = toast.promise(
    new Promise<number>((r) => {
      resolve = r;
    }),
    { loading: "…", success: "done" },
  );
  toast.dismiss(id);
  store.remove(id);
  resolve(1);
  await result;
  await tick();
  assert.equal(store.get(id), undefined);
  assert.equal(store.getSnapshot().toasts.length, 0);
});

test("states can be full patches or derived from the value", async () => {
  const { store, toast } = setup();
  const { id, result } = toast.promise(Promise.resolve(3), {
    loading: { title: "Working", description: "wait" },
    success: (value: number) => ({ title: `got ${value}`, duration: 250 }),
  });
  assert.equal(store.get(id)?.description, "wait");
  await result;
  await tick();
  assert.equal(store.get(id)?.title, "got 3");
  assert.equal(store.get(id)?.duration, 250);
});

test("options apply to the loading toast", () => {
  const { store, toast } = setup();
  const { id } = toast.promise(
    new Promise(() => {}),
    { loading: "…" },
    {
      id: "mine",
      meta: { a: 1 },
    },
  );
  assert.equal(id, "mine");
  assert.deepEqual(store.get(id)?.meta, { a: 1 });
});

test("content vs patch detection", () => {
  assert.equal(isToastUpdate("text"), false);
  assert.equal(isToastUpdate(42), false);
  assert.equal(isToastUpdate(null), false);
  assert.equal(
    isToastUpdate(() => {}),
    false,
  );
  assert.equal(isToastUpdate({ title: "x", duration: 1 }), true);
  assert.equal(isToastUpdate({}), true);
  assert.equal(isToastUpdate({ unknown: 1 }), false);
  assert.equal(isToastUpdate({ title: "x", unknown: 1 }), false);
  assert.equal(isToastUpdate({ $$typeof: Symbol.for("react.element") }), false);
  assert.equal(isToastUpdate({ title: "x", __v_isVNode: true }), false);
  assert.equal(isToastUpdate(Object.create({ title: "x" })), false);
  assert.equal(isToastUpdate(new (class Node {})()), false);
});

test("an unobserved failing result does not raise an unhandled rejection", async () => {
  const { toast } = setup();
  let unhandled = 0;
  const onUnhandled = () => {
    unhandled += 1;
  };
  process.on("unhandledRejection", onUnhandled);
  try {
    toast.promise(Promise.reject(new Error("x")), { loading: "…", error: "e" });
    await tick();
    await tick();
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
  assert.equal(unhandled, 0);
});
