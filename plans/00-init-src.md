# Plan: initialize the Notice source tree (structure only)

Status: **proposal — not implemented**.

Goal: lay out the `zealakit/notice` repository so it has **the same shape as `../overlay`**
(and, where they agree, `../disclosure`): a pnpm monorepo of headless, accessible notification
primitives (toasts) for Vanilla TypeScript, React, Vue, and Svelte.

**Scope rule:** this plan creates folders, manifests, configs, tooling and agent/README
skeletons only. It writes **no runtime behavior**: no toast queue, no timers, no components, no
tests with assertions. Per the shared hard rule, source barrels stay empty (`export {};`) until a
later plan implements a primitive — nothing speculative is exported.

Release target: none. Every package starts at `0.0.0` and stays unpublished.

Order: **0** — runs first. Later plans (`01-…`) implement the primitives on top of this tree.

---

## 1. References (verified)

| Concern | `../overlay` | `../disclosure` | Notice picks |
| --- | --- | --- | --- |
| Shared runtime | `packages/core` (private, bundled into adapters by `scripts/bundle-core.mjs`) | none — logic mirrored per package | **Core**, like Overlay (§2) |
| Build | `tsc -p tsconfig.json`; Svelte `svelte-package -i src -o dist` | same | same |
| Tests | Node test runner + happy-dom, against `dist`, `.ts` only | same | same |
| Lint / format | Biome `2.6.8` | same | same |
| TS | `^6.0.3`, base `NodeNext`, `type` aliases, `.js` specifiers | same | same |
| Agents | `.agents/` source of truth; `AGENTS.md`, `CLAUDE.md`, `.cursor` symlinks | same | same |
| Docs | Root + package `README.md` / `README_VI.md` / `README_CN.md`, no `docs/` | same | same |
| Animation contract | `packages/core/src/types/animation.ts` | shared block in `packages/*/src/animation.ts` + `check:animation` | Core `types/animation.ts`, checked against Overlay (§6) |
| Examples | `vanilla, react, vue, svelte, nextjs, astro` | `vanilla, react, vue, svelte, nextjs` | Overlay's six |
| Monitor | `monitor/` (`pnpm monitor`) | same | copied as is |

---

## 2. Architecture decision: Core kernel

A toast system needs one page-wide store (queue, ids, limit, pause/resume, timers, dismissal
order) shared by every adapter and every `toast()` call site. Mirroring that logic four times
(Disclosure style) would mean four schedulers to keep in sync, so Notice follows Overlay:

```text
vanilla ─┐
react ───┤
vue ─────┼──> @zealakit/notice-core   (private, vendored into each adapter tarball)
svelte ──┘

examples/* -> adapters
```

- Core is framework-free, has no styling, and is `"private": true`.
- Page-global state goes through `getGlobalState()` (`globalThis` + versioned `Symbol.for`
  key), so adapters that each bundle their own Core copy still share one toast store.
- Adapters depend on Core with `workspace:^`; no adapter imports another.

---

## 3. Target tree

