import {
  createRegion as engineCreateRegion,
  type RegionHandle,
} from "@zealakit/ui-engine";
import { announce } from "../announce/announcer.js";
import { normalizeAnimationConfig } from "../animation/normalize.js";
import {
  runNoticeAnimation,
  type SlideFrom,
} from "../animation/run-animation.js";
import {
  ATTR_EMPTY,
  ATTR_EXPANDED,
  ATTR_PAUSED,
  ATTR_POSITION,
  ATTR_REGION,
  ATTR_LIST,
  ATTR_SWIPE_DIRECTION,
  VAR_COUNT,
  VAR_FRONT_HEIGHT,
  boolAttr,
  px,
} from "../attributes/names.js";
import {
  type AnimationRunner,
  waitForExit,
} from "../presence/wait-for-exit.js";
import { getDefaultToastStore } from "../store/default-store.js";
import type { NoticePoliteness } from "../types/intent.js";
import type { ElementProps } from "../types/props.js";
import type { ToastRegionOptions } from "../types/region.js";
import type {
  PauseSource,
  ToastStore,
  ToastStoreSnapshot,
} from "../types/store.js";
import type { ToastDismissReason, ToastId } from "../types/toast.js";
import { nextFrame, ownerDocument, ownerWindow } from "../utils/dom.js";
import { createEmitter } from "../utils/emitter.js";
import {
  createToastParts,
  disposeToastParts,
  type ToastParts,
} from "../toast/toast-parts.js";
import { pickFocusTarget } from "./focus.js";
import {
  hasModifier,
  hotkeyLabel,
  isEditable,
  matchesHotkey,
} from "./hotkey.js";
import { addDocumentHotkey } from "./hotkey-listener.js";
import {
  computeLayouts,
  createHeightObserver,
  type ToastLayout,
} from "./measure.js";

export type ToastRegionState = Readonly<{
  snapshot: ToastStoreSnapshot<unknown>;
  expanded: boolean;
  heights: ReadonlyMap<ToastId, number>;
}>;

/** Collaborators supplied by the toast-part layer (plan 03-2). */
export type RegionDeps = {
  /** Speak `message`. Defaults to the page announcer. */
  announce?: (message: string, politeness: NoticePoliteness) => void;
  /** Built-in enter/exit animation (defaults to the Core runner), used only when `animation` is enabled. */
  runAnimation?: AnimationRunner;
};

export type ToastRegionController = ToastParts & {
  getState(): ToastRegionState;
  subscribe(listener: () => void): () => void;
  /** Shallow merge. Changing `store` re-connects. */
  setOptions(options: ToastRegionOptions): void;
  getRegionProps(): ElementProps;
  getListProps(): ElementProps;
  dismiss(id: ToastId, reason?: ToastDismissReason): void;
  /** Layout of an open or closing toast, or undefined for an unknown id. */
  getToastLayout(id: ToastId): ToastLayout | undefined;
  /** Register a toast root: enables measurement, presence, focus and announcement. */
  registerToast(id: ToastId, element: HTMLElement | null): void;
  /** Register a Title/Description so the announcement can read its text. */
  registerPart(
    id: ToastId,
    part: "title" | "description",
    element: HTMLElement | null,
  ): void;
  /** The Action's `altText`, appended to the announcement. */
  setActionAltText(id: ToastId, altText: string | undefined): void;
  destroy(): void;
};

