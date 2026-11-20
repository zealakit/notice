import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_ANIMATION_DELAY,
  DEFAULT_ANIMATION_DURATION,
  DEFAULT_ANIMATION_EASING,
  normalizeAnimationConfig,
} from "../dist/index.js";

test("animation is disabled by default", () => {
  const resolved = normalizeAnimationConfig(undefined);

  assert.deepEqual(resolved, {
    enabled: false,
    duration: 0,
    delay: 0,
    easing: "ease-in-out",
  });
});

test("false disables animation and true enables defaults", () => {
  assert.equal(normalizeAnimationConfig(false).enabled, false);
  assert.deepEqual(normalizeAnimationConfig(true), {
    enabled: true,
    duration: 160,
    delay: 0,
    easing: "ease-in-out",
  });
});

test("a config object enables animation unless it opts out", () => {
  assert.equal(normalizeAnimationConfig({}).enabled, true);
  assert.equal(normalizeAnimationConfig({ enabled: false }).enabled, false);
});

test("duration, delay, and easing are read from the config", () => {
  assert.deepEqual(normalizeAnimationConfig({ duration: 240, delay: 30 }), {
    enabled: true,
    duration: 240,
    delay: 30,
    easing: "ease-in-out",
  });
  assert.equal(normalizeAnimationConfig({ easing: "linear" }).easing, "linear");
  assert.equal(
    normalizeAnimationConfig({ easing: "cubic-bezier(0.4, 0, 0.2, 1)" }).easing,
    "cubic-bezier(0.4, 0, 0.2, 1)",
  );
});

test("the shared defaults match the contract", () => {
  assert.equal(DEFAULT_ANIMATION_DURATION, 160);
  assert.equal(DEFAULT_ANIMATION_DELAY, 0);
  assert.equal(DEFAULT_ANIMATION_EASING, "ease-in-out");
});

test("negative and non-finite timings throw a RangeError", () => {
  for (const value of [-1, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => normalizeAnimationConfig({ duration: value }), {
      name: "RangeError",
      message:
        "[notice-core] animation.duration must be a finite non-negative number.",
    });
    assert.throws(() => normalizeAnimationConfig({ delay: value }), {
      name: "RangeError",
      message:
        "[notice-core] animation.delay must be a finite non-negative number.",
    });
  }
});

test("a blank easing throws", () => {
  assert.throws(() => normalizeAnimationConfig({ easing: "  " }), {
    message:
      "[notice-core] animation.easing must be a non-empty CSS timing function.",
  });
});
