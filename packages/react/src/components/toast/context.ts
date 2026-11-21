"use client";

import type { ToastRegionController } from "@zealakit/notice-core";
import type { ToastId, ToastRecord } from "@zealakit/notice-core";
import { createContext, type ReactNode, useContext } from "react";

export const RegionContext = createContext<ToastRegionController | undefined>(
  undefined,
);

export type ToastItem = {
  id: ToastId;
  toast: ToastRecord<ReactNode> | undefined;
};

export const ToastItemContext = createContext<ToastItem | undefined>(undefined);

export function useRegion(part: string): ToastRegionController {
  const region = useContext(RegionContext);
  if (!region) {
    throw new Error(
      `[notice-react] <${part}> must be rendered inside <ToastRegion>.`,
    );
  }
  return region;
}

export function useToastItem(part: string): ToastItem {
  const item = useContext(ToastItemContext);
  if (!item) {
    throw new Error(
      `[notice-react] <${part}> must be rendered inside <Toast.Root>.`,
    );
  }
  return item;
}
