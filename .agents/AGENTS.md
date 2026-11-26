# Agent instructions (Zealakit Notice)

Zealakit Notice is a **pnpm monorepo** of headless, accessible notification primitives —
**Toast**, **Alert**, **Banner** and screen-reader **Announcer** — for Vanilla TypeScript, React,
Vue, and Svelte. There is one shared runtime kernel (`@zealakit/notice-core`); adapters are thin
and idiomatic to their framework.

This file is the root agent guidance. `.agents/` is the single source of truth for
repository-specific AI instructions: `AGENTS.md`, `CLAUDE.md`, and `.cursor/` are symlinks
into it — never duplicate instruction content outside `.agents/`.

## Always follow

- **Skill:** [.agents/skills/notice/SKILL.md](skills/notice/SKILL.md)
- **README skill:** [.agents/skills/readme-system/SKILL.md](skills/readme-system/SKILL.md)
  (load it before touching any README)
- **Rules:** [.agents/rules/](rules/)

Load the Notice skill before code, test, docs, or release work. Copy and adapt it only when
adding support for another source tree; keep hard rules here.

## Quick map

| Area | Path | Package |
| --- | --- | --- |
| Internal framework-agnostic kernel | `packages/core/` | `@zealakit/notice-core` |
| Imperative DOM adapter | `packages/vanilla/` | `@zealakit/notice-vanilla` |
| React adapter | `packages/react/` | `@zealakit/notice-react` |
| Vue adapter | `packages/vue/` | `@zealakit/notice-vue` |
| Svelte adapter | `packages/svelte/` | `@zealakit/notice-svelte` |
| Integration examples | `examples/{vanilla,react,vue,svelte,nextjs,astro}/` | private |
| Product documentation | root `README*.md` + `packages/*/README*.md` (EN, VI, CN) | — |
| User-facing integration skills | `skills/notice-*.md` | — |
| Dependency monitor | `monitor/` | local dashboard |
| Release packaging helper | `scripts/pack-packages.mjs` | — |
| README structure check | `scripts/check-readmes.mjs` | — |
| Animation parity check | `scripts/check-animation-parity.mjs` | — |
| Core size budget check (per primitive) | `scripts/check-size.mjs` | — |
| Agent skills | `.agents/skills/{notice,readme-system}/SKILL.md` | — |
| Implementation proposals | `plans/` | — |

## Commands

```bash
pnpm install
pnpm build        # builds packages in topological order (build core first)
pnpm typecheck    # requires a successful build (adapters resolve core from dist)
pnpm test         # core + vanilla + react + vue + svelte tests (Node test runner + happy-dom)
pnpm lint         # Oxlint (lint only)
pnpm lint:fix     # Oxlint with autofixes
pnpm format       # Oxfmt (write)
pnpm format:check # Oxfmt (check only, used in CI)
pnpm check        # build + typecheck + test + lint + format:check + check:animation + check:size
pnpm clean        # remove package/example build output and local tarballs
pnpm pack:packages # pack the four adapter tarballs, Core bundled in, into artifacts/ (no publish)
pnpm release:check # full checks + package tarballs (no publish)
pnpm npm:publish:check # build + test all five, pack/bundle/inspect the four adapters (no publish)
pnpm npm:publish:all   # same preflight, then publish the four adapters (Core is never published)
pnpm readme:check # README structure: EN/VI/CN parity, absolute links, H1 = package name
pnpm check:animation # shared animation contract matches ../overlay when it is checked out
pnpm check:size   # each Core primitive stays within 3 KB min+gz; no CSS
pnpm check:consumers # install packed tarballs at peer floors + latest; latest also runs a Next.js App Router build against the React tarball (needs network and pnpm pack:packages)
pnpm check:browser-axe # real-browser axe-core on every example preview (contrast + landmark ON; needs Playwright + Chrome + previews)
# Real-browser smoke for examples/vue|svelte|nextjs (after their preview servers are up; needs Playwright + Chrome):
#   node scripts/browser-smoke.mjs
# Screen-reader manual checklist (unverified until a human runs VO/NVDA): plans/11-screen-reader-checklist.md

pnpm dev:vanilla
pnpm dev:react
pnpm dev:vue
pnpm dev:svelte
pnpm dev:nextjs
pnpm dev:astro

pnpm monitor      # dependency dashboard at http://127.0.0.1:4177
```

## Hard boundaries

- **Dependency direction:** adapters → core. Core never imports React, Vue, Svelte, or any
  adapter. No adapter imports another adapter. No circular dependencies.
