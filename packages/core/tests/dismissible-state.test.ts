import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { createDismissibleController } from "../dist/index.js";
import type { DismissibleChangeReason } from "../dist/index.js";
import { resetDom } from "./support/dom.ts";

afterEach(resetDom);

const frame = () => new Promise((resolve) => setTimeout(resolve, 60));
const noop = { announce: () => {} };

function make(
  options: Record<string, unknown> = {},
  kind: "alert" | "banner" = "alert",
) {
  const changes: [boolean, DismissibleChangeReason][] = [];
  const controller = createDismissibleController(
    {
      kind,
      onOpenChange: (open, reason) => void changes.push([open, reason]),
      ...options,
    },
    noop,
  );
  return { controller, changes };
}

test("uncontrolled: starts open, closes, reopens, and reports each change", async () => {
  const { controller, changes } = make();
  assert.equal(controller.getState().open, true);
  controller.close("close");
  assert.equal(controller.getState().open, false);
  assert.deepEqual(changes, [[false, "close"]]);
  controller.close(); // already closed: nothing
  assert.equal(changes.length, 1);
  controller.open();
  assert.equal(controller.getState().open, true);
  assert.deepEqual(changes.at(-1), [true, "programmatic"]);
  await frame();
  controller.destroy();
});

test("defaultOpen false starts closed", () => {
  const { controller } = make({ defaultOpen: false });
  assert.deepEqual(
    [controller.getState().open, controller.getState().present],
    [false, false],
  );
  controller.destroy();
});

test("the default close reason is programmatic", () => {
  const { controller, changes } = make();
  controller.close();
  assert.deepEqual(changes, [[false, "programmatic"]]);
  controller.destroy();
});

test("present stays true through the exit, then clears and emits", async () => {
  const { controller } = make();
  let emits = 0;
  controller.subscribe(() => {
    emits += 1;
  });
  controller.close();
  assert.equal(controller.getState().present, true);
  assert.equal(emits, 1);
  await frame();
  assert.equal(controller.getState().present, false);
  assert.equal(emits, 2);
  controller.destroy();
});

test("the exit waits on the registered root's animations", async () => {
  const { controller } = make();
  const root = document.createElement("div");
  let release!: () => void;
  (root as unknown as { getAnimations: unknown }).getAnimations = () => [
    {
      effect: { getComputedTiming: () => ({ endTime: 100 }) },
      finished: new Promise((resolve) => (release = () => resolve(null))),
    },
  ];
  controller.getRootProps().ref?.(root);
  controller.close();
  await frame();
  assert.equal(controller.getState().present, true);
  release();
  await frame();
  assert.equal(controller.getState().present, false);
  controller.destroy();
});

test("reopening during the exit cancels it", async () => {
  const { controller } = make();
  controller.close();
  controller.open();
  await frame();
  assert.deepEqual(
    [controller.getState().open, controller.getState().present],
    [true, true],
  );
  controller.destroy();
});

test("controlled: close and open only request; the adapter applies the change", async () => {
  const { controller, changes } = make({ open: true });
  controller.close("close");
  assert.deepEqual(changes, [[false, "close"]]);
  assert.equal(controller.getState().open, true);

  controller.setOptions({ open: false });
  assert.equal(controller.getState().open, false);
  assert.equal(controller.getState().present, true);
  await frame();
  assert.equal(controller.getState().present, false);

  controller.open();
  assert.deepEqual(changes.at(-1), [true, "programmatic"]);
  assert.equal(controller.getState().open, false);
  controller.setOptions({ open: true });
  assert.equal(controller.getState().open, true);
  controller.destroy();
});

test("the Close part closes with reason close unless prevented", () => {
  const { controller, changes } = make();
  const prevented = new window.Event("click", { cancelable: true });
  prevented.preventDefault();
  controller.getCloseProps().on?.click?.(prevented as never);
  assert.equal(changes.length, 0);
  controller
    .getCloseProps()
    .on?.click?.(new window.Event("click", { cancelable: true }) as never);
  assert.deepEqual(changes, [[false, "close"]]);
  controller.destroy();
});

test("the Action part never closes by itself", () => {
  const { controller, changes } = make();
  const action = controller.getActionProps();
  assert.equal(action.attrs.type, "button");
  assert.equal(action.on, undefined);
  assert.equal(changes.length, 0);
  controller.destroy();
});

test("invalid options throw", () => {
  assert.throws(() => make({ duration: 0 }), RangeError);
  assert.throws(() => make({ intent: "nope" }), TypeError);
  const { controller } = make();
  assert.throws(() => controller.setOptions({ duration: -1 }), RangeError);
  controller.destroy();
});

test("destroy stops everything", () => {
  const { controller, changes } = make();
  let emits = 0;
  controller.subscribe(() => {
    emits += 1;
  });
  controller.destroy();
  controller.close();
  controller.setOptions({ intent: "info" });
  assert.equal(emits, 0);
  assert.equal(changes.length, 0);
  controller.destroy();
});

test("getState returns the same object until something changes (stable snapshot)", () => {
  const { controller } = make();
  const first = controller.getState();
  assert.equal(controller.getState(), first);
  controller.close();
  const second = controller.getState();
  assert.notEqual(second, first);
  assert.equal(controller.getState(), second);
  assert.equal(second.open, false);
  controller.destroy();
});
