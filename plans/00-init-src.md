# Plan 00: initialize the Notice source tree (structure only)

Status: **proposal — not implemented**.

Goal: lay out the `zealakit/notice` repository so it has **the same shape as `../overlay`**
(and, where they agree, `../disclosure`): a pnpm monorepo of headless, accessible notification
primitives — **`Toast`**, **`Alert`**, **`Banner`** and the screen-reader **`Announcer`** — for
Vanilla TypeScript, React, Vue and Svelte, following the product spec §7 "Expected API &
Interaction Ergonomics" and the BRD (scope §4, non-goals §5, success metrics §6; traced in §3.4).

**Scope rule:** this plan creates folders, manifests, configs, tooling and agent/README
skeletons only. It writes **no runtime behavior**: no store, no timers, no components, no
tests with assertions. Source barrels stay `export {};` until plans 01–07 implement them — the
shared hard rule forbids exporting anything speculative.

Version: every `package.json` (root, five packages, six examples) is **`1.0.0-beta.1`** and stays
there through plans 00–09, because nothing is published yet. Only plan 10 may change it.

---

## 0. Plan series

| Order | File | Owns |
| --- | --- | --- |
| 00 | `00-init-src.md` | this file — repo skeleton, tooling, spec → file map |
| 01 | `01-core-contracts.md` | Core types, `data-*` / CSS-variable vocabulary, ids, global state, shared animation contract |
| 02 | `02-core-store-1.md` | `createToastStore`: records, queue, limit/overflow, snapshot, subscribe, region connect |
| 02 | `02-core-store-2.md` | timers + pause sources, imperative `toast` API, `toast.promise`, default store, SSR rules |
| 03 | `03-core-dom-1.md` | prop-getter model, region controller (landmark, hotkey, focus, pause, measurement, presence, announcement) |
| 03 | `03-core-dom-2.md` | Toast part getters, swipe gesture, announcer, animation runner, Alert/Banner controller |
| 04 | `04-vanilla.md` | `createToastRegion`, `createAlert`, `createBanner`, `applyProps` |
| 05 | `05-react-1.md` | `ToastRegion`, `Toast.*`, `useToasts`, prop normalization, `asChild` |
| 05 | `05-react-2.md` | `Alert.*`, `Banner.*`, `useAnnounce`, SSR / `"use client"`, React tests |
| 06 | `06-vue.md` | Vue adapter (scoped slots, `v-model:open`, composables) |
| 07 | `07-svelte.md` | Svelte 5 adapter (snippets, bindable props, `.svelte` parts) |
| 08 | `08-examples.md` | `examples/{vanilla,react,vue,svelte,nextjs,astro}` |
| 09 | `09-docs-1.md` | READMEs (root + 5 packages × EN/VI/CN), readme-system Profile |
| 09 | `09-docs-2.md` | user-facing `skills/notice-*.md`, `.agents/` final content |
| 10 | `10-release.md` | bundling Core, tarball checks, isolated consumers, publish |

Dependencies: `00 → 01 → 02-1 → 02-2 → 03-1 → 03-2 → {04, 05-1 → 05-2, 06, 07} → 08 → 09-1 →
09-2 → 10`. Plans 04, 05, 06, 07 are independent of each other once 03-2 is done.

---

## 1. References (verified)

| Concern | `../overlay` | `../disclosure` | Notice picks |
| --- | --- | --- | --- |
| Shared runtime | `packages/core` (private, bundled into adapters by `scripts/bundle-core.mjs`) | none — logic mirrored per package | **Core**, like Overlay (§2) |
| Build | `tsc -p tsconfig.json`; Svelte `svelte-package -i src -o dist` | same | same |
| Tests | Node test runner + happy-dom, against `dist`, `.ts` only | same | same |
| Lint / format | Oxc: `oxlint` + `oxfmt` | same | same |
| TS | `^6.0.3`, base `NodeNext`, `type` aliases, `.js` specifiers | same | same |
| Agents | `.agents/` source of truth; `AGENTS.md`, `CLAUDE.md`, `.cursor` symlinks | same | same |
| Docs | Root + package `README.md` / `README_VI.md` / `README_CN.md`, no `docs/` | same | same |
| Animation contract | `packages/core/src/types/animation.ts` | shared block in `packages/*/src/animation.ts` + `check:animation` | Core `types/animation.ts`, checked against Overlay (plan 01 §6) |
| Page-global state | `getGlobalState()` on `globalThis` + versioned `Symbol.for` | — | same as Overlay |
| Component parts | React own impl; Vue/Svelte/Vanilla over Core DOM controller | per-package | **all four** adapters over Core controllers (§2) |
| Examples | `vanilla, react, vue, svelte, nextjs, astro` | `vanilla, react, vue, svelte, nextjs` | Overlay's six |
| Monitor | `monitor/` (`pnpm monitor`) | same | copied as is |

