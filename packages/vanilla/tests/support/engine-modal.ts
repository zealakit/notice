import { createFocusScope, createLayer } from "@zealakit/ui-engine";

/**
 * A modal dialog built only from `ui-engine`, standing for any modal on the page (X36: tests
 * never use another component). It follows the contract a modal owes a toast region: it makes
 * the rest of the page inert, except elements that are live regions.
 *
 * It proves notice's side of that contract. The same scenario against the real dialog package
 * runs in the cross-package app (00-mvp R1-7).
 */
export function openModal(): { close(): void } {
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.textContent = "Open dialog";
  const content = document.createElement("div");
  content.textContent = "Modal body";
  document.body.append(trigger, content);

  const inerted = [...document.body.children].filter(
    (element) => element !== content && !element.matches("[aria-live]"),
  );
  for (const element of inerted) element.setAttribute("inert", "");

  const layer = createLayer({
    element: content,
    modal: true,
    onDismiss: () => {},
  });
  const scope = createFocusScope({
    container: content,
    trap: true,
    initialFocus: "container",
    returnFocus: false,
    layer,
  });
  scope.activate();

  return {
    close() {
      scope.deactivate();
      layer.release();
      for (const element of inerted) element.removeAttribute("inert");
      trigger.remove();
      content.remove();
    },
  };
}
