"use client";

import {
  getDefaultToastStore,
  type ToastStore,
  type ToastStoreSnapshot,
} from "@zealakit/notice-core";
import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";

/**
 * Subscribe to a toast store (the page-wide default when omitted), for custom
 * UI such as counters or a "clear all" button that shows only when needed.
 */
export function useToasts<T = ReactNode>(
  store?: ToastStore<T>,
): ToastStoreSnapshot<T> {
  const source = store ?? getDefaultToastStore<T>();
  return useSyncExternalStore(
    source.subscribe,
    source.getSnapshot,
    source.getServerSnapshot,
  );
}
