import {
  cloneElement,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  useMemo,
  version,
} from "react";

type Props = Record<string, unknown>;
type Handler = (event: { defaultPrevented?: boolean }) => void;

export function composeRefs<T>(
  ...refs: (Ref<T> | undefined)[]
): (node: T | null) => void {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        (ref as { current: T | null }).current = node;
      }
    }
  };
}

/** Child props win, except handlers (child first, ours skipped once prevented), className and style. */
function mergeSlotProps(slot: Props, child: Props): Props {
  const merged: Props = { ...slot, ...child };
  for (const key of Object.keys(child)) {
    const ours = slot[key];
    const theirs = child[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof ours === "function" &&
      typeof theirs === "function"
    ) {
      merged[key] = (event: { defaultPrevented?: boolean }) => {
        (theirs as Handler)(event);
        if (!event.defaultPrevented) {
          (ours as Handler)(event);
        }
      };
    }
  }
  if (slot.className || child.className) {
    merged.className = [slot.className, child.className]
      .filter(Boolean)
      .join(" ");
  }
  if (slot.style || child.style) {
    merged.style = { ...(slot.style as object), ...(child.style as object) };
  }
  return merged;
}

/** React 19 moved `ref` into props; 18 keeps it on the element. */
function refOf(element: ReactElement<Props>): Ref<HTMLElement> | undefined {
  return Number.parseInt(version, 10) >= 19
    ? (element.props.ref as Ref<HTMLElement> | undefined)
    : (element as unknown as { ref?: Ref<HTMLElement> }).ref;
}

/**
 * Render the single child element with our props merged in (the `asChild`
 * pattern). Renders nothing when the child is not an element.
 */
export const Slot = forwardRef<HTMLElement, Props & { children?: ReactNode }>(
  function Slot({ children, ...slotProps }, forwarded) {
    const child = isValidElement(children)
      ? (children as ReactElement<Props>)
      : undefined;
    const childRef = child ? refOf(child) : undefined;
    // Stable across renders: a new ref identity would be detached and re-attached.
    const ref = useMemo(
      // oxlint-disable-next-line react/refs
      () => composeRefs(forwarded, childRef),
      [forwarded, childRef],
    );
    if (!child) {
      return null;
    }
    return cloneElement(child, {
      ...mergeSlotProps(slotProps, child.props),
      ref,
    } as Props);
  },
);
