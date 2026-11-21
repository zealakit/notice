import { onScopeDispose, watch } from "vue";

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
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => same(a[key], b[key]));
}

type Controller<O> = {
  setOptions(options: O): void;
  destroy(): void;
};

/**
 * Create a Core controller in `setup`, keep its options in sync before each
 * render, and destroy it when the component's scope ends.
 */
export function useController<
  C extends Controller<O>,
  O extends Record<string, unknown>,
>(create: (options: O) => C, getOptions: () => O): C {
  let applied = getOptions();
  const controller = create(applied);
  watch(
    getOptions,
    (next) => {
      if (!optionsEqual(applied, next)) {
        applied = next;
        controller.setOptions(next);
      }
    },
    { flush: "pre" },
  );
  onScopeDispose(() => controller.destroy());
  return controller;
}
