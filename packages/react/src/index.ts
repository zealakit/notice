"use client";

import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { ReactNode } from "react";

/**
 * The imperative API over the page-wide default store. Call it from anywhere.
 *
 * Created on first use, not at import: importing a package during a server
 * render must not create page-global state (NQ11).
 */
let cachedToast: ToastFn<ReactNode> | undefined;
function defaultToast(): ToastFn<ReactNode> {
  cachedToast ??= createToastApi<ReactNode>(getDefaultToastStore<ReactNode>());
  return cachedToast;
}
export const toast: ToastFn<ReactNode> = new Proxy(
  ((...args: Parameters<ToastFn<ReactNode>>) =>
    defaultToast()(...args)) as ToastFn<ReactNode>,
  {
    get(_target, property) {
      const value = defaultToast()[property as keyof ToastFn<ReactNode>];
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
  AnnounceOptions,
  DismissibleChangeReason,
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
  ToastStore,
  ToastStoreOptions,
  ToastStoreSnapshot,
  ToastUpdate,
} from "@zealakit/notice-core";
export {
  Alert,
  AlertAction,
  type AlertActionProps,
  AlertClose,
  type AlertCloseProps,
  AlertDescription,
  type AlertDescriptionProps,
  AlertProgress,
  type AlertProgressProps,
  AlertRoot,
  type AlertRootProps,
  AlertTitle,
  type AlertTitleProps,
} from "./components/alert/index.js";
export {
  Banner,
  BannerAction,
  type BannerActionProps,
  BannerClose,
  type BannerCloseProps,
  BannerDescription,
  type BannerDescriptionProps,
  BannerProgress,
  type BannerProgressProps,
  BannerRoot,
  type BannerRootProps,
  BannerTitle,
  type BannerTitleProps,
} from "./components/banner/index.js";
export {
  DefaultToast,
  Toast,
  ToastAction,
  type ToastActionProps,
  ToastClose,
  type ToastCloseProps,
  ToastDescription,
  type ToastDescriptionProps,
  ToastProgress,
  type ToastProgressProps,
  ToastRegion,
  type ToastRegionProps,
  ToastRoot,
  type ToastRootProps,
  ToastTitle,
  type ToastTitleProps,
} from "./components/toast/index.js";
export { useAnnounce } from "./hooks/use-announce.js";
export { useToasts } from "./hooks/use-toasts.js";
