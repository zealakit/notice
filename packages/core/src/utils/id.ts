import { getGlobalState } from "./global-state.js";

type IdCounter = {
  next: number;
};

/**
 * Allocate a page-unique id. The counter lives in page-global state so two
 * adapters with their own Core copy never mint the same id.
 */
export function createId(prefix: string): string {
  const counter = getGlobalState<IdCounter>("id-counter", () => ({ next: 0 }));
  counter.next += 1;
  return `${prefix}-${counter.next}`;
}
