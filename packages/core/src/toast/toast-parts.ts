import {
  ATTR_DISMISSIBLE,
  ATTR_EXPANDED,
  ATTR_FRONT,
  ATTR_INDEX,
  ATTR_INTENT,
  ATTR_PART,
  ATTR_PAUSED,
  ATTR_STATE,
  ATTR_SWIPE,
  ATTR_SWIPE_DIRECTION,
  ATTR_TIMER,
  ATTR_TOAST,
  boolAttr,
  ms,
  px,
  ratio,
  VAR_COUNT,
  VAR_DURATION,
  VAR_HEIGHT,
  VAR_INDEX,
  VAR_OFFSET,
  VAR_PROGRESS,
  VAR_REMAINING,
  VAR_SWIPE_X,
  VAR_SWIPE_Y,
} from "../attributes/names.js";
import { createSwipeTracker, type SwipeTracker } from "../gesture/swipe.js";
import type { ToastLayout } from "../region/measure.js";
import type { ElementProps } from "../types/props.js";
import type { ToastRegionOptions } from "../types/region.js";
import type {
  ToastDismissReason,
  ToastId,
  ToastRecord,
} from "../types/toast.js";
import { warnOnce } from "../utils/warn.js";

/** What the toast parts need from the region controller that owns them. */
export type ToastPartsHost = {
  options(): ToastRegionOptions;
  /** True while any pause source is active. */
  paused(): boolean;
  expanded(): boolean;
  record(id: ToastId): ToastRecord<unknown> | undefined;
  layout(id: ToastId): ToastLayout | undefined;
  /** The registered root element of a toast. */
  element(id: ToastId): HTMLElement | undefined;
  timing(
    id: ToastId,
  ): { duration: number; remaining: number; running: boolean } | undefined;
  hasPart(id: ToastId, part: "title" | "description"): boolean;
  registerToast(id: ToastId, element: HTMLElement | null): void;
  registerPart(
    id: ToastId,
    part: "title" | "description",
    element: HTMLElement | null,
  ): void;
  setActionAltText(id: ToastId, altText: string | undefined): void;
  dismiss(id: ToastId, reason: ToastDismissReason): void;
  /** A swipe is in progress somewhere: the store pauses with source "swipe". */
  setSwiping(active: boolean): void;
  /** Publish a state change (swipe offsets, part registration). */
  refresh(): void;
  /** Per-state cache: cleared on every refresh, so getters stay pure and stable. */
  memo<T>(key: string, build: () => T): T;
};

export type ToastParts = {
  getToastProps(id: ToastId): ElementProps;
  getTitleProps(id: ToastId): ElementProps;
  getDescriptionProps(id: ToastId): ElementProps;
  getActionProps(id: ToastId, options: { altText: string }): ElementProps;
  getCloseProps(id: ToastId, options?: { label?: string }): ElementProps;
  getProgressProps(id: ToastId): ElementProps;
};

type SwipeState = { phase: "move" | "cancel" | "end"; x: number; y: number };

const rootId = (id: ToastId): string => `notice-toast-${id}`;
const titleId = (id: ToastId): string => `notice-title-${id}`;
const descriptionId = (id: ToastId): string => `notice-description-${id}`;

const partSizes = new WeakMap<
  ToastParts,
  () => { refs: number; altTexts: number; swipes: number; trackers: number }
>();

const partDisposers = new WeakMap<ToastParts, () => void>();

export function disposeToastParts(parts: ToastParts): void {
  partDisposers.get(parts)?.();
}

/** Internal inspection helper for leak tests; not part of the public barrel. */
export function getToastPartsSizes(parts: ToastParts): {
  refs: number;
  altTexts: number;
  swipes: number;
  trackers: number;
} {
  const read = partSizes.get(parts);
  if (!read) {
    throw new Error("[notice-core] unknown ToastParts instance");
  }
  return read();
}

