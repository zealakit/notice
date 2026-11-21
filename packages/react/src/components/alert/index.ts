import { createDismissibleParts } from "../dismissible/create-dismissible-parts.js";

export type {
  AlertActionProps,
  AlertCloseProps,
  AlertDescriptionProps,
  AlertProgressProps,
  AlertRootProps,
  AlertTitleProps,
} from "../dismissible/create-dismissible-parts.js";

const parts = createDismissibleParts("alert");

/** In-flow feedback. Its `role` (alert or status) announces it. */
export const Alert = parts;
export const AlertRoot = parts.Root;
export const AlertTitle = parts.Title;
export const AlertDescription = parts.Description;
export const AlertAction = parts.Action;
export const AlertClose = parts.Close;
export const AlertProgress = parts.Progress;
