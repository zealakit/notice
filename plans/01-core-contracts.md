# Plan 01: Core contracts — types, attribute vocabulary, ids, global state, animation

Status: **proposal — not implemented**.

Order: **01**. Runs after `00-init-src.md`. Every later plan imports the names fixed here; a
rename after this plan lands is a cross-package change.

Scope: `packages/core/src/{types,utils,attributes,animation}/**`, `packages/core/src/index.ts`,
`packages/core/tests/**`, `scripts/check-animation-parity.mjs`. No store, no DOM controllers.

**Scope rule:** this plan adds pure types, constants and small pure helpers. Nothing here reads
`window`/`document` at module init. Every export added here is used by plan 02 or 03; nothing
is exported "for later".

---

## 1. Intents and politeness — `types/intent.ts`

```ts
/** Semantic intent of a notice. Reflected as `data-intent`. */
export type NoticeIntent = "neutral" | "info" | "success" | "warning" | "error" | "loading";

/** Screen-reader urgency. Reflected through the announcer or the root role. */
export type NoticePoliteness = "polite" | "assertive";
```

Constants (`types/intent.ts`, exported):

| Name | Value |
| --- | --- |
| `NOTICE_INTENTS` | `["neutral","info","success","warning","error","loading"] as const` |
| `DEFAULT_INTENT` | `"neutral"` |

Helper `resolvePoliteness(intent, explicit?)`:

| Intent | Default politeness |
| --- | --- |
| `error`, `warning` | `assertive` |
| `neutral`, `info`, `success`, `loading` | `polite` |

An explicit value always wins. Unknown intents throw `TypeError("[notice-core] Unknown intent
\"…\".")` from `assertIntent(value)` (used by store `add`/`update`).

---

## 2. Toast data — `types/toast.ts`

All content fields are generic (`TContent`) so each adapter narrows them (React `ReactNode`,
Vue `NoticeContent`, Svelte `string | Snippet`, Vanilla `string | Node`). Core never renders
content; it only reads it for the announcer fallback when it is a `string`.

```ts
export type ToastId = string;

export type ToastDismissReason =
  | "timeout"       // auto-dismiss timer elapsed
  | "close"         // Close part activated
  | "action"        // Action part activated (and not prevented)
  | "escape"        // Escape while focus is inside the toast
  | "swipe"         // swipe passed the threshold
  | "limit"         // pushed out by overflow: "dismiss-oldest"
  | "programmatic"; // toast.dismiss(), promise without a success/error state, clear()

export type ToastAction<TContent = unknown> = {
  /** Visible label content. */
  label: TContent;
  /** Text read to screen readers in the announcement, e.g. "Undo with the Undo button". */
  altText: string;
  /** Call `event.preventDefault()` to keep the toast open. */
  onClick?: (event: Event, toast: ToastRecord<TContent>) => void;
};

export type ToastOptions<TContent = unknown> = {
  /** Reuse an id to update an existing toast instead of adding a new one (upsert). */
  id?: ToastId;
  intent?: NoticeIntent;
  title?: TContent;
  description?: TContent;
  action?: ToastAction<TContent>;
  /** Milliseconds. `Infinity` = persistent. Defaults to the store duration (loading: Infinity). */
  duration?: number;
  /** When false, Close/Escape/swipe cannot dismiss it (timeout and programmatic still can). Default true. */
  dismissible?: boolean;
  politeness?: NoticePoliteness;
  onDismiss?: (toast: ToastRecord<TContent>, reason: ToastDismissReason) => void;
  /** Free-form consumer data, passed through untouched. */
  meta?: Record<string, unknown>;
};

/** Patch for toast.update(); `id` is not patchable. */
export type ToastUpdate<TContent = unknown> = Omit<ToastOptions<TContent>, "id">;

export type ToastState = "queued" | "open" | "closing";

/** Immutable record stored in the snapshot. A new object on every change. */
export type ToastRecord<TContent = unknown> = Readonly<{
  id: ToastId;
  state: ToastState;
  intent: NoticeIntent;
  title: TContent | undefined;
  description: TContent | undefined;
  action: ToastAction<TContent> | undefined;
  duration: number;
  dismissible: boolean;
  politeness: NoticePoliteness;
  meta: Record<string, unknown> | undefined;
  createdAt: number;   // Date.now() at add
  updatedAt: number;   // Date.now() at last update
  /** Increments on every content/intent update; regions re-announce when it changes. */
  revision: number;
  dismissReason: ToastDismissReason | undefined; // set when state becomes "closing"
}>;
```

`onDismiss` is stored on an internal side table, not on the record (the record stays plain
data and safe to compare). It still appears in `ToastOptions`.

---

