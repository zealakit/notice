"use client";

import type { ToastId, ToastRecord } from "@zealakit/notice";
import { forwardRef, memo, type ReactNode, useMemo } from "react";
import { Part } from "../shared/part.js";
import type { PartProps } from "../shared/types.js";
import { ToastItemContext, useRegion } from "./context.js";

export type ToastRootProps = PartProps<"li"> & {
  /** The record to render. Pass this or `id`. */
  toast?: ToastRecord<ReactNode>;
  id?: ToastId;
};

/** One toast's root (an `<li>`). Provides the toast to its parts. */
export const ToastRoot = memo(
  forwardRef<HTMLLIElement, ToastRootProps>(function ToastRoot(
    { toast, id: idProp, children, ...rest },
    ref,
  ) {
    const region = useRegion("Toast.Root");
    const id = toast?.id ?? idProp;
    if (id === undefined) {
      throw new Error(
        "[notice-react] <Toast.Root> needs a `toast` or an `id`.",
      );
    }
    const record =
      toast ??
      (region.getState().snapshot.toasts.find((t) => t.id === id) as
        | ToastRecord<ReactNode>
        | undefined);
    const item = useMemo(() => ({ id, toast: record }), [id, record]);
    return (
      <ToastItemContext.Provider value={item}>
        <Part
          {...rest}
          as="li"
          core={region.getToastProps(id)}
          ref={ref as never}
        >
          {children}
        </Part>
      </ToastItemContext.Provider>
    );
  }),
);
