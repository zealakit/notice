import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { ToastContent } from "./toast-region.js";

/**
 * The imperative API over the page-wide default store.
 *
 * Created on first use, not at import: importing a package during a server
 * render must not create page-global state (NQ11).
 */
let cachedToast: ToastFn<ToastContent> | undefined;
function defaultToast(): ToastFn<ToastContent> {
  cachedToast ??= createToastApi<ToastContent>(
    getDefaultToastStore<ToastContent>(),
  );
  return cachedToast;
}
export const toast: ToastFn<ToastContent> = new Proxy(
  ((...args: Parameters<ToastFn<ToastContent>>) =>
    defaultToast()(...args)) as ToastFn<ToastContent>,
  {
    get(_target, property) {
      const value = defaultToast()[property as keyof ToastFn<ToastContent>];
      return typeof value === "function" ? value.bind(defaultToast()) : value;
    },
  },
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
