"use client";

import {
  createRegionController,
  type ToastRecord,
  type ToastRegionOptions,
  type ToastStore,
} from "@zealakit/notice";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  memo,
  type ReactNode,
  useMemo,
} from "react";
import { useController } from "../../hooks/use-controller.js";
import { useExternalState } from "../../hooks/use-external-state.js";
import { Part } from "../shared/part.js";
import { RegionContext, ToastItemContext } from "./context.js";
import { DefaultToast } from "./default-toast.js";

export type ToastRegionProps = Omit<ToastRegionOptions, "store"> & {
  store?: ToastStore<ReactNode>;
  /** Render one toast. Default: `<DefaultToast />`. */
  children?: (toast: ToastRecord<ReactNode>, index: number) => ReactNode;
  /** Props for the inner `<ol>`. */
  listProps?: ComponentPropsWithoutRef<"ol">;
} & Omit<ComponentPropsWithoutRef<"section">, "children">;

const ToastItemProvider = memo(function ToastItemProvider({
  toast,
  children,
}: {
  toast: ToastRecord<ReactNode>;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ id: toast.id, toast }), [toast]);
  return (
    <ToastItemContext.Provider value={value}>
      {children}
    </ToastItemContext.Provider>
  );
});

/**
 * The toast landmark: a `<section>` holding an `<ol>`. Mount it once, near the
 * root; `toast()` works from anywhere. It always renders, even when empty, so
 * the landmark and its hotkey exist before the first toast.
 */
export const ToastRegion = forwardRef<HTMLElement, ToastRegionProps>(
  function ToastRegion(
    {
      store,
      label,
      hotkey,
      position,
      swipeDirection,
      swipeThreshold,
      pauseOnHover,
      pauseOnFocus,
      pauseWhenHidden,
      expanded,
      gap,
      animation,
      children,
      listProps,
      ...rest
    },
    ref,
  ) {
    const controller = useController(createRegionController, {
      store: store as ToastStore<unknown> | undefined,
      label,
      hotkey,
      position,
      swipeDirection,
      swipeThreshold,
      pauseOnHover,
      pauseOnFocus,
      pauseWhenHidden,
      expanded,
      gap,
      animation,
    } as ToastRegionOptions);
    const { snapshot } = useExternalState(controller);

    return (
      <RegionContext.Provider value={controller}>
        <Part
          {...rest}
          as="section"
          core={controller.getRegionProps()}
          ref={ref as never}
        >
          <Part {...listProps} as="ol" core={controller.getListProps()}>
            {(snapshot.toasts as readonly ToastRecord<ReactNode>[]).map(
              (toast, index) => (
                <ToastItemProvider key={toast.id} toast={toast}>
                  {children ? (
                    children(toast, index)
                  ) : (
                    <DefaultToast toast={toast} />
                  )}
                </ToastItemProvider>
              ),
            )}
          </Part>
        </Part>
      </RegionContext.Provider>
    );
  },
);
