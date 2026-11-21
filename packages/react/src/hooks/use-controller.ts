"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** `useLayoutEffect` warns during SSR; this is the isomorphic form. */
export const useIsomorphicLayoutEffect =
  typeof document === "undefined" ? useEffect : useLayoutEffect;

/** One level deep, so inline `hotkey` arrays and `animation` objects don't churn. */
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
 * Create a Core controller once per mounted component, keep its options in
 * sync, and destroy it on unmount. Strict Mode runs effect cleanup and setup
 * back to back on the same instance, so destruction waits a microtask and is
 * skipped if the component came right back.
 */
export function useController<
  C extends Controller<O>,
  O extends Record<string, unknown>,
>(create: (options: O) => C, options: O): C {
  const [controller] = useState(() => create(options));
  const applied = useRef(options);
  const mounted = useRef(false);

  useIsomorphicLayoutEffect(() => {
    if (!optionsEqual(applied.current, options)) {
      applied.current = options;
      controller.setOptions(options);
    }
  });

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      queueMicrotask(() => {
        if (!mounted.current) {
          controller.destroy();
        }
      });
    };
  }, [controller]);

  return controller;
}
