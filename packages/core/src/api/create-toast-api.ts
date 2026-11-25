import { createId } from "../utils/id.js";
import { getDefaultToastStore } from "../store/default-store.js";
import type { NoticeIntent } from "../types/intent.js";
import type { ToastStore } from "../types/store.js";
import type { ToastId, ToastOptions, ToastUpdate } from "../types/toast.js";
import { isBrowser } from "../utils/dom.js";
import { warnOnce } from "../utils/warn.js";
import {
  type ToastPromiseResult,
  type ToastPromiseStates,
  toToastUpdate,
  trackPromise,
} from "./promise.js";

export type ToastFn<T = unknown> = {
  /** Neutral toast. The message becomes the title. */
  (message: T, options?: ToastOptions<T>): ToastId;
  info(message: T, options?: ToastOptions<T>): ToastId;
  success(message: T, options?: ToastOptions<T>): ToastId;
  warning(message: T, options?: ToastOptions<T>): ToastId;
  error(message: T, options?: ToastOptions<T>): ToastId;
  loading(message: T, options?: ToastOptions<T>): ToastId;
  promise<R>(
    input: Promise<R> | (() => Promise<R>),
    states: ToastPromiseStates<T, R>,
    options?: ToastOptions<T>,
  ): ToastPromiseResult<R>;
  update(id: ToastId, patch: ToastUpdate<T>): boolean;
  dismiss(id?: ToastId): void;
  /** The store this API writes to. */
  readonly store: ToastStore<T>;
};

/**
 * Build the imperative API over a store. Cheap and stateless: every adapter
 * makes its own typed API over the same default store, so a React `toast` and a
 * Vue `toast` on one page write to one queue.
 *
 * On the server the default store is process-global, so writes to it are
 * ignored (with a one-time warning) to avoid leaking between requests.
 * Explicit stores work everywhere.
 */
export function createToastApi<T = unknown>(store: ToastStore<T>): ToastFn<T> {
  const ignored = (): boolean => {
    if (isBrowser() || store !== getDefaultToastStore<T>()) {
      return false;
    }
    warnOnce(
      "ssr-toast",
      "toast() ignored during server rendering; call it from an effect or pass a store.",
    );
    return true;
  };

  const show = (
    intent: NoticeIntent | undefined,
    message: T,
    options?: ToastOptions<T>,
  ): ToastId => {
    if (options?.title !== undefined) {
      throw new TypeError(
        "[notice] Pass the title as the message or options.title, not both.",
      );
    }
    if (ignored()) {
      return options?.id ?? createId("notice-toast");
    }
    return store.add(
      intent
        ? { ...options, title: message, intent }
        : { ...options, title: message },
    );
  };

  const shortcut =
    (intent: NoticeIntent) => (message: T, options?: ToastOptions<T>) =>
      show(intent, message, options);

  return Object.assign(
    (message: T, options?: ToastOptions<T>) =>
      show(undefined, message, options),
    {
      info: shortcut("info"),
      success: shortcut("success"),
      warning: shortcut("warning"),
      error: shortcut("error"),
      loading: shortcut("loading"),
      promise<R>(
        input: Promise<R> | (() => Promise<R>),
        states: ToastPromiseStates<T, R>,
        options?: ToastOptions<T>,
      ): ToastPromiseResult<R> {
        let source: Promise<R>;
        try {
          source = Promise.resolve(
            typeof input === "function" ? input() : input,
          );
        } catch (error) {
          source = Promise.reject(error);
        }
        if (ignored()) {
          source.catch(() => {});
          return {
            id: options?.id ?? createId("notice-toast"),
            result: source,
          };
        }
        const id = store.add({
          ...options,
          ...toToastUpdate(states.loading),
          intent: "loading",
        });
        trackPromise(store, source, id, states);
        return { id, result: source };
      },
      update: (id: ToastId, patch: ToastUpdate<T>) => store.update(id, patch),
      dismiss: (id?: ToastId) => store.dismiss(id, "programmatic"),
      store,
    },
  );
}
