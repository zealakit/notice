/**
 * Semantic intent of a notice. Reflected as `data-intent`.
 */
export type NoticeIntent =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "error"
  | "loading";

/** Screen-reader urgency. Reflected through the announcer or the root role. */
export type NoticePoliteness = "polite" | "assertive";

export const NOTICE_INTENTS = [
  "neutral",
  "info",
  "success",
  "warning",
  "error",
  "loading",
] as const;

export const DEFAULT_INTENT: NoticeIntent = "neutral";

/**
 * Resolve the politeness for an intent. Errors and warnings are assertive so
 * screen readers interrupt; every other intent is polite. An explicit value
 * always wins.
 */
export function resolvePoliteness(
  intent: NoticeIntent,
  explicit?: NoticePoliteness,
): NoticePoliteness {
  if (explicit) {
    return explicit;
  }
  return intent === "error" || intent === "warning" ? "assertive" : "polite";
}

/** Throw a `TypeError` unless `value` is a known intent. */
export function assertIntent(value: unknown): asserts value is NoticeIntent {
  if (
    typeof value !== "string" ||
    !(NOTICE_INTENTS as readonly string[]).includes(value)
  ) {
    throw new TypeError(`[notice-core] Unknown intent "${String(value)}".`);
  }
}
