/** Surface an error asynchronously so it never interrupts the caller's loop. */
export function rethrow(error: unknown): void {
  queueMicrotask(() => {
    throw error;
  });
}

export type Emitter = {
  subscribe(listener: () => void): () => void;
  emit(): void;
  /** Drop every listener (used when a store is destroyed). */
  clear(): void;
};

/**
 * Minimal synchronous emitter. Listeners run in subscription order against a
 * snapshot of the set, so subscribing or unsubscribing during an emit never
 * changes who is notified for that emit. A throwing listener does not stop the
 * others: its error is rethrown on a microtask so the caller still sees it.
 *
 * Internal to Core (not exported from the barrel).
 */
export function createEmitter(): Emitter {
  const listeners = new Set<() => void>();

  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    clear() {
      listeners.clear();
    },
    emit() {
      for (const listener of [...listeners]) {
        try {
          listener();
        } catch (error) {
          rethrow(error);
        }
      }
    },
  };
}