## 3. Store, region and dismissible option types

Declared here (implemented in 02/03) so adapters can type props early:

- `types/store.ts`: `ToastStoreOptions` (`limit`, `overflow: "queue" | "dismiss-oldest"`,
  `duration`), `ToastStoreSnapshot<T>` (`toasts`, `queued`, `paused`), `ToastStore<T>` method
  signatures, `PauseSource = "hover" | "focus" | "hidden" | "blur" | "swipe" | "manual"`.
  Full semantics in 02-1 §2.
- `types/region.ts`: `ToastPosition` (`"top-left" | "top-center" | "top-right" |
  "bottom-left" | "bottom-center" | "bottom-right"`), `SwipeDirection` (`"right" | "left" |
  "up" | "down" | "none"`), `ToastRegionOptions` (03-1 §2).
- `types/dismissible.ts`: `DismissibleKind = "alert" | "banner"`,
  `DismissibleChangeReason = "close" | "timeout" | "programmatic"`, `DismissibleOptions`
  (03-2 §5).
- `types/props.ts`: `ElementProps`, `ElementEventMap` (03-1 §1).

---

## 4. Attribute and CSS-variable vocabulary — `attributes/names.ts`

One constant table; every controller and test imports from here, nothing writes literal
attribute strings.

### 4.1 Part markers

| Constant | Attribute | On |
| --- | --- | --- |
| `ATTR_REGION` | `data-notice-region` | region wrapper |
| `ATTR_LIST` | `data-notice-list` | region list (`<ol>`) |
| `ATTR_TOAST` | `data-notice-toast` | Toast root |
| `ATTR_ALERT` | `data-notice-alert` | Alert root |
| `ATTR_BANNER` | `data-notice-banner` | Banner root |
| `ATTR_PART` | `data-notice-part` = `title \| description \| action \| close \| progress` | sub-parts |

### 4.2 State attributes

| Attribute | Values | On | Meaning |
| --- | --- | --- | --- |
| `data-state` | `open` \| `closed` | roots + all parts | `closed` during exit (Toast `closing`, Alert/Banner exit) |
| `data-intent` | `NoticeIntent` | roots + all parts | semantic intent |
| `data-paused` | present / absent | region, Toast root, Progress, Alert/Banner root when timed | timer paused |
| `data-timer` | `running` \| `paused` \| `none` | Progress | `none` = persistent / no timer |
| `data-swipe` | `start` \| `move` \| `cancel` \| `end` | Toast root | gesture phase; absent when idle |
| `data-swipe-direction` | `SwipeDirection` | Toast root, region | configured direction |
| `data-index` | `0…n` (0 = newest) | Toast root | stacking order |
| `data-front` | present / absent | Toast root | newest visible toast |
| `data-expanded` | present / absent | region, Toast root | region hovered/focused or `expanded` forced |
| `data-position` | `ToastPosition` | region | for consumer CSS only |
| `data-empty` | present / absent | region | no open/closing toasts |
| `data-dismissible` | present / absent | Toast root, Alert/Banner root | can be closed by the user |

Boolean attributes are written as `""` when true and omitted (not `"false"`) when false.

### 4.3 CSS custom properties

| Constant | Property | On | Value |
| --- | --- | --- | --- |
| `VAR_INDEX` | `--notice-index` | Toast root | same as `data-index` |
| `VAR_COUNT` | `--notice-count` | region, Toast root | number of open+closing toasts |
| `VAR_HEIGHT` | `--notice-height` | Toast root | measured px height |
| `VAR_OFFSET` | `--notice-offset` | Toast root | sum of heights of newer toasts + gaps (px) |
| `VAR_FRONT_HEIGHT` | `--notice-front-height` | region | height of the front toast (px) |
| `VAR_SWIPE_X` / `VAR_SWIPE_Y` | `--notice-swipe-x` / `--notice-swipe-y` | Toast root | live drag delta (px) |
| `VAR_DURATION` | `--notice-duration` | Progress, timed roots | total ms |
| `VAR_REMAINING` | `--notice-remaining` | Progress, timed roots | ms left at last state change |
| `VAR_PROGRESS` | `--notice-progress` | Progress | `remaining / duration` at last state change (0–1) |

All values are strings with units (`"120px"`, `"5000ms"`, `"0.42"`).

Helpers (exported, pure):
- `boolAttr(value: boolean): "" | undefined`
- `px(value: number): string`, `ms(value: number): string`, `ratio(value: number): string`
  (clamped 0–1, 4 decimals).

---

## 5. Utilities — `utils/`

