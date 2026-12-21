import type { ResolvedAnimationConfig } from "../types/animation.js";
import { ownerWindow } from "../utils/dom.js";

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export type SlideFrom = "top" | "bottom" | "left" | "right" | "none";

const OFFSETS: Record<SlideFrom, string | undefined> = {
  top: "0 -8px",
  bottom: "0 8px",
  left: "-8px 0",
  right: "8px 0",
  none: undefined,
};

/** Read at run time only, so it follows the user's current setting. */
export function prefersReducedMotion(element: HTMLElement): boolean {
  return (
    ownerWindow(element).matchMedia?.(REDUCED_MOTION_QUERY)?.matches === true
  );
}

/**
 * The built-in fade/slide, used only when `animation` is enabled. Resolves when
 * the animation finishes or is cancelled; resolves immediately where there is
 * no Web Animations API or the user prefers reduced motion.
 */
export function runNoticeAnimation(
  element: HTMLElement,
  phase: "enter" | "exit",
  config: ResolvedAnimationConfig,
  context: { slideFrom: SlideFrom } = { slideFrom: "none" },
): Promise<void> {
  if (typeof element.animate !== "function" || prefersReducedMotion(element)) {
    return Promise.resolve();
  }
  const offset = OFFSETS[context.slideFrom];
  const away = { opacity: 0, ...(offset && { translate: offset }) };
  const home = { opacity: 1, ...(offset && { translate: "0 0" }) };
  try {
    return element
      .animate(phase === "enter" ? [away, home] : [home, away], {
        duration: config.duration,
        delay: config.delay,
        easing: config.easing,
        // Enter must not keep overriding the consumer's styles once it is done.
        fill: phase === "enter" ? "backwards" : "both",
      })
      .finished.then(
        () => undefined,
        () => undefined,
      );
  } catch {
    return Promise.resolve();
  }
}
