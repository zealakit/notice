import type { ComponentPropsWithoutRef, ReactNode } from "react";

/** What a toast, alert, or banner can contain. */
export type NoticeContent = ReactNode;

/** Native props of element `E` plus `asChild`. */
export type PartProps<E extends keyof React.JSX.IntrinsicElements> =
  ComponentPropsWithoutRef<E> & {
    /** Render the single child element instead of the default element. */
    asChild?: boolean;
  };
