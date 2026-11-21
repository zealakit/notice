import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { ToastContent } from "./toast-region.js";

/** The imperative API over the page-wide default store. */
export const toast: ToastFn<ToastContent> = createToastApi<ToastContent>(
  getDefaultToastStore<ToastContent>(),
);

export {
  announce,
  createToastStore,
  getDefaultToastStore,
} from "@zealakit/notice-core";
export type {
  AnimationConfig,
  AnimationEasing,
  AnimationSetting,
  DismissibleChangeReason,
  DismissibleOptions,
  ElementProps,
  NoticeIntent,
  NoticePoliteness,
  SwipeDirection,
  ToastDismissReason,
  ToastFn,
  ToastId,
  ToastOptions,
  ToastPosition,
  ToastPromiseResult,
  ToastPromiseStates,
  ToastRecord,
  ToastRegionOptions,
  ToastStore,
  ToastStoreOptions,
  ToastUpdate,
} from "@zealakit/notice-core";
export { applyProps } from "./apply-props.js";
export { type AlertOptions, createAlert } from "./alert.js";
export { type BannerOptions, createBanner } from "./banner.js";
export type {
  DismissibleElements,
  DismissibleInstance,
} from "./dismissible.js";
export {
  createToastRegion,
  type ToastContent,
  type ToastRegionInstance,
  type ToastRegionRenderParts,
  type ToastRegionVanillaOptions,
} from "./toast-region.js";