export function createToastParts(host: ToastPartsHost): ToastParts {
  const swipes = new Map<ToastId, SwipeState>();
  const trackers = new Map<
    ToastId,
    { key: string; tracker: SwipeTracker | undefined }
  >();
  const refs = new Map<string, (element: HTMLElement | null) => void>();
  const altTexts = new Map<ToastId, string>();

  /** One ref function per (kind, id), so frameworks never re-run it needlessly. */
  function ref(
    key: string,
    make: () => (element: HTMLElement | null) => void,
  ): (element: HTMLElement | null) => void {
    let existing = refs.get(key);
    if (!existing) {
      existing = make();
      refs.set(key, existing);
    }
    return existing;
  }

  function swipeActive(): boolean {
    for (const swipe of swipes.values()) {
      if (swipe.phase === "move") {
        return true;
      }
    }
    return false;
  }

  function trackerFor(id: ToastId): SwipeTracker | undefined {
    const { swipeDirection = "right", swipeThreshold = 50 } = host.options();
    const key = `${swipeDirection}:${swipeThreshold}`;
    const cached = trackers.get(id);
    if (cached?.key === key) {
      return cached.tracker;
    }
    const tracker = createSwipeTracker({
      direction: swipeDirection,
      threshold: swipeThreshold,
      element: () => host.element(id),
      onPhase(phase, delta) {
        swipes.set(id, {
          phase: phase === "start" ? "move" : phase,
          x: delta.x,
          y: delta.y,
        });
        host.setSwiping(swipeActive());
        host.refresh();
      },
      onCommit: () => host.dismiss(id, "swipe"),
    });
    trackers.set(id, { key, tracker });
    return tracker;
  }

  const common = (record: ToastRecord<unknown> | undefined) => ({
    [ATTR_STATE]: record?.state === "open" ? "open" : "closed",
    [ATTR_INTENT]: record?.intent,
  });

  const part = (
    record: ToastRecord<unknown> | undefined,
    name: string,
    extra: Record<string, string | undefined> = {},
  ): ElementProps["attrs"] => ({
    ...common(record),
    [ATTR_PART]: name,
    ...extra,
  });

  const parts: ToastParts = {
    getToastProps: (id) =>
      host.memo(`toast:${id}`, () => {
        const record = host.record(id);
        const layout = host.layout(id);
        if (!record || !layout) {
          return { attrs: { [ATTR_STATE]: "closed" } };
        }
        const swipe = swipes.get(id);
        const { swipeDirection = "right" } = host.options();
        const handlers = record.dismissible
          ? trackerFor(id)?.handlers
          : undefined;
        return {
          attrs: {
            ...common(record),
            [ATTR_TOAST]: "",
            id: rootId(id),
            tabindex: "0",
            "aria-labelledby": host.hasPart(id, "title")
              ? titleId(id)
              : undefined,
            "aria-describedby": host.hasPart(id, "description")
              ? descriptionId(id)
              : undefined,
            [ATTR_PAUSED]: boolAttr(host.paused()),
            [ATTR_EXPANDED]: boolAttr(host.expanded()),
            [ATTR_INDEX]: String(layout.index),
            [ATTR_FRONT]: boolAttr(layout.front),
            [ATTR_DISMISSIBLE]: boolAttr(record.dismissible),
            [ATTR_SWIPE]: swipe?.phase,
            [ATTR_SWIPE_DIRECTION]: swipeDirection,
          },
          style: {
            [VAR_INDEX]: String(layout.index),
            [VAR_COUNT]: String(layout.count),
            [VAR_HEIGHT]: px(layout.height),
            [VAR_OFFSET]: px(layout.offset),
            [VAR_SWIPE_X]: px(swipe?.x ?? 0),
            [VAR_SWIPE_Y]: px(swipe?.y ?? 0),
          },
          on: {
            keydown(event) {
              if (
                event.key === "Escape" &&
                record.dismissible &&
                !event.defaultPrevented &&
                !event.isComposing &&
                event.keyCode !== 229
              ) {
                host.dismiss(id, "escape");
              }
            },
            ...handlers,
          },
          ref: ref(`toast:${id}`, () => (element) => {
            host.registerToast(id, element);
            if (!element) {
              swipes.delete(id);
              trackers.delete(id);
              host.setSwiping(swipeActive());
              if (!host.record(id)) {
                refs.delete(`toast:${id}`);
                refs.delete(`title:${id}`);
                refs.delete(`description:${id}`);
                refs.delete(`action:${id}`);
                altTexts.delete(id);
              }
            }
          }),
        };
      }),

    getTitleProps: (id) =>
      host.memo(`title:${id}`, () => ({
        attrs: part(host.record(id), "title", { id: titleId(id) }),
        ref: ref(`title:${id}`, () => (element) => {
          host.registerPart(id, "title", element);
          if (!element && !host.record(id)) {
            refs.delete(`title:${id}`);
          }
        }),
      })),

    getDescriptionProps: (id) =>
      host.memo(`description:${id}`, () => ({
        attrs: part(host.record(id), "description", { id: descriptionId(id) }),
        ref: ref(`description:${id}`, () => (element) => {
          host.registerPart(id, "description", element);
          if (!element && !host.record(id)) {
            refs.delete(`description:${id}`);
          }
        }),
      })),

    getActionProps(id, { altText }) {
      if (!altText) {
        warnOnce(
          "toast-action-alt",
          "Toast Action needs a non-empty altText so screen readers can describe it.",
        );
      }
      altTexts.set(id, altText);
      return host.memo(`action:${id}`, () => {
        const record = host.record(id);
        return {
          attrs: part(record, "action", { type: "button" }),
          on: {
            click(event) {
              if (record?.action?.onClick) {
                record.action.onClick(event, record);
              }
              if (!event.defaultPrevented) {
                host.dismiss(id, "action");
              }
            },
          },
          ref: ref(`action:${id}`, () => (element) => {
            host.setActionAltText(id, element ? altTexts.get(id) : undefined);
            if (!element && !host.record(id)) {
              altTexts.delete(id);
              refs.delete(`action:${id}`);
            }
          }),
        };
      });
    },

    getCloseProps: (id, options) =>
      host.memo(`close:${id}:${options?.label ?? ""}`, () => {
        const record = host.record(id);
        const hidden = record?.dismissible === false;
        return {
          attrs: part(record, "close", {
            type: "button",
            "aria-label": options?.label ?? "Close notification",
            hidden: hidden ? "" : undefined,
            "aria-hidden": hidden ? "true" : undefined,
          }),
          on: {
            click(event) {
              if (!event.defaultPrevented) {
                host.dismiss(id, "close");
              }
            },
          },
        };
      }),

    getProgressProps: (id) =>
      host.memo(`progress:${id}`, () => {
        const record = host.record(id);
        const timing = host.timing(id);
        const timed = timing !== undefined && Number.isFinite(timing.duration);
        const style: Record<`--${string}`, string> = {};
        if (timing && timed) {
          style[VAR_DURATION] = ms(timing.duration);
          style[VAR_REMAINING] = ms(timing.remaining);
          style[VAR_PROGRESS] = ratio(timing.remaining / timing.duration);
        }
        return {
          attrs: {
            ...part(record, "progress", {
              "aria-hidden": "true",
              [ATTR_TIMER]: !timed
                ? "none"
                : timing.running
                  ? "running"
                  : "paused",
              [ATTR_PAUSED]: boolAttr(timed && host.paused()),
            }),
          },
          style,
        };
      }),
  };

  partSizes.set(parts, () => ({
    refs: refs.size,
    altTexts: altTexts.size,
    swipes: swipes.size,
    trackers: trackers.size,
  }));

  partDisposers.set(parts, () => {
    refs.clear();
    altTexts.clear();
    swipes.clear();
    trackers.clear();
  });

  return parts;
}
