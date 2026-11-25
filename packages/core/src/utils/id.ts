/**
 * @deprecated Import `createId` from `@zealakit/ui-engine` instead.
 *
 * Plan 05-1: notice's own page counter is gone; the engine owns the one
 * page-wide id sequence (X11). This re-export keeps the public name working for
 * one version, and ids now look like `zealakit-<prefix>-<n>`.
 */
export { createId } from "@zealakit/ui-engine";
