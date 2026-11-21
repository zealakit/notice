import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  createAlert,
  createBanner,
  createToastRegion,
  createToastStore,
} from "../dist/index.js";
import { resetDom, trackDocumentListeners } from "./support/dom.ts";

afterEach(resetDom);

test("a managed region cleans up: elements gone, no listeners left, destroy twice", () => {
  const { counts, restore } = trackDocumentListeners();
  try {
    const store = createToastStore<string>();
    const container = document.createElement("div");
    document.body.append(container);
    const region = createToastRegion({ store: store as never, container });
    store.add({ title: "A" });
    assert.equal(container.querySelectorAll("li").length, 1);
    region.destroy();
    region.destroy();
    assert.equal(container.children.length, 0);
    assert.equal(counts.adds, counts.removes);
    assert.ok(counts.adds > 0);
    // Disconnected: a dismissed toast has no region to exit.
    const id = store.add({});
    store.dismiss(id);
    assert.equal(store.get(id), undefined);
  } finally {
    restore();
  }
});

test("getters return empty props after destroy", () => {
  const region = createToastRegion();
  region.destroy();
  assert.deepEqual(region.getRegionProps(), { attrs: {} });
  assert.deepEqual(region.getListProps(), { attrs: {} });
  assert.deepEqual(region.getToastProps("x"), { attrs: {} });
  assert.deepEqual(region.getCloseProps("x"), { attrs: {} });
});

test("alerts and banners leave no document listeners behind", () => {
  const { counts, restore } = trackDocumentListeners();
  try {
    const root = document.createElement("div");
    document.body.append(root);
    const alert = createAlert({ elements: { root }, duration: 5000 });
    const root2 = document.createElement("div");
    document.body.append(root2);
    const banner = createBanner({ elements: { root: root2 }, duration: 5000 });
    assert.ok(counts.adds > 0);
    alert.destroy();
    banner.destroy();
    alert.destroy();
    assert.equal(counts.adds, counts.removes);
  } finally {
    restore();
  }
});
