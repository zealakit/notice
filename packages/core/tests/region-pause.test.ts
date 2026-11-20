import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
  dispatchFocusIn,
  dispatchFocusOut,
  dispatchPointer,
  resetDom,
} from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

const paused = (h: ReturnType<typeof setup>) => h.store.getSnapshot().paused;

test("hover pauses and expands; leaving resumes", () => {
  const h = setup();
  dispatchPointer(h.region, { type: "pointerenter" });
  const props = h.controller.getRegionProps();
  props.on?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(paused(h), true);
  assert.equal(h.controller.getState().expanded, true);
  h.controller
    .getRegionProps()
    .on?.pointerleave?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(paused(h), false);
  assert.equal(h.controller.getState().expanded, false);
  h.controller.destroy();
});

test("touch pointers do not toggle hover", () => {
  const h = setup();
  h.controller
    .getRegionProps()
    .on?.pointerenter?.({ pointerType: "touch" } as PointerEvent);
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("pauseOnHover: false skips the pause but still expands", () => {
  const h = setup({ pauseOnHover: false });
  h.controller
    .getRegionProps()
    .on?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(paused(h), false);
  assert.equal(h.controller.getState().expanded, true);
  h.controller.destroy();
});

test("focus inside pauses; focus moving within the region keeps it paused", () => {
  const h = setup();
  const inner = document.createElement("button");
  h.list.append(inner);
  dispatchFocusIn(inner);
  const on = h.controller.getRegionProps().on;
  on?.focusin?.(new window.FocusEvent("focusin") as FocusEvent);
  assert.equal(paused(h), true);
  on?.focusout?.({ relatedTarget: h.list } as unknown as FocusEvent);
  assert.equal(paused(h), true);
  on?.focusout?.({ relatedTarget: null } as unknown as FocusEvent);
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("hover and focus are separate sources: both must clear", () => {
  const h = setup();
  const on = () => h.controller.getRegionProps().on;
  on()?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  on()?.focusin?.({} as FocusEvent);
  on()?.pointerleave?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(paused(h), true);
  assert.equal(h.controller.getState().expanded, true);
  on()?.focusout?.({ relatedTarget: null } as unknown as FocusEvent);
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("document visibility pauses with the hidden source", () => {
  const h = setup();
  let state = "hidden";
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  try {
    document.dispatchEvent(new window.Event("visibilitychange"));
    assert.equal(paused(h), true);
    state = "visible";
    document.dispatchEvent(new window.Event("visibilitychange"));
    assert.equal(paused(h), false);
  } finally {
    // biome-ignore lint/performance/noDelete: restore the prototype getter
    delete (document as unknown as Record<string, unknown>).visibilityState;
  }
  h.controller.destroy();
});

test("window blur and focus pause and resume", () => {
  const h = setup();
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(paused(h), true);
  window.dispatchEvent(new window.Event("focus"));
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("pauseWhenHidden: false ignores visibility and blur", () => {
  const h = setup({ pauseWhenHidden: false });
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("expanded can be forced either way", () => {
  const h = setup({ expanded: true });
  assert.equal(h.controller.getState().expanded, true);
  h.controller
    .getRegionProps()
    .on?.pointerleave?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(h.controller.getState().expanded, true);
  h.controller.setOptions({ expanded: false });
  h.controller
    .getRegionProps()
    .on?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(h.controller.getState().expanded, false);
  h.controller.destroy();
});

test("disconnecting resumes every source the region paused", () => {
  const h = setup();
  h.controller
    .getRegionProps()
    .on?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(paused(h), true);
  h.controller.getRegionProps().ref?.(null);
  assert.equal(paused(h), false);
  h.controller.destroy();
});

test("a manual pause by the app is left alone", () => {
  const h = setup();
  h.store.pause("manual");
  h.controller
    .getRegionProps()
    .on?.pointerenter?.({ pointerType: "mouse" } as PointerEvent);
  h.controller
    .getRegionProps()
    .on?.pointerleave?.({ pointerType: "mouse" } as PointerEvent);
  assert.equal(paused(h), true);
  h.controller.destroy();
  dispatchFocusOut(document.body);
});
