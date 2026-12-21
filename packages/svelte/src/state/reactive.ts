import { isBrowser } from "@zealakit/notice";
import { createSubscriber } from "svelte/reactivity";

/**
 * Expose an external store as a reactive getter. Reading `current` inside an
 * effect or `$derived` re-runs it on every emit. The subscription is created
 * only inside a client effect, so server rendering never subscribes.
 */
export function reactiveState<S>(
  subscribe: (listener: () => void) => () => void,
  getState: () => S,
  getServerState?: () => S,
): { readonly current: S } {
  const track = createSubscriber((update) => {
    const unsubscribe = subscribe(update);
    // Core may have emitted before this effect subscribed (it connects when the
    // element ref attaches), so catch up once.
    update();
    return unsubscribe;
  });
  return {
    get current() {
      track();
      return !isBrowser() && getServerState ? getServerState() : getState();
    },
  };
}

/** One level deep, so inline arrays and objects don't cause needless updates. */
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) {
    return true;
  }
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) {
    return false;
  }
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    Array.isArray(a) === Array.isArray(b) &&
    keys.length === Object.keys(right).length &&
    keys.every((key) => Object.is(left[key], right[key]))
  );
}

export function optionsEqual(
  a: Record<string, unknown>,
  b: Record<string, unknown>,
): boolean {
  for (const key in a) {
    if (Object.hasOwn(a, key) && !same(a[key], b[key])) {
      return false;
    }
  }
  for (const key in b) {
    if (
      Object.hasOwn(b, key) &&
      !Object.hasOwn(a, key) &&
      b[key] !== undefined
    ) {
      return false;
    }
  }
  return true;
}
