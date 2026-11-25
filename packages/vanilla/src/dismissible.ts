import {
  createDismissibleController,
  type DismissibleController,
  type DismissibleOptions,
  type ElementProps,
} from "@zealakit/notice-core";
import { applyProps } from "./apply-props.js";

export type DismissibleElements = {
  root: HTMLElement;
  title?: HTMLElement;
  description?: HTMLElement;
  action?: HTMLElement;
  close?: HTMLElement;
  progress?: HTMLElement;
};

export type DismissibleInstance = DismissibleController & {
  isOpen(): boolean;
};

type Shared = {
  elements?: DismissibleElements;
  closeLabel?: string;
};

/**
 * Shared by `createAlert` and `createBanner`. Without `elements` it hands back
 * the Core prop getters; with them it binds each element and re-applies on
 * every state change. Vanilla never removes consumer elements: when the notice
 * is no longer present the root gets `hidden` (from Core's root props).
 */
export function createDismissibleInstance(
  kind: "alert" | "banner",
  options: Omit<DismissibleOptions, "kind"> & Shared,
): DismissibleInstance {
  const { elements, closeLabel, ...rest } = options;
  // Binding an existing element must not rename it: keep its own id unless one was given.
  const id = rest.id ?? (elements?.root.id || undefined);
  const controller = createDismissibleController({
    kind,
    ...rest,
    ...(id === undefined ? {} : { id }),
  });
  let destroyed = false;
  let unsubscribe: (() => void) | undefined;
  const cleanups = new Map<HTMLElement, () => void>();

  if (elements) {
    const bind = (
      element: HTMLElement | undefined,
      props: ElementProps,
    ): void => {
      if (element) {
        cleanups.set(element, applyProps(element, props));
      }
    };
    const apply = (): void => {
      bind(elements.root, controller.getRootProps());
      bind(elements.title, controller.getTitleProps());
      bind(elements.description, controller.getDescriptionProps());
      bind(elements.action, controller.getActionProps());
      bind(
        elements.close,
        controller.getCloseProps(
          closeLabel === undefined ? {} : { label: closeLabel },
        ),
      );
      bind(elements.progress, controller.getProgressProps());
    };
    // Subscribe first: registering a Title or Close re-renders the root props.
    unsubscribe = controller.subscribe(apply);
    apply();
  }

  return {
    ...controller,
    isOpen: () => controller.getState().open,
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      unsubscribe?.();
      for (const cleanup of cleanups.values()) {
        cleanup();
      }
      cleanups.clear();
      controller.destroy();
    },
  };
}
