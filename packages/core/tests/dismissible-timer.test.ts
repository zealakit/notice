import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createDismissibleController } from "../dist/index.js";
import type { DismissibleChangeReason } from "../dist/index.js";
import { resetDom, trackDocumentListeners } from "./support/dom.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

function make(options: Record<string, unknown> = {}) {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const changes: [boolean, DismissibleChangeReason][] = [];
  const controller = createDismissibleController(
    {
      kind: "alert",
      duration: 1000,
      onOpenChange: (o, r) => void changes.push([o, r]),
      ...options,
    },
    { announce: () => {} },
  );
  const root = document.createElement("div");
  document.body.append(root);
  controller.getRootProps().ref?.(root);
  return { controller, changes, root };
}

const on = (c: ReturnType<typeof make>["controller"]) => c.getRootProps().on;
const mouse = { pointerType: "mouse" } as PointerEvent;

test("closes with reason timeout when the duration elapses", () => {
  const { controller, changes } = make();
  mock.timers.tick(999);
  assert.equal(changes.length, 0);
  mock.timers.tick(1);
  assert.deepEqual(changes, [[false, "timeout"]]);
  controller.destroy();
});

test("no duration means no timer", () => {
  const { controller, changes } = make({ duration: undefined });
  mock.timers.tick(60_000);
  assert.equal(changes.length, 0);
  assert.equal(controller.getState().timer, "none");
  controller.destroy();
});

test("hover pauses and resumes the remaining time", () => {
  const { controller, changes } = make();
  mock.timers.tick(400);
  on(controller)?.pointerenter?.(mouse);
  mock.timers.tick(10_000);
  assert.equal(changes.length, 0);
  assert.equal(controller.getState().paused, true);
  assert.equal(controller.getState().timer, "paused");
  on(controller)?.pointerleave?.(mouse);
  mock.timers.tick(599);
  assert.equal(changes.length, 0);
  mock.timers.tick(1);
  assert.equal(changes[0]?.[1], "timeout");
  controller.destroy();
});

test("touch pointers do not pause", () => {
  const { controller } = make();
  on(controller)?.pointerenter?.({ pointerType: "touch" } as PointerEvent);
  assert.equal(controller.getState().paused, false);
  controller.destroy();
});

test("focus inside pauses; moving within the root keeps the pause", () => {
  const { controller, root } = make();
  on(controller)?.focusin?.({} as FocusEvent);
  assert.equal(controller.getState().paused, true);
  const inner = document.createElement("button");
  root.append(inner);
  on(controller)?.focusout?.({ relatedTarget: inner } as unknown as FocusEvent);
  assert.equal(controller.getState().paused, true);
  on(controller)?.focusout?.({ relatedTarget: null } as unknown as FocusEvent);
  assert.equal(controller.getState().paused, false);
  controller.destroy();
});

test("pauseOnHover and pauseOnFocus can be turned off", () => {
  const { controller } = make({ pauseOnHover: false, pauseOnFocus: false });
  on(controller)?.pointerenter?.(mouse);
  on(controller)?.focusin?.({} as FocusEvent);
  assert.equal(controller.getState().paused, false);
  controller.destroy();
});

test("a hidden document and a blurred window pause", () => {
  const { controller } = make();
  let state = "hidden";
  Object.defineProperty(document, "visibilityState", {
    configurable: true,
    get: () => state,
  });
  try {
    document.dispatchEvent(new window.Event("visibilitychange"));
    assert.equal(controller.getState().paused, true);
    state = "visible";
    document.dispatchEvent(new window.Event("visibilitychange"));
    assert.equal(controller.getState().paused, false);
  } finally {
    Reflect.deleteProperty(document, "visibilityState");
  }
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(controller.getState().paused, true);
  window.dispatchEvent(new window.Event("focus"));
  assert.equal(controller.getState().paused, false);
  controller.destroy();
});

test("pauseWhenHidden: false ignores blur", () => {
  const { controller } = make({ pauseWhenHidden: false });
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(controller.getState().paused, false);
  controller.destroy();
});

test("reopening restarts from the full duration", () => {
  const { controller, changes } = make({ defaultOpen: true });
  mock.timers.tick(1000);
  assert.equal(changes.length, 1);
  controller.open();
  mock.timers.tick(999);
  assert.equal(changes.length, 2); // the open request only; not closed again yet
  mock.timers.tick(1);
  assert.deepEqual(changes.at(-1), [false, "timeout"]);
  controller.destroy();
});

test("Progress attrs follow the timer", () => {
  const { controller } = make();
  let progress = controller.getProgressProps();
  assert.equal(progress.attrs["data-timer"], "running");
  assert.equal(progress.attrs["aria-hidden"], "true");
  assert.equal(progress.style?.["--notice-duration"], "1000ms");
  assert.equal(progress.style?.["--notice-progress"], "1");

  mock.timers.tick(250);
  on(controller)?.pointerenter?.(mouse);
  progress = controller.getProgressProps();
  assert.equal(progress.attrs["data-timer"], "paused");
  assert.equal(progress.attrs["data-paused"], "");
  assert.equal(progress.style?.["--notice-remaining"], "750ms");
  assert.equal(progress.style?.["--notice-progress"], "0.75");
  assert.equal(
    controller.getRootProps().style?.["--notice-remaining"],
    "750ms",
  );
  assert.equal(controller.getRootProps().attrs["data-paused"], "");
  controller.destroy();
});

test("Progress reads none without a duration", () => {
  const { controller } = make({ duration: undefined });
  const progress = controller.getProgressProps();
  assert.equal(progress.attrs["data-timer"], "none");
  assert.deepEqual(progress.style, {});
  controller.destroy();
});

test("changing the duration restarts; clearing it stops the timer", () => {
  const { controller, changes } = make();
  mock.timers.tick(800);
  controller.setOptions({ duration: 2000 });
  mock.timers.tick(1999);
  assert.equal(changes.length, 0);
  controller.setOptions({ duration: undefined });
  mock.timers.tick(60_000);
  assert.equal(changes.length, 0);
  controller.destroy();
});

test("listeners are attached only for timed alerts and removed on destroy", () => {
  const { counts, restore } = trackDocumentListeners();
  try {
    const timed = make();
    assert.ok(counts.adds > 0);
    timed.controller.destroy();
    assert.equal(counts.adds, counts.removes);

    counts.adds = 0;
    mock.timers.reset();
    const untimed = make({ duration: undefined });
    assert.equal(counts.adds, 0);
    untimed.controller.destroy();
  } finally {
    restore();
  }
});

test("no timer runs before a root registers (server rendering starts none)", () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const changes: string[] = [];
  const controller = createDismissibleController(
    {
      kind: "alert",
      duration: 1000,
      onOpenChange: (_o, r) => void changes.push(r),
    },
    { announce: () => {} },
  );
  mock.timers.tick(10_000);
  assert.deepEqual(changes, []);
  // Deterministic markup before mount: the full duration, not a ticking value.
  assert.equal(
    controller.getRootProps().style?.["--notice-remaining"],
    "1000ms",
  );
  assert.equal(controller.getProgressProps().style?.["--notice-progress"], "1");

  const root = document.createElement("div");
  controller.getRootProps().ref?.(root);
  assert.equal(controller.getState().timer, "running");
  mock.timers.tick(1000);
  assert.deepEqual(changes, ["timeout"]);
  controller.destroy();
});
