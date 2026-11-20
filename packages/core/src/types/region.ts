import type { AnimationSetting } from "./animation.js";
import type { ToastStore } from "./store.js";

export type ToastPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type SwipeDirection = "right" | "left" | "up" | "down" | "none";

export type ToastRegionOptions = {
  store?: ToastStore<unknown>; // default: getDefaultToastStore()
  /** Accessible name. Default "Notifications". The hotkey label is appended: "Notifications (F8)". */
  label?: string;
  /** Keys that must all be pressed. KeyboardEvent.code values or "altKey" | "ctrlKey" | "metaKey" | "shiftKey". Default ["F8"]. Empty array disables. */
  hotkey?: readonly string[];
  position?: ToastPosition; // default "bottom-right"; data only
  swipeDirection?: SwipeDirection; // default "right"
  swipeThreshold?: number; // px, default 50
  pauseOnHover?: boolean; // default true
  pauseOnFocus?: boolean; // default true (focus inside region)
  pauseWhenHidden?: boolean; // default true (document hidden or window blur)
  /** Force the expanded state. Default undefined = expand on hover/focus. */
  expanded?: boolean;
  /** Gap between toasts used in --notice-offset, px. Default 8. */
  gap?: number;
  animation?: AnimationSetting; // 01 §6; runner in 03-2 §4
};
