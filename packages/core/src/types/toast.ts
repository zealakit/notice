import type { NoticeIntent, NoticePoliteness } from "./intent.js";

export type ToastId = string;

export type ToastDismissReason =
  | "timeout" // auto-dismiss timer elapsed
  | "close" // Close part activated
  | "action" // Action part activated (and not prevented)
  | "escape" // Escape while focus is inside the toast
  | "swipe" // swipe passed the threshold
  | "limit" // pushed out by overflow: "dismiss-oldest"
  | "programmatic"; // toast.dismiss(), promise without a success/error state, clear()

export type ToastAction<TContent = unknown> = {
  /** Visible label content. */
  label: TContent;
  /** Text read to screen readers in the announcement, e.g. "Undo with the Undo button". */
  altText: string;
  /** Call `event.preventDefault()` to keep the toast open. */
  onClick?: (event: Event, toast: ToastRecord<TContent>) => void;
};

export type ToastOptions<TContent = unknown> = {
  /** Reuse an id to update an existing toast instead of adding a new one (upsert). */
  id?: ToastId;
  intent?: NoticeIntent;
  title?: TContent;
  description?: TContent;
  action?: ToastAction<TContent>;
  /** Milliseconds. `Infinity` = persistent. Defaults to the store duration (loading: Infinity). */
  duration?: number;
  /** When false, Close/Escape/swipe cannot dismiss it (timeout and programmatic still can). Default true. */
  dismissible?: boolean;
  politeness?: NoticePoliteness;
  onDismiss?: (
    toast: ToastRecord<TContent>,
    reason: ToastDismissReason,
  ) => void;
  /** Free-form consumer data, passed through untouched. */
  meta?: Record<string, unknown>;
};

/** Patch for toast.update(); `id` is not patchable. */
export type ToastUpdate<TContent = unknown> = Omit<
  ToastOptions<TContent>,
  "id"
>;

export type ToastState = "queued" | "open" | "closing";

/** Immutable record stored in the snapshot. A new object on every change. */
export type ToastRecord<TContent = unknown> = Readonly<{
  id: ToastId;
  state: ToastState;
  intent: NoticeIntent;
  title: TContent | undefined;
  description: TContent | undefined;
  action: ToastAction<TContent> | undefined;
  duration: number;
  dismissible: boolean;
  politeness: NoticePoliteness;
  meta: Record<string, unknown> | undefined;
  createdAt: number; // Date.now() at add
  updatedAt: number; // Date.now() at last update
  /** Increments on every content/intent update; regions re-announce when it changes. */
  revision: number;
  dismissReason: ToastDismissReason | undefined; // set when state becomes "closing"
}>;
