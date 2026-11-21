"use client";

import { type AnnounceOptions, announce } from "@zealakit/notice-core";
import { useCallback, useEffect, useRef } from "react";

/**
 * A stable function that sends a message to screen readers. Call it from
 * effects and handlers, not during render. Calls after unmount are ignored, so
 * a late async callback never announces for a page the user already left.
 */
export function useAnnounce(): (
  message: string,
  options?: AnnounceOptions,
) => void {
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  return useCallback((message, options) => {
    if (mounted.current) {
      announce(message, options);
    }
  }, []);
}
