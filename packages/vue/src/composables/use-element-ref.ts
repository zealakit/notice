import type { ElementProps } from "@zealakit/notice-core";

type CoreRef = NonNullable<ElementProps["ref"]>;

/** A component instance resolves to its root element. */
function toElement(value: unknown): HTMLElement | null {
  if (value && typeof value === "object" && "$el" in value) {
    return ((value as { $el: unknown }).$el as HTMLElement | null) ?? null;
  }
  return (value as HTMLElement | null) ?? null;
}

const bridges = new WeakMap<CoreRef, (value: unknown) => void>();

/**
 * Turn a Core ref into a Vue function ref. Vue calls a function ref on every
 * component update, not just on mount and unmount, so the bridge forwards only
 * real changes (Core's contract is: the element on mount, `null` on unmount).
 * One bridge per Core ref keeps the identity stable across renders.
 */
export function useElementRef(ref: CoreRef): (value: unknown) => void {
  let bridge = bridges.get(ref);
  if (!bridge) {
    let last: HTMLElement | null = null;
    bridge = (value) => {
      const element = toElement(value);
      if (element !== last) {
        last = element;
        ref(element);
      }
    };
    bridges.set(ref, bridge);
  }
  return bridge;
}