export function createRegionController(
  initialOptions: ToastRegionOptions = {},
  deps: RegionDeps = {},
): ToastRegionController {
  let options: ToastRegionOptions = { ...initialOptions };
  const emitter = createEmitter();
  const toastEls = new Map<ToastId, HTMLElement>();
  const idByEl = new Map<Element, ToastId>();
  const partEls = new Map<string, HTMLElement>();
  const altTexts = new Map<ToastId, string>();
  const heights = new Map<ToastId, number>();
  const exiting = new Map<ToastId, (removeImmediately?: boolean) => void>();
  const announced = new Map<ToastId, number>();
  const held = new Set<PauseSource>();

  let regionEl: HTMLElement | null = null;
  let listEl: HTMLElement | null = null;
  let store: ToastStore<unknown> | undefined;
  let detach: (() => void) | undefined;
  let engineRegion: RegionHandle | undefined;
  let returnFocus: HTMLElement | null = null;
  let previous: ToastStoreSnapshot<unknown> | undefined;
  let hovered = false;
  let focused = false;
  let hidden = false;
  let blurred = false;
  let swiping = false;
  let destroyed = false;
  let emits = 0;
  let scheduled = false;
  let state: ToastRegionState | undefined;
  let layouts: Map<ToastId, ToastLayout> | undefined;
  let regionProps: ElementProps | undefined;
  const memo = new Map<string, unknown>();
  // The page announcer takes `{ politeness }`; the dependency takes the bare value.
  const speak =
    deps.announce ??
    ((message: string, politeness: NoticePoliteness) =>
      announce(message, { politeness }));
  const runner: AnimationRunner = deps.runAnimation ?? runNoticeAnimation;

  const heightObserver = createHeightObserver((element, height) => {
    const id = idByEl.get(element);
    if (id !== undefined && heights.get(id) !== height) {
      heights.set(id, height);
      scheduleRefresh();
    }
  });

  const label = (): string => options.label ?? "Notifications";
  const hotkey = (): readonly string[] => options.hotkey ?? ["F8"];
  const gap = (): number => options.gap ?? 8;
  const win = (): Window | undefined =>
    regionEl ? ownerWindow(regionEl) : undefined;

  // ── State ──────────────────────────────────────────────────────────────

  function currentSnapshot(): ToastStoreSnapshot<unknown> {
    return store
      ? store.getSnapshot()
      : (options.store ?? getDefaultToastStore()).getServerSnapshot();
  }

  function getState(): ToastRegionState {
    state ??= {
      snapshot: currentSnapshot(),
      expanded: options.expanded ?? (hovered || focused),
      heights: new Map(heights),
    };
    return state;
  }

  function getLayouts(): Map<ToastId, ToastLayout> {
    layouts ??= computeLayouts(
      getState().snapshot.toasts.map((toast) => toast.id),
      getState().heights,
      gap(),
    );
    return layouts;
  }

  function refresh(): void {
    state = undefined;
    layouts = undefined;
    regionProps = undefined;
    memo.clear();
    emitter.emit();
  }

  /** Height changes batch to one emit per frame (a microtask without rAF). */
  function scheduleRefresh(): void {
    if (scheduled) {
      return;
    }
    scheduled = true;
    const run = (): void => {
      scheduled = false;
      if (!destroyed) {
        refresh();
      }
    };
    const target = win();
    if (target && typeof target.requestAnimationFrame === "function") {
      target.requestAnimationFrame(run);
    } else {
      queueMicrotask(run);
    }
  }

  // ── Pause sources ──────────────────────────────────────────────────────

  function sync(source: PauseSource, want: boolean): void {
    if (!store) {
      return;
    }
    if (want && !held.has(source)) {
      held.add(source);
      store.pause(source);
    } else if (!want && held.has(source)) {
      held.delete(source);
      store.resume(source);
    }
  }

  function syncHolds(): void {
    const whenHidden = options.pauseWhenHidden ?? true;
    sync("hover", hovered && (options.pauseOnHover ?? true));
    sync("focus", focused && (options.pauseOnFocus ?? true));
    sync("hidden", hidden && whenHidden);
    sync("blur", blurred && whenHidden);
    sync("swipe", swiping);
  }

  /** Re-apply pause sources and publish, without double-emitting. */
  function update(): void {
    const before = emits;
    syncHolds();
    if (emits === before) {
      refresh();
    }
  }

  // ── Focus ──────────────────────────────────────────────────────────────

  function restoreFocus(doc: Document): void {
    const target = returnFocus;
    returnFocus = null;
    if (target?.isConnected) {
      target.focus();
    } else {
      (doc.activeElement as HTMLElement | null)?.blur?.();
    }
  }

  /** Keep focus somewhere sensible when the focused toast (or the last toast) leaves. */
  function moveFocus(
    before: ToastStoreSnapshot<unknown>,
    after: ToastStoreSnapshot<unknown>,
  ): void {
    if (!regionEl) {
      return;
    }
    const doc = ownerDocument(regionEl);
    const active = doc.activeElement;
    if (!regionEl.contains(active)) {
      return;
    }
    const open = new Set(
      after.toasts.filter((t) => t.state === "open").map((t) => t.id),
    );
    const focusedId = [...toastEls].find(([, el]) => el.contains(active))?.[0];
    if (focusedId !== undefined && !open.has(focusedId)) {
      const next = pickFocusTarget(
        before.toasts.map((t) => t.id),
        focusedId,
        open,
      );
      if (next !== undefined) {
        toastEls.get(next)?.focus();
      } else {
        restoreFocus(doc);
      }
    } else if (
      open.size === 0 &&
      before.toasts.some((t) => t.state === "open")
    ) {
      restoreFocus(doc);
    }
  }

  // ── Presence ───────────────────────────────────────────────────────────

  const edge = (): SlideFrom =>
    (options.position ?? "bottom-right").startsWith("top") ? "top" : "bottom";

  /** Where an exiting toast slides to: the swipe direction, else its screen edge. */
  function exitSlide(id: ToastId, owner: ToastStore<unknown>): SlideFrom {
    const { swipeDirection = "right" } = options;
    if (owner.get(id)?.dismissReason !== "swipe" || swipeDirection === "none") {
      return edge();
    }
    return swipeDirection === "up"
      ? "top"
      : swipeDirection === "down"
        ? "bottom"
        : swipeDirection;
  }

  function startExit(id: ToastId, owner: ToastStore<unknown>): void {
    exiting.get(id)?.(false);
    let cancelled = false;
    let abort: (removeImmediately?: boolean) => void = () => {};
    const aborted = new Promise<void>((resolve) => {
      abort = (removeImmediately = true) => {
        if (!removeImmediately) {
          cancelled = true;
        }
        resolve();
      };
    });
    exiting.set(id, abort);
    void (async () => {
      await nextFrame(win());
      const element = toastEls.get(id);
      if (element && !destroyed && !cancelled) {
        await Promise.race([
          waitForExit(
            element,
            normalizeAnimationConfig(options.animation),
            runner,
            { slideFrom: exitSlide(id, owner) },
          ),
          aborted,
        ]);
      }
      if (exiting.get(id) === abort) {
        exiting.delete(id);
      }
      if (!cancelled && !destroyed && owner.get(id)?.state === "closing") {
        owner.remove(id);
      }
    })();
  }

  // ── Announcement ───────────────────────────────────────────────────────

  function partText(id: ToastId, part: "title" | "description"): string {
    const element = partEls.get(`${part}:${id}`);
    if (element) {
      return element.textContent?.trim() ?? "";
    }
    const value = store?.get(id)?.[part];
    return typeof value === "string" ? value.trim() : "";
  }

  function maybeAnnounce(id: ToastId): void {
    const record = store?.get(id);
    if (
      record?.state !== "open" ||
      !toastEls.has(id) ||
      announced.get(id) === record.revision
    ) {
      return;
    }
    announced.set(id, record.revision);
    void nextFrame(win()).then(() => {
      const current = store?.get(id);
      const text = [
        partText(id, "title"),
        partText(id, "description"),
        current?.action ? (altTexts.get(id) ?? current.action.altText) : "",
      ]
        .filter(Boolean)
        .join(". ");
      if (current && text) {
        speak(text, current.politeness);
      }
    });
  }

  // ── Store connection ───────────────────────────────────────────────────

  function onStore(): void {
    const owner = store;
    if (!owner) {
      return;
    }
    emits += 1;
    const snapshot = owner.getSnapshot();
    if (previous) {
      moveFocus(previous, snapshot);
    }
    previous = snapshot;
    const ids = new Set(snapshot.toasts.map((toast) => toast.id));
    for (const id of announced.keys()) {
      if (!ids.has(id)) {
        announced.delete(id);
      }
    }
    refresh();
    for (const toast of snapshot.toasts) {
      if (toast.state === "closing") {
        if (!exiting.has(toast.id)) {
          startExit(toast.id, owner);
        }
      } else {
        const abortExit = exiting.get(toast.id);
        if (abortExit) {
          abortExit(false);
          exiting.delete(toast.id);
        }
        maybeAnnounce(toast.id);
      }
    }
  }

  /**
   * The F8 jump key. Returns whether it handled the key so the shared
   * per-document listener can stop at the first region that did.
   */
  function onKeydown(event: KeyboardEvent): boolean {
    const keys = hotkey();
    if (
      event.repeat ||
      !regionEl ||
      !matchesHotkey(event, keys) ||
      (!hasModifier(keys) && isEditable(event.target))
    ) {
      return false;
    }
    const active = ownerDocument(regionEl).activeElement as HTMLElement | null;
    if (!regionEl.contains(active)) {
      returnFocus = active;
    }
    (listEl ?? regionEl).focus();
    event.preventDefault();
    return true;
  }

  function connect(): void {
    if (store || destroyed || !regionEl) {
      return;
    }
    const element = regionEl;
    const doc = ownerDocument(element);
    const view = ownerWindow(element);
    const owner = options.store ?? getDefaultToastStore();
    store = owner;
    const disconnectStore = owner.connect();
    const unsubscribe = owner.subscribe(onStore);

    const onVisibility = (): void => {
      hidden = doc.visibilityState === "hidden";
      update();
    };
    const onBlur = (): void => {
      blurred = true;
      update();
    };
    const onFocus = (): void => {
      blurred = false;
      update();
    };
    const detachHotkey = addDocumentHotkey(
      doc,
      onKeydown,
      () => getState().snapshot.toasts.length > 0,
    );
    // §14: the toast list joins the page's F6 cycle and is visible to
    // `getOwningRegion`, so other packages' shortcuts can see who owns a key.
    engineRegion = engineCreateRegion({ element, label: label() });
    doc.addEventListener("visibilitychange", onVisibility);
    view.addEventListener("blur", onBlur);
    view.addEventListener("focus", onFocus);
    detach = () => {
      detachHotkey();
      engineRegion?.release();
      engineRegion = undefined;
      doc.removeEventListener("visibilitychange", onVisibility);
      view.removeEventListener("blur", onBlur);
      view.removeEventListener("focus", onFocus);
      unsubscribe();
      disconnectStore();
    };

    hidden = doc.visibilityState === "hidden";
    previous = owner.getSnapshot();
    syncHolds();
    onStore();
  }

  function disconnect(): void {
    if (!store) {
      return;
    }
    hovered = false;
    focused = false;
    hidden = false;
    blurred = false;
    swiping = false;
    syncHolds();
    held.clear();
    detach?.();
    detach = undefined;
    for (const abort of exiting.values()) {
      abort();
    }
    store = undefined;
    previous = undefined;
    announced.clear();
    refresh();
  }

  // ── Props ──────────────────────────────────────────────────────────────

  const onPointerEnter = (event: PointerEvent): void => {
    if (event.pointerType !== "touch") {
      hovered = true;
      update();
    }
  };
  const onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType !== "touch") {
      hovered = false;
      update();
    }
  };
  const onFocusIn = (): void => {
    focused = true;
    update();
  };
  const onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget as Node | null;
    if (next && regionEl?.contains(next)) {
      return;
    }
    focused = false;
    returnFocus = null;
    update();
  };
  const regionRef = (element: HTMLElement | null): void => {
    if (destroyed || element === regionEl) {
      return;
    }
    disconnect();
    regionEl = element;
    connect();
  };
  const listRef = (element: HTMLElement | null): void => {
    listEl = element;
  };

  function getRegionProps(): ElementProps {
    regionProps ??= (() => {
      const { snapshot, expanded } = getState();
      const keys = hotkey();
      const front = snapshot.toasts.at(-1);
      return {
        attrs: {
          role: "region",
          "aria-label":
            keys.length > 0 ? `${label()} (${hotkeyLabel(keys)})` : label(),
          tabindex: "-1",
          [ATTR_REGION]: "",
          [ATTR_POSITION]: options.position ?? "bottom-right",
          [ATTR_SWIPE_DIRECTION]: options.swipeDirection ?? "right",
          [ATTR_EXPANDED]: boolAttr(expanded),
          [ATTR_PAUSED]: boolAttr(snapshot.paused),
          [ATTR_EMPTY]: boolAttr(snapshot.toasts.length === 0),
        },
        style: {
          [VAR_COUNT]: String(snapshot.toasts.length),
          [VAR_FRONT_HEIGHT]: px(
            front ? (getLayouts().get(front.id)?.height ?? 0) : 0,
          ),
        },
        on: {
          pointerenter: onPointerEnter,
          pointerleave: onPointerLeave,
          focusin: onFocusIn,
          focusout: onFocusOut,
        },
        ref: regionRef,
      };
    })();
    return regionProps;
  }

  const listProps: ElementProps = {
    attrs: { tabindex: "-1", [ATTR_LIST]: "" },
    ref: listRef,
  };

  const controller: Omit<ToastRegionController, keyof ToastParts> = {
    getState,
    subscribe: (listener) => emitter.subscribe(listener),
    setOptions(patch) {
      if (destroyed) {
        return;
      }
      const storeChanged = "store" in patch && patch.store !== options.store;
      options = { ...options, ...patch };
      if (storeChanged && store) {
        disconnect();
        connect();
      } else {
        update();
      }
    },
    getRegionProps,
    getListProps: () => listProps,
    dismiss(id, reason = "programmatic") {
      store?.dismiss(id, reason);
    },
    getToastLayout: (id) => getLayouts().get(id),
    registerToast(id, element) {
      const old = toastEls.get(id);
      if (old === element || (!old && !element)) {
        return;
      }
      if (old) {
        heightObserver.unobserve(old);
        idByEl.delete(old);
        toastEls.delete(id);
      }
      if (element) {
        toastEls.set(id, element);
        idByEl.set(element, id);
        heightObserver.observe(element);
        const config = normalizeAnimationConfig(options.animation);
        if (config.enabled) {
          void runner(element, "enter", config, { slideFrom: edge() });
        }
        maybeAnnounce(id);
      } else {
        heights.delete(id);
        exiting.get(id)?.();
        scheduleRefresh();
      }
    },
    registerPart(id, part, element) {
      const key = `${part}:${id}`;
      if ((partEls.get(key) ?? null) === element) {
        return;
      }
      if (element) {
        partEls.set(key, element);
      } else {
        partEls.delete(key);
      }
      // The root's aria-labelledby / aria-describedby depend on registration.
      if (!destroyed) {
        refresh();
      }
    },
    setActionAltText(id, altText) {
      if (altText === undefined) {
        altTexts.delete(id);
      } else {
        altTexts.set(id, altText);
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      disconnect();
      destroyed = true;
      heightObserver.disconnect();
      emitter.clear();
      for (const abortExit of exiting.values()) {
        abortExit(false);
      }
      exiting.clear();
      disposeToastParts(parts);
      toastEls.clear();
      idByEl.clear();
      partEls.clear();
      altTexts.clear();
    },
  };

  const parts = createToastParts({
    options: () => options,
    paused: () => getState().snapshot.paused,
    expanded: () => getState().expanded,
    record: (id) => {
      const r = store?.get(id);
      return r?.state === "queued" ? undefined : r;
    },
    layout: (id) => getLayouts().get(id),
    element: (id) => toastEls.get(id),
    timing: (id) => store?.getTiming(id),
    hasPart: (id, part) => partEls.has(`${part}:${id}`),
    registerToast: controller.registerToast,
    registerPart: controller.registerPart,
    setActionAltText: controller.setActionAltText,
    dismiss: controller.dismiss,
    setSwiping(active) {
      if (swiping !== active) {
        swiping = active;
        update();
      }
    },
    refresh,
    memo<T>(key: string, build: () => T): T {
      if (!memo.has(key)) {
        memo.set(key, build());
      }
      return memo.get(key) as T;
    },
  });

  return { ...controller, ...parts };
}
