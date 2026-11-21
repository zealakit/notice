import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { NoticeContent } from "./parts/types.js";

/** The imperative API over the page-wide default store. Call it from anywhere. */
export const toast: ToastFn<NoticeContent> = createToastApi<NoticeContent>(
  getDefaultToastStore<NoticeContent>(),
);

// `announce` is a plain function: it is the Svelte counterpart of React's `useAnnounce`.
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
  AlertClose,
  AlertDescription,
  AlertProgress,
  AlertRoot,
  AlertTitle,
  Banner,
  BannerAction,
  BannerClose,
  BannerDescription,
  BannerProgress,
  BannerRoot,
  BannerTitle,
  DefaultToast,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastRegion,
  ToastRoot,
  ToastTitle,
} from "./parts/index.js";
export type {
  AlertActionProps,
  AlertCloseProps,
  AlertDescriptionProps,
  AlertProgressProps,
  AlertRootProps,
  AlertTitleProps,
  BannerActionProps,
  BannerCloseProps,
  BannerDescriptionProps,
  BannerProgressProps,
  BannerRootProps,
  BannerTitleProps,
  NoticeContent,
  ToastActionProps,
  ToastCloseProps,
  ToastDescriptionProps,
  ToastProgressProps,
  ToastRegionProps,
  ToastRootProps,
  ToastTitleProps,
} from "./parts/types.js";
export { useToasts } from "./state/use-toasts.js";
