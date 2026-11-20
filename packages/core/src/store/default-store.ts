import type { ToastStore } from "../types/store.js";
import { getGlobalState } from "../utils/global-state.js";
import { createToastStore } from "./create-toast-store.js";

/**
 * The page-wide store behind the imperative `toast` API. Created lazily through
 * page-global state, so every bundled copy of Core on a page shares one queue.
 * Adapters never destroy it; apps tune it with `configure()`.
 */
export function getDefaultToastStore<T = unknown>(): ToastStore<T> {
  return getGlobalState(
    "default-toast-store",
    () => createToastStore() as ToastStore<unknown>,
  ) as ToastStore<T>;
}
