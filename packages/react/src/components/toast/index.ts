export { DefaultToast } from "./default-toast.js";
export { ToastRegion, type ToastRegionProps } from "./region.js";
export {
  ToastAction,
  type ToastActionProps,
  ToastClose,
  type ToastCloseProps,
  ToastDescription,
  type ToastDescriptionProps,
  ToastProgress,
  type ToastProgressProps,
  ToastTitle,
  type ToastTitleProps,
} from "./toast-parts.js";
export { ToastRoot, type ToastRootProps } from "./toast-root.js";

import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProgress,
  ToastTitle,
} from "./toast-parts.js";
import { ToastRoot } from "./toast-root.js";

/** The compound form: `<Toast.Root>`, `<Toast.Title>`, … */
export const Toast = {
  Root: ToastRoot,
  Title: ToastTitle,
  Description: ToastDescription,
  Action: ToastAction,
  Close: ToastClose,
  Progress: ToastProgress,
} as const;
