/**
 * Small DOM helpers shared by the package test suites. Notice does no
 * positioning, so there are no geometry helpers here: only DOM reset and the
 * keyboard/pointer/focus dispatchers the controllers listen to.
 */

export function resetDom(): void {
  document.body.replaceChildren();
}

/** Dispatch a pointer-like event carrying the fields the gesture code reads. */
export function dispatchPointer(
  target: EventTarget,
  init: {
    type?: string;
    button?: number;
    pointerType?: string;
    clientX?: number;
    clientY?: number;
    pointerId?: number;
  } = {},
): Event {
  const event = new window.Event(init.type ?? "pointerdown", {
    bubbles: true,
    cancelable: true,
  });
  const fields: Record<string, unknown> = {
    button: init.button ?? 0,
    isPrimary: true,
    pointerType: init.pointerType ?? "mouse",
    clientX: init.clientX ?? 0,
    clientY: init.clientY ?? 0,
    pointerId: init.pointerId ?? 1,
  };
  for (const [key, value] of Object.entries(fields)) {
    Object.defineProperty(event, key, { configurable: true, value });
  }
  target.dispatchEvent(event);
  return event;
}

/** Dispatch a `keydown` carrying `key` and `code` (hotkeys match on `code`). */
export function dispatchKey(
  target: EventTarget,
  init: {
    key?: string;
    code?: string;
    shiftKey?: boolean;
    altKey?: boolean;
    ctrlKey?: boolean;
    metaKey?: boolean;
    repeat?: boolean;
    composing?: boolean;
  } = {},
): KeyboardEvent {
  const key = init.key ?? "Escape";
  const event = new window.KeyboardEvent("keydown", {
    key,
    code: init.code ?? (key === "Escape" ? "Escape" : `Key${key}`),
    shiftKey: init.shiftKey ?? false,
    altKey: init.altKey ?? false,
    ctrlKey: init.ctrlKey ?? false,
    metaKey: init.metaKey ?? false,
    repeat: init.repeat ?? false,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(event, "isComposing", {
    configurable: true,
    value: init.composing ?? false,
  });
  target.dispatchEvent(event);
  return event;
}

/** Dispatch Escape without a target argument (document is the usual target). */
export function dispatchEscape(target: EventTarget = document): Event {
  return dispatchKey(target);
}

export function dispatchFocusIn(target: EventTarget): FocusEvent {
  const event = new window.FocusEvent("focusin", { bubbles: true });
  target.dispatchEvent(event);
  return event;
}

export function dispatchFocusOut(
  target: EventTarget,
  relatedTarget: EventTarget | null = null,
): FocusEvent {
  const event = new window.FocusEvent("focusout", {
    bubbles: true,
    relatedTarget,
  });
  target.dispatchEvent(event);
  return event;
}

export type ListenerCounts = {
  adds: number;
  removes: number;
};

/**
 * Count document-level listener registrations so a teardown test can prove no
 * listener leaks. Call `restore()` in a `finally`.
 */
export function trackDocumentListeners(): {
  counts: ListenerCounts;
  restore(): void;
} {
  const doc = document as unknown as {
    addEventListener: (...args: unknown[]) => void;
    removeEventListener: (...args: unknown[]) => void;
  };
  const originalAdd = doc.addEventListener.bind(doc);
  const originalRemove = doc.removeEventListener.bind(doc);
  const counts: ListenerCounts = { adds: 0, removes: 0 };

  doc.addEventListener = (type, ...rest) => {
    if (type !== "DOMContentLoaded") {
      counts.adds += 1;
    }
    originalAdd(type, ...rest);
  };
  doc.removeEventListener = (type, ...rest) => {
    if (type !== "DOMContentLoaded") {
      counts.removes += 1;
    }
    originalRemove(type, ...rest);
  };

  return {
    counts,
    restore() {
      doc.addEventListener = originalAdd;
      doc.removeEventListener = originalRemove;
    },
  };
}
