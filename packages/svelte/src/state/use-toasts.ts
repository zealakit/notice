import {
  getDefaultToastStore,
  type ToastStore,
  type ToastStoreSnapshot,
} from "@zealakit/notice";
import type { NoticeContent } from "../parts/types.js";
import { reactiveState } from "./reactive.js";

/**
 * A reactive view of a toast store (the page-wide default when omitted), for
 * custom UI such as counters or a "clear all" button. Read `current` inside an
 * effect, `$derived`, or a template.
 */
export function useToasts<T = NoticeContent>(
  store?: ToastStore<T>,
): { readonly current: ToastStoreSnapshot<T> } {
  const source = store ?? getDefaultToastStore<T>();
  return reactiveState(
    source.subscribe,
    source.getSnapshot,
    source.getServerSnapshot,
  );
}
