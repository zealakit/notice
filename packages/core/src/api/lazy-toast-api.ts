import { createToastApi, type ToastFn } from "./create-toast-api.js";
import { getDefaultToastStore } from "../store/default-store.js";

/**
 * The imperative API over the page-wide default store, created on first use.
 *
 * Plan 05-2 / NQ11: importing a published package during a server render must
 * not create page-global state, but `toast` has to exist as a value at import
 * time. The answer is a Proxy that materialises the real API on first property
 * access, member call or `in` check.
 *
 * Identity is preserved: `toast.success === toast.success`, because the Proxy
 * returns the method from the one cached API object rather than a fresh bound
 * function. `Object.keys(toast)` and `"success" in toast` reflect the real API,
 * so the value behaves like the plain object it replaces.
 *
 * @returns A toast function that resolves its store lazily.
 */
export function createLazyToast<T = unknown>(): ToastFn<T> {
  let cachedStore: ReturnType<typeof getDefaultToastStore<T>> | undefined;
  let api: ToastFn<T> | undefined;
  const resolve = (): ToastFn<T> => {
    const store = getDefaultToastStore<T>();
    if (api === undefined || cachedStore !== store) {
      cachedStore = store;
      api = createToastApi<T>(store);
    }
    return api;
  };

  const call = (...args: Parameters<ToastFn<T>>): ReturnType<ToastFn<T>> =>
    resolve()(...args);

  return new Proxy(call as ToastFn<T>, {
    get(_target, property) {
      return Reflect.get(resolve(), property) as unknown;
    },
    has(_target, property) {
      return Reflect.has(resolve(), property);
    },
    ownKeys() {
      return Reflect.ownKeys(resolve());
    },
    getOwnPropertyDescriptor(_target, property) {
      return Reflect.getOwnPropertyDescriptor(resolve(), property);
    },
  });
}
