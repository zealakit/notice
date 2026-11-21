import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { createSwipeTracker } from "../dist/gesture/index.js";
import type { SwipeDelta, SwipePhase } from "../dist/gesture/index.js";
import { resetDom } from "./support/dom.ts";
import { setup } from "./support/region.ts";

afterEach(() => {
  mock.timers.reset();
  resetDom();
});

type Ev = {
  clientX: number;
  clientY: number;
  button: number;
  pointerType: string;
  pointerId: number;
  target: Element;
  currentTarget: Element;
};

function harness(
  direction: "right" | "left" | "up" | "down" | "none" = "right",
  threshold = 50,
) {
  const phases: [SwipePhase, SwipeDelta][] = [];
  let commits = 0;
  const root = document.createElement("div");
  const parent = document.createElement("div");
  parent.append(root);
  document.body.append(parent);
  const tracker = createSwipeTracker({
    direction,
    threshold,
    element: () => root,
    onPhase: (phase, delta) => void phases.push([phase, { ...delta }]),
    onCommit: () => {
      commits += 1;
    },
  });
  const ev = (
    x: number,
    y = 0,
    target: Element = root,
    init: Partial<Ev> = {},
  ) =>
    ({
      clientX: x,
      clientY: y,
      button: 0,
      pointerType: "mouse",
      pointerId: 1,
      target,
      // Frameworks that delegate events pass their own root here, never the toast.
      currentTarget: document.body,
      ...init,
    }) as never;
  return { tracker, phases, commits: () => commits, root, parent, ev };
}

test("direction none creates no tracker", () => {
  assert.equal(
    createSwipeTracker({
      direction: "none",
      threshold: 50,
      element: () => undefined,
      onPhase() {},
      onCommit() {},
    }),
    undefined,
  );
});

test("movement under 10 px is a tap, not a swipe", () => {
  const { tracker, phases, ev } = harness();
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(9));
  tracker?.handlers.pointerup?.(ev(9));
  assert.deepEqual(phases, []);
});

test("past the slop it starts and reports live deltas", () => {
  const { tracker, phases, ev } = harness();
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(12));
  tracker?.handlers.pointermove?.(ev(30));
  assert.deepEqual(
    phases.map(([p]) => p),
    ["start", "move", "move"],
  );
  assert.deepEqual(phases.at(-1)?.[1], { x: 30, y: 0 });
});

test("movement against the direction is dampened and never commits", () => {
  const { tracker, phases, commits, ev } = harness();
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(-40));
  assert.deepEqual(phases.at(-1)?.[1], { x: -10, y: 0 });
  tracker?.handlers.pointerup?.(ev(-400));
  assert.equal(commits(), 0);
  assert.equal(phases.at(-1)?.[0], "cancel");
});

test("vertical directions track the y axis", () => {
  const { tracker, phases, commits, ev } = harness("up", 40);
  tracker?.handlers.pointerdown?.(ev(0, 0));
  tracker?.handlers.pointermove?.(ev(0, -60));
  assert.deepEqual(phases.at(-1)?.[1], { x: 0, y: -60 });
  tracker?.handlers.pointerup?.(ev(0, -60));
  assert.equal(commits(), 1);
});

test("releasing past the threshold commits", () => {
  mock.timers.enable({ apis: ["Date"] });
  const { tracker, phases, commits, ev } = harness("right", 50);
  tracker?.handlers.pointerdown?.(ev(0));
  mock.timers.tick(1000);
  tracker?.handlers.pointermove?.(ev(60));
  tracker?.handlers.pointerup?.(ev(60));
  assert.equal(commits(), 1);
  assert.equal(phases.at(-1)?.[0], "end");
  assert.deepEqual(phases.at(-1)?.[1], { x: 60, y: 0 });
});

test("a fast short flick commits by velocity", () => {
  mock.timers.enable({ apis: ["Date"] });
  const { tracker, commits, ev } = harness("right", 200);
  tracker?.handlers.pointerdown?.(ev(0));
  mock.timers.tick(20);
  tracker?.handlers.pointermove?.(ev(30));
  tracker?.handlers.pointerup?.(ev(30));
  assert.equal(commits(), 1);
});

test("a slow short drag cancels and resets the offset", () => {
  mock.timers.enable({ apis: ["Date"] });
  const { tracker, phases, commits, ev } = harness("right", 200);
  tracker?.handlers.pointerdown?.(ev(0));
  mock.timers.tick(2000);
  tracker?.handlers.pointermove?.(ev(30));
  tracker?.handlers.pointerup?.(ev(30));
  assert.equal(commits(), 0);
  assert.deepEqual(phases.at(-1), ["cancel", { x: 0, y: 0 }]);
});

