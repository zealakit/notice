# Plan 08: Examples — runnable integration references

Status: **implemented**. Vue / Svelte / Next.js real-browser smoke closed via
`scripts/browser-smoke.mjs` (sections 1–10, F8/Tab/Escape, hover pause, pointer swipe,
announcer polite/assertive, Next.js console/hydration). React / Vanilla / Astro were smoked
earlier.

Order: **08**. Runs after 04, 05-2, 06 and 07.

Scope: `examples/{vanilla,react,vue,svelte,nextjs,astro}/**`, root `dev:*` scripts (already in
00), `pnpm-workspace.yaml` Astro entries, `.oxlintrc.json` / `.oxfmtrc.json` example overrides.

**Scope rule:** examples are smoke tests and copy-paste references, **not docs**. They import
only from the published adapter names (`@zealakit/notice-<fw>` via `workspace:*`), never from
`packages/*/src` or Core. All styling lives in each example's CSS — the packages still ship
none.

---

## 1. Shared demo script (same sections in every framework)

Every example renders one page with these sections, in this order, so behavior can be compared
side by side:

| # | Section | Shows |
| --- | --- | --- |
| 1 | Intents | buttons for `toast()`, `.info`, `.success`, `.warning`, `.error`, `.loading` |
| 2 | Promise | `toast.promise(fakeRequest(ok), { loading, success, error })` with a ✓/✗ toggle |
| 3 | Update & dismiss | create a persistent toast, `toast.update` its text/intent, `toast.dismiss(id)`, `toast.dismiss()` all |
| 4 | Action | "Message archived" + Undo action with `altText`; prevented-dismiss variant |
| 5 | Limits | `getDefaultToastStore().configure({ limit, overflow })` controls (limit 1/3/5, queue vs dismiss-oldest) |
| 6 | Scoped store | a "widget" card with its own `createToastStore()` and its own `ToastRegion` inside the card |
| 7 | Alert | inline Alert per intent; dismissible; timed (8 s) with Progress |
| 8 | Banner | page-top Banner bound to a checkbox (controlled), reopen button (announces) |
| 9 | Announce | input + button calling `announce` / `useAnnounce` |
| 10 | Region options | position select, swipe direction select, expanded toggle, animation toggle |

Main region: one `ToastRegion` at the app root with the position from section 10.

### 1.1 Shared CSS (`src/styles.css`, copied per example)

Demonstrates the `data-*` / CSS-variable contract only:
- stacking with `transform: translateY(calc(var(--notice-offset) * -1))` and
  `[data-expanded]` vs collapsed (`scale(calc(1 - var(--notice-index) * 0.05))`),
- `[data-state="closed"]` exit keyframes (when the built-in animation is off),
- swipe: `translate: var(--notice-swipe-x) 0` and `[data-swipe="cancel"]` transition back,
- Progress bar recipe from 03-2 §1.6,
- intent colors via `[data-intent="…"]`,
- `prefers-reduced-motion` override.

Same file content in all six examples (Oxfmt-formatted), so a CSS fix is copied mechanically.

## 2. Per-example notes

| Example | Stack | Notes |
| --- | --- | --- |
| `vanilla` | Vite, `src/main.ts`, `index.html` | uses managed `createToastRegion({ container })` for the main region and **prop-getter mode** for the scoped widget (section 6), so both modes are exercised; `createAlert`/`createBanner` in bind mode on static HTML |
| `react` | Vite + React 19 | render-function children with a custom toast component; `useAnnounce`; controlled Banner with `open`/`onOpenChange`; `<StrictMode>` on |
| `vue` | Vite + Vue 3.5 | `<script setup>` SFCs are fine in the **example** (only the package forbids `.vue`); scoped slot; `v-model:open` |
| `svelte` | Vite + Svelte 5 | snippets; `bind:open`; `useToasts` counter in the header |
| `nextjs` | Next.js App Router | `app/layout.tsx` renders a `"use client"` `<Toaster />` wrapper with `ToastRegion`; a client page triggers toasts; a Server Action returns a result the client turns into `toast.success`; a Server Component renders an `Alert.Root` (SSR markup check); `next build` must pass |
| `astro` | Astro + React/Vue/Svelte integrations | one page with three islands (React, Vue, Svelte) each calling `toast()`, and **one** React `ToastRegion` — proves the default store is shared across bundled Core copies; Vue/Svelte Alert islands SSR-rendered |

## 3. Workspace wiring

- `package.json` per example: `private: true`, `version: "1.0.0-beta.1"`, name `@zealakit/notice-<fw>-example`, adapter
  dependency `workspace:*`, scripts `dev`, `build`, `preview` (Overlay's).
- Astro: add the Astro/renderer entries to `pnpm-workspace.yaml`
  `minimumReleaseAgeExclude` as Overlay does.
- Oxlint: keep the `examples/vanilla/index.html` a11y rule override only if the static markup
  needs it (prefer valid markup).

## 4. Verification

| Check | How |
| --- | --- |
| Build | `pnpm -r --filter './examples/*' run build` passes |
| Manual smoke (per example) | run `pnpm dev:<fw>`, go through sections 1–10; F8 focuses the list; Escape dismisses; hover pauses Progress; swipe on touch emulation; VoiceOver/NVDA reads toasts once (polite) and errors assertively |
| SSR | `examples/nextjs` page source contains the region `<section>` and the Alert markup; no hydration warnings in console |
| Shared store | `examples/astro`: toasts from all three islands appear in the single React region |

Record manual results in the PR description (no automated browser tests are added; Overlay
has none either).

## 5. Done when

All six examples build; the smoke checklist above is ticked for each; examples use only public
adapter exports (`grep -R "notice-core" examples` is empty).
