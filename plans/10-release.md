# Plan 10: First release — bundling, tarball checks, isolated consumers, publish

Status: **proposal — not implemented**.

Order: **10**. Runs last, after 09-2.

Scope: `scripts/{bundle-core.mjs,pack-packages.mjs,npm-publish.ts}`, package versions,
`CHANGELOG.md` (new), `packages/core/tests/bundled-copies.test.ts` (exists from 02-2 — extended
here), git tag.

**Scope rule:** no behavior changes. Publishing is manual and needs explicit authorization from
the maintainer at the time of publishing; this plan never runs `npm publish` on its own.

Version: every `package.json` is **`1.0.0-beta.1`** (set in plan 00, unchanged since). This
plan publishes that version as is. Moving to `1.0.0` (or another beta) is a separate decision
the maintainer makes at publish time; all five packages always share one version.

---

## 1. Bundling Core

`scripts/bundle-core.mjs` (Overlay's, renamed in 00):
- copies `packages/core/dist` → `<adapter>/dist/vendor/core/`,
- rewrites every `@zealakit/notice-core` specifier in `.js`, `.d.ts`, `.svelte` to a relative
  path,
- removes Core from `dependencies` (Core has no runtime deps to add back),
- repacks with `npm pack --ignore-scripts`.

Extend `bundled-copies.test.ts`: build two vendored copies (simulate the React and Vue
tarballs), import both, assert one default store, one announcer node pair, one id counter.

## 2. Preflight

```bash
pnpm install --frozen-lockfile
pnpm clean
pnpm check
pnpm readme:check
pnpm -r --filter './examples/*' run build
pnpm pack:packages
```

## 3. Tarball inspection (per adapter)

Must contain only `package.json`, `README*.md`, `LICENSE`, `dist/**` (incl.
`dist/vendor/core/**`). Must not contain: `workspace:`, `@zealakit/notice-core` outside the
vendor folder, sources, tests, source maps, absolute paths, credentials. Manifest has
`repository`, `homepage`, `bugs`, `license`, `engines`, peers (React `^18 || ^19`, Vue `^3.5`,
Svelte `^5`), `sideEffects`, `exports` pointing into `dist`. `npm-publish.ts check` automates
these assertions (Overlay's checks with Notice names).

## 4. Isolated consumers

For each adapter, in a temp dir outside the repo: install the tarball + framework peer from the
registry, then
- TypeScript build of a file that imports every public export,
- Node SSR import (`node -e "import('@zealakit/notice-react')"` and framework SSR render of a
  region + Alert),
- React: a Next.js App Router build with the region in the layout,
- one page that installs **two** adapter tarballs (React + Vue) and checks that `toast()` from
  either shows in one region (shared default store across bundled copies).

Never validate with `workspace:` aliases or `packages/*` imports.

## 5. Versioning and changelog

- Versions stay `1.0.0-beta.1` in all five packages (Core too, even though private) and in the
  examples. A later bump changes all of them together.
- A prerelease must be published under a dist-tag so it doesn't become `latest`:
  `npm-publish.ts` passes `--tag beta` whenever the version contains `-`.
- `CHANGELOG.md`: `## 1.0.0-beta.1` with Added: Toast/Alert/Banner, `toast.*`, `createToastStore`,
  `ToastRegion`, announcer, swipe, pause sources, `data-*` contract — per adapter.

## 6. Publish (manual, authorized)

1. `pnpm npm:publish:check`.
2. With explicit maintainer approval: `pnpm npm:publish:all` (or per adapter).
3. Tag `v1.0.0-beta.1` only after preflight and publish succeed; push tag.
4. Verify the four packages on npm render their README (absolute links, cover image).

No CI or automated publishing is added (Overlay parity).

## 7. Done when

All four adapters are on npm at the same version, the tag exists, the isolated-consumer checks
in §4 are recorded in the release PR, and Core is not on npm.
