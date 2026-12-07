import { createId } from "../utils/id.js";
import type {
  PauseSource,
  ToastStore,
  ToastStoreOptions,
  ToastStoreSnapshot,
} from "../types/store.js";
import type {
  ToastDismissReason,
  ToastId,
  ToastOptions,
  ToastRecord,
  ToastUpdate,
} from "../types/toast.js";
import {
  assertIntent,
  DEFAULT_INTENT,
  resolvePoliteness,
} from "../types/intent.js";
import { createTimer } from "../timer/create-timer.js";
import { assertDuration } from "../utils/duration.js";
import { createEmitter, rethrow } from "../utils/emitter.js";
import { warnOnce } from "../utils/warn.js";
import {
  countOpen,
  countWithState,
  type Entries,
  firstWithState,
  type InternalEntry,
  promoteQueued,
} from "./queue.js";
import { buildSnapshot, SERVER_SNAPSHOT } from "./snapshot.js";

export const DEFAULT_TOAST_LIMIT = 3;
export const DEFAULT_TOAST_DURATION = 5000;
export const DEFAULT_MAX_QUEUE = 100;
const DEFAULT_MAX_CLOSING = 6;

type ResolvedOptions = Readonly<Required<ToastStoreOptions>>;

/** Reasons a user gesture produces; ignored for `dismissible: false` toasts. */
const USER_REASONS: ReadonlySet<ToastDismissReason> = new Set([
  "close",
  "escape",
  "swipe",
]);

const noop = (): void => {};

function resolveOptions(
  current: ResolvedOptions,
  patch: ToastStoreOptions,
): ResolvedOptions {
  const next = { ...current };
  if (patch.limit !== undefined) {
    if (!Number.isInteger(patch.limit) || patch.limit < 1) {
      throw new RangeError("[notice-core] limit must be an integer ≥ 1.");
    }
    next.limit = patch.limit;
  }
  if (patch.duration !== undefined) {
    assertDuration(patch.duration);
    next.duration = patch.duration;
  }
  if (patch.overflow !== undefined) {
    if (patch.overflow !== "queue" && patch.overflow !== "dismiss-oldest") {
      throw new TypeError("[notice-core] bad overflow.");
    }
    next.overflow = patch.overflow;
  }
  if (patch.maxQueue !== undefined) {
    if (
      patch.maxQueue !== Number.POSITIVE_INFINITY &&
      (!Number.isInteger(patch.maxQueue) || patch.maxQueue < 0)
    ) {
      throw new RangeError(
        "[notice-core] maxQueue must be an integer ≥ 0 or Infinity.",
      );
    }
    next.maxQueue = patch.maxQueue;
  }
  return Object.freeze(next);
}

function closedRecord<T>(
  record: ToastRecord<T>,
  reason: ToastDismissReason,
): ToastRecord<T> {
  return {
    ...record,
    state: "closing",
    dismissReason: reason,
    updatedAt: Date.now(),
  };
}

/**
 * Create an isolated toast queue. Framework-free, DOM-free and synchronous, so
 * it is safe in Node (SSR, workers, tests). Each open toast owns a timer that
 * only runs while a region is connected and no pause source is active.
 */
