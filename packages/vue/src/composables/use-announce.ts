import { type AnnounceOptions, announce } from "@zealakit/notice-core";
import { getCurrentScope, onScopeDispose } from "vue";

/**
 * A stable function that sends a message to screen readers. Call it from
 * handlers and lifecycle hooks, not during render. Calls after the component's
 * scope ends are ignored, so a late async callback never announces for a page
 * the user already left.
 */
export function useAnnounce(): (
  message: string,
  options?: AnnounceOptions,
) => void {
  let disposed = false;
  if (getCurrentScope()) {
    onScopeDispose(() => {
      disposed = true;
    });
  }
  return (message, options) => {
    if (!disposed) {
      announce(message, options);
    }
  };
}
