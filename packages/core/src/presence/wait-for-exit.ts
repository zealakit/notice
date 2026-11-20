import type { SlideFrom } from "../animation/run-animation.js";
import type { ResolvedAnimationConfig } from "../types/animation.js";

/** A stuck animation must never keep a toast in the DOM forever. */
export const EXIT_TIMEOUT = 10_000;

export type AnimationRunner = (
  element: HTMLElement,
  phase: "enter" | "exit",
  config: ResolvedAnimationConfig,
  context?: { slideFrom: SlideFrom },
) => Promise<void>;

/** Finished promises of the element's own finite CSS/WAAPI animations. */
function finiteAnimations(element: HTMLElement): Promise<unknown>[] {
  if (typeof element.getAnimations !== "function") {
    return [];
  }
  return element
    .getAnimations({ subtree: true })
    .filter((animation) => {
      const timing = animation.effect?.getComputedTiming();
      return timing !== undefined && Number.isFinite(timing.endTime);
    })
    .map((animation) => animation.finished);
}

/**
 * Resolve when the element has finished leaving. With the built-in animation
 * enabled (and a runner provided) it runs that; otherwise it waits for every
 * finite animation the consumer's CSS started. Never waits past `EXIT_TIMEOUT`.
 */
export function waitForExit(
  element: HTMLElement,
  config: ResolvedAnimationConfig,
  run?: AnimationRunner,
  context?: { slideFrom: SlideFrom },
): Promise<void> {
  const work =
    config.enabled && run
      ? run(element, "exit", config, context)
      : Promise.allSettled(finiteAnimations(element));
  let timeout: ReturnType<typeof setTimeout> | undefined;
  const capped = new Promise<void>((resolve) => {
    timeout = setTimeout(resolve, EXIT_TIMEOUT);
  });
  return Promise.race([work.then(() => undefined), capped]).finally(() =>
    clearTimeout(timeout),
  );
}
