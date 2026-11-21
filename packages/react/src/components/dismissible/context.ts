"use client";

import type { DismissibleController } from "@zealakit/notice-core";
import { createContext, useContext } from "react";
import { useExternalState } from "../../hooks/use-external-state.js";

export const DismissibleContext = createContext<
  DismissibleController | undefined
>(undefined);

export function useDismissible(
  kind: "Alert" | "Banner",
  part: string,
): DismissibleController {
  const controller = useContext(DismissibleContext);
  if (!controller) {
    throw new Error(
      `[notice-react] <${kind}.${part}> must be rendered inside <${kind}.Root>.`,
    );
  }
  // Subscribe: a part whose element object is reused by the parent would otherwise
  // skip re-rendering and show stale attributes (for example Progress `data-timer`).
  useExternalState(controller);
  return controller;
}
