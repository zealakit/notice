import type { ElementProps } from "@zealakit/notice";
import { normalizeClass, normalizeStyle } from "vue";

type VueRef = (element: HTMLElement | null) => void;
type Handler = (event: Event) => void;

const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

/**
 * Translate Core props into Vue props: `tabindex` stays, `hidden=""` becomes
 * `true`, and `on.focusin` becomes `onFocusin` (Vue lowercases after `on`, so
 * the handler is bound to the native event of that name). `ref` is returned
 * separately.
 */
export function toVueProps(
  props: ElementProps,
): [Record<string, unknown>, VueRef | undefined] {
  const out: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(props.attrs)) {
    if (value === undefined) {
      continue;
    }
    out[name] = name === "hidden" ? true : value;
  }
  if (props.style) {
    out.style = { ...props.style };
  }
  for (const [type, handler] of Object.entries(props.on ?? {})) {
    if (handler) {
      out[`on${capitalize(type)}`] = handler;
    }
  }
  return [out, props.ref];
}

const FORBIDDEN_STYLE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** `normalizeStyle` leaves a CSS string as a string; turn every form into an object. */
function styleObject(value: unknown): Record<string, unknown> {
  const normalized = normalizeStyle(value as never);
  if (typeof normalized !== "string") {
    return (normalized ?? {}) as Record<string, unknown>;
  }
  const out: Record<string, unknown> = {};
  for (const declaration of normalized.split(";")) {
    const at = declaration.indexOf(":");
    if (at > 0) {
      const key = declaration.slice(0, at).trim();
      if (key && !FORBIDDEN_STYLE_KEYS.has(key)) {
        out[key] = declaration.slice(at + 1).trim();
      }
    }
  }
  return out;
}

const JOINED = ["aria-labelledby", "aria-describedby"] as const;

const handlersOf = (value: unknown): Handler[] =>
  (Array.isArray(value) ? value : [value]).filter(
    (item): item is Handler => typeof item === "function",
  );

/**
 * Combine Core props with the consumer's fallthrough attrs. Consumer handlers
 * run first and a Core handler is skipped once the event is default-prevented;
 * `class` and `style` merge; the two aria id lists join. Core's ref comes back
 * separately: it must keep one identity, because Vue re-invokes a function ref
 * whose identity changes.
 */
export function mergeVueProps(
  core: ElementProps,
  consumer: Record<string, unknown>,
): [Record<string, unknown>, VueRef | undefined] {
  const [coreProps, coreRef] = toVueProps(core);
  const merged: Record<string, unknown> = { ...coreProps };

  for (const [key, value] of Object.entries(consumer)) {
    const ours = merged[key];
    if (/^on[A-Z]/.test(key) && typeof ours === "function") {
      const theirs = handlersOf(value);
      merged[key] = (event: Event) => {
        for (const handler of theirs) {
          handler(event);
        }
        if (!event.defaultPrevented) {
          (ours as Handler)(event);
        }
      };
    } else if (key === "class") {
      merged.class = normalizeClass(value);
    } else if (key === "style") {
      merged.style = {
        ...(coreProps.style as object),
        ...styleObject(value),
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
  return [merged, coreRef];
}
