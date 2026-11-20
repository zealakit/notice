# Plan 09 · part 1: READMEs (root + packages, EN / VI / CN)

Status: **proposal — not implemented**.

Order: **09-1**. Runs after 08 (the API is final and examples prove it). Part 2
(`09-docs-2.md`) writes the user-facing skills and finalizes `.agents/`.

Scope: `README.md`, `README_VI.md`, `README_CN.md` at the root and in
`packages/{core,vanilla,react,vue,svelte}` (18 files), `assets/images/notice-cover.jpg`,
`.agents/skills/readme-system/SKILL.md` Profile, `scripts/check-readmes.mjs` package list.

**Scope rule:** document implemented behavior only, following the readme-system skill copied
from Overlay. English is the source; VI and CN mirror it with identical headings (anchors
match). Absolute GitHub links only (npm breaks relative links).

---

## 1. readme-system Profile (Notice values)

| Key | Value |
| --- | --- |
| Project name | `Zealakit Notice` |
| Org / repo | `zealakit/notice` |
| Absolute base | `https://github.com/zealakit/notice/blob/main` |
| Cover image | `<base>/assets/images/notice-cover.jpg?raw=true` |
| License line | `MIT © Zealakit` |
| Languages | EN `README.md`, VI `README_VI.md`, CN `README_CN.md` |
| Units | root + `packages/{core,vanilla,react,vue,svelte}` |
| Layouts | core / vanilla → kernel; react / vue / svelte → component |
| Package READMEs excluded | `examples/`, `monitor/` |
| Internal agent skills | `.agents/skills/{notice,readme-system}/SKILL.md` |
| User-facing integration skills | `skills/notice-*.md` |
| Checker | `pnpm readme:check` |
| Architecture skill | `.agents/skills/notice/SKILL.md` |

Canonical Note (EN; translated once per language and reused verbatim):

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It
> ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS
> variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications
> and notification centers are not implemented.

## 2. Root README (hub)

Sections (Overlay's root order):
1. H1 `Zealakit Notice`, cover, language switcher, one-line description, Note.
2. `## Packages` — table: package, framework, npm badge, README link (Core **not** listed as
   installable; a footnote says it is internal and bundled).
3. `## Features` — zero-provider `toast.*`; single `ToastRegion` with optional
   `createToastStore`; Toast / Alert / Banner compound parts; `data-*` state hooks; WAI-ARIA
   wiring + announcer; hover/focus/visibility pause; swipe; SSR-safe; ESM, no runtime deps.
4. `## Quick start` — one tab-like subsection per framework (install + 10-line example).
5. `## Styling` — the attribute and CSS-variable tables from 01 §4 (single source table, linked
   from package READMEs instead of duplicated).
6. `## Accessibility` — landmark + hotkey, announcer politeness rules, focus rules, Escape,
   reduced motion, what screen readers hear.
7. `## Agent Skills` — links to `skills/notice-*.md`.
8. `## Development` — commands from AGENTS (short).
9. `## License`.

## 3. Package READMEs (spokes)

### 3.1 Component layout (react / vue / svelte)

Install → Import → `## ToastRegion` → `## toast()` (shortcuts, promise, update, dismiss, upsert
by id) → `## createToastStore` (limit, overflow, duration, configure, pause/resume, scoped
regions) → `## Toast` (parts table) → `## Alert` → `## Banner` → `## useToasts` (+
`useAnnounce` for React/Vue; `announce` for Svelte) → framework section (React: `### Next.js
App Router` and `"use client"`; Vue: `### Nuxt / SSR` note limited to what is tested; Svelte:
`### SvelteKit` note) → `## Styling hooks` (link to root tables + per-part summary) →
`## Agent Skill` → `## License`.

Every props table follows the skill rule: columns `Prop | Type | Default | Description`,
sentences end with a period, last row describes forwarding (`...rest` / attrs fallthrough /
`asChild`), 1–2 consequence sentences after each table. Each default is checked against the
source when writing.

### 3.2 Kernel layout

- **vanilla:** Install → Public API (`createToastRegion` both modes, `createAlert`,
  `createBanner`, `applyProps`, `toast`, `createToastStore`, `announce`) → Markup (what the
  default renderer outputs) → Usage → Lifecycle (`destroy`) → Styling hooks → Agent Skill →
  License.
- **core:** short internal README: "Private — bundled into each adapter, never installed";
  module map (01–03 folders) and the export list as an internal reference; no install section.

### 3.3 Content that must appear (from the plans)

| Topic | Source |
| --- | --- |
| Duration rules (Infinity, loading default, reset on intent change) | 02-1 §2.2, 02-2 §2 |
| Timers only run while a region is mounted | 02-2 §2 |
| SSR: `toast()` on the server is ignored for the default store | 02-2 §5 |
| One region per store warning | 02-1 §6 |
| Action closes Toast, never Alert/Banner | 03-2 §1.4, §5.3 |
| Progress CSS recipe | 03-2 §1.6 |
| Exit: built-in animation vs consumer CSS + 10 s cap | 03-1 §6, 03-2 §4 |
| Hotkey label in the region name | 03-1 §2.1 |
| Swipe ignores buttons/links inside the toast | 03-2 §2 |

## 4. Cover image

`assets/images/notice-cover.jpg`, same size/format as `overlay-cover.jpg`; alt text "Zealakit
Notice". (Design work, not code.)

## 5. Checker

`scripts/check-readmes.mjs`: units list = root + five packages; enforce EN/VI/CN heading
parity, absolute links, H1 = package name (root H1 = project name), Note identical within a
language.

## 6. Done when

`pnpm readme:check` passes; every code sample in the READMEs is copied from a compiling example
(08) or type-checks in a scratch file; VI/CN reviewed by a native speaker (record reviewer in
the PR).
