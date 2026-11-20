/**
 * The single source of truth for the public styling contract: every controller
 * and test imports attribute and CSS-variable names from here, and nothing in
 * Core writes a literal `data-notice-*` / `--notice-*` string.
 */

/** Part values carried by `data-notice-part`. */
export type NoticePart =
  | "title"
  | "description"
  | "action"
  | "close"
  | "progress";

// ── Part markers ─────────────────────────────────────────────────────────────

export const ATTR_REGION = "data-notice-region";
export const ATTR_LIST = "data-notice-list";
export const ATTR_TOAST = "data-notice-toast";
export const ATTR_ALERT = "data-notice-alert";
export const ATTR_BANNER = "data-notice-banner";
export const ATTR_PART = "data-notice-part";

// ── State attributes ─────────────────────────────────────────────────────────

export const ATTR_STATE = "data-state";
export const ATTR_INTENT = "data-intent";
export const ATTR_PAUSED = "data-paused";
export const ATTR_TIMER = "data-timer";
export const ATTR_SWIPE = "data-swipe";
export const ATTR_SWIPE_DIRECTION = "data-swipe-direction";
export const ATTR_INDEX = "data-index";
export const ATTR_FRONT = "data-front";
export const ATTR_EXPANDED = "data-expanded";
export const ATTR_POSITION = "data-position";
export const ATTR_EMPTY = "data-empty";
export const ATTR_DISMISSIBLE = "data-dismissible";

// ── CSS custom properties ────────────────────────────────────────────────────

export const VAR_INDEX = "--notice-index";
export const VAR_COUNT = "--notice-count";
export const VAR_HEIGHT = "--notice-height";
export const VAR_OFFSET = "--notice-offset";
export const VAR_FRONT_HEIGHT = "--notice-front-height";
export const VAR_SWIPE_X = "--notice-swipe-x";
export const VAR_SWIPE_Y = "--notice-swipe-y";
export const VAR_DURATION = "--notice-duration";
export const VAR_REMAINING = "--notice-remaining";
export const VAR_PROGRESS = "--notice-progress";

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Boolean attributes are `""` when true and omitted when false. */
export function boolAttr(value: boolean): "" | undefined {
  return value ? "" : undefined;
}

/** Non-finite input (NaN, ±Infinity) collapses to 0 so CSS never sees `NaNpx`. */
function round(value: number, decimals: number): number {
  return Number.isFinite(value) ? Number(value.toFixed(decimals)) : 0;
}

/** Format a pixel value without trailing noise (`12.3456` → `"12.35px"`). */
export function px(value: number): string {
  return `${round(value, 2)}px`;
}

/** Format a millisecond value (`5000` → `"5000ms"`). */
export function ms(value: number): string {
  return `${round(value, 2)}ms`;
}

/** Format a 0–1 ratio with four decimals, clamped (`0.123456` → `"0.1235"`). */
export function ratio(value: number): string {
  const clamped = Math.min(1, Math.max(0, value));
  return String(round(clamped, 4));
}
