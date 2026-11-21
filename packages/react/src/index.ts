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
export type { NoticeContent, PartProps } from "./components/shared/types.js";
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
export { useToasts } from "./hooks/use-toasts.js";
