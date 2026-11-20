import type { AnimationSetting } from "./animation.js";
import type { NoticeIntent, NoticePoliteness } from "./intent.js";

export type DismissibleKind = "alert" | "banner";

export type DismissibleChangeReason = "close" | "timeout" | "programmatic";

export type DismissibleOptions = {
  kind: DismissibleKind; // "alert" | "banner"
  open?: boolean; // controlled when defined
  defaultOpen?: boolean; // default true
  onOpenChange?: (open: boolean, reason: DismissibleChangeReason) => void;
  intent?: NoticeIntent; // default "neutral"
  politeness?: NoticePoliteness; // default from intent
  /** Auto-close after ms. Default undefined (no timer). Same validation as toast duration. */
  duration?: number;
  pauseOnHover?: boolean; // default true (only matters with duration)
  pauseOnFocus?: boolean; // default true
  pauseWhenHidden?: boolean; // default true
  /** Banner only: announce when it opens after mount. Default true. */
  announce?: boolean;
  /** Banner only: fallback accessible name when no Title is rendered. */
  label?: string;
  animation?: AnimationSetting;
  /** SSR-stable id supplied by the adapter (`useId`); `createId` is the browser-only fallback. */
  id?: string;
};
