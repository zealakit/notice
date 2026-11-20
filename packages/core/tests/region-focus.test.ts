import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

function three() {
  const h = setup();
  const els = ["a", "b", "c"].map((id) => {
    h.store.add({ id });
    return h.toastEl(id);
  });
  return { ...h, els };
}

test("adding a toast never moves focus", () => {
  const outside = document.createElement("button");
  document.body.prepend(outside);
  outside.focus();
  const { store, toastEl, controller } = setup();
  store.add({ id: "a" });
  toastEl("a");
  assert.equal(document.activeElement, outside);
  controller.destroy();
});

test("a dismissed focused toast hands focus to the next newer toast", () => {
  const { store, els, controller } = three();
  els[0]?.focus();
  store.dismiss("a", "escape");
  assert.equal(document.activeElement, els[1]);
  controller.destroy();
});

test("with no newer toast, focus goes to the nearest older one", () => {
  const { store, els, controller } = three();
  els[2]?.focus();
  store.dismiss("c", "escape");
  assert.equal(document.activeElement, els[1]);
  controller.destroy();
});

test("the middle toast prefers the newer neighbour", () => {
  const { store, els, controller } = three();
  els[1]?.focus();
  store.dismiss("b", "close");
  assert.equal(document.activeElement, els[2]);
  controller.destroy();
});

test("focus outside the toasts is left alone", () => {
  const { store, controller, els } = three();
  const outside = document.createElement("button");
  document.body.prepend(outside);
  outside.focus();
  store.dismiss("a");
  assert.equal(document.activeElement, outside);
  assert.ok(els.length);
  controller.destroy();
});

test("when the last toast leaves, focus returns to where it was before the hotkey", () => {
  const { store, toastEl, controller, list } = setup();
  const outside = document.createElement("button");
  document.body.prepend(outside);
  outside.focus();
  store.add({ id: "a" });
  const el = toastEl("a");
  document.dispatchEvent(
    Object.assign(
      new window.KeyboardEvent("keydown", { code: "F8", bubbles: true }),
      {},
    ),
  );
  assert.equal(document.activeElement, list);
  el.focus();
  store.dismiss("a", "escape");
  assert.equal(document.activeElement, outside);
  controller.destroy();
});

test("with nothing to return to, focus is released", () => {
  const { store, toastEl, controller } = setup();
  store.add({ id: "a" });
  const el = toastEl("a");
  el.focus();
  assert.equal(document.activeElement, el);
  store.dismiss("a");
  assert.notEqual(document.activeElement, el);
  controller.destroy();
});

test("a non-dismissible toast ignores user dismissals, so focus stays", () => {
  const { store, toastEl, controller } = setup();
  store.add({ id: "a", dismissible: false });
  const el = toastEl("a");
  el.focus();
  controller.dismiss("a", "escape");
  assert.equal(document.activeElement, el);
  assert.equal(store.get("a")?.state, "open");
  controller.destroy();
});
