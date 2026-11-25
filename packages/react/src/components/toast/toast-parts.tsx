"use client";

import { forwardRef, type ReactNode } from "react";
import { Part } from "../shared/part.js";
import type { PartProps } from "../shared/types.js";
import { useRegion, useToastItem } from "./context.js";

export type ToastTitleProps = PartProps<"div">;
export type ToastDescriptionProps = PartProps<"div">;
export type ToastActionProps = PartProps<"button"> & {
  /** Read to screen readers. Defaults to the record's `action.altText`. */
  altText?: string;
};
export type ToastCloseProps = PartProps<"button"> & {
  /** Accessible name. Default "Close notification". */
  label?: string;
};
export type ToastProgressProps = PartProps<"div">;

/** Default content applies only when `children` is undefined; `null` renders an empty part. */
const content = (children: ReactNode, fallback: ReactNode): ReactNode =>
  children === undefined ? fallback : children;

export const ToastTitle = forwardRef<HTMLDivElement, ToastTitleProps>(
  function ToastTitle({ children, ...rest }, ref) {
    const region = useRegion("Toast.Title");
    const { id, toast } = useToastItem("Toast.Title");
    const body = content(children, toast?.title);
    if (body === undefined || body === null) {
      // No content: render nothing so aria-labelledby stays absent.
      return children === null ? (
        <Part
          {...rest}
          as="div"
          core={region.getTitleProps(id)}
          ref={ref as never}
        />
      ) : null;
    }
    return (
      <Part
        {...rest}
        as="div"
        core={region.getTitleProps(id)}
        ref={ref as never}
      >
        {body}
      </Part>
    );
  },
);

export const ToastDescription = forwardRef<
  HTMLDivElement,
  ToastDescriptionProps
>(function ToastDescription({ children, ...rest }, ref) {
  const region = useRegion("Toast.Description");
  const { id, toast } = useToastItem("Toast.Description");
  const body = content(children, toast?.description);
  if (body === undefined || body === null) {
    return children === null ? (
      <Part
        {...rest}
        as="div"
        core={region.getDescriptionProps(id)}
        ref={ref as never}
      />
    ) : null;
  }
  return (
    <Part
      {...rest}
      as="div"
      core={region.getDescriptionProps(id)}
      ref={ref as never}
    >
      {body}
    </Part>
  );
});

export const ToastAction = forwardRef<HTMLButtonElement, ToastActionProps>(
  function ToastAction({ altText, children, ...rest }, ref) {
    const region = useRegion("Toast.Action");
    const { id, toast } = useToastItem("Toast.Action");
    const body = content(children, toast?.action?.label);
    if (body === undefined) {
      return null;
    }
    return (
      <Part
        {...rest}
        as="button"
        core={region.getActionProps(id, {
          altText: altText ?? toast?.action?.altText ?? "",
        })}
        ref={ref as never}
      >
        {body}
      </Part>
    );
  },
);

export const ToastClose = forwardRef<HTMLButtonElement, ToastCloseProps>(
  function ToastClose({ label, children, ...rest }, ref) {
    const region = useRegion("Toast.Close");
    const { id } = useToastItem("Toast.Close");
    return (
      <Part
        {...rest}
        as="button"
        core={region.getCloseProps(
          id,
          label === undefined ? {} : { label: label },
        )}
        ref={ref as never}
      >
        {children}
      </Part>
    );
  },
);

export const ToastProgress = forwardRef<HTMLDivElement, ToastProgressProps>(
  function ToastProgress({ children, ...rest }, ref) {
    const region = useRegion("Toast.Progress");
    const { id } = useToastItem("Toast.Progress");
    return (
      <Part
        {...rest}
        as="div"
        core={region.getProgressProps(id)}
        ref={ref as never}
      >
        {children}
      </Part>
    );
  },
);
