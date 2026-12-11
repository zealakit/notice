# Agent instructions (Zealakit Notice)

Zealakit Notice is a **pnpm monorepo** of headless, accessible notification primitives —
**Toast**, **Alert**, **Banner** and screen-reader **Announcer** — for Vanilla TypeScript, React,
Vue, and Svelte. There is one shared runtime kernel (`@zealakit/notice`); adapters are thin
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
| Internal framework-agnostic kernel | `packages/core/` | `@zealakit/notice` |
| Imperative DOM adapter | `packages/vanilla/` | `@zealakit/notice-vanilla` |
| React adapter | `packages/react/` | `@zealakit/notice-react` |
| Vue adapter | `packages/vue/` | `@zealakit/notice-vue` |
| Svelte adapter | `packages/svelte/` | `@zealakit/notice-svelte` |
| Integration examples | `examples/{vanilla,react,vue,svelte,nextjs,astro}/` | private |
| Product documentation | `README.md` (`README.md` symlink) + `docs/overview/overview.<locale>.md` + `docs/packages/<pkg>/overview.<locale>.md` (9 locales) + `packages/*/README.md` (npm cards) | — |
| User-facing integration skills | `skills/notice-*.md` | — |
| Dependency monitor | `monitor/` | local dashboard |
| Release packaging helper | `scripts/pack-packages.mjs` | — |
| README structure check | `scripts/check-readmes.mjs` | — |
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
pnpm check        # build + typecheck + test + lint + format:check + check:size
pnpm clean        # remove package/example build output and local tarballs
pnpm pack:packages # pack all five package tarballs into artifacts/ (no publish)
pnpm release:check # full checks + package tarballs (no publish)
pnpm npm:publish:check # build + test + pack/inspect all five packages (no publish)
pnpm npm:publish:all   # same preflight, then publish all five packages
pnpm readme:check # README structure: 9-locale parity, root symlink, npm cards, absolute links, no wrapped paragraphs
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
  positioning library. The animation timing types come from `@zealakit/ui-engine/presence`
  (E37); notice owns its defaults.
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
  `packages/core/src/attributes/names.ts` only. A new name requires a row in the
  `docs/overview/overview.<locale>.md` tables in all 9 locales and a consumer in the example CSS.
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
- **Public packaging:** `@zealakit/notice` and the four adapters (`@zealakit/notice-vanilla`,
  `@zealakit/notice-react`, `@zealakit/notice-vue`, `@zealakit/notice-svelte`) are all published
  to npm (`"private": false`). Each adapter declares `@zealakit/notice` and `@zealakit/ui-engine`
  as peer dependencies.
- **Documentation:** product documentation lives in `README.md` (symlinked from root
  `README.md`), `docs/overview/overview.<locale>.md`, and `docs/packages/<pkg>/overview.<locale>.md`
  across 9 locales (`en-US`, `vi-VN`, `zh-CN`, `ru-RU`, `es-ES`, `ja-JP`, `lo-LA`, `fr-FR`, `de-DE`),
  with concise real `packages/<pkg>/README.md` npm cards, following the
  [readme-system skill](skills/readme-system/SKILL.md). Keep runnable integration references in
  `examples/`. `plans/` holds implementation proposals, not user docs.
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
`pnpm check:size`, and `pnpm readme:check` pass. Examples still build (and SSR examples build)
against the local workspace packages. Update this file and the
[skill](skills/notice/SKILL.md) when boundaries, commands, or workflows change.
