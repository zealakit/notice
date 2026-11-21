import type { DismissibleOptions } from "@zealakit/notice-core";
import {
  createDismissibleInstance,
  type DismissibleElements,
  type DismissibleInstance,
} from "./dismissible.js";

export type BannerOptions = Omit<DismissibleOptions, "kind"> & {
  /** Bind mode: apply props to these elements and keep them in sync. */
  elements?: DismissibleElements;
  /** Accessible name of the Close button. Default "Dismiss". */
  closeLabel?: string;
};

/** Page-level announcement region. Announces itself when it opens after mount. */
export function createBanner(options: BannerOptions = {}): DismissibleInstance {
  return createDismissibleInstance("banner", options);
}
