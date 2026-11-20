/**
 * DOM helpers. Every function reads browser globals only when it is called, so
 * importing Core during SSR (or in a plain Node test) never touches them.
 */

/** True only when a usable browser DOM is present. Safe to call during SSR. */
export function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

/** The document that owns `node`, or the current document as a fallback. */
export function ownerDocument(node?: Node | null): Document {
  return node?.ownerDocument ?? document;
}

/** The window that owns `node`, or the current window as a fallback. */
export function ownerWindow(node?: Node | null): Window {
  return ownerDocument(node).defaultView ?? window;
}

/** Cross-realm-safe containment check. */
export function contains(
  parent: Node | null | undefined,
  child: Node | null | undefined,
): boolean {
  return Boolean(parent && child && parent.contains(child));
}

/** Resolve on the next animation frame (a 16 ms timeout where there is none). */
export function nextFrame(win?: Window): Promise<void> {
  const target = win ?? window;
  return new Promise((resolve) => {
    if (typeof target.requestAnimationFrame === "function") {
      target.requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}
