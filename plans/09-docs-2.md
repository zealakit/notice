# Plan 09 · part 2: user-facing skills and final `.agents/`

Status: **proposal — not implemented**.

Order: **09-2**. Runs after `09-docs-1.md`.

Scope: `skills/notice-{vanilla,react,vue,svelte}.md`, `.agents/AGENTS.md`,
`.agents/skills/notice/SKILL.md`, `.agents/rules/notice.mdc`.

**Scope rule:** user-facing skills teach an AI agent to *use* the packages in an app; internal
`.agents/` guidance teaches an agent to *work on* this repo. Never link `.agents/` from
READMEs; READMEs link `skills/`.

---

## 1. User-facing skills — `skills/notice-<fw>.md`

Skeleton (Overlay's, ~150–180 lines each):

```text
# Notice for <Framework>
## Install
## Import
## Rules
## ToastRegion
## toast()
## Toast
## Alert
## Banner
## Styling
## Verify
## Full API      → absolute link to the package README
```

Rules section (same facts in all four, framework wording adapted):
- Mount exactly one `ToastRegion` per store, at the app root; never unmount it conditionally.
- Call `toast.*` from handlers/effects/modules, not during render or on the server.
- Use `createToastStore` + a second region for widget/modal-scoped queues.
- Give every `Toast.Action` an `altText`.
- Style with `data-*` and `--notice-*`; there are no style props.
- Persistent toasts need `duration: Infinity` and should stay dismissible.
- Don't import `@zealakit/notice-core`.

Verify section, written as checks: F8 reaches the list; Escape dismisses the focused toast;
hovering pauses; errors are announced assertively; no hydration warnings (React/Vue/Svelte).

## 2. `.agents/AGENTS.md` (final)

Replace the 00 skeleton with the full Overlay-shaped file:

- Intro: what Notice is; Core + four adapters.
- Always follow: notice skill, readme-system skill, rules.
- Quick map table: packages, examples, READMEs, skills, monitor, scripts, plans.
- Commands (from 00 §4.1).
- Hard boundaries:
  - adapters → Core only; Core imports no framework and has **no runtime dependencies**;
  - all behavior in Core controllers; adapters only translate `ElementProps` and own lifecycle;
  - page-global state only through `getGlobalState()`; bump `STATE_VERSION` on shape changes;
    `tests/bundled-copies.test.ts` guards it;
  - SSR: no DOM at import or render; server snapshot is always empty;
  - attribute/CSS-variable names come from `attributes/names.ts` only; new names need a README
    table update in all three languages;
  - no CSS shipped (announcer visually-hidden inline style is the only exception);
  - shared animation contract mirrors Overlay; run `pnpm check:animation`;
  - TypeScript `type`, `import type`, `.js` specifiers, kebab-case files;
  - no speculative exports; export snapshots in each adapter's `tests/exports.test.ts`;
  - tests: Node test runner + happy-dom (+ RTL / Vue Test Utils / compiled Svelte), against
    `dist`; no second framework;
  - READMEs are the only docs; `plans/` are proposals.
- Definition of done: `pnpm check`, `pnpm readme:check`, examples build.

## 3. `.agents/skills/notice/SKILL.md`

Overlay's skill shape:
- Map diagram (00 §2) and Tree (00 §3).
- "Where does it go?" table: store/timer/API → Core `store`/`timer`/`api`; DOM behavior →
  Core controllers; rendering idiom → adapter; styling → never.
- Change workflow (8 steps, Overlay's) + Notice step: "If you add a `data-*`/CSS var, add it
  to `names.ts`, the root README tables (EN/VI/CN) and the example CSS."
- Framework notes: React `useSyncExternalStore` + callback refs + `"use client"`; Vue
  `shallowRef` mirror + no `.vue` in the package; Svelte runes + `svelte-package` + loader
  tests; Vanilla `applyProps` diffing + `destroy` restores.
- Verification commands; manual a11y checklist from 08 §4.
- Release section pointing to plan 10's steps once implemented.

## 4. `.agents/rules/notice.mdc`

Overlay's rule list adapted (Core framework-free, no deps, SSR, no CSS, controllers own
behavior, tests, build order, READMEs only, load skills).

## 5. Done when

Four skills exist and every code block in them compiles against the packages (copy into the
matching example temporarily and build); `AGENTS.md`/`CLAUDE.md`/`.cursor` symlinks resolve;
no `.agents/` link appears in any README (`grep -R "\.agents" README*.md packages/*/README*.md`
is empty).
