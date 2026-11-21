import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createToastRegion, createToastStore } from "../dist/index.js";
import { dispatchKey, dispatchPointer, resetDom } from "./support/dom.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

function make(options: Record<string, unknown> = {}) {
  const store = createToastStore<string>({ duration: 1000 });
  const container = document.createElement("div");
  document.body.append(container);
  const region = createToastRegion({
    store: store as never,
    container,
    ...options,
  });
  const section = container.querySelector("section") as HTMLElement;
  const list = container.querySelector("ol") as HTMLElement;
  return {
    store,
    region,
    section,
    list,
    li: () => container.querySelector("li") as HTMLElement,
  };
}

test("the hotkey focuses the list", () => {
  const { region, list } = make();
  dispatchKey(document.body, { key: "F8", code: "F8" });
  assert.equal(document.activeElement, list);
  region.destroy();
});

test("Escape inside a toast dismisses it with reason escape", () => {
  const { store, region, li } = make();
  store.add({ id: "a", title: "A" });
  li().focus();
  dispatchKey(li(), { key: "Escape" });
  assert.equal(store.get("a")?.dismissReason, "escape");
  region.destroy();
});

test("hovering the region pauses the store and leaving resumes it", () => {
  const { store, region, section } = make();
  store.add({ id: "a" });
  section.dispatchEvent(new window.Event("pointerenter"));
  assert.equal(store.getSnapshot().paused, true);
  assert.equal(section.getAttribute("data-expanded"), "");
  section.dispatchEvent(new window.Event("pointerleave"));
  assert.equal(store.getSnapshot().paused, false);
  assert.equal(section.hasAttribute("data-expanded"), false);
  region.destroy();
});

test("the Close button dismisses with reason close", () => {
  const { store, region, li } = make();
  store.add({ id: "a", title: "A" });
  (li().querySelector("[data-notice-part=close]") as HTMLElement).click();
  assert.equal(store.get("a")?.dismissReason, "close");
  region.destroy();
});

test("the Action button runs onClick then dismisses with reason action", () => {
  const { store, region, li } = make();
  const clicked: string[] = [];
  store.add({
    id: "a",
    action: {
      label: "Undo",
      altText: "Undo",
      onClick: (_e, t) => void clicked.push(t.id),
    },
  });
  (li().querySelector("[data-notice-part=action]") as HTMLElement).click();
  assert.deepEqual(clicked, ["a"]);
  assert.equal(store.get("a")?.dismissReason, "action");
  region.destroy();
});

test("an Action that prevents default keeps the toast open", () => {
  const { store, region, li } = make();
  store.add({
    id: "a",
    action: {
      label: "Keep",
      altText: "Keep",
      onClick: (e) => e.preventDefault(),
    },
  });
  (li().querySelector("[data-notice-part=action]") as HTMLElement).click();
  assert.equal(store.get("a")?.state, "open");
  region.destroy();
});

test("swiping past the threshold dismisses with reason swipe", () => {
  const { store, region, li } = make();
  store.add({ id: "a", title: "A" });
  const root = li();
  dispatchPointer(root, { type: "pointerdown", clientX: 0 });
  dispatchPointer(root, { type: "pointermove", clientX: 40 });
  assert.equal(root.getAttribute("data-swipe"), "move");
  assert.equal(store.getSnapshot().paused, true);
  dispatchPointer(root, { type: "pointermove", clientX: 120 });
  dispatchPointer(root, { type: "pointerup", clientX: 120 });
  assert.equal(store.get("a")?.dismissReason, "swipe");
  assert.equal(store.getSnapshot().paused, false);
  region.destroy();
});

test("a short slow drag cancels and the toast stays", () => {
  const { store, region, li } = make();
  store.add({ id: "a", title: "A" });
  const root = li();
  mock.timers.enable({ apis: ["Date"] });
  dispatchPointer(root, { type: "pointerdown", clientX: 0 });
  mock.timers.tick(2000);
  dispatchPointer(root, { type: "pointermove", clientX: 15 });
  dispatchPointer(root, { type: "pointerup", clientX: 15 });
  assert.equal(store.get("a")?.state, "open");
  assert.equal(root.getAttribute("data-swipe"), "cancel");
  region.destroy();
});

test("pressing a button inside a toast does not start a swipe", () => {
  const { store, region, li } = make();
  store.add({ id: "a", title: "A" });
  const close = li().querySelector("[data-notice-part=close]") as HTMLElement;
  dispatchPointer(close, { type: "pointerdown", clientX: 0 });
  dispatchPointer(close, { type: "pointermove", clientX: 200 });
  assert.equal(li().hasAttribute("data-swipe"), false);
  region.destroy();
});
