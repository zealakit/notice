---
name: notice-architecture
description: >-
  Use for any Zealakit Notice code, test, documentation, or release work:
  deciding where logic belongs, implementing packages, keeping Core and
  adapters separated, validating behavior, and packaging releases.
---

# Zealakit Notice

Read `.agents/AGENTS.md` first. Keep this file compact; add separate skills only for other source trees.

## Map

```text
vanilla ─┐
react ───┤
vue ─────┼──> @zealakit/notice
svelte ──┘

examples/* -> adapters
READMEs (EN/VI/CN) -> product documentation
```

- **Core** (`packages/core`) owns everything that is not framework lifecycle: types, the toast
  store + factory, timers, pause sources, the imperative `toast` API, the announcer, the region
  controller (landmark, hotkey, focus, hover/focus/visibility pause, height measurement,
  presence), Toast part ARIA wiring, swipe, the Alert/Banner controller, the `data-*`
  vocabulary, and the animation runner.
- **Adapters** own framework lifecycle and rendering idioms:
  - vanilla: explicit controllers (`createToastRegion`, `createAlert`, `createBanner`,
    `applyProps`) with deterministic `destroy()`
  - react: compound components + `useSyncExternalStore` + callback refs + `"use client"`
  - vue: compound components (render functions, no `.vue` in the package) + composables
  - svelte: Svelte 5 runes + `.svelte` parts exported from the root entry + snippets
- **Docs** live only in the root and package READMEs (EN, VI, CN), structured by the
  [readme-system skill](../readme-system/SKILL.md). There is no `docs/` folder. Keep examples as
  integration references, not a documentation app.

## Tree

```text
notice/
├── .agents/
│   ├── AGENTS.md                 # hard rules, commands, boundaries
│   ├── rules/notice.mdc          # editor always-apply rule
│   └── skills/
│       ├── notice/SKILL.md       # this workflow
│       └── readme-system/SKILL.md # README structure spec
├── AGENTS.md    -> .agents/AGENTS.md
├── CLAUDE.md    -> .agents/AGENTS.md
├── .cursor      -> .agents
├── assets/images/                # README cover
├── examples/                     # vanilla, react, vue, svelte, nextjs, astro
├── packages/
│   ├── core/                     # types, store, timer, api, props, region, presence,
│   │                             #   toast, gesture, announce, animation, dismissible
│   ├── vanilla/                  # DOM controllers + applyProps
│   ├── react/                    # components + hooks
│   ├── vue/                      # components + composables
│   └── svelte/                   # parts + state helpers
├── monitor/                      # local dependency dashboard
├── plans/                        # implementation proposals, not user docs
├── scripts/                      # packaging, README, animation-parity, size checks
├── skills/                       # user-facing notice-*.md
├── docs/                         # README.md + 9-locale overview/ and packages/<pkg>/overview.<locale>.md
├── README.md -> README.md
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .oxlintrc.json
└── .oxfmtrc.json
```

Each package uses `src/` (public barrel + implementation), `tests/`, and generated `dist/`.
Keep integration demos in `examples/`, documentation in READMEs, and generated output
out of agent guidance.

## Where does it go?

| Change | Owner |
| --- | --- |
| Store, queue, snapshot, subscription | Core `store/` |
| Timers, pause sources | Core `timer/`, store wiring |
| `toast.*`, `toast.promise`, default store | Core `api/`, `store/default-store.ts` |
| `data-*` / CSS-variable names | Core `attributes/names.ts` |
| DOM behavior (hotkey, focus, pause, measure, presence) | Core controllers |
| Toast / Alert / Banner ARIA wiring | Core controllers and part getters |
| Announcement text and politeness | Core `announce/`, region decision |
| Rendering idiom, controlled props, slots, snippets | Adapter package |
| Styling | Never — consumers style through `data-*` / `--notice-*` |

## Boundaries

- Dependency direction: adapters → Core. Never Core → adapter/framework.
- No adapter imports another adapter.
- Core has **no runtime dependencies** and imports no framework.
- No default CSS or styling system.
- Do not add speculative APIs, placeholders, or unimplemented components.
- Keep `workspace:^` for Core in adapter manifests.

## Change workflow

1. Identify the owning package and existing tests.
2. Put shared contracts/state machine/DOM policy in Core; framework lifecycle in the adapter.
3. Use TypeScript `type` aliases, `import type`, explicit `.js` relative imports.
4. Keep imports SSR-safe: no browser globals at module init or during render.
5. Clean up listeners, observers, timers, animations, and focus state.
6. Export only implemented public APIs and their types from `src/index.ts`.
7. Add focused tests in the owning package; run `pnpm check`.
8. Update `docs/overview/overview.<locale>.md` and `docs/packages/<pkg>/overview.<locale>.md` (all 9 locales) when public behavior changes; load the
   [readme-system skill](../readme-system/SKILL.md) and run `pnpm readme:check`.
9. If you add a `data-*` attribute or CSS variable, add it to `attributes/names.ts`, the
   `docs/overview/overview.<locale>.md` tables (all 9 locales) and the example CSS.

### Framework notes

- **React:** `"use client"` where required; `useSyncExternalStore` for store/controller state;
  callback refs drive connect/disconnect symmetrically (Strict Mode safe); exit animations must
  finish before the element unmounts.
- **Vue:** `shallowRef` mirror of controller state, correct watcher flush, `onScopeDispose`;
  components are render functions, never `.vue` files.
