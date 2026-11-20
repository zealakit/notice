import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

type Callback = (
  entries: { target: Element; borderBoxSize?: { blockSize: number }[] }[],
) => void;

let callback: Callback | undefined;
const observed = new Set<Element>();

class FakeObserver {
  constructor(cb: Callback) {
    callback = cb;
  }
  observe(el: Element) {
    observed.add(el);
  }
  unobserve(el: Element) {
    observed.delete(el);
  }
  disconnect() {
    observed.clear();
  }
}

const globals = globalThis as unknown as { ResizeObserver?: unknown };
const settle = () => new Promise((resolve) => setTimeout(resolve, 40));

beforeEach(() => {
  callback = undefined;
  observed.clear();
  globals.ResizeObserver = FakeObserver;
});
afterEach(() => {
  resetDom();
  globals.ResizeObserver = undefined;
});

test("offsets stack newer heights plus the gap; index 0 is the newest", async () => {
  const { store, controller, toastEl } = setup({ gap: 10 });
  for (const id of ["a", "b", "c"]) {
    store.add({ id });
  }
  const [a, b, c] = ["a", "b", "c"].map(toastEl);
  callback?.([
    { target: a as Element, borderBoxSize: [{ blockSize: 40 }] },
    { target: b as Element, borderBoxSize: [{ blockSize: 50 }] },
    { target: c as Element, borderBoxSize: [{ blockSize: 60 }] },
  ]);
  await settle();
  assert.deepEqual(controller.getToastLayout("c"), {
    index: 0,
    front: true,
    count: 3,
    height: 60,
    offset: 0,
  });
  assert.deepEqual(controller.getToastLayout("b"), {
    index: 1,
    front: false,
    count: 3,
    height: 50,
    offset: 70,
  });
  assert.deepEqual(controller.getToastLayout("a"), {
    index: 2,
    front: false,
    count: 3,
    height: 40,
    offset: 130,
  });
  assert.equal(
    controller.getRegionProps().style?.["--notice-front-height"],
    "60px",
  );
  assert.equal(controller.getState().heights.get("b"), 50);
  controller.destroy();
});

test("height changes batch into one emit", async () => {
  const { store, controller, toastEl } = setup();
  store.add({ id: "a" });
  store.add({ id: "b" });
  const [a, b] = ["a", "b"].map(toastEl);
  await settle();
  let emits = 0;
  controller.subscribe(() => {
    emits += 1;
  });
  callback?.([
    { target: a as Element, borderBoxSize: [{ blockSize: 10 }] },
    { target: b as Element, borderBoxSize: [{ blockSize: 20 }] },
  ]);
  await settle();
  assert.equal(emits, 1);
  callback?.([{ target: a as Element, borderBoxSize: [{ blockSize: 10 }] }]);
  await settle();
  assert.equal(emits, 1); // unchanged height: no emit
  controller.destroy();
});

test("unregistering drops the height and stops observing", async () => {
  const { store, controller, toastEl } = setup();
  store.add({ id: "a" });
  const a = toastEl("a");
  callback?.([{ target: a, borderBoxSize: [{ blockSize: 33 }] }]);
  await settle();
  assert.equal(controller.getState().heights.get("a"), 33);
  controller.registerToast("a", null);
  await settle();
  assert.equal(observed.has(a), false);
  assert.equal(controller.getState().heights.has("a"), false);
  controller.destroy();
});

test("without ResizeObserver every height is 0", () => {
  globals.ResizeObserver = undefined;
  const { store, controller, toastEl } = setup();
  store.add({ id: "a" });
  toastEl("a");
  assert.equal(callback, undefined);
  assert.equal(controller.getToastLayout("a")?.height, 0);
  assert.equal(controller.getToastLayout("nope"), undefined);
  controller.destroy();
});