---

## 2. Architecture decision: Core kernel + prop getters

The spec requires **zero-provider imperative invocation** (`toast.success`, `toast.error`,
`toast.promise`, `toast.update`, `toast.dismiss` from components, API interceptors, state stores
or plain TS modules). That needs one page-wide default store that every adapter and every call
site reaches, plus a `createToastStore` factory for isolated queues. Mirroring that four times
(Disclosure style) would mean four schedulers to keep in sync, so Notice follows Overlay:

```text
vanilla ─┐
react ───┤
vue ─────┼──> @zealakit/notice-core   (private, vendored into each adapter tarball)
svelte ──┘

examples/* -> adapters
```

- **Core** owns everything that is not framework lifecycle: types, store + factory, timers,
  pause sources, the imperative API, the announcer, the region controller (landmark, hotkey,
  focus, hover/focus/visibility pause, height measurement, presence), Toast part ARIA wiring,
  swipe, the Alert/Banner controller, the `data-*` vocabulary and the animation runner.
- Core controllers expose **prop getters** returning a framework-neutral `ElementProps`
  dictionary (`attrs`, `style`, `on`, `ref`, plan 03-1 §1). Vanilla applies them with
  `applyProps`; React/Vue/Svelte translate them with a small per-adapter `normalize-props.ts`.
  This is how all four adapters reach behavior parity without reimplementing it.
- **Adapters** own rendering idioms only: React render-function children and `open` /
  `defaultOpen` / `onOpenChange`; Vue scoped slots and `v-model:open`; Svelte 5 snippets and
  `$bindable` props; Vanilla explicit controllers with `destroy()`.