- **Svelte:** Svelte 5 runes only; the package builds with `svelte-package` (not plain `tsc`);
  parts live in `src/parts/` and are re-exported from the root entry `src/index.ts`. Tests
  compile `.svelte` files through a `registerHooks` loader in `tests/setup.ts`.
- **Vanilla:** `applyProps` diffs attributes/listeners and returns a cleanup; `destroy()`
  restores DOM state and removes created elements.

## Lint and format

- `pnpm lint` runs **oxlint**; `pnpm lint:fix` applies its safe fixes. `pnpm format` runs
  **oxfmt**; `pnpm format:check` is the CI check. Configuration lives in `.oxlintrc.json` and
  `.oxfmtrc.json`; never add a second linter or formatter.
- Oxfmt uses 2 spaces, double quotes, semicolons, trailing commas, and an 80-column print width.
  Markdown, YAML, and HTML are intentionally left unformatted, and Svelte formatting stays off.
- Lint findings that cannot be fixed in scope need a reason:
  `// oxlint-disable-next-line <plugin>/<rule> -- <reason>`. Oxlint reports unused directives,
  so delete suppressions that no longer apply.

## Verification

```bash
pnpm --filter @zealakit/notice-<pkg> run typecheck
pnpm --filter @zealakit/notice-<pkg> run test
pnpm lint
pnpm format:check
pnpm check
```

- Tests use Node + happy-dom, React Testing Library, Vue Test Utils, and compiled Svelte
  fixtures. Do not add a second test framework/DOM library.
- Per-primitive size budgets live in `scripts/check-size.mjs`; run `pnpm check:size` after Core
  changes. If a primitive outgrows its budget, raise it with the maintainer, not in the code.
- Adapter export snapshots live in each `tests/exports.test.ts`; update them when the public
  barrel changes.
- For real focus, animation, or layout bugs, verify in a browser against an example. Do not
  claim a visual fix from mocked geometry alone. `scripts/browser-smoke.mjs` drives Vue,
  Svelte, and Next.js examples with real pointer/keyboard/announcer checks (not part of
  `pnpm check`; needs Playwright + Chrome and the example preview servers).
- Manual accessibility checklist: F8 reaches the list; Escape dismisses the focused toast;
  hovering pauses the timer; errors are announced assertively; VoiceOver/NVDA read each toast
  once; no hydration warnings in React/Vue/Svelte examples. Real-browser axe with colour-
  contrast and landmark rules enabled: `scripts/browser-axe.mjs`. VoiceOver/NVDA scenarios
  live in `plans/11-screen-reader-checklist.md` and stay **unverified** until a human runs them.

## Release

- All five packages share one version and are published to npm (`@zealakit/notice` for Core,
  plus `@zealakit/notice-{vanilla,react,vue,svelte}`). Adapters keep `workspace:^` for Core in
  the repository, and `pnpm pack:packages` / `pnpm npm:publish:*` resolve `workspace:` ranges
  to the published Core version when packing.
- Shared page state in Core (default store, announcer nodes, id counter) lives on `globalThis`
  via `getGlobalState()`. Add any new page-global state the same way, and bump its version when
  a stored shape changes; `tests/bundled-copies.test.ts` guards this.
- Peer ranges: React `^18.0.0 || ^19.0.0`, Vue `^3.5.2`, Svelte `^5.26.0` (the first release whose server compiler handles `bind:` with spread props; verified by installing the tarball against 5.20 to 5.57). `pnpm check:consumers` installs the packed tarballs at these floors and at latest (latest also builds a minimal Next.js App Router app against the packed React tarball) and must pass before a release. Needs network.
- Preflight: `pnpm install --frozen-lockfile`, `pnpm clean`, `pnpm check`, `pnpm readme:check`,
  build every example, then `pnpm pack:packages` (tarballs in `artifacts/`, no publish).
- Inspect each package tarball: only `package.json`, `README*.md`, `LICENSE`, and `dist/**`;
  no `workspace:`, `link:`, or `file:` protocols; `main`/`module`/`types`/`exports` point into
  `dist`; no sources, tests, source maps, absolute paths, or credentials.
- Keep `CHANGELOG.md` current per release; a prerelease version publishes under `--tag beta`
  so it never becomes `latest`.
- Validate the packed tarballs in temporary projects outside the repository. Never validate
  with `workspace:*` aliases or `packages/*` imports.
- Publishing is manual and needs explicit authorization: run `pnpm npm:publish:check`, then
  `pnpm npm:publish:all` (or one package command such as `pnpm npm:publish:core`). The script
  builds and tests Core plus the target packages, packs and inspects each tarball, then
  publishes Core first followed by the adapters. No CI or automated publishing. Tag `vX.Y.Z`
  only after preflight and publish.

## Documentation

- READMEs are the only product documentation; follow the
  [readme-system skill](../readme-system/SKILL.md) for structure, tables, links, and voice.
- User-facing integration skills live in `skills/notice-<framework>.md`; internal agent guidance
  stays in `.agents/`. Link the former from the root and package READMEs, never the latter.
- Keep the root README and package READMEs synchronized with public APIs in EN, VI, and CN.
- Use absolute GitHub links, because npm breaks relative ones.
- Document implemented behavior only; state limitations clearly. There is no docs app.

## Reuse

To support another source tree, copy this file to
`.agents/skills/<source>/SKILL.md`, change `name`/`description` and paths, and add it to
`.agents/AGENTS.md`. Keep hard repository rules in `AGENTS.md`; keep this file compact.
