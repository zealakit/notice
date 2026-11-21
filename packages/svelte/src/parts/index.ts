import AlertAction from "./alert-action.svelte";
import AlertClose from "./alert-close.svelte";
import AlertDescription from "./alert-description.svelte";
import AlertProgress from "./alert-progress.svelte";
import AlertRoot from "./alert-root.svelte";
import AlertTitle from "./alert-title.svelte";
import BannerAction from "./banner-action.svelte";
import BannerClose from "./banner-close.svelte";
import BannerDescription from "./banner-description.svelte";
import BannerProgress from "./banner-progress.svelte";
import BannerRoot from "./banner-root.svelte";
import BannerTitle from "./banner-title.svelte";
import ToastAction from "./toast-action.svelte";
import ToastClose from "./toast-close.svelte";
import ToastDescription from "./toast-description.svelte";
import ToastProgress from "./toast-progress.svelte";
import ToastRoot from "./toast-root.svelte";
import ToastTitle from "./toast-title.svelte";

export {
  AlertAction,
  AlertClose,
  AlertDescription,
  AlertProgress,
  AlertRoot,
  AlertTitle,
  BannerAction,
  BannerClose,
  BannerDescription,
  BannerProgress,
  BannerRoot,
  BannerTitle,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastRoot,
  ToastTitle,
};
export { default as DefaultToast } from "./default-toast.svelte";
export { default as ToastRegion } from "./toast-region.svelte";

/** The compound forms: `<Toast.Root>`, `<Alert.Title>`, `<Banner.Close>`, … */
export const Toast = {
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
  Progress: ToastProgress,
} as const;
export const Alert = {
  Root: AlertRoot,
  Title: AlertTitle,
  Description: AlertDescription,
  Action: AlertAction,
  Close: AlertClose,
  Progress: AlertProgress,
} as const;
export const Banner = {
  Root: BannerRoot,
  Title: BannerTitle,
  Description: BannerDescription,
  Action: BannerAction,
  Close: BannerClose,
  Progress: BannerProgress,
} as const;
