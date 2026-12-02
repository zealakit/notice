import { createLazyToast, type ToastFn } from "@zealakit/notice";
import type { NoticeContent } from "./parts/types.js";

/** The imperative API over the page-wide default store. */
export const toast: ToastFn<NoticeContent> = createLazyToast<NoticeContent>();

// `announce` is a plain function: it is the Svelte counterpart of React's `useAnnounce`.
export {
  announce,
  createToastStore,
  getDefaultToastStore,
} from "@zealakit/notice";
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
} from "@zealakit/notice";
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
