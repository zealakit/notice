import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { createTimer } from "../dist/timer/index.js";

beforeEach(() => mock.timers.enable({ apis: ["setTimeout", "Date"] }));
afterEach(() => mock.timers.reset());

test("fires once after the duration", () => {
  let fired = 0;
  const timer = createTimer(() => {
    fired += 1;
  });
  timer.start(1000);
  assert.equal(timer.running, true);
  mock.timers.tick(999);
  assert.equal(fired, 0);
  mock.timers.tick(1);
  assert.equal(fired, 1);
  assert.equal(timer.running, false);
  assert.equal(timer.remaining, 0);
});

test("remaining is live while running and frozen while paused", () => {
  const timer = createTimer(() => {});
  timer.start(1000);
  mock.timers.tick(300);
  assert.equal(timer.remaining, 700);
  timer.pause();
  mock.timers.tick(5000);
  assert.equal(timer.remaining, 700);
  assert.equal(timer.running, false);
});

test("resume continues from the remaining time", () => {
  let fired = 0;
  const timer = createTimer(() => {
    fired += 1;
  });
  timer.start(1000);
  mock.timers.tick(400);
  timer.pause();
  timer.resume();
  mock.timers.tick(599);
  assert.equal(fired, 0);
  mock.timers.tick(1);
  assert.equal(fired, 1);
});

test("start restarts from the full duration", () => {
  const timer = createTimer(() => {});
  timer.start(1000);
  mock.timers.tick(900);
  timer.start(1000);
  assert.equal(timer.remaining, 1000);
});

test("stop clears the countdown and resets remaining", () => {
  let fired = 0;
  const timer = createTimer(() => {
    fired += 1;
  });
  timer.start(1000);
  mock.timers.tick(400);
  timer.stop();
  assert.equal(timer.remaining, 1000);
  mock.timers.tick(5000);
  assert.equal(fired, 0);
  timer.resume(); // stopped, not paused: no-op
  assert.equal(timer.running, false);
});

test("Infinity never fires and is never running", () => {
  let fired = 0;
  const timer = createTimer(() => {
    fired += 1;
  });
  timer.start(Number.POSITIVE_INFINITY);
  mock.timers.tick(1e9);
  assert.equal(fired, 0);
  assert.equal(timer.running, false);
  assert.equal(timer.remaining, Number.POSITIVE_INFINITY);
});

test("pause and resume are idempotent no-ops outside their state", () => {
  let fired = 0;
  const timer = createTimer(() => {
    fired += 1;
  });
  timer.pause();
  timer.resume();
  assert.equal(timer.running, false);
  timer.start(1000);
  timer.resume(); // running: no-op
  timer.pause();
  timer.pause();
  assert.equal(timer.remaining, 1000);
  timer.resume();
  timer.resume();
  mock.timers.tick(1000);
  assert.equal(fired, 1);
});
