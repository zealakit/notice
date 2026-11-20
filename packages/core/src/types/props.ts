export type ElementEventMap = {
  click: MouseEvent;
  keydown: KeyboardEvent;
  pointerdown: PointerEvent;
  pointermove: PointerEvent;
  pointerup: PointerEvent;
  pointercancel: PointerEvent;
  pointerenter: PointerEvent;
  pointerleave: PointerEvent;
  focusin: FocusEvent;
  focusout: FocusEvent;
};

export type ElementProps = {
  /** DOM attribute names (`aria-*`, `data-*`, `role`, `id`, `tabindex`, `type`, `hidden`). `undefined` = absent. */
  attrs: Record<string, string | undefined>;
  /** CSS custom properties only (`--notice-*`). */
  style?: Record<`--${string}`, string>;
  /** Native-event handlers. Adapters map names (React onFocus ← focusin, etc.). */
  on?: { [K in keyof ElementEventMap]?: (event: ElementEventMap[K]) => void };
  /** Element registration. Called with the element on mount and `null` on unmount. */
  ref?: (element: HTMLElement | null) => void;
};