- Core has **no runtime dependencies**, imports no framework, ships no CSS (the announcer's
  visually-hidden inline style is the only structural style, like Disclosure's `styles.ts`).
- Page-global state (default store, announcer nodes, id counter) goes through
  `getGlobalState()` with key `@zealakit/notice-core/v<N>/<name>`, so adapters that bundle
  their own Core copy still share one store and one announcer.
- Each adapter **re-exports** `toast`, `createToastStore`, `getDefaultToastStore`, `announce`
  and the public types from Core, so users never import Core.

---

## 3. Target tree

```text
notice/
├── .agents/
│   ├── AGENTS.md                    # hard rules, commands, boundaries (skeleton here, final in 09-2)
│   ├── rules/notice.mdc             # editor always-apply rule
│   └── skills/
│       ├── notice/SKILL.md          # architecture + change workflow
│       └── readme-system/SKILL.md   # copied from ../overlay, Profile adapted in 09-1
├── AGENTS.md    -> .agents/AGENTS.md
├── CLAUDE.md    -> .agents/AGENTS.md
├── .cursor      -> .agents
├── .vscode/settings.json
├── assets/images/                   # README cover (09-1)
├── examples/
│   ├── vanilla/  react/  vue/  svelte/  nextjs/  astro/
├── monitor/                         # index.html, server.ts, tsconfig.json, README.md, reports/.gitkeep
├── packages/
│   ├── core/  vanilla/  react/  vue/  svelte/
├── plans/                           # proposals, not docs
├── scripts/
│   ├── bundle-core.mjs
│   ├── pack-packages.mjs
│   ├── npm-publish.ts
│   ├── check-readmes.mjs
│   ├── check-animation-parity.mjs
│   ├── check-size.mjs
│   └── tsconfig.json
├── skills/                          # user-facing notice-{vanilla,react,vue,svelte}.md (09-2)
├── README.md  README_VI.md  README_CN.md
├── LICENSE                          # exists
├── .gitignore
├── .oxlintrc.json
├── .oxfmtrc.json
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

### 3.1 Per-package skeleton

```text
packages/<pkg>/
├── src/index.ts          # public barrel — `export {};` until the owning plan lands
├── tests/
│   ├── setup.ts          # happy-dom Window → globalThis (Svelte: + registerHooks loader)
│   ├── support/dom.ts    # resetDom, key/pointer/focus dispatchers
│   └── tsconfig.json
├── package.json
├── tsconfig.json
├── LICENSE
└── README.md  README_VI.md  README_CN.md
```

`tests/setup.ts` is copied from the matching Overlay package; `tests/support/dom.ts` keeps only
`resetDom` and the event dispatchers (no geometry helpers — Notice does no positioning). With no
`*.test.ts` files, `node --test tests/*.test.ts` must still exit 0: the test script uses
`node --test` with the glob quoted so an empty match is not an error (verify on Node 20/22/24;
if it fails, add one `tests/smoke.test.ts` that imports `../dist/index.js` and asserts nothing
else).

### 3.2 Source layout (names fixed now, filled by later plans)

Empty folders are not committed; this table only fixes the names later plans must use.

**Core** (`packages/core/src/`):

| Folder | Files | Plan |
| --- | --- | --- |
| `types/` | `intent.ts`, `toast.ts`, `store.ts`, `region.ts`, `dismissible.ts`, `props.ts`, `animation.ts`, `index.ts` | 01 |
| `utils/` | `global-state.ts`, `dom.ts` (`isBrowser`, `ownerDocument`), `id.ts`, `warn.ts`, `emitter.ts`, `index.ts` | 01 |
| `attributes/` | `names.ts` (`data-*` + CSS var constants), `index.ts` | 01 |
| `store/` | `create-toast-store.ts`, `queue.ts`, `snapshot.ts`, `default-store.ts`, `index.ts` | 02-1 / 02-2 |
| `timer/` | `create-timer.ts`, `pause-set.ts`, `index.ts` | 02-2 |
| `api/` | `create-toast-api.ts`, `promise.ts`, `index.ts` | 02-2 |
| `props/` | `element-props.ts` (`ElementProps`, `mergeProps`), `index.ts` | 03-1 |
| `region/` | `create-region-controller.ts`, `hotkey.ts`, `focus.ts`, `measure.ts`, `index.ts` | 03-1 |
| `presence/` | `wait-for-exit.ts`, `index.ts` | 03-1 |
| `toast/` | `toast-parts.ts`, `index.ts` | 03-2 |
| `gesture/` | `swipe.ts`, `index.ts` | 03-2 |
| `announce/` | `announcer.ts`, `index.ts` | 03-2 |
| `animation/` | `normalize.ts`, `run-animation.ts`, `reduced-motion.ts`, `index.ts` | 01 / 03-2 |
| `dismissible/` | `create-dismissible-controller.ts`, `dismissible-parts.ts`, `index.ts` | 03-2 |

**Adapters:**

| Package | `src/` | Plan |
| --- | --- | --- |
| vanilla | `apply-props.ts`, `toast-region.ts`, `default-render.ts`, `alert.ts`, `banner.ts`, `index.ts` | 04 |
| react | `normalize-props.ts`, `slot.tsx`, `hooks/{use-toasts,use-controller,use-announce}.ts`, `components/toast/*`, `components/alert/*`, `components/banner/*`, `components/shared/*`, `index.ts` | 05-1 / 05-2 |
| vue | `normalize-props.ts`, `composables/{use-toasts,use-announce,use-controller}.ts`, `components/{toast-region,toast-parts,alert,banner,shared}.ts` (render functions, no `.vue`), `index.ts` | 06 |
| svelte | `normalize-props.ts`, `state/{use-toasts,controller}.svelte.ts`, `parts/*.svelte`, `parts/context.ts`, `parts/types.ts`, `index.ts` | 07 |

### 3.3 Spec §7 → location map

| Spec item | Core | Vanilla | React | Vue | Svelte |
| --- | --- | --- | --- | --- | --- |
| `toast.*` imperative API | `api/` + `store/default-store.ts` | re-export | re-export | re-export | re-export |
| `createToastStore` | `store/create-toast-store.ts` | re-export | re-export | re-export | re-export |
| `ToastRegion` (+ `store` prop) | `region/` | `createToastRegion` | `ToastRegion` | `ToastRegion` | `ToastRegion` |
| `Toast` parts | `toast/toast-parts.ts` | prop getters / default render | `Toast.*` | `Toast.*` | `Toast.*` |
| `Alert` parts | `dismissible/` | `createAlert` | `Alert.*` | `Alert.*` | `Alert.*` |
| `Banner` parts | `dismissible/` | `createBanner` | `Banner.*` | `Banner.*` | `Banner.*` |
| `data-*` hooks | `attributes/names.ts` | via getters | via getters | via getters | via getters |
| Screen-reader dispatch | `announce/` | `announce` | `useAnnounce` (+ `announce`) | `useAnnounce` (+ `announce`) | `announce` |
| Controlled visibility | `dismissible/` | `open` / `onOpenChange` | `open` / `defaultOpen` / `onOpenChange` | `v-model:open` | `bind:open` |
| Dynamic list rendering | `store` snapshot | `render` option | render-function children | scoped default slot | `children` snippet |

### 3.4 BRD → plan traceability

| BRD item | Owner | Notes |
| --- | --- | --- |
| §4.1 zero styles, `data-*` hooks, compound parts | 01 (`attributes/`), 03-2, 04–07 | Only structural style: the announcer's visually-hidden inline style |
| §4.2 singleton `toast`, `createToastStore`, `store` prop, FIFO/LIFO, `maxVisible`, overflow, `promise()` | 02-1, 02-2 | SSR: the default store is browser-only; server code uses `createToastStore` per request (02-2) |
| §4.3 `ToastRegion`, timers (hover / focus / hidden / blur pause), swipe, `Escape` | 02-2, 03-1, 03-2 | Both `hidden` and `blur` are pause sources; the region hotkey moves focus only on the key press, never on show |
| §4.4 `Alert` / `Banner`, controlled + uncontrolled | 03-2 (`dismissible/`), 04–07 | One `NoticeIntent` set for all primitives (01 §1); Banner requires an accessible label |
| §4.5 `Announcer` / `announce` | 03-2 (`announce/`) | Announcer nodes are created lazily by `announce()`, so no adapter renders an `Announcer` component. **Open:** confirm with the BRD owner that `announce` / `useAnnounce` satisfies the `Announcer` name |
| §5 no `@zealakit/overlay` import | AGENTS.md hard boundary (§6) | `check:animation` only *reads* `../overlay` at dev time and skips when it's missing; nothing ships or depends on it |
| §6 Core ≤ 3 KB min+gz, 0 KB CSS | `check:size` (§5) | **Per primitive** (decided after 02-1): each entry in `PRIMITIVES` is bundled tree-shaken on its own, shared code counted in each, and must stay ≤ 3072 B, except `toast-api` (store + timers + imperative API) and `region` (controller + toast parts + swipe + announcer + runner, measured without the store), which are budgeted at 3584 B and 6656 B (raised after plans 02-2 and 03-2), and `alert-banner` (timer, presence, announcer, runner), budgeted at 4096 B. The whole barrel is not budgeted. The whole barrel is reported, not enforced. Each plan that lands a primitive adds its entry; if one can't fit, raise it with the BRD owner |
| §6 zero serious/critical axe violations | `axe-core` dev dep in adapters (§4.2), audits in 04–07 | Manual VoiceOver / NVDA passes are recorded in 08 |

---

## 4. Manifests

### 4.1 Root `package.json`

- `name: "@zealakit/notice"`, `private: true`, `version: "1.0.0-beta.1"`, `type: module`,
  `packageManager: "pnpm@12.18.0"`, `license: MIT`, `author: "nqhed - Huy Ed. Nguyen"`,
  `repository: git+https://github.com/zealakit/notice.git`, keywords: `notice, toast,
  notification, alert, banner, snackbar, headless, accessibility, a11y, ui, zealakit, react,
  vue, svelte, vanilla`.
- `devDependencies`: `oxfmt 0.79.0`, `oxlint 1.94.0`, `@types/node ^24.19.0`, `typescript ^6.0.3`,
  `esbuild` (pinned to the version the examples' Vite already resolves; used only by
  `check:size`).
- Scripts (Overlay's set, renamed):

| Script | Command |
| --- | --- |
| `build` | `pnpm -r --filter './packages/*' run build` (topological: core first) |
| `build:<pkg>` | `pnpm --filter @zealakit/notice-<pkg> run build` (core, vanilla, react, vue, svelte) |
| `typecheck` | `pnpm -r --filter './packages/*' run typecheck` (requires a build) |
| `test` | core → vanilla → react → vue → svelte, in sequence |
| `lint` / `lint:fix` / `format` / `format:check` | Oxc (`oxlint` / `oxfmt`) |
| `check` | `pnpm build && pnpm typecheck && pnpm test && pnpm lint && pnpm format:check && pnpm check:animation && pnpm check:size` |
| `check:animation` | `node scripts/check-animation-parity.mjs` |
| `check:size` | `node scripts/check-size.mjs` (requires a build) |
| `clean` | `pnpm -r exec rm -rf dist .next .astro && rm -rf artifacts` |
| `dev:<example>` | vanilla, react, vue, svelte, nextjs, astro |
| `monitor` | `node --strip-types monitor/server.ts` |
| `readme:check` / `pack:packages` / `release:check` | as Overlay |
| `npm:publish:check` / `:<adapter>` / `:all` | as Overlay (Core never published) |

### 4.2 Package manifests

| Field | core | vanilla | react | vue | svelte |
| --- | --- | --- | --- | --- | --- |
| name | `@zealakit/notice-core` | `@zealakit/notice-vanilla` | `@zealakit/notice-react` | `@zealakit/notice-vue` | `@zealakit/notice-svelte` |
| private | `true` | — | — | — | — |
| `dependencies` | none | `@zealakit/notice-core: workspace:^` | same | same | same |
| peers | — | — | `react`, `react-dom` `^18.0.0 \|\| ^19.0.0` | `vue ^3.5.0` | `svelte ^5.0.0` |
| dev deps | `happy-dom ^21.0.4` | `happy-dom`, `axe-core` | + `@testing-library/react`, `react`, `react-dom`, `@types/react*` | + `@vue/test-utils`, `vue` | + `@sveltejs/package ^3.0.2`, `svelte`, `svelte-check ^4.7.8` |

`axe-core` goes into all four adapters (the table's "+" means "in addition to the vanilla
column"). Plan 00 checks only that `axe.run` works under happy-dom on an empty page. If it
doesn't, the axe audits move to a browser run of the examples (plan 08), and this table drops
the dependency.
| `sideEffects` | `false` | `false` | `false` | `false` | `["**/*.svelte"]` |

Shared fields copied from Overlay: `type: module`, `engines.node >=20`,
`files: [dist, README.md, LICENSE]`, `exports` `{types, import, default}` (Svelte adds
`svelte`), `main`/`module`/`types`, `publishConfig.access: public` (adapters only), `homepage`,
`bugs`, `repository.directory`, scripts `build`, `dev`, `typecheck`, `test`, `test:watch`,
`clean`, `prepack`. All five packages share one version: `1.0.0-beta.1`.

### 4.3 TypeScript configs

- `tsconfig.base.json`: copy of Overlay's (`ES2022`, `DOM`, `NodeNext`, strict,
  `verbatimModuleSyntax`, `noEmit`, `noUnused*`, `types: []`).
