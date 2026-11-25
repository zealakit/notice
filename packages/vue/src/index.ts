import {
  createToastApi,
  getDefaultToastStore,
  type ToastFn,
} from "@zealakit/notice-core";
import type { NoticeContent } from "./components/shared/content.js";
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastRoot,
  ToastTitle,
} from "./components/toast-parts.js";

/**
 * The imperative API over the page-wide default store. Call it from anywhere.
 *
 * Created on first use, not at import: importing a package during a server
 * render must not create page-global state (NQ11).
 */
let cachedToast: ToastFn<NoticeContent> | undefined;
function defaultToast(): ToastFn<NoticeContent> {
  cachedToast ??= createToastApi<NoticeContent>(
    getDefaultToastStore<NoticeContent>(),
  );
  return cachedToast;
}
export const toast: ToastFn<NoticeContent> = new Proxy(
  ((...args: Parameters<ToastFn<NoticeContent>>) =>
    defaultToast()(...args)) as ToastFn<NoticeContent>,
  {
    get(_target, property) {
      const value = defaultToast()[property as keyof ToastFn<NoticeContent>];
      return typeof value === "function" ? value.bind(defaultToast()) : value;
    },
  },
);

/** The compound form: `<Toast.Root>`, `<Toast.Title>`, … */
export const Toast = {
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
  Progress: ToastProgress,
} as const;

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
} from "./components/alert.js";
export {
  Banner,
  BannerAction,
  BannerClose,
  BannerDescription,
  BannerProgress,
  BannerRoot,
  BannerTitle,
} from "./components/banner.js";
export type { NoticeContent } from "./components/shared/content.js";
export { ToastRegion } from "./components/toast-region.js";
export {
  DefaultToast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastRoot,
  ToastTitle,
} from "./components/toast-parts.js";
export { useAnnounce } from "./composables/use-announce.js";
export { useToasts } from "./composables/use-toasts.js";
