import assert from "node:assert/strict";
import { test } from "node:test";
import { toReactProps } from "../dist/contract.js";
import { createSwipeTracker } from "../dist/gesture/swipe.js";
import { createTimer } from "../dist/timer/create-timer.js";

test("[Plan15-§6] toReactProps resists __proto__ pollution and preserves explicit tabIndex", () => {
  const input = JSON.parse(
    '{"__proto__":{"polluted":true},"toString":"x","tabIndex":0,"tabindex":-1}',
  ) as Record<string, unknown>;
  const out = toReactProps(input);
  assert.equal(({} as { polluted?: unknown }).polluted, undefined);
  assert.equal(out["toString"], "x");
  assert.equal(out["tabIndex"], 0);
});

test("[Plan15-§6] createSwipeTracker recovers if setPointerCapture/releasePointerCapture throw", () => {
  const phases: string[] = [];
  let committed = 0;
  const fakeEl = {
    setPointerCapture() {
      throw new Error("synthetic pointer");
    },
    releasePointerCapture() {
      throw new Error("lost pointer");
    },
    addEventListener() {},
    removeEventListener() {},
  } as unknown as HTMLElement;

  const tracker = createSwipeTracker({
    direction: "right",
    threshold: 40,
    element: () => fakeEl,
    onPhase(phase) {
      phases.push(phase);
    },
    onCommit() {
      committed += 1;
    },
  });

  assert.ok(tracker);
  tracker.handlers.pointerdown?.({
    pointerType: "mouse",
    button: 0,
    pointerId: 1,
    clientX: 0,
    clientY: 0,
    target: null,
  } as unknown as PointerEvent);
  tracker.handlers.pointermove?.({
    pointerId: 1,
    clientX: 60,
    clientY: 0,
  } as unknown as PointerEvent);
  tracker.handlers.pointerup?.({
    pointerId: 1,
    clientX: 60,
    clientY: 0,
  } as unknown as PointerEvent);

  assert.equal(committed, 1);
  assert.ok(phases.includes("start"));
  assert.ok(phases.includes("end"));
});

test("[Goldfish] createTimer chunks durations above MAX_TIMEOUT_MS and handles early wakeup cleanly", () => {
  const realSetTimeout = globalThis.setTimeout;
  const realClearTimeout = globalThis.clearTimeout;
  const realNow = Date.now;

  let now = 1_000_000;
  let nextId = 1;
  const scheduled = new Map<number, { fn: () => void; delay: number }>();

  Date.now = () => now;
  globalThis.setTimeout = ((fn: () => void, delay?: number) => {
    const id = nextId++;
    scheduled.set(id, { fn, delay: delay ?? 0 });
    return id as unknown as ReturnType<typeof setTimeout>;
  }) as typeof setTimeout;
  globalThis.clearTimeout = ((id: ReturnType<typeof setTimeout>) => {
    scheduled.delete(id as unknown as number);
  }) as typeof clearTimeout;

  try {
    let elapsedCount = 0;
    const timer = createTimer(() => {
      elapsedCount += 1;
    });

    // Duration > MAX_TIMEOUT_MS (2_147_483_647) should schedule chunked timers without premature firing.
    timer.start(2_147_484_147);
    assert.equal(scheduled.size, 1);
    const first = [...scheduled.entries()][0]!;
    assert.equal(first[1].delay, 2_147_483_647);

    // Simulate OS firing chunk timer even with 0 clock advance (worst-case clamp) -> must reschedule remaining 500ms.
    scheduled.delete(first[0]);
    first[1].fn();
    assert.equal(elapsedCount, 0);
    assert.equal(scheduled.size, 1);
    const second = [...scheduled.entries()][0]!;
    assert.equal(second[1].delay, 500);

    // Final chunk fires -> onElapsed called once.
    now += 500;
    scheduled.delete(second[0]);
    second[1].fn();
    assert.equal(elapsedCount, 1);

    // Normal timeout waking 5ms early under MAX_TIMEOUT_MS must still fire once cleanly.
    elapsedCount = 0;
    timer.start(1000);
    const third = [...scheduled.entries()][0]!;
    now += 995;
    scheduled.delete(third[0]);
    third[1].fn();
    assert.equal(elapsedCount, 1);
    assert.equal(timer.running, false);
  } finally {
    globalThis.setTimeout = realSetTimeout;
    globalThis.clearTimeout = realClearTimeout;
    Date.now = realNow;
  }
});
