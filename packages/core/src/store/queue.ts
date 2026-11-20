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
};

/** Insertion order is creation order (promotion moves an entry to the end). */
export type Entries<T> = Map<ToastId, InternalEntry<T>>;

export function countOpen<T>(entries: Entries<T>): number {
  let count = 0;
  for (const entry of entries.values()) {
    if (entry.record.state === "open") {
      count += 1;
    }
  }
  return count;
}

export function firstWithState<T>(
  entries: Entries<T>,
  state: "open" | "queued",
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
 * sees (it appears as the newest). Returns whether anything changed.
 */
export function promoteQueued<T>(entries: Entries<T>, limit: number): boolean {
  let open = countOpen(entries);
  let changed = false;
  while (open < limit) {
    const next = firstWithState(entries, "queued");
    if (!next) {
      break;
    }
    next.record = { ...next.record, state: "open" };
    entries.delete(next.record.id);
    entries.set(next.record.id, next);
    open += 1;
    changed = true;
  }
  return changed;
}
