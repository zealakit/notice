import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createRegionController, createToastStore } from "../dist/index.js";
import { resetDom, trackDocumentListeners } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

test("creating a controller does no DOM work and does not connect", () => {
  const { counts, restore } = trackDocumentListeners();
  try {
    const store = createToastStore();
    const controller = createRegionController({ store });
    controller.getRegionProps();
    controller.getListProps();
    assert.equal(counts.adds, 0);
    // Not connected: a dismissed toast has no region to exit, so it is removed at once.
    const id = store.add({});
    store.dismiss(id);
    assert.equal(store.get(id), undefined);
    controller.destroy();
  } finally {
    restore();
  }
});

test("the region ref connects and ref(null) disconnects", () => {
  const { store, controller, region } = setup({}, {}, { mount: false });
  const id = store.add({});
  controller.getRegionProps().ref?.(region);
  store.dismiss(id);
  assert.equal(store.get(id)?.state, "closing"); // connected: exit is possible
  controller.getRegionProps().ref?.(null);
  assert.equal(store.get(id), undefined); // last region gone: closing toasts dropped
  controller.destroy();
});

test("a Strict-Mode style ref(el) → ref(null) → ref(el) leaves one connection", () => {
  const { store, controller, region } = setup();
  const ref = controller.getRegionProps().ref;
  ref?.(null);
  ref?.(region);
  const id = store.add({});
  store.dismiss(id);
  assert.equal(store.get(id)?.state, "closing");
  ref?.(null);
  assert.equal(store.get(id), undefined);
  controller.destroy();
});

test("the controller mirrors the store snapshot and emits once per store emit", () => {
  const { store, controller } = setup();
  let emits = 0;
  controller.subscribe(() => {
    emits += 1;
  });
  store.add({ title: "a" });
  assert.equal(emits, 1);
  assert.equal(controller.getState().snapshot.toasts.length, 1);
  controller.destroy();
});

test("destroy disconnects, removes listeners, and stops emitting", () => {
  const { counts, restore } = trackDocumentListeners();
  try {
    const { store, controller } = setup();
    assert.ok(counts.adds > 0);
    let emits = 0;
    controller.subscribe(() => {
      emits += 1;
    });
    controller.destroy();
    assert.equal(counts.adds, counts.removes);
    emits = 0; // the final disconnect may publish once
    store.add({});
    assert.equal(emits, 0);
    controller.destroy(); // idempotent
  } finally {
    restore();
  }
});

test("setOptions swaps the store and reconnects", () => {
  const { store, controller } = setup();
  const other = createToastStore<string>();
  controller.setOptions({ store: other as never });
  const a = store.add({});
  store.dismiss(a);
  assert.equal(store.get(a), undefined); // old store lost its region
  const b = other.add({});
  other.dismiss(b);
  assert.equal(other.get(b)?.state, "closing");
  assert.equal(controller.getState().snapshot, other.getSnapshot());
  controller.destroy();
});
