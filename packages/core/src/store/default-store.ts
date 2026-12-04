import type { ToastStore, ToastStoreSnapshot } from "../types/store.js";
import { isBrowser } from "../utils/dom.js";
import { getGlobalState } from "../utils/global-state.js";
import { createId } from "../utils/id.js";
import {
  createToastStore,
  DEFAULT_MAX_QUEUE,
  DEFAULT_TOAST_DURATION,
  DEFAULT_TOAST_LIMIT,
} from "./create-toast-store.js";
import { SERVER_SNAPSHOT } from "./snapshot.js";

/**
 * The page-wide store behind the imperative `toast` API. Created lazily through
 * page-global state, so every bundled copy of Core on a page shares one queue.
 * Adapters never destroy it; apps tune it with `configure()`.
 *
 * On the server (`!isBrowser()`), returns a stateless no-op store so concurrent
 * SSR requests can never mutate or leak state across `globalThis`.
 */
const isToastStore = (value: unknown): boolean =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { getSnapshot?: unknown }).getSnapshot === "function" &&
  typeof (value as { subscribe?: unknown }).subscribe === "function";

const noop = (): void => {};
const SSR_OPTIONS = Object.freeze({
  limit: DEFAULT_TOAST_LIMIT,
  overflow: "queue" as const,
  duration: DEFAULT_TOAST_DURATION,
  maxQueue: DEFAULT_MAX_QUEUE,
});

const SSR_SNAPSHOT = SERVER_SNAPSHOT as unknown as ToastStoreSnapshot<unknown>;

const SSR_NOOP_STORE: ToastStore<unknown> = Object.freeze<ToastStore<unknown>>({
  add: (options) => options.id ?? createId("notice-toast"),
  update: () => false,
  dismiss: noop,
  remove: noop,
  clear: noop,
  get: () => undefined,
  getTiming: () => undefined,
  getSnapshot: () => SSR_SNAPSHOT,
  getServerSnapshot: () => SSR_SNAPSHOT,
  subscribe: () => noop,
  configure: noop,
  getOptions: () => SSR_OPTIONS,
  connect: () => noop,
  pause: noop,
  resume: noop,
  destroy: noop,
});

export function getDefaultToastStore<T = unknown>(): ToastStore<T> {
  if (!isBrowser()) {
    return SSR_NOOP_STORE as ToastStore<T>;
  }
  return getGlobalState(
    "default-toast-store",
    () => createToastStore() as ToastStore<unknown>,
    isToastStore,
  ) as ToastStore<T>;
}
