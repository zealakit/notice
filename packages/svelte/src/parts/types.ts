import type {
  AnimationSetting,
  DismissibleChangeReason,
  NoticeIntent,
  NoticePoliteness,
  ToastId,
  ToastRecord,
  ToastRegionOptions,
  ToastStore,
} from "@zealakit/notice-core";
import type { Snippet } from "svelte";
import type {
  HTMLAttributes,
  HTMLButtonAttributes,
  HTMLLiAttributes,
  HTMLOlAttributes,
} from "svelte/elements";

/** What a toast can contain: text or a snippet. */
export type NoticeContent = string | Snippet;

type Rest<A> = Omit<A, "children">;

export type ToastRegionProps = Omit<ToastRegionOptions, "store"> & {
  store?: ToastStore<NoticeContent>;
  /** Render one toast. Default: `<DefaultToast />`. */
  children?: Snippet<[ToastRecord<NoticeContent>, number]>;
  /** The element tag. Default `section`. */
  as?: string;
  /** Props for the inner `<ol>`. */
  listProps?: HTMLOlAttributes;
} & Rest<HTMLAttributes<HTMLElement>>;

export type ToastRootProps = {
  /** The record to render. Pass this or `id`. */
  toast?: ToastRecord<NoticeContent>;
  id?: ToastId;
  as?: string;
  children?: Snippet;
} & Rest<HTMLLiAttributes>;

/** Props shared by Title, Description, Action, Close and Progress. */
type PartScope = { toast: ToastRecord<NoticeContent> | undefined };

export type ToastTitleProps = {
  as?: string;
  children?: Snippet<[PartScope]>;
} & Rest<HTMLAttributes<HTMLElement>>;
export type ToastDescriptionProps = ToastTitleProps;
export type ToastProgressProps = ToastTitleProps;
export type ToastActionProps = {
  /** Read to screen readers. Defaults to the record's `action.altText`. */
  altText?: string;
  as?: string;
  children?: Snippet<[PartScope]>;
} & Rest<HTMLButtonAttributes>;
export type ToastCloseProps = {
  /** Accessible name. Default "Close notification". */
  label?: string;
  as?: string;
  children?: Snippet<[PartScope]>;
} & Rest<HTMLButtonAttributes>;

export type ToastPartProps = {
  partName: "title" | "description" | "action" | "close" | "progress";
  as?: string;
  altText?: string;
  label?: string;
  children?: Snippet<[PartScope]>;
  // oxlint-disable-next-line typescript/no-explicit-any -- wrappers forward any element attribute
  [attribute: string]: any;
};

export type AlertRootProps = {
  /** Visibility. Use `bind:open`. */
  open?: boolean | undefined;
  /** Initial visibility when uncontrolled. Default true. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason: DismissibleChangeReason) => void;
  intent?: NoticeIntent;
  politeness?: NoticePoliteness;
  /** Auto-close after this many milliseconds. Default: never. */
  duration?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  pauseWhenHidden?: boolean;
  animation?: AnimationSetting;
  /** Keep the root mounted (with `hidden`) while closed. Default false. */
  forceMount?: boolean;
  as?: string;
  children?: Snippet<[{ open: boolean; paused: boolean }]>;
} & Rest<HTMLAttributes<HTMLElement>>;

export type BannerRootProps = AlertRootProps & {
  /** Announce when it opens after mount. Default true. */
  announce?: boolean;
  /** Accessible name used until a Title renders. */
  label?: string;
};

export type AlertPartProps = {
  as?: string;
  /** Close only: accessible name. Default "Dismiss". */
  label?: string;
  children?: Snippet;
} & Rest<HTMLAttributes<HTMLElement>>;

export type AlertTitleProps = AlertPartProps;
export type AlertDescriptionProps = AlertPartProps;
export type AlertActionProps = AlertPartProps;
export type AlertCloseProps = AlertPartProps;
export type AlertProgressProps = AlertPartProps;
export type BannerTitleProps = AlertPartProps;
export type BannerDescriptionProps = AlertPartProps;
export type BannerActionProps = AlertPartProps;
export type BannerCloseProps = AlertPartProps;
export type BannerProgressProps = AlertPartProps;
