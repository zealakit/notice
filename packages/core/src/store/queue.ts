import type { Timer } from "../timer/create-timer.js";
import type {
  ToastDismissReason,
  ToastId,
  ToastRecord,
} from "../types/toast.js";

/**
 * Internal bookkeeping around a public record. `onDismiss` and the politeness
 * flag stay out of the record so it remains plain, comparable data.
 */
export type InternalEntry<T> = {
  record: ToastRecord<T>;
  onDismiss:
    | ((toast: ToastRecord<T>, reason: ToastDismissReason) => void)
    | undefined;
  explicitPoliteness: boolean;
  /** Owns the auto-dismiss countdown while the toast is open. */
  timer: Timer;
};

/** Insertion order is creation order (promotion moves an entry to the end). */
export type Entries<T> = Map<ToastId, InternalEntry<T>>;

export function countWithState<T>(
  entries: Entries<T>,
  state: "open" | "queued" | "closing",
): number {
  let count = 0;
  for (const entry of entries.values()) {
    if (entry.record.state === state) {
      count += 1;
    }
  }
  return count;
}

export function countOpen<T>(entries: Entries<T>): number {
  return countWithState(entries, "open");
}

export function firstWithState<T>(
  entries: Entries<T>,
  state: "open" | "queued" | "closing",
): InternalEntry<T> | undefined {
  for (const entry of entries.values()) {
    if (entry.record.state === state) {
      return entry;
    }
  }
  return undefined;
}

/**
 * Promote the oldest queued toasts until `limit` toasts are open. A promoted
 * entry moves to the end of the map so snapshot order matches what the user
 * sees (it appears as the newest). Returns the promoted entries.
 */
export function promoteQueued<T>(
  entries: Entries<T>,
  limit: number,
): InternalEntry<T>[] {
  let open = countOpen(entries);
  const promoted: InternalEntry<T>[] = [];
  while (open < limit) {
    const next = firstWithState(entries, "queued");
    if (!next) {
      break;
    }
    next.record = { ...next.record, state: "open" };
    entries.delete(next.record.id);
    entries.set(next.record.id, next);
    open += 1;
    promoted.push(next);
  }
  return promoted;
}
