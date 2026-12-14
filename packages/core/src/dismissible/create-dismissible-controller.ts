import { createId } from "../utils/id.js";
import { normalizeAnimationConfig } from "../animation/normalize.js";
import { runNoticeAnimation } from "../animation/run-animation.js";
import { announce } from "../announce/announcer.js";
import {
  ATTR_ALERT,
  ATTR_BANNER,
  ATTR_DISMISSIBLE,
  ATTR_INTENT,
  ATTR_PART,
  ATTR_PAUSED,
  ATTR_STATE,
  ATTR_TIMER,
  boolAttr,
  ms,
  ratio,
  VAR_DURATION,
  VAR_PROGRESS,
  VAR_REMAINING,
} from "../attributes/names.js";
import {
  type AnimationRunner,
  waitForExit,
} from "../presence/wait-for-exit.js";
import { createTimer } from "../timer/create-timer.js";
import type {
  DismissibleChangeReason,
  DismissibleOptions,
} from "../types/dismissible.js";
import {
  assertIntent,
  DEFAULT_INTENT,
  type NoticePoliteness,
  resolvePoliteness,
} from "../types/intent.js";
import type { ElementProps } from "../types/props.js";
import { nextFrame, ownerDocument, ownerWindow } from "../utils/dom.js";
import { assertDuration } from "../utils/duration.js";
import { createEmitter } from "../utils/emitter.js";

export type DismissibleState = Readonly<{
  /** Logical state. */
  open: boolean;
  /** True while open or exiting: adapters render while present. */
  present: boolean;
  paused: boolean;
  timer: "running" | "paused" | "none";
}>;

export type DismissibleDeps = {
  /** Speak a banner opening. Defaults to the page announcer. */
  announce?: (message: string, politeness: NoticePoliteness) => void;
  runAnimation?: AnimationRunner;
};

export type DismissibleController = {
  getState(): DismissibleState;
  subscribe(listener: () => void): () => void;
  setOptions(options: Partial<DismissibleOptions>): void;
  /** Reason "programmatic". Controlled: only calls `onOpenChange`. */
  open(): void;
  /** Default reason "programmatic". Controlled: only calls `onOpenChange`. */
  close(reason?: DismissibleChangeReason): void;
  getRootProps(): ElementProps;
  getTitleProps(): ElementProps;
  getDescriptionProps(): ElementProps;
  getActionProps(): ElementProps;
  getCloseProps(options?: { label?: string }): ElementProps;
  getProgressProps(): ElementProps;
  destroy(): void;
};

/**
 * One controller for Alert and Banner; `kind` only changes the root semantics.
 * Alerts rely on their live role. Banners are regions that announce themselves
 * when they open after mount.
 */