| File | Export | Contract |
| --- | --- | --- |
| `global-state.ts` | `getGlobalState<T>(name, create)` | Overlay's implementation with key `@zealakit/notice-core/v${STATE_VERSION}/${name}`, `STATE_VERSION = 1`. Lazy, `globalThis` only |
| `dom.ts` | `isBrowser()`, `ownerDocument(node?)`, `ownerWindow(node?)`, `contains(parent, child)` | never evaluated at import; `isBrowser` = `typeof window !== "undefined" && typeof document !== "undefined"` |
| `id.ts` | `createId(prefix)` | `${prefix}-${n}` from a counter in `getGlobalState("id-counter")`; prefixes `notice-toast`, `notice-title`, `notice-description`, `notice-alert`, `notice-banner` |
| `warn.ts` | `warnOnce(key, message)` | `console.warn("[notice] " + message)` once per key; silent when `process.env.NODE_ENV === "production"` is detectable (guarded `typeof process`) |
| `emitter.ts` | `createEmitter()` → `{ subscribe(fn) → unsubscribe, emit() }` | listeners are a `Set`; emit iterates a copy; a listener that throws does not stop the others (rethrown async via `queueMicrotask`) |

Toast ids from `toast()` use `createId("notice-toast")`. Consumers can pass their own `id`.

---

## 6. Shared animation contract — `types/animation.ts` + `animation/normalize.ts`

Notice copies Overlay's **shared subset** exactly (same names, field order, JSDoc), between the
markers:

```ts
// ── shared with @zealakit/overlay (keep in sync, see plans/01-core-contracts.md §6) ──
export type AnimationTimingFunction = …;   // Overlay text, verbatim
export type AnimationEasing = …;           // verbatim
export type AnimationConfig = { enabled?; duration?; delay?; easing? }; // Overlay's fields minus type/direction/custom, JSDoc verbatim
export type AnimationSetting = boolean | AnimationConfig;               // Overlay JSDoc: disabled unless true / object
export type ResolvedAnimationConfig = { enabled; duration; delay; easing };
// ── end shared ──
```

Defaults follow Overlay (not Disclosure): **disabled unless `true` or a config object**,
`DEFAULT_ANIMATION_DURATION = 160`, `DEFAULT_ANIMATION_DELAY = 0`,
`DEFAULT_ANIMATION_EASING = "ease-in-out"`.

`normalizeAnimationConfig(setting)` mirrors Overlay's validation: non-finite / negative
`duration`/`delay` throw `RangeError("[notice-core] animation.<name> must be a finite
non-negative number.")`, blank easing throws. Disabled → `{ enabled: false, duration: 0,
delay: 0, easing }`.

What "enabled" does is Notice-specific (03-2 §4): a built-in WAAPI fade + 8px slide. When
disabled, exits wait for the consumer's own CSS animations (03-1 §6). Either way the config
shape is the shared one.

`scripts/check-animation-parity.mjs` (adapted from Disclosure):
1. Extracts the five shared declarations from Notice and from
   `../overlay/packages/core/src/types/animation.ts`, drops Overlay-only fields
   (`type`, `direction`, `custom`), compares text including JSDoc.
2. Skips with `ℹ ../overlay not checked out` (exit 0) when the sibling repo is missing.
3. Fails on any difference with a diff-style message.

---

## 7. Core barrel

`packages/core/src/index.ts` re-exports `types/`, `utils/` (except internal `emitter`, kept
importable by path for other Core modules only), `attributes/`, `animation/normalize.ts`.
Adapters may import any Core export; users never do.

---

## 8. Tests (`packages/core/tests/`)

| File | Covers |
| --- | --- |
| `intent.test.ts` | `resolvePoliteness` table; explicit override; `assertIntent` throws on unknown |
| `attributes.test.ts` | `boolAttr`, `px`, `ms`, `ratio` (clamping, rounding); constant names are unique |
| `global-state.test.ts` | same object for same name; different names isolated; key uses `v1`; works with no `window` |
| `id.test.ts` | monotonically increasing, prefix kept, shared across two dynamic imports of `dist` copies (copy `dist` to a temp dir and import both) |
| `warn.test.ts` | warns once per key; silent in production |
| `emitter.test.ts` | subscribe/unsubscribe; unsubscribe during emit; throwing listener does not block others |
| `animation.test.ts` | normalize defaults, disabled shape, validation errors (messages match) |
| `ssr.test.ts` | import `dist/index.js` with no DOM globals (separate process via `node --test` without setup) — no throw |

## 9. Done when

- `pnpm --filter @zealakit/notice-core run typecheck` and `run test` pass.
- `pnpm check:animation` passes with `../overlay` checked out.
- `pnpm lint` passes; no `interface`, all relative imports end in `.js`.
- Adapter barrels are still `export {};` (they start re-exporting in 04–07).
