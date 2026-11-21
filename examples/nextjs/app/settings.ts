import { useSyncExternalStore } from "react";

export type RegionSettings = {
  position:
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right";
  swipe: "right" | "left" | "up" | "down" | "none";
  expanded: boolean;
  animation: boolean;
};

/** A tiny external store so the demo controls can reconfigure the layout's `<Toaster />`. */
let settings: RegionSettings = {
  position: "bottom-right",
  swipe: "right",
  expanded: false,
  animation: false,
};
const listeners = new Set<() => void>();

export function setRegionSettings(patch: Partial<RegionSettings>): void {
  settings = { ...settings, ...patch };
  for (const listener of listeners) {
    listener();
  }
}

export function useRegionSettings(): RegionSettings {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => settings,
    () => settings,
  );
}
