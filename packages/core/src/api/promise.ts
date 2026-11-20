import type { NoticeIntent } from "../types/intent.js";
import type { ToastStore } from "../types/store.js";
import type { ToastId, ToastUpdate } from "../types/toast.js";

/** A promise state: content (becomes the title), a full patch, or derived from the value. */
export type ToastPromiseState<T, R> =
  | T
  | ToastUpdate<T>
  | ((value: R) => T | ToastUpdate<T>);

export type ToastPromiseStates<T, R> = {
  loading: T | ToastUpdate<T>;
  success?: ToastPromiseState<T, R>;
  error?: ToastPromiseState<T, unknown>;
};

export type ToastPromiseResult<R> = { id: ToastId; result: Promise<R> };

const UPDATE_KEYS: ReadonlySet<string> = new Set([
  "intent",
  "title",
  "description",
  "action",
  "duration",
  "dismissible",
  "politeness",
  "onDismiss",
  "meta",
]);

/**
 * True for a plain object whose own keys are all `ToastUpdate` keys. Elements
 * and vnodes (React `$$typeof`, Vue `__v_isVNode`) are content, never a patch.
 */
export function isToastUpdate(value: unknown): value is ToastUpdate<unknown> {
  if (
    typeof value !== "object" ||
    value === null ||
    Object.getPrototypeOf(value) !== Object.prototype ||
    "$$typeof" in value ||
    "__v_isVNode" in value
  ) {
    return false;
  }
  return Object.keys(value).every((key) => UPDATE_KEYS.has(key));
}

export function toToastUpdate<T>(value: T | ToastUpdate<T>): ToastUpdate<T> {
  return isToastUpdate(value)
    ? (value as ToastUpdate<T>)
    : { title: value as T };
}

const noop = (): void => {};

/**
 * Move the toast `id` to its success or error state once `source` settles.
 * A missing state dismisses it. A toast dismissed or removed in the meantime
 * is left alone: `update` ignores unknown and closing ids, so nothing is
 * resurrected. The source promise itself is returned to the caller untouched.
 */
export function trackPromise<T, R>(
  store: ToastStore<T>,
  source: Promise<R>,
  id: ToastId,
  states: ToastPromiseStates<T, R>,
): void {
  const settle = (
    intent: NoticeIntent,
    state: ToastPromiseState<T, never> | undefined,
    value: unknown,
  ): void => {
    if (state === undefined) {
      store.dismiss(id);
      return;
    }
    const resolved =
      typeof state === "function"
        ? (state as (value: unknown) => T | ToastUpdate<T>)(value)
        : state;
    store.update(id, { ...toToastUpdate(resolved), intent });
  };
  // The handlers cover both outcomes, so an unobserved `result` never raises an
  // unhandled rejection of its own; the trailing noop only guards our callbacks.
  source
    .then(
      (value) => settle("success", states.success, value),
      (error) => settle("error", states.error, error),
    )
    .catch(noop);
}
