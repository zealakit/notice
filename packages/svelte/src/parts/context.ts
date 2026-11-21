import type {
  DismissibleController,
  DismissibleState,
  ToastId,
  ToastRecord,
  ToastRegionController,
  ToastRegionState,
} from "@zealakit/notice-core";
import { getContext, setContext } from "svelte";
import type { NoticeContent } from "./types.js";

export type RegionContext = {
  controller: ToastRegionController;
  /** Read `.current` in a derived or effect to react to changes. */
  state: { readonly current: ToastRegionState };
};

export type ToastItemContext = {
  readonly id: ToastId;
  readonly toast: ToastRecord<NoticeContent> | undefined;
};

export type DismissibleContext = {
  controller: DismissibleController;
  state: { readonly current: DismissibleState };
};

const regionKey = Symbol("notice-region");
const itemKey = Symbol("notice-toast-item");
const dismissibleKey = Symbol("notice-dismissible");

export function setRegionContext(value: RegionContext): void {
  setContext(regionKey, value);
}
export function setItemContext(value: ToastItemContext): void {
  setContext(itemKey, value);
}
export function setDismissibleContext(value: DismissibleContext): void {
  setContext(dismissibleKey, value);
}

export function getRegionContext(part: string): RegionContext {
  const value = getContext<RegionContext | undefined>(regionKey);
  if (!value) {
    throw new Error(
      `[notice-svelte] <${part}> must be used inside <ToastRegion>.`,
    );
  }
  return value;
}

export function getItemContext(part: string): ToastItemContext {
  const value = getContext<ToastItemContext | undefined>(itemKey);
  if (!value) {
    throw new Error(
      `[notice-svelte] <${part}> must be used inside <Toast.Root>.`,
    );
  }
  return value;
}

export function getDismissibleContext(
  kind: "Alert" | "Banner",
  part: string,
): DismissibleContext {
  const value = getContext<DismissibleContext | undefined>(dismissibleKey);
  if (!value) {
    throw new Error(
      `[notice-svelte] <${kind}.${part}> must be used inside <${kind}.Root>.`,
    );
  }
  return value;
}