test("interactive descendants and secondary buttons never start a swipe", () => {
  const { tracker, phases, root, ev } = harness();
  const button = document.createElement("button");
  root.append(button);
  tracker?.handlers.pointerdown?.(ev(0, 0, button));
  tracker?.handlers.pointermove?.(ev(80, 0, button));
  tracker?.handlers.pointerdown?.(ev(0, 0, root, { button: 2 }));
  tracker?.handlers.pointermove?.(ev(80));
  assert.deepEqual(phases, []);
});

test("pointercancel mid-swipe reports cancel; reset abandons silently", () => {
  const { tracker, phases, ev } = harness();
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(30));
  tracker?.handlers.pointercancel?.(ev(30));
  assert.equal(phases.at(-1)?.[0], "cancel");
  const count = phases.length;
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(30));
  tracker?.reset();
  tracker?.handlers.pointerup?.(ev(80));
  assert.equal(phases.length, count + 2); // start + move only
});

test("the click after a committed swipe is swallowed once", () => {
  mock.timers.enable({ apis: ["Date"] });
  const { tracker, root, parent, ev } = harness("right", 50);
  let reached = 0;
  parent.addEventListener("click", () => {
    reached += 1;
  });
  tracker?.handlers.pointerdown?.(ev(0));
  mock.timers.tick(500);
  tracker?.handlers.pointermove?.(ev(80));
  tracker?.handlers.pointerup?.(ev(80));
  root.dispatchEvent(
    new window.Event("click", { bubbles: true, cancelable: true }),
  );
  assert.equal(reached, 0);
  root.dispatchEvent(
    new window.Event("click", { bubbles: true, cancelable: true }),
  );
  assert.equal(reached, 1);
});

test("through the region: swipe pauses the store, commits with reason swipe", () => {
  mock.timers.enable({ apis: ["Date"] });
  const h = setup();
  h.store.add({ id: "a" });
  h.toastEl("a");
  const on = () => h.controller.getToastProps("a").on;
  const root = document.createElement("li");
  const at = (x: number) =>
    ({
      clientX: x,
      clientY: 0,
      button: 0,
      pointerType: "mouse",
      pointerId: 1,
      target: root,
      currentTarget: document.body,
    }) as never;

  on()?.pointerdown?.(at(0));
  on()?.pointermove?.(at(20));
  assert.equal(h.store.getSnapshot().paused, true);
  assert.equal(h.controller.getToastProps("a").attrs["data-swipe"], "move");
  assert.equal(
    h.controller.getToastProps("a").style?.["--notice-swipe-x"],
    "20px",
  );

  mock.timers.tick(300);
  on()?.pointermove?.(at(90));
  on()?.pointerup?.(at(90));
  assert.equal(h.store.getSnapshot().paused, false);
  assert.equal(h.controller.getToastProps("a").attrs["data-swipe"], "end");
  assert.equal(h.store.get("a")?.dismissReason, "swipe");
  h.controller.destroy();
});

test("a non-dismissible toast or direction none attaches no swipe handlers", () => {
  const none = setup({ swipeDirection: "none" });
  none.store.add({ id: "a" });
  none.toastEl("a");
  assert.equal(none.controller.getToastProps("a").on?.pointerdown, undefined);
  none.controller.destroy();

  const locked = setup();
  locked.store.add({ id: "a", dismissible: false });
  locked.toastEl("a");
  assert.equal(locked.controller.getToastProps("a").on?.pointerdown, undefined);
  locked.controller.destroy();
});

test("pointer capture goes to the toast element, not event.currentTarget (delegated events)", () => {
  const { tracker, root, ev } = harness();
  const captured: Element[] = [];
  const released: Element[] = [];
  for (const element of [root, document.body]) {
    (
      element as unknown as { setPointerCapture: (id: number) => void }
    ).setPointerCapture = () => void captured.push(element);
    (
      element as unknown as { releasePointerCapture: (id: number) => void }
    ).releasePointerCapture = () => void released.push(element);
  }
  tracker?.handlers.pointerdown?.(ev(0));
  tracker?.handlers.pointermove?.(ev(40));
  assert.deepEqual(captured, [root]);
  tracker?.handlers.pointerup?.(ev(40));
  assert.deepEqual(released, [root]);
});
