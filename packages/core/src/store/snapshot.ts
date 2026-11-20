import type { ToastStoreSnapshot } from "../types/store.js";
import type { Entries } from "./queue.js";

/**
 * One frozen snapshot shared by every store's `getServerSnapshot()`. Regions
 * render nothing on the server, so hydration stays consistent no matter what
 * server-side code called `toast()`.
 */
export const SERVER_SNAPSHOT = Object.freeze({
  toasts: Object.freeze([]),
  queued: 0,
  paused: false,
}) as ToastStoreSnapshot<never>;

export function buildSnapshot<T>(
  entries: Entries<T>,
  paused: boolean,
): ToastStoreSnapshot<T> {
  const toasts = [];
  let queued = 0;
  for (const { record } of entries.values()) {
    if (record.state === "queued") {
      queued += 1;
    } else {
      toasts.push(record);
    }
  }
  return { toasts, queued, paused };
}
