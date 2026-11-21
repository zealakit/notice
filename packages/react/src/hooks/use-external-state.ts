"use client";

import { useSyncExternalStore } from "react";

type Source<S> = {
  subscribe(listener: () => void): () => void;
  getState(): S;
};

/**
 * Read a Core controller's state. Before a region element connects, Core
 * serves the empty server snapshot, so the first client render matches the
 * server and hydration is safe; toasts appear after the connection emits.
 */
export function useExternalState<S>(source: Source<S>): S {
  return useSyncExternalStore(
    source.subscribe,
    source.getState,
    source.getState,
  );
}
