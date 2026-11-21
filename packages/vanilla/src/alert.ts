import type { DismissibleOptions } from "@zealakit/notice-core";
import {
  createDismissibleInstance,
  type DismissibleElements,
  type DismissibleInstance,
} from "./dismissible.js";

export type AlertOptions = Omit<
  DismissibleOptions,
  "kind" | "announce" | "label"
> & {
  /** Bind mode: apply props to these elements and keep them in sync. */
  elements?: DismissibleElements;
  /** Accessible name of the Close button. Default "Dismiss". */
  closeLabel?: string;
};

/** In-flow feedback. Its `role` (alert or status) announces it. */
export function createAlert(options: AlertOptions = {}): DismissibleInstance {
  return createDismissibleInstance("alert", options);
}
