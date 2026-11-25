# Plan 13: Notice announcer on `@zealakit/ui-engine`

Status: **done** (commit `f3ec89e`). Phase-2 ecosystem migration: remove Notice's duplicate announcer.

## Decision

Use the engine's page-wide live regions (D10 in the engine repo: `aria-live` +
`aria-atomic="true"`, no `role`, 7 s auto-clear, clear-then-write for repeats) and keep Notice's
100 ms merge window on top, so a burst of toasts is still announced once.

Behaviour changes recorded for Notice's next release:

- Regions are created lazily (after the 100 ms merge window), not on the first `announce` call.
- Region attributes: `data-zealakit-announcer="polite|assertive"`, no `role="status"/"alert"`
  (the engine removed it to avoid double announcements), hiding via CSSOM rather than a `style`
  attribute.
- Regions are page-wide and shared by every engine copy; Notice no longer renders its own.
- `announce` options and politeness mapping are unchanged.

## Packaging

`@zealakit/notice-core` imports the engine at runtime. Core is private and vendored into adapter
tarballs, so the engine stays a bare peer: the four adapters declare
`@zealakit/ui-engine: 1.0.0-beta.1` (exact: Core imports `/internal`, X23) and link it locally. Publishing Notice now requires the
engine to be published first (engine D23); `check:consumers` will need the npm engine once it is.

## Verification

- `pnpm check` green (build, typecheck, all package tests, lint, format, animation, size).
- Bundled-copy tests simulate adapters with the engine external (linked in the temp fixture) and
  prove one shared region set.