```text
notice/
├── .agents/
│   ├── AGENTS.md                    # hard rules, commands, boundaries
│   ├── rules/notice.mdc             # editor always-apply rule
│   └── skills/
│       ├── notice/SKILL.md          # architecture + change workflow
│       └── readme-system/SKILL.md   # copied from ../overlay, Profile adapted
├── AGENTS.md    -> .agents/AGENTS.md
├── CLAUDE.md    -> .agents/AGENTS.md
├── .cursor      -> .agents
├── .vscode/settings.json
├── assets/images/                   # README cover (added later)
├── examples/
│   ├── vanilla/   react/   vue/   svelte/   nextjs/   astro/
├── monitor/                         # index.html, server.ts, tsconfig.json, README.md, reports/.gitkeep
├── packages/
│   ├── core/
│   ├── vanilla/
│   ├── react/
│   ├── vue/
│   └── svelte/
├── plans/                           # proposals, not docs (this file)
├── scripts/
│   ├── bundle-core.mjs
│   ├── pack-packages.mjs
│   ├── npm-publish.ts
│   ├── check-readmes.mjs
│   └── tsconfig.json
├── skills/                          # user-facing: notice-{vanilla,react,vue,svelte}.md
├── README.md  README_VI.md  README_CN.md
├── LICENSE                          # exists
├── .gitignore
├── biome.json
├── package.json
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

### 3.1 Per-package layout

Every package has the same skeleton:

```text
packages/<pkg>/
├── src/index.ts          # public barrel — `export {};` until 01 lands
├── tests/
│   ├── setup.ts          # happy-dom Window → globalThis (Svelte: + registerHooks loader)
│   ├── support/dom.ts    # resetDom + event dispatchers
│   └── tsconfig.json
├── package.json
├── tsconfig.json
├── LICENSE
└── README.md  README_VI.md  README_CN.md
```

Folders reserved inside `src/` (created empty, filled by later plans; names follow Overlay):

| Package | `src/` folders |
| --- | --- |
| core | `types/`, `store/`, `timer/`, `controller/`, `animation/`, `events/`, `utils/` (incl. `global-state.ts`, `dom.ts`) |
| vanilla | `declarative/` (`data-*` init), `components/` |
| react | `components/`, `hooks/`, `animation/` |
| vue | `components/` (render functions, no `.vue`), `composables/` |
| svelte | `parts/` (`.svelte`), `actions/`, `components/` |

Empty folders are kept out of git (no `.gitkeep` churn); they are listed here only so 01 uses
these names.

---

## 4. Manifests

### 4.1 Root `package.json`

- `name: "@zealakit/notice"`, `private: true`, `version: "0.0.0"`, `type: module`,
  `packageManager: "pnpm@12.18.0"`, `license: MIT`, `author: "nqhed - Huy Ed. Nguyen"`,
  `repository: git+https://github.com/zealakit/notice.git`.
- `devDependencies`: `@biomejs/biome 2.6.8`, `@types/node ^24.19.0`, `typescript ^6.0.3`.
- Scripts (Overlay's set, renamed):

| Script | Command |
| --- | --- |
| `build` | `pnpm -r --filter './packages/*' run build` |
| `build:<pkg>` | `pnpm --filter @zealakit/notice-<pkg> run build` (core, vanilla, react, vue, svelte) |
| `typecheck` | `pnpm -r --filter './packages/*' run typecheck` |
| `test` | core → vanilla → react → vue → svelte, in sequence |
| `lint` / `lint:fix` / `format` | Biome |
| `check` | `pnpm build && pnpm typecheck && pnpm test && pnpm lint && pnpm check:animation` |
| `check:animation` | `node scripts/check-animation-parity.mjs` (§6) |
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
| `dependencies` | none | `notice-core: workspace:^` | same | same | same |
| peers | — | — | React/ReactDOM `^18.0.0 \|\| ^19.0.0` | Vue `^3.5.0` | Svelte `^5.0.0` |
| test libs | — | — | `@testing-library/react` | `@vue/test-utils` | — |
| `sideEffects` | `false` | `false` | `false` | `false` | `["**/*.svelte"]` |

Shared fields, copied from Overlay: `type: module`, `engines.node >=20`,
`files: [dist, README.md, LICENSE]`, `exports` `{types, import, default}` (+ `svelte`),
`main`/`module`/`types`, `publishConfig.access: public` (adapters only), `homepage`, `bugs`,
`repository.directory`, scripts `build`, `dev`, `typecheck`, `test`, `test:watch`, `clean`,
`prepack`. All packages share one version.

### 4.3 TypeScript configs

- `tsconfig.base.json`: copy of Overlay's (`ES2022`, `NodeNext`, strict, `verbatimModuleSyntax`,
  `noEmit`, `types: []`).
- `packages/*/tsconfig.json`: `extends ../../tsconfig.base.json`, `rootDir: src`,
  `outDir: dist`, `declaration: true`, `noEmit: false`, `include: ["src"]`; React adds
  `jsx: react-jsx`.
- `packages/*/tests/tsconfig.json`: `extends ../../../tsconfig.base.json`, `noEmit`,
  `allowImportingTsExtensions`, `types: ["node"]`.

### 4.4 Workspace and tooling files

- `pnpm-workspace.yaml`: `packages/*`, `examples/*`; `allowBuilds` (`esbuild`, `sharp`) and the
  Biome `minimumReleaseAgeExclude` entries copied from Overlay; Astro entries only when
  `examples/astro` is added.
