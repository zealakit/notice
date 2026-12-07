import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { dispatchKey, resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

test("the default hotkey focuses the list and prevents default", () => {
  const { controller, list } = setup();
  const event = dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.equal(document.activeElement, list);
  assert.equal(event.defaultPrevented, true);
  controller.destroy();
});

test("other keys and repeats do nothing", () => {
  const { controller, list } = setup();
  dispatchKey(document.body, { key: "F9", code: "F9" });
  dispatchKey(document.body, { key: "F8", code: "F8", repeat: true });
  assert.notEqual(document.activeElement, list);
  controller.destroy();
});

test("modifier hotkeys require every modifier", () => {
  const { controller, list } = setup({ hotkey: ["altKey", "KeyT"] });
  dispatchKey(document.body, { key: "t", code: "KeyT" });
  assert.notEqual(document.activeElement, list);
  dispatchKey(document.body, { key: "t", code: "KeyT", altKey: true });
  assert.equal(document.activeElement, list);
  controller.destroy();
});

test("an empty hotkey disables it", () => {
  const { controller, list } = setup({ hotkey: [] });
  dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.notEqual(document.activeElement, list);
  controller.destroy();
});

test("editable targets are ignored unless the hotkey has a modifier", () => {
  const input = document.createElement("input");
  document.body.append(input);
  const plain = setup();
  dispatchKey(input, { key: "F8", code: "F8" });
  assert.notEqual(document.activeElement, plain.list);
  plain.controller.destroy();

  const modified = setup({ hotkey: ["altKey", "KeyT"] });
  dispatchKey(input, { key: "t", code: "KeyT", altKey: true });
  assert.equal(document.activeElement, modified.list);
  modified.controller.destroy();
});

test("the previously focused element is remembered only when it is outside the region", () => {
  const { store, controller, list, toastEl } = setup();
  const outside = document.createElement("button");
  document.body.prepend(outside);
  outside.focus();
  dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.equal(document.activeElement, list);

  // Pressing it again from inside must not overwrite the remembered element.
  dispatchKey(document.body, { key: "F8", code: "F8" });

  store.add({ id: "a" });
  toastEl("a");
  store.dismiss("a");
  assert.equal(document.activeElement, outside);
  controller.destroy();
});

test("with no toasts the empty list is still focused", () => {
  const { controller, list } = setup();
  dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.equal(document.activeElement, list);
  controller.destroy();
});

test("[TEST-NT-03] an empty first region does not hijack F8 from an active second region", () => {
  const first = setup();
  const second = setup();
  second.store.add({ id: "active-toast", title: "Hello" });
  second.toastEl("active-toast");

  const event = dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.equal(event.defaultPrevented, true);
  assert.equal(document.activeElement, second.list);

  first.controller.destroy();
  second.controller.destroy();
});
