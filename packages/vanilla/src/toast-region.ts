import {
  createRegionController,
  type ElementProps,
  type ToastId,
  type ToastRecord,
  type ToastRegionController,
  type ToastRegionOptions,
  type ToastStore,
} from "@zealakit/notice";
import { applyProps } from "./apply-props.js";
import { defaultRender } from "./default-render.js";

export type ToastContent = string | Node;

export type ToastRegionRenderParts = {
  root(element: HTMLElement): void;
  title(element: HTMLElement): void;
  description(element: HTMLElement): void;
  action(element: HTMLElement, options: { altText: string }): void;
  close(element: HTMLElement, options?: { label?: string }): void;
  progress(element: HTMLElement): void;
};

export type ToastRegionVanillaOptions = Omit<ToastRegionOptions, "store"> & {
  /** Custom store to bind; defaults to the page-wide default store. */
  store?: ToastStore<ToastContent>;
  /** Managed mode: the controller creates the region and list inside this container. */
  container?: HTMLElement;
  /** Managed mode: build one toast. Default: `<li>` with title, description, action, close. */
  render?: (
    toast: ToastRecord<ToastContent>,
    parts: ToastRegionRenderParts,
  ) => HTMLElement;
  /**
   * Managed mode: patch an existing toast element when its record changes.
   * Default: re-render only when the content changes; other changes just
   * re-apply props to the same element, so exit transitions keep working.
   */
  update?: (
    toast: ToastRecord<ToastContent>,
    element: HTMLElement,
    parts: ToastRegionRenderParts,
  ) => void;
};

export type ToastRegionInstance = ToastRegionController & {
  /** Current toasts (open and closing), oldest first. */
  getToasts(): readonly ToastRecord<ToastContent>[];
};

type PartName = keyof ToastRegionRenderParts;
type PartEntry = {
  element: HTMLElement;
  options?: { altText?: string; label?: string };
};

type Entry = {
  record: ToastRecord<ToastContent>;
  /** Re-render key: content revision and whether Close is rendered. */
  key: string;
  element: HTMLElement;
  parts: Map<PartName, PartEntry>;
  cleanups: Map<HTMLElement, () => void>;
};

const EMPTY: ElementProps = { attrs: {} };
const keyOf = (record: ToastRecord<ToastContent>): string =>
  `${record.revision}:${record.dismissible}`;

export function createToastRegion(
  options: ToastRegionVanillaOptions = {},
): ToastRegionInstance {
  const {
    container,
    render = defaultRender,
    update,
    ...regionOptions
  } = options;
  const controller = createRegionController(
    regionOptions as ToastRegionOptions,
  );
  const getToasts = (): readonly ToastRecord<ToastContent>[] =>
    controller.getState().snapshot
      .toasts as readonly ToastRecord<ToastContent>[];
  let destroyed = false;
  let unsubscribe: (() => void) | undefined;
  let teardown: (() => void) | undefined;

  if (container) {
    const section = document.createElement("section");
    const list = document.createElement("ol");
    section.append(list);
    container.append(section);
    const entries = new Map<ToastId, Entry>();
    const frameCleanups = [
      applyProps(list, controller.getListProps()),
      applyProps(section, controller.getRegionProps()),
    ];
    let running = false;
    let again = false;

    const props = (entry: Entry, name: PartName): ElementProps => {
      const id = entry.record.id;
      const options = entry.parts.get(name)?.options;
      switch (name) {
        case "root":
          return controller.getToastProps(id);
        case "title":
          return controller.getTitleProps(id);
        case "description":
          return controller.getDescriptionProps(id);
        case "action":
          return controller.getActionProps(id, {
            altText: options?.altText ?? "",
          });
        case "close":
          return controller.getCloseProps(
            id,
            options?.label === undefined ? {} : { label: options.label },
          );
        case "progress":
          return controller.getProgressProps(id);
      }
    };

    /** Apply props to every recorded part; diffed, so cheap on every emit. */
    const applyParts = (entry: Entry): void => {
      for (const [name, part] of entry.parts) {
        entry.cleanups.set(
          part.element,
          applyProps(part.element, props(entry, name)),
        );
      }
    };

    const partsFor = (entry: Entry): ToastRegionRenderParts => {
      const record =
        (name: PartName) =>
        (element: HTMLElement, partOptions?: PartEntry["options"]): void => {
          const previous = entry.parts.get(name);
          if (previous && previous.element !== element) {
            entry.cleanups.get(previous.element)?.();
            entry.cleanups.delete(previous.element);
          }
          entry.parts.set(name, {
            element,
            ...(partOptions === undefined ? {} : { options: partOptions }),
          });
        };
      return {
        root: record("root"),
        title: record("title"),
        description: record("description"),
        action: record("action"),
        close: record("close"),
        progress: record("progress"),
      };
    };

    const dispose = (entry: Entry): void => {
      for (const cleanup of entry.cleanups.values()) {
        cleanup();
      }
      entry.cleanups.clear();
      entry.element.remove();
    };

    const build = (record: ToastRecord<ToastContent>): Entry => {
      const entry: Entry = {
        record,
        key: keyOf(record),
        element: undefined as unknown as HTMLElement,
        parts: new Map(),
        cleanups: new Map(),
      };
      const element = render(record, partsFor(entry));
      entry.element = element;
      if (!entry.parts.has("root")) {
        entry.parts.set("root", { element });
      }
      return entry;
    };

    const reconcile = (): void => {
      if (running) {
        again = true;
        return;
      }
      running = true;
      try {
        do {
          again = false;
          const toasts = getToasts();
          const ids = new Set(toasts.map((toast) => toast.id));
          for (const [id, entry] of entries) {
            if (!ids.has(id)) {
              dispose(entry);
              entries.delete(id);
            }
          }
          toasts.forEach((record, index) => {
            let entry = entries.get(record.id);
            if (entry && record !== entry.record) {
              const key = keyOf(record);
              entry.record = record;
              if (update) {
                update(record, entry.element, partsFor(entry));
              } else if (key !== entry.key) {
                dispose(entry);
                entry = undefined;
              }
              if (entry) {
                entry.key = key;
              }
            }
            if (!entry) {
              entry = build(record);
              entries.set(record.id, entry);
            }
            if (list.children[index] !== entry.element) {
              list.insertBefore(entry.element, list.children[index] ?? null);
            }
            applyParts(entry);
          });
        } while (again);
      } finally {
        running = false;
      }
    };

    unsubscribe = controller.subscribe(() => {
      applyProps(section, controller.getRegionProps());
      applyProps(list, controller.getListProps());
      reconcile();
    });
    reconcile();
    teardown = () => {
      for (const entry of entries.values()) {
        dispose(entry);
      }
      entries.clear();
      for (const cleanup of frameCleanups) {
        cleanup();
      }
      section.remove();
    };
  }

  const guard =
    <A extends unknown[]>(getter: (...args: A) => ElementProps) =>
    (...args: A): ElementProps =>
      destroyed ? EMPTY : getter(...args);

  return {
    ...controller,
    getRegionProps: guard(controller.getRegionProps),
    getListProps: guard(controller.getListProps),
    getToastProps: guard(controller.getToastProps),
    getTitleProps: guard(controller.getTitleProps),
    getDescriptionProps: guard(controller.getDescriptionProps),
    getActionProps: guard(controller.getActionProps),
    getCloseProps: guard(controller.getCloseProps),
    getProgressProps: guard(controller.getProgressProps),
    getToasts,
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      unsubscribe?.();
      teardown?.();
      controller.destroy();
    },
  };
}
