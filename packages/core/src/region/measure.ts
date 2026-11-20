import type { ToastId } from "../types/toast.js";

export type ToastLayout = {
  /** 0 is the newest toast. */
  index: number;
  front: boolean;
  count: number;
  height: number;
  /** Heights of every newer toast plus the gaps between them, in px. */
  offset: number;
};

/** `ids` run oldest → newest, like the snapshot. */
export function computeLayouts(
  ids: readonly ToastId[],
  heights: ReadonlyMap<ToastId, number>,
  gap: number,
): Map<ToastId, ToastLayout> {
  const layouts = new Map<ToastId, ToastLayout>();
  let offset = 0;
  for (let index = 0; index < ids.length; index += 1) {
    const id = ids[ids.length - 1 - index] as ToastId;
    const height = heights.get(id) ?? 0;
    layouts.set(id, {
      index,
      front: index === 0,
      count: ids.length,
      height,
      offset: offset + gap * index,
    });
    offset += height;
  }
  return layouts;
}

export type HeightObserver = {
  observe(element: Element): void;
  unobserve(element: Element): void;
  disconnect(): void;
};

/**
 * One lazily created `ResizeObserver`. Where there is none, heights are simply
 * never reported and every height stays 0.
 */
export function createHeightObserver(
  onHeight: (element: Element, height: number) => void,
): HeightObserver {
  let observer: ResizeObserver | undefined;
  const get = (): ResizeObserver | undefined => {
    if (!observer && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          onHeight(
            entry.target,
            entry.borderBoxSize?.[0]?.blockSize ??
              entry.target.getBoundingClientRect().height,
          );
        }
      });
    }
    return observer;
  };
  return {
    observe: (element) => get()?.observe(element),
    unobserve: (element) => observer?.unobserve(element),
    disconnect() {
      observer?.disconnect();
      observer = undefined;
    },
  };
}