export function createDismissibleController(
  initial: DismissibleOptions,
  deps: DismissibleDeps = {},
): DismissibleController {
  let options: DismissibleOptions = { ...initial };
  const validate = (next: DismissibleOptions): void => {
    if (next.intent !== undefined) {
      assertIntent(next.intent);
    }
    if (next.duration !== undefined) {
      assertDuration(next.duration);
    }
  };
  validate(options);

  const emitter = createEmitter();
  // The page announcer takes `{ politeness }`; the dependency takes the bare value.
  const speak =
    deps.announce ??
    ((message: string, politeness: NoticePoliteness) =>
      announce(message, { politeness }));
  const runner: AnimationRunner = deps.runAnimation ?? runNoticeAnimation;
  const parts = new Map<string, HTMLElement>();
  let internalOpen = options.defaultOpen ?? true;
  let exiting = false;
  let exitToken = 0;
  let mounted = false;
  let closeRegistered = false;
  let rootEl: HTMLElement | null = null;
  let generatedId: string | undefined;
  let hovered = false;
  let focused = false;
  let hidden = false;
  let blurred = false;
  let detach: (() => void) | undefined;
  let destroyed = false;
  let cache: Map<string, ElementProps> = new Map();

  const isOpen = (): boolean => options.open ?? internalOpen;
  const timed = (): boolean =>
    options.duration !== undefined && Number.isFinite(options.duration);
  const idOf = (): string => {
    if (options.id !== undefined) {
      return options.id;
    }
    if (typeof document === "undefined") {
      return "notice-ssr-noop";
    }
    generatedId ??= createId(`notice-${options.kind}`);
    return generatedId;
  };
  const politeness = (): NoticePoliteness =>
    resolvePoliteness(options.intent ?? DEFAULT_INTENT, options.politeness);

  const timer = createTimer(() => close("timeout"));

  const paused = (): boolean =>
    (hovered && (options.pauseOnHover ?? true)) ||
    (focused && (options.pauseOnFocus ?? true)) ||
    ((hidden || blurred) && (options.pauseWhenHidden ?? true));

  /** Cached between changes: `useSyncExternalStore` needs a stable snapshot. */
  let state: DismissibleState | undefined;

  function refresh(): void {
    cache = new Map();
    state = undefined;
    emitter.emit();
  }

  /**
   * Make the countdown match open state, duration and pause state. It only runs
   * while a root is registered, so server rendering never starts a timer.
   */
  function syncTimer(restart: boolean): void {
    if (!rootEl || !isOpen() || !timed()) {
      timer.stop();
      return;
    }
    if (restart) {
      timer.start(options.duration as number);
    }
    if (paused()) {
      timer.pause();
    } else {
      timer.resume();
    }
  }

  function text(part: "title" | "description"): string {
    return parts.get(part)?.textContent?.trim() ?? "";
  }

  function announceOpening(): void {
    void nextFrame(rootEl ? ownerWindow(rootEl) : undefined).then(() => {
      const message = [
        text("title") || options.label || "",
        text("description"),
      ]
        .filter(Boolean)
        .join(". ");
      if (message && !destroyed) {
        speak(message, politeness());
      }
    });
  }

  function startExit(): void {
    exiting = true;
    const token = ++exitToken;
    void (async () => {
      await nextFrame(rootEl ? ownerWindow(rootEl) : undefined);
      if (rootEl && token === exitToken && !destroyed) {
        await waitForExit(
          rootEl,
          normalizeAnimationConfig(options.animation),
          runner,
          { slideFrom: "none" },
        );
      }
      if (token === exitToken && !destroyed) {
        exiting = false;
        refresh();
      }
    })();
  }

  /** React to a logical open/closed change, however it arrived. */
  function applyTransition(wasOpen: boolean): boolean {
    const nowOpen = isOpen();
    if (wasOpen === nowOpen) {
      return false;
    }
    exitToken += 1;
    exiting = false;
    syncTimer(nowOpen);
    if (nowOpen) {
      if (mounted && options.kind === "banner" && options.announce !== false) {
        announceOpening();
      }
    } else {
      startExit();
    }
    refresh();
    return true;
  }

  function request(next: boolean, reason: DismissibleChangeReason): void {
    if (destroyed || next === isOpen()) {
      return;
    }
    const wasOpen = isOpen();
    if (options.open === undefined) {
      internalOpen = next;
      applyTransition(wasOpen);
    }
    options.onOpenChange?.(next, reason);
  }

  function close(reason: DismissibleChangeReason = "programmatic"): void {
    request(false, reason);
  }

  // ── Pause listeners (only while timed and mounted) ─────────────────────

  function syncListeners(): void {
    detach?.();
    detach = undefined;
    if (!rootEl || !timed()) {
      return;
    }
    const doc = ownerDocument(rootEl);
    const view = ownerWindow(rootEl);
    const onVisibility = (): void => {
      hidden = doc.visibilityState === "hidden";
      syncTimer(false);
      refresh();
    };
    const onBlur = (): void => {
      blurred = true;
      syncTimer(false);
      refresh();
    };
    const onFocus = (): void => {
      blurred = false;
      syncTimer(false);
      refresh();
    };
    doc.addEventListener("visibilitychange", onVisibility);
    view.addEventListener("blur", onBlur);
    view.addEventListener("focus", onFocus);
    detach = () => {
      doc.removeEventListener("visibilitychange", onVisibility);
      view.removeEventListener("blur", onBlur);
      view.removeEventListener("focus", onFocus);
    };
    hidden = doc.visibilityState === "hidden";
  }

  // ── Props ──────────────────────────────────────────────────────────────

  /** Milliseconds left; the full duration until the countdown has started. */
  const left = (): number =>
    rootEl ? timer.remaining : (options.duration as number);

  const track = (): DismissibleState["timer"] =>
    !timed() || !isOpen() ? "none" : timer.running ? "running" : "paused";

  const onPointerEnter = (event: PointerEvent): void => {
    if (event.pointerType !== "touch") {
      hovered = true;
      if (timed()) {
        syncTimer(false);
        refresh();
      }
    }
  };
  const onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType !== "touch") {
      hovered = false;
      if (timed()) {
        syncTimer(false);
        refresh();
      }
    }
  };
  const onFocusIn = (): void => {
    focused = true;
    if (timed()) {
      syncTimer(false);
      refresh();
    }
  };
  const onFocusOut = (event: FocusEvent): void => {
    if (
      !event.relatedTarget ||
      !rootEl?.contains(event.relatedTarget as Node)
    ) {
      focused = false;
      if (timed()) {
        syncTimer(false);
        refresh();
      }
    }
  };
  const rootRef = (element: HTMLElement | null): void => {
    if (destroyed || element === rootEl) {
      return;
    }
    rootEl = element;
    if (element) {
      mounted = true;
    }
    syncListeners();
    syncTimer(true);
    if (timed()) {
      refresh();
    }
  };
  const partRef =
    (part: "title" | "description") =>
    (element: HTMLElement | null): void => {
      if ((parts.get(part) ?? null) === element) {
        return;
      }
      if (element) {
        parts.set(part, element);
      } else {
        parts.delete(part);
      }
      if (!destroyed) {
        refresh();
      }
    };
  const titleRef = partRef("title");
  const descriptionRef = partRef("description");
  const closeRef = (element: HTMLElement | null): void => {
    if (closeRegistered !== (element !== null)) {
      closeRegistered = element !== null;
      if (!destroyed) {
        refresh();
      }
    }
  };

  const base = (name?: string): Record<string, string | undefined> => ({
    [ATTR_STATE]: isOpen() ? "open" : "closed",
    [ATTR_INTENT]: options.intent ?? DEFAULT_INTENT,
    ...(name && { [ATTR_PART]: name }),
  });

  /** Cache per state version so getters are pure and stable between changes. */
  const memo = (key: string, build: () => ElementProps): ElementProps => {
    const hit = cache.get(key);
    if (hit) {
      return hit;
    }
    const built = build();
    cache.set(key, built);
    return built;
  };

  const controller: DismissibleController = {
    getState() {
      state ??= {
        open: isOpen(),
        present: isOpen() || exiting,
        paused: paused(),
        timer: track(),
      };
      return state;
    },
    subscribe: (listener) => emitter.subscribe(listener),
    setOptions(patch) {
      if (destroyed) {
        return;
      }
      const wasOpen = isOpen();
      const wasTimed = timed();
      const previousDuration = options.duration;
      const next = { ...options, ...patch };
      validate(next);
      options = next;
      if (options.duration !== previousDuration || wasTimed !== timed()) {
        syncListeners();
        syncTimer(true);
      }
      if (!applyTransition(wasOpen)) {
        refresh();
      }
    },
    open: () => request(true, "programmatic"),
    close,
    getRootProps: () =>
      memo("root", () => {
        const { kind, label } = options;
        const hasTitle = parts.has("title");
        const style: Record<`--${string}`, string> = {};
        if (timed() && isOpen() && options.duration !== undefined) {
          style[VAR_DURATION] = ms(options.duration);
          style[VAR_REMAINING] = ms(left());
        }
        return {
          attrs: {
            ...base(),
            [kind === "alert" ? ATTR_ALERT : ATTR_BANNER]: "",
            id: idOf(),
            role:
              kind === "banner"
                ? "region"
                : politeness() === "assertive"
                  ? "alert"
                  : "status",
            "aria-labelledby": hasTitle ? `${idOf()}-title` : undefined,
            "aria-label": kind === "banner" && !hasTitle ? label : undefined,
            "aria-describedby": parts.has("description")
              ? `${idOf()}-description`
              : undefined,
            [ATTR_DISMISSIBLE]: boolAttr(closeRegistered),
            [ATTR_PAUSED]: boolAttr(timed() && paused()),
            hidden: isOpen() || exiting ? undefined : "",
          },
          style,
          on: {
            pointerenter: onPointerEnter,
            pointerleave: onPointerLeave,
            focusin: onFocusIn,
            focusout: onFocusOut,
          },
          ref: rootRef,
        };
      }),
    getTitleProps: () =>
      memo("title", () => ({
        attrs: { ...base("title"), id: `${idOf()}-title` },
        ref: titleRef,
      })),
    getDescriptionProps: () =>
      memo("description", () => ({
        attrs: { ...base("description"), id: `${idOf()}-description` },
        ref: descriptionRef,
      })),
    // Unlike Toast.Action, this never closes the notice by itself.
    getActionProps: () =>
      memo("action", () => ({ attrs: { ...base("action"), type: "button" } })),
    getCloseProps: (closeOptions) =>
      memo(`close:${closeOptions?.label ?? ""}`, () => ({
        attrs: {
          ...base("close"),
          type: "button",
          "aria-label": closeOptions?.label ?? "Dismiss",
        },
        on: {
          click(event) {
            if (!event.defaultPrevented) {
              close("close");
            }
          },
        },
        ref: closeRef,
      })),
    getProgressProps: () =>
      memo("progress", () => {
        const duration = options.duration;
        const style: Record<`--${string}`, string> = {};
        if (duration !== undefined && timed() && isOpen()) {
          style[VAR_DURATION] = ms(duration);
          style[VAR_REMAINING] = ms(left());
          style[VAR_PROGRESS] = ratio(left() / duration);
        }
        return {
          attrs: {
            ...base("progress"),
            "aria-hidden": "true",
            [ATTR_TIMER]: track(),
            [ATTR_PAUSED]: boolAttr(timed() && isOpen() && paused()),
          },
          style,
        };
      }),
    destroy() {
      if (destroyed) {
        return;
      }
      destroyed = true;
      detach?.();
      detach = undefined;
      timer.stop();
      exitToken += 1;
      emitter.clear();
    },
  };

  return controller;
}