- `packages/*/tsconfig.json`: `extends ../../tsconfig.base.json`, `rootDir: src`,
  `outDir: dist`, `declaration: true`, `noEmit: false`, `include: ["src"]`; React adds
  `jsx: react-jsx`.
- `packages/*/tests/tsconfig.json`: `extends ../../../tsconfig.base.json`, `noEmit`,
  `allowImportingTsExtensions`, `types: ["node"]`.

### 4.4 Workspace and tooling files

- `pnpm-workspace.yaml`: `packages/*`, `examples/*`; `allowBuilds` (`esbuild`, `sharp`) and the
  Oxc `minimumReleaseAgeExclude` entries; Astro entries added with
  `examples/astro` in plan 08.
- `.oxlintrc.json` / `.oxfmtrc.json`: Oxc configuration, keeping the `**/tests/**`,
  `*.vue`/`*.svelte` and `examples/vanilla/index.html` rule overrides.
- `.gitignore`: Disclosure's (`monitor/reports/*`, `artifacts/`, `*.tsbuildinfo`, …),
  **without** the `/plans` line so plans are tracked in this repo.
- `.vscode/settings.json`: `cSpell.words: ["vite", "zealakit"]`.

---

## 5. Scripts

| File | Source | Changes |
| --- | --- | --- |
| `scripts/bundle-core.mjs` | Overlay | `CORE_NAME = "@zealakit/notice-core"`, specifier regex; Core has no runtime deps, so the dependency swap only removes Core |
| `scripts/pack-packages.mjs` | Overlay | package list |
| `scripts/npm-publish.ts` | Overlay | package names; keep the "Core never published" guard |
| `scripts/check-readmes.mjs` | Overlay | package list / H1 names |
| `scripts/check-animation-parity.mjs` | Disclosure | compares `packages/core/src/types/animation.ts` with `../overlay/packages/core/src/types/animation.ts` (plan 01 §6); exits 0 with a notice while the file doesn't exist |
| `scripts/check-size.mjs` | new | bundles each primitive entry of `packages/core/dist` in memory with esbuild (tree-shaken, `minify`, `format: esm`), gzips with `node:zlib`, fails any entry above **3072 bytes** (whole barrel printed for information only); also fails if any package `dist/` has a `.css` file or Core's manifest has `dependencies`. Prints the size; passes on the empty tree |
| `scripts/tsconfig.json` | Disclosure | as is |

