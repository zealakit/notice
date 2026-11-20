import type { ToastId } from "../types/toast.js";

/**
 * Where focus goes when the focused toast leaves: the nearest newer open
 * toast, then the nearest older one. `order` is the previous snapshot order
 * (oldest → newest). Returns undefined when no other toast is open.
 */
export function pickFocusTarget(
  order: readonly ToastId[],
  leaving: ToastId,
  open: ReadonlySet<ToastId>,
): ToastId | undefined {
  const at = order.indexOf(leaving);
  return [
    ...order.slice(at + 1),
    ...order.slice(0, Math.max(at, 0)).reverse(),
  ].find((id) => open.has(id));
}
