"use client";

import type { ElementProps } from "@zealakit/notice";
import { createElement, forwardRef, type ReactNode, useMemo } from "react";
import { mergeReactProps } from "../../normalize-props.js";
import { composeRefs, Slot } from "../../slot.js";

type PartInternalProps = {
  as: string;
  core: ElementProps;
  asChild?: boolean;
  children?: ReactNode;
  [key: string]: unknown;
};

/**
 * Render one part: Core's props merged with the consumer's, on the default
 * element or (with `asChild`) on the consumer's single child.
 */
export const Part = forwardRef<HTMLElement, PartInternalProps>(
  function Part(props, ref) {
    // forwardRef's mapped props type erases the named keys behind the index signature.
    const { as, core, asChild, children, ...rest } = props as {
      as: string;
      core: ElementProps;
      asChild?: boolean;
      children?: ReactNode;
    } & Record<string, unknown>;
    const [merged, coreRef] = mergeReactProps(core, rest);
    // Stable across renders: a new ref identity would be detached and re-attached.
    // oxlint-disable-next-line react/refs, react/preserve-manual-memoization
    merged.ref = useMemo(() => composeRefs(coreRef, ref), [coreRef, ref]);
    return asChild
      ? createElement(Slot, merged, children)
      : createElement(as, merged, children);
  },
);
