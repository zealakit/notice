import type { ToastRecord } from "@zealakit/notice-core";
import type { ToastContent, ToastRegionRenderParts } from "./toast-region.js";

/** A string becomes text; a node is appended (cloned if it already lives elsewhere). */
function setContent(element: HTMLElement, content: ToastContent): void {
  if (typeof content === "string") {
    element.textContent = content;
  } else {
    element.replaceChildren(
      content.parentNode ? content.cloneNode(true) : content,
    );
  }
}

function part(
  content: ToastContent,
  register: (element: HTMLElement) => void,
  tag = "div",
): HTMLElement {
  const element = document.createElement(tag);
  setContent(element, content);
  register(element);
  return element;
}

/**
 * The built-in toast markup: no classes, no styles.
 * `<li>` > title, description, action button, close button (each only if used).
 */
export function defaultRender(
  toast: ToastRecord<ToastContent>,
  parts: ToastRegionRenderParts,
): HTMLElement {
  const root = document.createElement("li");
  parts.root(root);
  if (toast.title !== undefined) {
    root.append(part(toast.title, parts.title));
  }
  if (toast.description !== undefined) {
    root.append(part(toast.description, parts.description));
  }
  if (toast.action) {
    const { altText } = toast.action;
    root.append(
      part(toast.action.label, (el) => parts.action(el, { altText }), "button"),
    );
  }
  if (toast.dismissible) {
    const close = document.createElement("button");
    close.textContent = "×";
    parts.close(close);
    root.append(close);
  }
  return root;
}
