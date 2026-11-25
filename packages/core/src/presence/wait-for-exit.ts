import { waitForExit as engineWaitForExit } from "@zealakit/ui-engine/presence";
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

/**
 * Wait for a toast's exit.
 *
 * Plan 06: the exit-waiting mechanism lives in `@zealakit/ui-engine/presence`
 * (E32–E36); this function keeps only notice's own mapping — its animation
 * config, its JavaScript runner, and the 10 s cap its long toasts need.
 *
 * @param element The toast element that is leaving.
 * @param config notice's resolved animation config.
 * @param run The JavaScript animation runner, when the built-in engine is on.
 * @param context Extra runner context (slide direction).
 * @returns A promise that never rejects.
 */
export function waitForExit(
  element: HTMLElement,
  config: ResolvedAnimationConfig,
  run?: AnimationRunner,
  context?: { slideFrom: SlideFrom },
): Promise<void> {
  const useRunner = config.enabled && run !== undefined;
  return engineWaitForExit(element, {
    timeout: EXIT_TIMEOUT,
    subtree: true,
    ...(useRunner ? { run: () => run(element, "exit", config, context) } : {}),
  });
}
