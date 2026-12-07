import type {
  ToastDismissReason,
  ToastId,
  ToastOptions,
  ToastRecord,
  ToastUpdate,
} from "./toast.js";

export type ToastStoreOptions = {
  /** Max toasts in state "open" at once. Integer ≥ 1. Default 3. */
  limit?: number;
  /** What happens when a toast is added while `limit` toasts are open. Default "queue". */
  overflow?: "queue" | "dismiss-oldest";
  /** Default auto-dismiss in ms for non-loading toasts. Finite > 0 or Infinity. Default 5000. */
  duration?: number;
  /** Max toasts waiting in state "queued" when `overflow` is "queue". Integer ≥ 0 or Infinity. Default 100. */
  maxQueue?: number;
};

/** Every reason the store can be paused. DOM events that raise them belong to the region. */
export type PauseSource =
  | "hover"
  | "focus"
  | "hidden"
  | "blur"
  | "swipe"
  | "manual";

export type ToastStoreSnapshot<TContent = unknown> = Readonly<{
  /** Toasts in state "open" or "closing", oldest → newest. */
  toasts: readonly ToastRecord<TContent>[];
  /** Number of toasts waiting in state "queued". */
  queued: number;
  /** True while any pause source is active. */
  paused: boolean;
}>;

export type ToastStore<TContent = unknown> = {
  add(options: ToastOptions<TContent>): ToastId;
  update(id: ToastId, patch: ToastUpdate<TContent>): boolean;
  dismiss(id?: ToastId, reason?: ToastDismissReason): void;
  remove(id: ToastId): void;
  clear(): void;
  get(id: ToastId): ToastRecord<TContent> | undefined;
  getTiming(
    id: ToastId,
  ): { duration: number; remaining: number; running: boolean } | undefined;
  getSnapshot(): ToastStoreSnapshot<TContent>;
  getServerSnapshot(): ToastStoreSnapshot<TContent>;
  subscribe(listener: () => void): () => void;
  configure(options: ToastStoreOptions): void;
  getOptions(): Readonly<Required<ToastStoreOptions>>;
  connect(): () => void;
  pause(source?: PauseSource): void;
  resume(source?: PauseSource): void;
  destroy(): void;
};
