// biome-ignore-all lint/correctness/noComponentHookFactories: Alert and Banner are built once, at module load, by this factory (never during render), so their component identity is stable.
"use client";

import {
  createDismissibleController,
  type AnimationSetting,
  type DismissibleChangeReason,
  type DismissibleOptions,
  type NoticeIntent,
  type NoticePoliteness,
  warnOnce,
} from "@zealakit/notice-core";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
} from "react";
import {
  useController,
  useIsomorphicLayoutEffect,
} from "../../hooks/use-controller.js";
import { useExternalState } from "../../hooks/use-external-state.js";
import { Part } from "../shared/part.js";
import type { PartProps } from "../shared/types.js";
import { DismissibleContext, useDismissible } from "./context.js";

export type AlertRootProps = {
  /** Controlled visibility. Pair with `onOpenChange`. */
  open?: boolean;
  /** Initial visibility when uncontrolled. Default true. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: DismissibleChangeReason) => void;
  intent?: NoticeIntent;
  politeness?: NoticePoliteness;
  /** Auto-close after this many milliseconds. Default: never. */
  duration?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  pauseWhenHidden?: boolean;
  animation?: AnimationSetting;
  /** Keep the root mounted (with `hidden`) while closed. Default false. */
  forceMount?: boolean;
  asChild?: boolean;
} & Omit<ComponentPropsWithoutRef<"div">, "children"> & {
    children?: ReactNode;
  };

export type BannerRootProps = AlertRootProps & {
  /** Announce when it opens after mount. Default true. */
  announce?: boolean;
  /** Accessible name used until a Title is rendered. */
  label?: string;
};

export type AlertTitleProps = PartProps<"div">;
export type AlertDescriptionProps = PartProps<"div">;
export type AlertActionProps = PartProps<"button">;
export type AlertCloseProps = PartProps<"button"> & {
  /** Accessible name. Default "Dismiss". */
  label?: string;
};
export type AlertProgressProps = PartProps<"div">;

/** Keep the latest callback without changing identity, so options don't churn. */
function useLatest<A extends unknown[], R>(
  callback: ((...args: A) => R) | undefined,
): ((...args: A) => R | undefined) | undefined {
  const ref = useRef(callback);
  useIsomorphicLayoutEffect(() => {
    ref.current = callback;
  });
  const stable = useCallback((...args: A) => ref.current?.(...args), []);
  return callback ? stable : undefined;
}

/** Alert and Banner share one implementation; only `kind` and the names differ. */
export function createDismissibleParts(kind: "alert" | "banner") {
  const name = kind === "alert" ? "Alert" : "Banner";

  const Root = forwardRef<HTMLDivElement, BannerRootProps>(function Root(
    {
      open,
      defaultOpen,
      onOpenChange,
      intent,
      politeness,
      duration,
      pauseOnHover,
      pauseOnFocus,
      pauseWhenHidden,
      animation,
      forceMount,
      announce,
      label,
      id: idProp,
      children,
      ...rest
    },
    ref,
  ) {
    const generated = useId();
    const controlled = useRef(open !== undefined);
    const notify = useLatest(onOpenChange);

    const controller = useController(
      (options: DismissibleOptions) => createDismissibleController(options),
      {
        kind,
        open,
        defaultOpen,
        onOpenChange: notify,
        intent,
        politeness,
        duration,
        pauseOnHover,
        pauseOnFocus,
        pauseWhenHidden,
        announce: kind === "banner" ? announce : undefined,
        label: kind === "banner" ? label : undefined,
        animation,
        id: idProp ?? generated,
      } as DismissibleOptions,
    );
    const { present } = useExternalState(controller);

    useEffect(() => {
      if ((open !== undefined) !== controlled.current) {
        warnOnce(
          `${kind}-controlled-switch`,
          `${name}.Root changed between controlled and uncontrolled. Pick one for the component's lifetime.`,
        );
      }
    });

    if (!present && !forceMount) {
      return null;
    }
    return (
      <DismissibleContext.Provider value={controller}>
        <Part
          {...rest}
          as="div"
          core={controller.getRootProps()}
          ref={ref as never}
        >
          {children}
        </Part>
      </DismissibleContext.Provider>
    );
  });

  const Title = forwardRef<HTMLDivElement, AlertTitleProps>(
    function Title(props, ref) {
      const controller = useDismissible(name, "Title");
      return (
        <Part
          {...props}
          as="div"
          core={controller.getTitleProps()}
          ref={ref as never}
        />
      );
    },
  );

  const Description = forwardRef<HTMLDivElement, AlertDescriptionProps>(
    function Description(props, ref) {
      const controller = useDismissible(name, "Description");
      return (
        <Part
          {...props}
          as="div"
          core={controller.getDescriptionProps()}
          ref={ref as never}
        />
      );
    },
  );

  /** Never closes by itself (unlike `Toast.Action`): add your own `onClick`. */
  const Action = forwardRef<HTMLButtonElement, AlertActionProps>(
    function Action(props, ref) {
      const controller = useDismissible(name, "Action");
      return (
        <Part
          {...props}
          as="button"
          core={controller.getActionProps()}
          ref={ref as never}
        />
      );
    },
  );

  const Close = forwardRef<HTMLButtonElement, AlertCloseProps>(function Close(
    { label, ...props },
    ref,
  ) {
    const controller = useDismissible(name, "Close");
    return (
      <Part
        {...props}
        as="button"
        core={controller.getCloseProps({ label })}
        ref={ref as never}
      />
    );
  });

  const Progress = forwardRef<HTMLDivElement, AlertProgressProps>(
    function Progress(props, ref) {
      const controller = useDismissible(name, "Progress");
      return (
        <Part
          {...props}
          as="div"
          core={controller.getProgressProps()}
          ref={ref as never}
        />
      );
    },
  );

  return { Root, Title, Description, Action, Close, Progress } as const;
}
