import type {
  DismissibleController,
  DismissibleState,
  ToastId,
  ToastRecord,
  ToastRegionController,
  ToastRegionState,
} from "@zealakit/notice-core";
import type { InjectionKey, ShallowRef } from "vue";
import type { NoticeContent } from "./shared/content.js";

export type RegionInjection = {
  controller: ToastRegionController;
  /** Read `.value` in render to re-render when the region changes. */
  state: ShallowRef<ToastRegionState>;
};

export type ToastItemInjection = {
  readonly id: ToastId;
  readonly toast: ToastRecord<NoticeContent> | undefined;
};

export type DismissibleInjection = {
  controller: DismissibleController;
  state: ShallowRef<DismissibleState>;
};

export const RegionKey: InjectionKey<RegionInjection> = Symbol("notice-region");
export const ToastItemKey: InjectionKey<ToastItemInjection> =
  Symbol("notice-toast-item");
export const DismissibleKey: InjectionKey<DismissibleInjection> =
  Symbol("notice-dismissible");
