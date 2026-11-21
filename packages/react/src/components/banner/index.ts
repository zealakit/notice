import { createDismissibleParts } from "../dismissible/create-dismissible-parts.js";

export type {
  AlertActionProps as BannerActionProps,
  AlertCloseProps as BannerCloseProps,
  AlertDescriptionProps as BannerDescriptionProps,
  AlertProgressProps as BannerProgressProps,
  AlertTitleProps as BannerTitleProps,
  BannerRootProps,
} from "../dismissible/create-dismissible-parts.js";

const parts = createDismissibleParts("banner");

/** Page-level announcement region. Announces itself when it opens after mount. */
export const Banner = parts;
export const BannerRoot = parts.Root;
export const BannerTitle = parts.Title;
export const BannerDescription = parts.Description;
export const BannerAction = parts.Action;
export const BannerClose = parts.Close;
export const BannerProgress = parts.Progress;
