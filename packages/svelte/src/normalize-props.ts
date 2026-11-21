import type { ElementProps } from "@zealakit/notice-core";

type Handler = (event: Event) => void;
type SvelteRef = (element: HTMLElement | null) => void;

/** `{ "--a": "1" }` → `"--a: 1"` (Svelte's `style` attribute is a string). */
function styleString(style: Record<string, string>): string {
  return Object.entries(style)
    .map(([name, value]) => `${name}: ${value}`)
    .join("; ");
}

/**
 * Translate Core props into props a Svelte element can spread: `hidden=""` is
 * `true`, `style` is a string of custom properties, and `on.click` is the
 * `onclick` event attribute (`focusin` is `onfocusin`, and so on). `ref` is
 * returned separately: it is attached with `bind:this` and an effect.
 */
export function toSvelteProps(
  props: ElementProps,
): [Record<string, unknown>, SvelteRef | undefined] {
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props.attrs)) {
    if (value !== undefined) {
      out[name] = name === "hidden" ? true : value;
    }
  }
  if (props.style && Object.keys(props.style).length > 0) {
    out.style = styleString(props.style);
  }
  for (const [type, handler] of Object.entries(props.on ?? {})) {
    if (handler) {
      out[`on${type}`] = handler;
    }
  }
  return [out, props.ref];
}

const JOINED = ["aria-labelledby", "aria-describedby"] as const;

/**
 * Combine Core props with the consumer's rest props. Consumer handlers run
 * first and a Core handler is skipped once the event is default-prevented;
 * `style` strings concatenate (the consumer's comes last, so it wins); the two
 * aria id lists join. Core's ref comes back separately.
 */
export function mergeSvelteProps(
  core: ElementProps,
  consumer: Record<string, unknown>,
): [Record<string, unknown>, SvelteRef | undefined] {
  const [coreProps, coreRef] = toSvelteProps(core);
  const merged: Record<string, unknown> = { ...coreProps };

  for (const [key, value] of Object.entries(consumer)) {
    const ours = merged[key];
    if (
      /^on[a-z]/.test(key) &&
      typeof value === "function" &&
      typeof ours === "function"
    ) {
      merged[key] = (event: Event) => {
        (value as Handler)(event);
        if (!event.defaultPrevented) {
          (ours as Handler)(event);
        }
      };
    } else if (
      key === "style" &&
      typeof ours === "string" &&
      typeof value === "string"
    ) {
      merged.style = `${ours}; ${value}`;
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
  return [merged, coreRef];
}
