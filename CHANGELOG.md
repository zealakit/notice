# Changelog

All notable changes to this project are documented here. Every package shares one version;
`@zealakit/notice` is the public, framework-independent core shared across all four adapters.

## 1.0.0-beta.3

### Changed

- **Engine peer updated to `@zealakit/ui-engine@^1.0.0-beta.2`** across all 5 packages (`core`, `vanilla`, `react`, `vue`, `svelte`).
- **DevDependency upgrades:** upgraded `@types/node` (`^26.6.11`), `oxlint` (`1.96.0`), `oxfmt` (`0.81.0`), `@types/react` (`^19.3.3`), `@sveltejs/package` (`^3.0.3`), `svelte` (`^5.60.2`), `svelte-check` (`^4.7.9`), and `vue` (`^3.5.47`), and exposed `customElements` in `packages/svelte/tests/setup.ts` for Svelte `5.60.2`.

## 1.0.0-beta.2 (engine)

No version is set and nothing here is published (D23).

### Changed

- **The animation timing types come from `@zealakit/ui-engine/presence`** (E37). `AnimationConfig` and `ResolvedAnimationConfig` keep their names and members; notice keeps its 160 ms / 0 / `ease-in-out` defaults and its off-unless-requested behaviour. The cross-repo parity script is removed (X36).
- **Engine peer is now exactly `@zealakit/ui-engine@1.0.0-beta.1`** (was `^1.0.0-beta.1`), because
  Core imports the engine's `/internal` entry, which has no SemVer guarantee.
- **Generated ids changed format:** `zealakit-notice-toast-N`, `zealakit-notice-alert-N` and
  `zealakit-notice-banner-N` instead of `notice-toast-N`, `notice-alert-N` and `notice-banner-N`.
  `aria-*` relations still point at the right elements. Code, tests or CSS that matched the old
  strings must be updated.

## 1.0.0-beta.1

First public beta of `@zealakit/notice-vanilla`, `@zealakit/notice-react`,
`@zealakit/notice-vue`, and `@zealakit/notice-svelte`.

### Added

- **Toast, Alert, and Banner** primitives with compound parts (`Root`, `Title`, `Description`,
  `Action`, `Close`, `Progress`) and controlled or uncontrolled visibility.
- **Imperative `toast()`** over one page-wide store: `info`, `success`, `warning`, `error`,
  `loading`, `promise`, `update`, `dismiss`, and upsert by id.
- **`createToastStore`** for isolated queues: `limit`, `overflow` (`queue` or
  `dismiss-oldest`), default `duration`, `configure`, `pause`/`resume`, snapshots, and a stable
  server snapshot.
- **`ToastRegion`** landmark with a configurable hotkey (default F8), focus management,
  pause on hover, focus, hidden document, and blurred window, height measurement, swipe to
  dismiss, and exit waiting with a 10-second cap.
- **Announcer** with permanent polite and assertive live regions, burst merging, and
  `announce()`.
- **Styling contract**: `data-*` state attributes (`data-state`, `data-intent`, `data-paused`,
  `data-timer`, `data-swipe`, `data-index`, `data-front`, `data-expanded`, `data-position`,
  `data-empty`, `data-dismissible`) and `--notice-*` CSS variables.
- **Built-in animation** (fade and 8px slide), opt-in through `animation`, plus a shared
  animation contract with `@zealakit/overlay`.
- **Vanilla adapter**: `createToastRegion` in managed and prop-getter modes, `createAlert`,
  `createBanner`, `applyProps`, and deterministic teardown.
- **React adapter**: `ToastRegion`, `Toast.*`, `Alert.*`, `Banner.*`, `useToasts`,
  `useAnnounce`, `asChild`, and `"use client"` support.
- **Vue adapter**: `ToastRegion`, render-function `Toast.*`/`Alert.*`/`Banner.*`, `v-model:open`,
  `useToasts`, `useAnnounce`, and SSR-safe ids. Requires Vue 3.5.2 or newer.
- **Svelte adapter**: `ToastRegion`, `Toast.*`/`Alert.*`/`Banner.*` with snippets,
  `bind:open`, `useToasts`, and SSR-stable ids. Requires Svelte 5.26 or newer (older 5.x
  server compilers crash on `Alert.Root`).
- **Examples** for Vanilla, React, Vue, Svelte, Next.js App Router, and Astro with React, Vue,
  and Svelte islands sharing one default store.