---

## 6. Agents and docs skeletons

- `.agents/AGENTS.md`: Overlay's sections (intro, Always follow, Quick map, Commands, Hard
  boundaries, Definition of done) with Notice names. Hard boundaries now: dependency direction,
  Core framework-free with no runtime deps, SSR safety, TypeScript rules, naming, no
  speculative exports, Node test runner + happy-dom only, READMEs are the only docs, Core never
  published, page-global state through `getGlobalState()`, never import `@zealakit/overlay` or a
  positioning engine (BRD §5), Core stays within the `check:size` budget. Notice-specific rules
  are added in
  09-2 once implemented.
- `.agents/skills/notice/SKILL.md`: Map (§2 diagram), Tree (§3), Boundaries, Change workflow,
  Verification, Release — adapted from Overlay's skill.
- `.agents/skills/readme-system/SKILL.md`: copy from Overlay; Profile filled in 09-1.
- `.agents/rules/notice.mdc`: Overlay's rule with Notice names, `alwaysApply: true`.
- Symlinks: `AGENTS.md`, `CLAUDE.md` → `.agents/AGENTS.md`; `.cursor` → `.agents`.
- READMEs (root + 5 packages × EN/VI/CN = 18 files): H1 = package name, one-line description,
  `> **Note**` that the package is in development, License section. Core README states it is
  internal and never an install entry point.

