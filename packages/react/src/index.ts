"use client";

import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { ReactNode } from "react";

/** The imperative API over the page-wide default store. Call it from anywhere. */
export const toast: ToastFn<ReactNode> = createToastApi<ReactNode>(
  getDefaultToastStore<ReactNode>(),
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