- `biome.json`: Overlay's, with the `examples/vanilla/index.html` a11y override path kept.
- `.gitignore`: Disclosure's (includes `monitor/reports/*`, `artifacts/`, `*.tsbuildinfo`),
  **without** the `/plans` line so plans are tracked in this repo.
- `.vscode/settings.json`: `cSpell.words: ["vite", "zealakit"]`.

---

## 5. Scripts

| File | Source | Changes |
| --- | --- | --- |
| `scripts/bundle-core.mjs` | Overlay | `CORE_NAME = "@zealakit/notice-core"`, specifier regex |
| `scripts/pack-packages.mjs` | Overlay | package list |
| `scripts/npm-publish.ts` | Overlay | package names; keep "Core never published" guard |
| `scripts/check-readmes.mjs` | Overlay | package list / H1 names |
| `scripts/check-animation-parity.mjs` | Disclosure | compares `packages/core/src/types/animation.ts` with `../overlay` (§6) |
| `scripts/tsconfig.json` | Disclosure | as is |

The scripts are tooling, not runtime behavior, so they are copied in this plan.

---

## 6. Shared animation contract

Notice uses the same `AnimationConfig` family as Overlay and Disclosure. In this plan
`packages/core/src/types/animation.ts` is **not** created; plan 01 adds it with the
`// ── shared with @zealakit/overlay …` markers. Until then `check:animation` reports
"no animation.ts yet" and exits 0, so `pnpm check` passes on the empty tree.

---

## 7. Agents and docs skeletons

- `.agents/AGENTS.md`: Overlay's structure — intro, Always follow, Quick map, Commands, Hard
  boundaries, Definition of done — with Notice names. Hard boundaries copied from Overlay minus
  positioning/Floating UI, plus: toasts render into an `aria-live` region; never steal focus on
  show; timers pause while the document is hidden and while a toast is hovered/focused. These are
  stated as rules for 01, not implemented here.
- `.agents/skills/notice/SKILL.md`: Map, Tree (§3), Boundaries, Change workflow, Verification,
  Release — adapted from Overlay's skill.
- `.agents/skills/readme-system/SKILL.md`: copy from Overlay, Profile set to Notice.
- `.agents/rules/notice.mdc`: Overlay's rule file with Notice names, `alwaysApply: true`.
- Symlinks: `AGENTS.md`, `CLAUDE.md` → `.agents/AGENTS.md`; `.cursor` → `.agents`.
- READMEs (root + 5 packages × EN/VI/CN = 18 files): H1 = package name, one-line description,
  a `> **Note**` that the package is in development, License section. No API sections until 01.
  Core README states it is internal and never an install entry point.
- `skills/notice-<fw>.md`: not created yet — they document APIs that don't exist.

---

## 8. Examples

Each example is a private workspace package (`@zealakit/notice-<fw>-example`) copied from the
matching Overlay example's config files only (`package.json`, `index.html`, `vite.config.ts`,
`tsconfig.json`, `svelte.config.js`, `next.config.ts`, `astro.config.ts`), with an entry file
that mounts an empty page. No demo content until 01.

---

## 9. Steps

1. Root files: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `biome.json`,
   `.gitignore`, `.vscode/`.
2. `.agents/` + symlinks.
3. `packages/{core,vanilla,react,vue,svelte}` skeletons (§3.1, §4.2, §4.3).
4. `scripts/` (§5) and `monitor/`.
5. `examples/` (§8).
6. READMEs (§7).
7. `pnpm install`, commit `pnpm-lock.yaml`.

## 10. Done when

- `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm typecheck`, `pnpm test` (zero tests,
  exit 0), `pnpm lint`, `pnpm check:animation`, `pnpm readme:check` all pass.
- Every example builds against the workspace packages.
- `pnpm pack:packages` produces four adapter tarballs with Core vendored and no
  `@zealakit/notice-core` / `workspace:` left in the manifests.
- No package exports anything besides `export {};`.

## 11. Out of scope

Toast queue, timers, swipe, stacking, promise toasts, components, hooks, real tests, user-facing
skills, cover image, publishing — all owned by later plans.
