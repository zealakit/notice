// ── shared with @zealakit/overlay (keep in sync, see plans/01-core-contracts.md §6) ──

/** Built-in timing presets. */
export type AnimationTimingFunction = "ease-in-out" | "linear";

/** Presets plus any valid CSS timing function (for example `cubic-bezier(...)`). */
export type AnimationEasing =
  | AnimationTimingFunction
  | "ease"
  | "ease-in"
  | "ease-out"
  | (string & {});

export type AnimationConfig = {
  /** Defaults to true when a config object is passed. */
  enabled?: boolean;
  /** Milliseconds. Defaults to 160. */
  duration?: number;
  /** Milliseconds. Defaults to 0. */
  delay?: number;
  /** CSS timing function. Defaults to "ease-in-out". */
  easing?: AnimationEasing;
};

/** Animation is disabled unless `true` or a config object is passed. */
export type AnimationSetting = boolean | AnimationConfig;

export type ResolvedAnimationConfig = {
  enabled: boolean;
  duration: number;
  delay: number;
  easing: AnimationEasing;
};

export const DEFAULT_ANIMATION_DURATION = 160;
export const DEFAULT_ANIMATION_DELAY = 0;
export const DEFAULT_ANIMATION_EASING: AnimationEasing = "ease-in-out";

// ── end shared ──