export function createToastStore<TContent = unknown>(
  initialOptions?: ToastStoreOptions,
): ToastStore<TContent> {
  type Entry = InternalEntry<TContent>;
  type Rec = ToastRecord<TContent>;

  let options = resolveOptions(
    {
      limit: DEFAULT_TOAST_LIMIT,
      overflow: "queue",
      duration: DEFAULT_TOAST_DURATION,
      maxQueue: DEFAULT_MAX_QUEUE,
    },
    initialOptions ?? {},
  );
  const entries: Entries<TContent> = new Map();
  const emitter = createEmitter();
  const callbacks: Array<() => void> = [];
  let snapshot = SERVER_SNAPSHOT as unknown as ToastStoreSnapshot<TContent>;
  let depth = 0;
  let changed = false;
  let flushing = false;
  let connections = 0;
  const pauses = new Set<PauseSource>();
  let destroyed = false;

  function drainCallbacks(): void {
    let callback = callbacks.shift();
    while (callback) {
      try {
        callback();
      } catch (error) {
        rethrow(error);
      }
      callback = callbacks.shift();
    }
  }

  /**
   * Publish pending changes. A mutation made by a listener while we are
   * emitting only sets `changed`; the loop emits it after the current round,
   * so every listener always sees a consistent snapshot.
   */
  function settle(): void {
    if (!flushing) {
      flushing = true;
      try {
        while (changed) {
          changed = false;
          snapshot = buildSnapshot(entries, pauses.size > 0);
          emitter.emit();
        }
      } finally {
        flushing = false;
      }
    }
    drainCallbacks();
  }

  /** Every public mutation runs in a batch: exactly one emit per call. */
  function batch<R>(run: () => R): R {
    depth += 1;
    try {
      return run();
    } finally {
      depth -= 1;
      if (depth === 0) {
        settle();
      }
    }
  }

  /** Queue `onDismiss` to run after the emit; it can only ever fire once. */
  function fireDismiss(
    entry: Entry,
    record: Rec,
    reason: ToastDismissReason,
  ): void {
    const callback = entry.onDismiss;
    if (callback) {
      entry.onDismiss = undefined;
      callbacks.push(() => callback(record, reason));
    }
  }

  const shouldRun = (): boolean => connections > 0 && pauses.size === 0;

  /** Start an open toast's countdown from its full duration (held if not running). */
  function arm(entry: Entry): void {
    entry.timer.start(entry.record.duration);
    if (!shouldRun()) {
      entry.timer.pause();
    }
  }

  /** Make every open timer match the current connection and pause state. */
  function syncTimers(): void {
    for (const entry of entries.values()) {
      if (entry.record.state === "open") {
        if (shouldRun()) {
          entry.timer.resume();
        } else {
          entry.timer.pause();
        }
      }
    }
  }

  function promote(): void {
    const promoted = promoteQueued(entries, options.limit);
    for (const entry of promoted) {
      arm(entry);
    }
    if (promoted.length > 0) {
      changed = true;
    }
  }

  function canDismiss(entry: Entry, reason: ToastDismissReason): boolean {
    return (
      entry.record.state !== "closing" &&
      (entry.record.dismissible || !USER_REASONS.has(reason))
    );
  }

  /** Cap concurrent exiting DOM entries so bursts cannot flood the DOM. */
  function trimClosing(): void {
    const cap = Math.max(options.limit * 2, DEFAULT_MAX_CLOSING);
    let closing = countWithState(entries, "closing");
    while (closing > cap) {
      const oldest = firstWithState(entries, "closing");
      if (!oldest) {
        break;
      }
      entries.delete(oldest.record.id);
      closing -= 1;
      changed = true;
    }
  }

  /** Close one entry. Never promotes; callers promote once afterwards. */
  function close(entry: Entry, reason: ToastDismissReason): void {
    const record = closedRecord(entry.record, reason);
    entry.timer.stop();
    fireDismiss(entry, record, reason);
    // Nothing can play an exit for queued toasts or when no region is connected.
    if (entry.record.state === "queued" || connections === 0) {
      entries.delete(record.id);
    } else {
      entry.record = record;
      trimClosing();
    }
    changed = true;
  }

  function update(id: ToastId, patch: ToastUpdate<TContent>): boolean {
    const entry = destroyed ? undefined : entries.get(id);
    if (!entry || entry.record.state === "closing") {
      return false;
    }
    if (patch.intent !== undefined) {
      assertIntent(patch.intent);
    }
    if (patch.duration !== undefined) {
      assertDuration(patch.duration);
    }

    const prev = entry.record;
    const intent = patch.intent ?? prev.intent;
    // An explicit `undefined` clears these only when the key is present.
    const title = "title" in patch ? patch.title : prev.title;
    const description =
      "description" in patch ? patch.description : prev.description;
    const action = "action" in patch ? patch.action : prev.action;
    const meta = "meta" in patch ? patch.meta : prev.meta;
    const contentChanged =
      intent !== prev.intent ||
      title !== prev.title ||
      description !== prev.description ||
      action !== prev.action;

    if (patch.politeness !== undefined) {
      entry.explicitPoliteness = true;
    }
    if (patch.onDismiss !== undefined) {
      entry.onDismiss = patch.onDismiss;
    }

    batch(() => {
      const next: Rec = {
        ...prev,
        intent,
        title,
        description,
        action,
        meta,
        dismissible: patch.dismissible ?? prev.dismissible,
        duration:
          patch.duration ??
          (prev.intent === "loading" && intent !== "loading"
            ? options.duration
            : prev.duration),
        politeness:
          patch.politeness ??
          (entry.explicitPoliteness
            ? prev.politeness
            : resolvePoliteness(intent)),
        updatedAt: Date.now(),
        revision: contentChanged ? prev.revision + 1 : prev.revision,
      };
      entry.record = next;
      if (
        next.state === "open" &&
        (next.duration !== prev.duration || next.intent !== prev.intent)
      ) {
        arm(entry);
      }
      changed = true;
    });
    return true;
  }

  function add(input: ToastOptions<TContent>): ToastId {
    if (destroyed) {
      throw new Error("[notice-core] store destroyed");
    }
    if (input.intent !== undefined) {
      assertIntent(input.intent);
    }
    if (input.duration !== undefined) {
      assertDuration(input.duration);
    }

    return batch(() => {
      const { id: givenId, ...patch } = input;
      if (givenId !== undefined) {
        const existing = entries.get(givenId);
        if (existing) {
          if (existing.record.state !== "closing") {
            update(givenId, patch);
            return givenId;
          }
          // Re-adding over a closing id: drop the exit and start fresh.
          entries.delete(givenId);
          changed = true;
        }
      }

      if (options.overflow === "dismiss-oldest") {
        while (countOpen(entries) >= options.limit) {
          const oldest = firstWithState(entries, "open");
          if (!oldest) {
            break;
          }
          close(oldest, "limit");
        }
      }

      const id = givenId ?? createId("notice-toast");
      const open = countOpen(entries) < options.limit;
      if (!open && options.overflow === "queue") {
        if (options.maxQueue === 0) {
          return id;
        }
        let queued = countWithState(entries, "queued");
        while (queued >= options.maxQueue) {
          const oldest = firstWithState(entries, "queued");
          if (!oldest) {
            break;
          }
          close(oldest, "limit");
          queued -= 1;
        }
      }
      const intent = input.intent ?? DEFAULT_INTENT;
      const now = Date.now();
      const entry: Entry = {
        timer: createTimer(() => dismiss(id, "timeout")),
        record: {
          id,
          state: open ? "open" : "queued",
          intent,
          title: input.title,
          description: input.description,
          action: input.action,
          duration:
            input.duration ??
            (intent === "loading"
              ? Number.POSITIVE_INFINITY
              : options.duration),
          dismissible: input.dismissible ?? true,
          politeness: resolvePoliteness(intent, input.politeness),
          meta: input.meta,
          createdAt: now,
          updatedAt: now,
          revision: 0,
          dismissReason: undefined,
        },
        onDismiss: input.onDismiss,
        explicitPoliteness: input.politeness !== undefined,
      };
      entries.set(id, entry);
      if (entry.record.state === "open") {
        arm(entry);
      }
      changed = true;
      return id;
    });
  }

  function dismiss(
    id?: ToastId,
    reason: ToastDismissReason = "programmatic",
  ): void {
    if (destroyed) {
      return;
    }
    batch(() => {
      const targets =
        id === undefined
          ? [...entries.values()]
          : [entries.get(id)].filter((entry) => entry !== undefined);
      for (const entry of targets) {
        if (canDismiss(entry, reason)) {
          close(entry, reason);
        }
      }
      promote();
    });
  }

  function remove(id: ToastId): void {
    const entry = destroyed ? undefined : entries.get(id);
    if (!entry) {
      return;
    }
    batch(() => {
      entry.timer.stop();
      if (entry.record.state !== "closing") {
        // A toast removed without an exit still reports its dismissal (once).
        fireDismiss(
          entry,
          closedRecord(entry.record, "programmatic"),
          "programmatic",
        );
      }
      entries.delete(id);
      changed = true;
      promote();
    });
  }

  function clear(): void {
    if (destroyed || entries.size === 0) {
      return;
    }
    batch(() => {
      for (const entry of entries.values()) {
        entry.timer.stop();
        if (entry.record.state !== "closing") {
          fireDismiss(
            entry,
            closedRecord(entry.record, "programmatic"),
            "programmatic",
          );
        }
      }
      entries.clear();
      changed = true;
    });
  }

  return {
    add,
    update,
    dismiss,
    remove,
    clear,
    get: (id) => entries.get(id)?.record,
    getTiming(id) {
      const entry = entries.get(id);
      if (!entry) {
        return undefined;
      }
      const { duration, state } = entry.record;
      return state === "open"
        ? {
            duration,
            remaining: entry.timer.remaining,
            running: entry.timer.running,
          }
        : { duration, remaining: duration, running: false };
    },
    getSnapshot: () => snapshot,
    getServerSnapshot: () =>
      SERVER_SNAPSHOT as unknown as ToastStoreSnapshot<TContent>,
    subscribe: (listener) => (destroyed ? noop : emitter.subscribe(listener)),
    configure(patch) {
      if (destroyed) {
        return;
      }
      // Lowering `limit` never closes open toasts; raising it promotes now.
      options = resolveOptions(options, patch);
      batch(promote);
    },
    getOptions: () => options,
    connect() {
      if (destroyed) {
        return noop;
      }
      connections += 1;
      if (connections === 1) {
        syncTimers();
      }
      if (connections > 1) {
        warnOnce(
          "multi-region",
          "Two ToastRegions are connected to the same store; each toast will render twice. Pass a separate store to each region.",
        );
      }
      let connected = true;
      return () => {
        if (!connected) {
          return;
        }
        connected = false;
        connections -= 1;
        if (connections === 0) {
          syncTimers();
          // No region is left to finish an exit, so drop closing toasts.
          batch(() => {
            for (const [id, entry] of entries) {
              if (entry.record.state === "closing") {
                entries.delete(id);
                changed = true;
              }
            }
          });
        }
      };
    },
    pause(source = "manual") {
      if (destroyed || pauses.has(source)) {
        return;
      }
      pauses.add(source);
      if (pauses.size === 1) {
        batch(() => {
          syncTimers();
          changed = true;
        });
      }
    },
    resume(source = "manual") {
      if (pauses.delete(source) && pauses.size === 0) {
        batch(() => {
          syncTimers();
          changed = true;
        });
      }
    },
    destroy() {
      if (destroyed) {
        return;
      }
      clear();
      pauses.clear();
      emitter.clear();
      destroyed = true;
    },
  };
}
