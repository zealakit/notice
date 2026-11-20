import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(resetDom);

test("label includes the hotkey", () => {
  const { controller } = setup();
  assert.equal(
    controller.getRegionProps().attrs["aria-label"],
    "Notifications (F8)",
  );
  controller.destroy();
});

test("label formatting for modifiers, custom labels, and an empty hotkey", () => {
  const { controller } = setup({ hotkey: ["altKey", "KeyT"], label: "Alerts" });
  assert.equal(
    controller.getRegionProps().attrs["aria-label"],
    "Alerts (Alt+T)",
  );
  controller.setOptions({ hotkey: ["ctrlKey", "shiftKey", "Digit1"] });
  assert.equal(
    controller.getRegionProps().attrs["aria-label"],
    "Alerts (Ctrl+Shift+1)",
  );
  controller.setOptions({ hotkey: [] });
  assert.equal(controller.getRegionProps().attrs["aria-label"], "Alerts");
  controller.destroy();
});

test("static attributes and data hooks", () => {
  const { controller } = setup({
    position: "top-center",
    swipeDirection: "up",
  });
  const { attrs } = controller.getRegionProps();
  assert.equal(attrs.role, "region");
  assert.equal(attrs.tabindex, "-1");
  assert.equal(attrs["data-notice-region"], "");
  assert.equal(attrs["data-position"], "top-center");
  assert.equal(attrs["data-swipe-direction"], "up");
  assert.deepEqual(controller.getListProps().attrs, {
    tabindex: "-1",
    "data-notice-list": "",
  });
  controller.destroy();
});

test("defaults for position and swipe direction", () => {
  const { controller } = setup();
  const { attrs } = controller.getRegionProps();
  assert.equal(attrs["data-position"], "bottom-right");
  assert.equal(attrs["data-swipe-direction"], "right");
  controller.destroy();
});

test("data-empty, data-paused and data-expanded follow state", () => {
  const { store, controller } = setup();
  assert.equal(controller.getRegionProps().attrs["data-empty"], "");
  store.add({});
  assert.equal(controller.getRegionProps().attrs["data-empty"], undefined);
  assert.equal(controller.getRegionProps().attrs["data-paused"], undefined);
  store.pause("manual");
  assert.equal(controller.getRegionProps().attrs["data-paused"], "");
  assert.equal(controller.getRegionProps().attrs["data-expanded"], undefined);
  controller.setOptions({ expanded: true });
  assert.equal(controller.getRegionProps().attrs["data-expanded"], "");
  controller.destroy();
});

test("style variables expose the count and front height", () => {
  const { store, controller } = setup();
  store.add({ id: "a" });
  store.add({ id: "b" });
  assert.equal(controller.getRegionProps().style?.["--notice-count"], "2");
  assert.equal(
    controller.getRegionProps().style?.["--notice-front-height"],
    "0px",
  );
  controller.destroy();
});

test("props are referentially stable until state changes", () => {
  const { store, controller } = setup();
  const first = controller.getRegionProps();
  assert.equal(controller.getRegionProps(), first);
  assert.equal(controller.getRegionProps().on, first.on);
  store.add({});
  assert.notEqual(controller.getRegionProps(), first);
  assert.equal(controller.getRegionProps().on?.focusin, first.on?.focusin);
  assert.equal(controller.getRegionProps().ref, first.ref);
  controller.destroy();
});
