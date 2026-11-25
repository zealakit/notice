import type { ElementProps } from "../types/props.js";

/** Ids that accumulate instead of being replaced. */
const JOINED = new Set(["aria-describedby", "aria-labelledby"]);

type Handler = (event: never) => void;

/**
 * Combine consumer props with ours. Put consumer props first so their handlers
 * can `preventDefault()` and stop ours (a later handler is skipped once the
 * event is default-prevented). Attributes and styles: the later value wins,
 * except `aria-labelledby` / `aria-describedby`, which are space-joined and
 * de-duplicated. Every ref is called.
 */
export function mergeProps(
  ...list: (ElementProps | undefined)[]
): ElementProps {
  const attrs: Record<string, string | undefined> = {};
  const style: Record<`--${string}`, string> = {};
  const handlers: Record<string, Handler[]> = {};
  const refs: NonNullable<ElementProps["ref"]>[] = [];

  for (const props of list) {
    if (!props) {
      continue;
    }
    for (const [name, value] of Object.entries(props.attrs)) {
      const previous = attrs[name];
      attrs[name] =
        JOINED.has(name) && previous && value
          ? [...new Set(`${previous} ${value}`.split(/\s+/))].join(" ")
          : value;
    }
    Object.assign(style, props.style);
    for (const [type, handler] of Object.entries(props.on ?? {})) {
      handlers[type] = [...(handlers[type] ?? []), handler as Handler];
    }
    if (props.ref) {
      refs.push(props.ref);
    }
  }

  const merged: ElementProps = { attrs };
  if (Object.keys(style).length > 0) {
    merged.style = style;
  }
  const types = Object.keys(handlers);
  if (types.length > 0) {
    const on: Record<string, (event: Event) => void> = {};
    for (const type of types) {
      const chain = handlers[type] as ((event: Event) => void)[];
      on[type] = (event) => {
        chain.forEach((handler, index) => {
          if (index === 0 || !event.defaultPrevented) {
            handler(event);
          }
        });
      };
    }
    merged.on = on as NonNullable<ElementProps["on"]>;
  }
  if (refs.length > 0) {
    merged.ref = (element) => {
      for (const ref of refs) {
        ref(element);
      }
    };
  }
  return merged;
}
