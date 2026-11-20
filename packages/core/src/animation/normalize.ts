import type {
  AnimationConfig,
  AnimationSetting,
  ResolvedAnimationConfig,
} from "../types/animation.js";
import {
  DEFAULT_ANIMATION_DELAY,
  DEFAULT_ANIMATION_DURATION,
  DEFAULT_ANIMATION_EASING,
} from "../types/animation.js";

function finiteNonNegative(value: number, name: "duration" | "delay"): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(
      `[notice-core] animation.${name} must be a finite non-negative number.`,
    );
  }
  return value;
}

/**
 * Normalize an animation setting into the contract adapters implement.
 * Animation is disabled unless `true` or a config object is passed; invalid
 * durations, delays, and blank easings throw early.
 */
export function normalizeAnimationConfig(
  setting: AnimationSetting | undefined,
): ResolvedAnimationConfig {
  const config: AnimationConfig =
    setting === undefined || setting === false
      ? { enabled: false }
      : setting === true
        ? {}
        : setting;
  const enabled = config.enabled ?? true;
  const easing = config.easing ?? DEFAULT_ANIMATION_EASING;

  if (!enabled) {
    return { enabled: false, duration: 0, delay: 0, easing };
  }
  if (typeof easing === "string" && !easing.trim()) {
    throw new Error(
      "[notice-core] animation.easing must be a non-empty CSS timing function.",
    );
  }

  return {
    enabled: true,
    duration: finiteNonNegative(
      config.duration ?? DEFAULT_ANIMATION_DURATION,
      "duration",
    ),
    delay: finiteNonNegative(config.delay ?? DEFAULT_ANIMATION_DELAY, "delay"),
    easing,
  };
}
