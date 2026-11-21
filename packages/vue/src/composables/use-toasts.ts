import {
  getDefaultToastStore,
  type ToastStore,
  type ToastStoreSnapshot,
} from "@zealakit/notice-core";
import type { ShallowRef } from "vue";
import type { NoticeContent } from "../components/shared/content.js";
import { useExternalState } from "./use-external-state.js";

/**
 * A reactive mirror of a toast store (the page-wide default when omitted),
 * for custom UI such as counters or a "clear all" button.
 */
export function useToasts<T = NoticeContent>(
  store?: ToastStore<T>,
): ShallowRef<ToastStoreSnapshot<T>> {
  const source = store ?? getDefaultToastStore<T>();
  return useExternalState(
    source.subscribe,
    source.getSnapshot,
    source.getServerSnapshot,
  );
}
