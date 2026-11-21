"use client";

import { Toast, type ToastRecord, ToastRegion } from "@zealakit/notice-react";
import type { ReactNode } from "react";
import { useRegionSettings } from "./settings";

/** A custom toast built from the compound parts (the region sets the key). */
export function ToastCard({
  toast: record,
}: {
  toast: ToastRecord<ReactNode>;
}) {
  return (
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      {record.action && <Toast.Action />}
      {record.dismissible && <Toast.Close>×</Toast.Close>}
      <Toast.Progress />
    </Toast.Root>
  );
}

/** The one app-wide region, rendered by the root layout. */
export function Toaster() {
  const settings = useRegionSettings();
  return (
    <ToastRegion
      position={settings.position}
      swipeDirection={settings.swipe}
      expanded={settings.expanded ? true : undefined}
      animation={settings.animation}
      data-css-motion={settings.animation ? undefined : ""}
    >
      {(record) => <ToastCard toast={record} />}
    </ToastRegion>
  );
}