- **Core is framework-free and dependency-free:** no framework runtime, no runtime
  `dependencies`, no styling, no positioning engine. Core owns the store, timers, pause
  sources, imperative API, announcer, region controller, Toast part ARIA wiring, swipe,
  Alert/Banner controller, `data-*` vocabulary, and the animation runner.
- **Prop getters, not rendering:** Core controllers return framework-neutral `ElementProps`
  dictionaries (`attrs`, `style`, `on`, `ref`). Vanilla applies them with `applyProps`; React,
  Vue, and Svelte translate them with a per-adapter `normalize-props.ts`. Adapt behavior only
  in Core; adapters own rendering idioms and lifecycle.
- **Never import another Zealakit component** (only `@zealakit/ui-engine`, X36) and never depend on a
  positioning library. `pnpm check:animation` only *reads* `../overlay` at dev time and skips
  when the sibling repo is absent; nothing ships or depends on it.
- **Page-global state** (default toast store, announcer nodes, id counter) goes through
  `getGlobalState()` (`globalThis` + versioned `Symbol.for` key), never a bare module-level
  variable, so adapters bundling separate Core copies still share it. Bump `STATE_VERSION` when
  a stored shape changes; `tests/bundled-copies.test.ts` guards it.
- **SSR safety:** never touch `window`, `document`, `navigator`, or `matchMedia` during module
  initialization or during React/Vue/Svelte render. Guard DOM work behind `isBrowser()` or
  lifecycle effects/actions. The server snapshot is always empty.
- **No CSS:** the Announcer's visually-hidden inline style is the only structural style. Every
  part is styled by consumers through `data-*` attributes and `--notice-*` variables.
- **One styling vocabulary:** attribute and CSS-variable names come from
  `packages/core/src/attributes/names.ts` only. A new name requires a row in the root README
  tables in all three languages and a consumer in the example CSS.
- **Examples use public surfaces:** `examples/*` import only `@zealakit/notice-<framework>`.
  They never import another adapter, Core, or `packages/*/src`.
- **TypeScript:** `type` aliases, not `interface` (except ambient declaration merging);
  `import type` for type-only imports; ESM with explicit `.js` relative specifiers. Files and
  folders are `kebab-case`; exported React/Vue/Svelte components are `PascalCase`.
- **Tests:** Node test runner + happy-dom only (plus React Testing Library, Vue Test Utils, and
  compiled Svelte fixtures), always against `dist`. Do not add a second test framework or DOM
  library.
- **Package surface:** do not export speculative or unimplemented APIs. No placeholder
  components. Each adapter's `tests/exports.test.ts` records the public barrel.
- **Core size budget:** each Core primitive (tree-shaken) ≤ 3 KB min+gz (toast-api 3.5 KB, alert-banner 4 KB, region 6.5 KB), 0 KB CSS (`pnpm check:size`). If a feature
  cannot fit, raise it with the maintainer instead of raising the budget.
- **Public packaging:** only the four adapters are published to npm. Core is `"private": true`
  and never published: `scripts/bundle-core.mjs` copies the built Core into each adapter
  tarball (`dist/vendor/core/`), rewrites `@zealakit/notice-core` imports to relative paths,
  and removes the Core dependency (Core has no runtime dependencies). Never document Core as an
  install or configuration entry point.
- **Documentation:** there is intentionally no `docs/` folder and no separate docs app. Product
  documentation lives only in the root README and package READMEs, in EN, VI, and CN, following
  the [readme-system skill](skills/readme-system/SKILL.md). Keep runnable integration
  references in `examples/`. `plans/` holds implementation proposals, not user docs.
- **Two skill layers:** `skills/notice-*.md` teach an agent to *use* the packages in an app;
  `.agents/` teaches an agent to *work on* this repository. Link the former from READMEs, never
  the latter.
- **Lint/format:** Oxc only — `oxlint` for linting and `oxfmt` for formatting, configured in
  `.oxlintrc.json` and `.oxfmtrc.json`. Do not add a second linter or formatter. Oxfmt uses
  2 spaces, double quotes, semicolons, trailing commas, and an 80-column print width.
- **Suppressions need a reason:** write `// oxlint-disable-next-line <plugin>/<rule> -- <reason>`
  and keep the reason specific. Prefer a fix over a suppression; delete a suppression when
  `reportUnusedDisableDirectives` says it is unnecessary.

## Definition of done

`pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint`, `pnpm format:check`,
`pnpm check:animation`, `pnpm check:size`, and `pnpm readme:check` pass. Examples still build (and SSR examples build)
against the local workspace packages. Update this file and the
[skill](skills/notice/SKILL.md) when boundaries, commands, or workflows change.
