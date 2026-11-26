import type {
  AnimationEasing,
  AnimationTiming,
  ResolvedAnimationTiming,
} from "@zealakit/ui-engine/presence";

export type {
  AnimationEasing,
  AnimationTimingFunction,
} from "@zealakit/ui-engine/presence";

/**
 * Notice's animation option: the engine timing fields (E37).
 *
 * Defaults: duration 160 ms, delay 0, `ease-in-out`; off unless `true` or a
 * config object is passed.
 */
export type AnimationConfig = AnimationTiming;

/** Animation is disabled unless `true` or a config object is passed. */
export type AnimationSetting = boolean | AnimationConfig;

export type ResolvedAnimationConfig = ResolvedAnimationTiming;

export const DEFAULT_ANIMATION_DURATION = 160;
export const DEFAULT_ANIMATION_DELAY = 0;
export const DEFAULT_ANIMATION_EASING: AnimationEasing = "ease-in-out";
