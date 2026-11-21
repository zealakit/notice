import type { ElementProps } from "@zealakit/notice-core";

type AnyHandler = (event: never) => void;
type ReactRef = (element: HTMLElement | null) => void;

/** Core event names → React prop names. React's focus events bubble, like focusin/out. */
const EVENT_PROPS: Record<string, string> = {
  click: "onClick",
  keydown: "onKeyDown",
  pointerdown: "onPointerDown",
  pointermove: "onPointerMove",
  pointerup: "onPointerUp",
  pointercancel: "onPointerCancel",
  pointerenter: "onPointerEnter",
  pointerleave: "onPointerLeave",
  focusin: "onFocus",
  focusout: "onBlur",
};

/** One wrapper per handler identity, so React sees stable props across renders. */
const wrappers = new WeakMap<
  AnyHandler,
  (event: { nativeEvent: Event }) => void
>();

function wrap(handler: AnyHandler): (event: { nativeEvent: Event }) => void {
  let wrapper = wrappers.get(handler);
  if (!wrapper) {
    wrapper = (event) => (handler as (event: Event) => void)(event.nativeEvent);
    wrappers.set(handler, wrapper);
  }
  return wrapper;
}

/** Translate Core props into React props. `ref` is returned separately. */
export function toReactProps(
  props: ElementProps,
): [Record<string, unknown>, ReactRef | undefined] {
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props.attrs)) {
    if (value === undefined) {
      continue;
    }
    if (name === "tabindex") {
      out.tabIndex = Number(value);
    } else if (name === "hidden") {
      out.hidden = true;
    } else {
      out[name] = value;
    }
  }
  if (props.style) {
    out.style = { ...props.style };
  }
  for (const [type, handler] of Object.entries(props.on ?? {})) {
    const name = EVENT_PROPS[type];
    if (name && handler) {
      out[name] = wrap(handler as AnyHandler);
    }
  }
  return [out, props.ref];
}

type Handler = (event: { defaultPrevented?: boolean }) => void;

const JOINED = ["aria-labelledby", "aria-describedby"] as const;

/**
 * Combine Core props with the consumer's. Consumer handlers run first and a
 * Core handler is skipped once the event is default-prevented; `style` merges
 * (consumer wins); the two aria id lists join. The ref is returned separately
 * (Core's own): composing refs must be memoized by the caller, because a ref
 * that changes identity on every render is detached and re-attached each time.
 */
export function mergeReactProps(
  core: ElementProps,
  consumer: Record<string, unknown>,
): [Record<string, unknown>, ReactRef | undefined] {
  const [coreProps, coreRef] = toReactProps(core);
  const { style, className, ...rest } = consumer as {
    style?: Record<string, unknown>;
    className?: string;
  };
  const merged: Record<string, unknown> = { ...coreProps };

  for (const [key, value] of Object.entries(rest)) {
    const ours = merged[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof value === "function" &&
      typeof ours === "function"
    ) {
      merged[key] = (event: { defaultPrevented?: boolean }) => {
        (value as Handler)(event);
        if (!event.defaultPrevented) {
          (ours as Handler)(event);
        }
      };
    } else if (
      (JOINED as readonly string[]).includes(key) &&
      typeof ours === "string" &&
      typeof value === "string"
    ) {
      merged[key] = [...new Set(`${ours} ${value}`.split(/\s+/))].join(" ");
    } else if (value !== undefined) {
      merged[key] = value;
    }
  }
  if (coreProps.style || style) {
    merged.style = { ...(coreProps.style as object), ...style };
  }
  if (className !== undefined) {
    merged.className = className;
  }
  return [merged, coreRef];
}
