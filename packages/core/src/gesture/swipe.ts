import type { ElementProps } from "../types/props.js";
import type { SwipeDirection } from "../types/region.js";

export type SwipePhase = "start" | "move" | "cancel" | "end";
export type SwipeDelta = { x: number; y: number };

export type SwipeHandlers = Pick<
  NonNullable<ElementProps["on"]>,
  "pointerdown" | "pointermove" | "pointerup" | "pointercancel"
>;

/** Movement on the swipe axis before a press counts as a swipe (not a tap). */
const SLOP = 10;
/** Release speed that commits a short flick, in px/ms. */
const VELOCITY = 0.11;
/** Movement against the swipe direction is dampened by this factor. */
const DAMPING = 4;
const INTERACTIVE =
  "button, a, input, select, textarea, [contenteditable], [contenteditable=true]";

export type SwipeTracker = {
  handlers: SwipeHandlers;
  /** Abandon any gesture in progress without reporting a phase. */
  reset(): void;
};

/**
 * Pointer-driven swipe-to-dismiss. Returns `undefined` for `direction: "none"`.
 * Reports live deltas through `onPhase` and calls `onCommit` on a qualifying
 * release; the click that follows a committed swipe is swallowed.
 */
export function createSwipeTracker(options: {
  direction: SwipeDirection;
  threshold: number;
  /**
   * The element being swiped. Pointer capture and click suppression use this,
   * never `event.currentTarget`: frameworks that delegate events (React, Svelte)
   * hand handlers a `currentTarget` that is their root, not the toast.
   */
  element(): HTMLElement | undefined;
  onPhase(phase: SwipePhase, delta: SwipeDelta): void;
  onCommit(): void;
}): SwipeTracker | undefined {
  const { direction, threshold } = options;
  if (direction === "none") {
    return undefined;
  }
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "right" || direction === "down" ? 1 : -1;
  let origin: { x: number; y: number; time: number } | undefined;
  let swiping = false;
  let delta: SwipeDelta = { x: 0, y: 0 };

  const reset = (): void => {
    origin = undefined;
    swiping = false;
    delta = { x: 0, y: 0 };
  };
  /** Movement on the swipe axis, positive toward the swipe direction. */
  const along = (event: PointerEvent): number =>
    sign *
    (horizontal
      ? event.clientX - (origin?.x ?? 0)
      : event.clientY - (origin?.y ?? 0));

  const swallowNextClick = (element: HTMLElement): void => {
    const stop = (event: Event): void => {
      event.stopPropagation();
      event.preventDefault();
    };
    element.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => element.removeEventListener("click", stop, true), 0);
  };

  return {
    reset,
    handlers: {
      pointerdown(event) {
        const target = event.target as Element | null;
        if (
          (event.pointerType === "mouse" && event.button !== 0) ||
          target?.closest?.(INTERACTIVE)
        ) {
          return;
        }
        origin = { x: event.clientX, y: event.clientY, time: Date.now() };
        swiping = false;
      },
      pointermove(event) {
        if (!origin) {
          return;
        }
        const moved = along(event);
        if (!swiping) {
          if (Math.abs(moved) < SLOP) {
            return;
          }
          swiping = true;
          try {
            options.element()?.setPointerCapture?.(event.pointerId);
          } catch {
            // Synthetic or detached pointers may throw on capture.
          }
          options.onPhase("start", delta);
        }
        const applied = (moved < 0 ? moved / DAMPING : moved) * sign;
        delta = horizontal ? { x: applied, y: 0 } : { x: 0, y: applied };
        options.onPhase("move", delta);
      },
      pointerup(event) {
        if (!origin || !swiping) {
          reset();
          return;
        }
        const moved = along(event);
        const elapsed = Math.max(1, Date.now() - origin.time);
        const commit =
          moved > 0 && (moved >= threshold || moved / elapsed > VELOCITY);
        const final = delta;
        try {
          options.element()?.releasePointerCapture?.(event.pointerId);
        } catch {
          // Synthetic or already-released pointers may throw on release.
        }
        try {
          reset();
          options.onPhase(commit ? "end" : "cancel", commit ? final : delta);
          if (commit) {
            const element = options.element();
            if (element) {
              swallowNextClick(element);
            }
            options.onCommit();
          }
        } finally {
          reset();
        }
      },
      pointercancel() {
        const was = swiping;
        reset();
        if (was) {
          options.onPhase("cancel", delta);
        }
      },
    },
  };
}
