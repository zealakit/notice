import type { ElementProps } from "@zealakit/notice-core";

type Handler = (event: never) => void;

/** What we changed on an element, so it can be diffed and restored. */
type Applied = {
  /** Original attribute values (null = was absent), captured on first touch. */
  attrs: Map<string, string | null>;
  styles: Map<string, string>;
  listeners: Map<string, Handler>;
  ref: ElementProps["ref"];
  /** Names set by the latest application (the rest were applied earlier). */
  current: { attrs: Set<string>; styles: Set<string> };
};

const applied = new WeakMap<Element, Applied>();

function restoreAttr(
  element: HTMLElement,
  name: string,
  original: string | null,
): void {
  if (original === null) {
    element.removeAttribute(name);
  } else {
    element.setAttribute(name, original);
  }
}

/**
 * Apply a Core prop dictionary to a real element and return a cleanup.
 *
 * Re-applying to the same element diffs against the previous application:
 * attributes and variables that are gone are restored, a listener is swapped
 * only when its handler changed, and `ref` is not called again unless it
 * changed. Cleanup removes listeners, restores what was there before, and calls
 * `ref(null)`.
 */
export function applyProps(
  element: HTMLElement,
  props: ElementProps,
): () => void {
  let state = applied.get(element);
  if (!state) {
    state = {
      attrs: new Map(),
      styles: new Map(),
      listeners: new Map(),
      ref: undefined,
      current: { attrs: new Set(), styles: new Set() },
    };
    applied.set(element, state);
  }
  const current = state;

  // Attributes: set or remove, remembering what the consumer had.
  const attrNames = new Set(Object.keys(props.attrs));
  for (const name of attrNames) {
    if (!current.attrs.has(name)) {
      current.attrs.set(name, element.getAttribute(name));
    }
    const value = props.attrs[name];
    if (value === undefined) {
      element.removeAttribute(name);
    } else if (element.getAttribute(name) !== value) {
      element.setAttribute(name, value);
    }
  }
  for (const [name, original] of current.attrs) {
    if (!attrNames.has(name)) {
      restoreAttr(element, name, original);
      current.attrs.delete(name);
    }
  }

  // CSS custom properties.
  const styleNames = new Set(Object.keys(props.style ?? {}));
  for (const name of styleNames) {
    if (!current.styles.has(name)) {
      current.styles.set(name, element.style.getPropertyValue(name));
    }
    element.style.setProperty(
      name,
      (props.style as Record<string, string>)[name] as string,
    );
  }
  for (const [name, original] of current.styles) {
    if (!styleNames.has(name)) {
      if (original) {
        element.style.setProperty(name, original);
      } else {
        element.style.removeProperty(name);
      }
      current.styles.delete(name);
    }
  }

  // Listeners: swap only on a new handler identity.
  const wanted = (props.on ?? {}) as Record<string, Handler | undefined>;
  for (const [type, handler] of Object.entries(wanted)) {
    const existing = current.listeners.get(type);
    if (handler && existing !== handler) {
      if (existing) {
        element.removeEventListener(type, existing as EventListener);
      }
      element.addEventListener(type, handler as EventListener);
      current.listeners.set(type, handler);
    }
  }
  for (const [type, handler] of current.listeners) {
    if (!wanted[type]) {
      element.removeEventListener(type, handler as EventListener);
      current.listeners.delete(type);
    }
  }

  // Ref: once per identity.
  if (current.ref !== props.ref) {
    current.ref?.(null);
    current.ref = props.ref;
    props.ref?.(element);
  }

  return () => {
    if (applied.get(element) !== current) {
      return;
    }
    applied.delete(element);
    for (const [type, handler] of current.listeners) {
      element.removeEventListener(type, handler as EventListener);
    }
    for (const [name, original] of current.attrs) {
      restoreAttr(element, name, original);
    }
    for (const [name, original] of current.styles) {
      if (original) {
        element.style.setProperty(name, original);
      } else {
        element.style.removeProperty(name);
      }
    }
    current.ref?.(null);
  };
}