---

## 7. Examples

Each example is a private workspace package (`@zealakit/notice-<fw>-example`) with the config
files of the matching Overlay example only (`package.json`, `index.html`, `vite.config.ts`,
`tsconfig.json`, `svelte.config.js`, `next.config.ts`, `astro.config.ts`) and an entry file
that mounts an empty page. Content comes in plan 08.

---

## 8. Steps

1. Root files: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.oxlintrc.json`, `.oxfmtrc.json`,
   `.gitignore`, `.vscode/`.
2. `.agents/` + symlinks.
3. `packages/{core,vanilla,react,vue,svelte}` skeletons (§3.1, §4.2, §4.3).
4. `scripts/` (§5) and `monitor/`.
5. `examples/` (§7).
6. README skeletons (§6).
7. `pnpm install`, commit `pnpm-lock.yaml`.

## 9. Done when

- `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm typecheck`, `pnpm test`, `pnpm lint`,
  `pnpm check:animation`, `pnpm check:size`, `pnpm readme:check` pass.
- `axe.run` runs under happy-dom in one adapter's test setup, or §4.2 is updated to drop
  `axe-core` (see §4.2).
- Every example builds against the workspace packages.
- `pnpm pack:packages` produces four adapter tarballs with Core vendored under
  `dist/vendor/core/` and no `@zealakit/notice-core` / `workspace:` in the manifests.
- No package exports anything besides `export {};`.

## 10. Out of scope

All runtime behavior (plans 01–07), demo content (08), README content and user-facing skills
(09), publishing (10).
