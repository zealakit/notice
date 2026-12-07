"use client";

import {
  ToastClose,
  ToastAction,
  ToastDescription,
  ToastTitle,
} from "./toast-parts.js";
import { ToastRoot } from "./toast-root.js";
import { useToastItem } from "./context.js";
import type { ToastRecord } from "@zealakit/notice";
import { memo, type ReactNode } from "react";

/**
 * The built-in toast: title, description, action and a `×` close button, each
 * only when the record has it. No classes, no styles. Wrap it to add your own.
 */
export const DefaultToast = memo(function DefaultToast({
  toast,
}: {
  toast: ToastRecord<ReactNode>;
}) {
  return (
    <ToastRoot toast={toast}>
      {toast.title !== undefined && <ToastTitle />}
      {toast.description !== undefined && <ToastDescription />}
      {toast.action && <ToastAction />}
      {toast.dismissible && <ToastClose>×</ToastClose>}
    </ToastRoot>
  );
});

export { useToastItem };
