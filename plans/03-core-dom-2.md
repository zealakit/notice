# Plan 03 · part 2: Toast parts, swipe, announcer, animation runner, Alert/Banner controller

Status: **proposal — not implemented**.

Order: **03-2**. Runs after `03-core-dom-1.md`. After this plan Core is feature-complete and the
four adapters (04–07) can start in parallel.

Scope: `packages/core/src/{toast,gesture,announce,animation,dismissible}/**`,
`packages/core/tests/{toast-parts,swipe,announcer,animation-runner,dismissible-*}.test.ts`.

**Scope rule:** same as 03-1 — attributes, listeners on adapter-given elements, no rendering,
no CSS beyond the announcer's visually-hidden inline style.

---

## 1. Toast part getters — `toast/toast-parts.ts`

Implemented as functions the region controller binds (`getToastProps(id)` etc., 03-1 §2).
Every getter returns `{ attrs: {}, … }` with `data-state="closed"` for an unknown id (so a
stale render never throws).

Shared on every part: `data-state` (`open` | `closed` from record state),
`data-intent`, `data-notice-part` (except root).

### 1.1 Root — `getToastProps(id)`

| Attr / prop | Value |
| --- | --- |
| element | adapters default to `<li>` |
| `data-notice-toast` | `""` |
| `id` | `notice-toast-<id>` (stable per toast id) |
| `tabindex` | `0` |
| `aria-labelledby` | registered title id (omitted until a Title registers) |
| `aria-describedby` | registered description id (omitted until registered) |
| `data-paused`, `data-expanded` | from store / region |
| `data-index`, `data-front`, `data-dismissible` | 03-1 §7, record |
| `data-swipe`, `data-swipe-direction` | §2 |
| style | `--notice-index`, `--notice-count`, `--notice-height`, `--notice-offset`, `--notice-swipe-x/y` |
| on | `keydown` (Escape, 03-1 §4), `pointerdown/move/up/cancel` (§2) |
| ref | registers root (presence, measurement, focus, announcement) |

### 1.2 Title / 1.3 Description

`getTitleProps(id)` / `getDescriptionProps(id)`: `id` = `notice-title-<toastId>` /
`notice-description-<toastId>`, ref registers the element so the root's `aria-labelledby` /
`aria-describedby` appear and the announcer can read `textContent`. Registering/unregistering
emits (root attrs change). Default elements: `<div>` for both (headings are the consumer's
choice via `as`/`asChild`).

### 1.4 Action — `getActionProps(id, { altText })`

| Attr | Value |
| --- | --- |
| `type` | `button` |
| `data-notice-part` | `action` |
| on `click` | call `record.action?.onClick(event, record)` (imperative data) — adapters additionally chain the compound part's own `onClick` before ours; then, unless `event.defaultPrevented`, `dismiss(id, "action")` |

`altText` is required (TypeScript) and registered on the toast so the announcer appends it
(03-1 §8). Empty `altText` → `warnOnce`.

### 1.5 Close — `getCloseProps(id, { label })`

`type="button"`, `aria-label` = `label ?? "Close notification"`, `data-notice-part="close"`.
Click → `dismiss(id, "close")` unless prevented. When `dismissible === false` the attrs
include `hidden=""` and `aria-hidden="true"` (adapters still render it so markup stays stable;
consumers may also omit it).

### 1.6 Progress — `getProgressProps(id)`

| Attr / style | Value |
| --- | --- |
| `aria-hidden` | `true` (decorative; time is conveyed by nothing else on purpose) |
| `data-notice-part` | `progress` |
| `data-timer` | `running` \| `paused` \| `none` (Infinity) |
| `data-paused` | when paused |
| `--notice-duration` | total ms |
| `--notice-remaining` | remaining ms at the last state change |
| `--notice-progress` | remaining / duration at the last state change |

Values are recomputed only on store emits (pause/resume/update), never per frame. The README
(09-1) documents the CSS recipe: a keyframe from `scaleX(var(--notice-progress))` to
`scaleX(0)` over `var(--notice-remaining)`, `animation-play-state: paused` under
`[data-paused]`, keyed on `data-timer` so it restarts on resume.

---

## 2. Swipe gesture — `gesture/swipe.ts`

```ts
type SwipePhase = "start" | "move" | "cancel" | "end";
function createSwipeTracker(options: {
  direction: SwipeDirection;
  threshold: number;
  onPhase(phase: SwipePhase | undefined, delta: { x: number; y: number }): void;
  onCommit(): void;    // threshold passed on release
}): { handlers: Pick<ElementProps["on"] & {}, "pointerdown" | "pointermove" | "pointerup" | "pointercancel"> ; reset(): void };
```

Rules:
- `direction: "none"` → no handlers at all.
- Start only for primary button / touch / pen, and not when `pointerdown` targets an
  interactive descendant (`button, a, input, select, textarea, [contenteditable]`) — so Action
  and Close stay clickable.
- `start` after 10 px movement on the swipe axis (prevents treating taps as swipes);
  `setPointerCapture` then. Movement against the direction is damped (delta ÷ 4) and never
  passes the threshold.
- During the gesture: `data-swipe="move"`, `--notice-swipe-x/y` live, store
  `pause("swipe")`.
- Release: |delta| ≥ threshold (or velocity > 0.11 px/ms) → `data-swipe="end"`, then
  `dismiss(id, "swipe")` (record goes `closing`; exit runs as usual); else
  `data-swipe="cancel"`, vars reset to `0px`. Either way `resume("swipe")`.
- A click event fired right after a committed swipe is suppressed (capture listener once).
- Only non-`dismissible` toasts: tracker is not attached.

---

## 3. Announcer — `announce/announcer.ts`

```ts
export type AnnounceOptions = { politeness?: NoticePoliteness };   // default "polite"
export function announce(message: string, options?: AnnounceOptions): void;
```

- Two permanent live regions per page, created lazily on first call through
  `getGlobalState("announcer")`, appended to `document.body`:
  `<div aria-live="polite" aria-atomic="true" role="status">` and
  `<div aria-live="assertive" aria-atomic="true" role="alert">`, each with
  `data-notice-announcer` and the inline visually-hidden style (`position:absolute; width:1px;
  height:1px; margin:-1px; padding:0; overflow:hidden; clip:rect(0 0 0 0);
  white-space:nowrap; border:0`).
- Each call: clear the region's text, then set it after 100 ms (`setTimeout`) so identical
  consecutive messages are re-read. Messages within the 100 ms window are joined with `". "`.
- Text is cleared 7 s after it was set (so stale text isn't found by virtual cursor).
- SSR: `announce()` when `!isBrowser()` is a no-op.
- If the nodes were removed from the DOM (e.g. a framework replaced `body` children), they are
  re-appended on the next call.
- Exported from Core; every adapter re-exports `announce`; React/Vue add `useAnnounce`
  (05-2, 06).

---

## 4. Built-in animation runner — `animation/run-animation.ts`, `animation/reduced-motion.ts`

Used only when `animation` resolves `enabled: true` (01 §6).

```ts
function runNoticeAnimation(element: HTMLElement, phase: "enter" | "exit", config: ResolvedAnimationConfig, context: { slideFrom: "top" | "bottom" | "left" | "right" | "none" }): Promise<void>;
```

- Keyframes: enter `{ opacity: 0, translate: <from> }` → `{ opacity: 1, translate: "0 0" }`;
  exit reverses. `<from>` = `0 -8px` (top), `0 8px` (bottom), `-8px 0` / `8px 0`, or none.
- `slideFrom` for toasts: from `position` (`top-*` → top, `bottom-*` → bottom); for an exit
  committed by swipe → the swipe direction with the current swipe offset as the start value.
  Alert: none (fade only). Banner: none (fade only).
- WAAPI `element.animate(keyframes, { duration, delay, easing, fill: "both" })`; resolves on
  `finished` or `cancel`. When `element.animate` is missing → resolves immediately.
- `prefers-reduced-motion: reduce` (`matchMedia`, read at run time only) → the built-in
  animation is skipped and the promise resolves immediately. Constant `REDUCED_MOTION_QUERY`.
- Decision: no `data-animating` attribute. The vocabulary stays as in 01 §4 and consumers
  style `data-state`. Recorded here so nobody adds it ad hoc.

---

## 5. Alert / Banner controller — `dismissible/create-dismissible-controller.ts`

One controller for both kinds; the kind only changes the root semantics.

```ts
export type DismissibleOptions = {
  kind: DismissibleKind;                 // "alert" | "banner"
  open?: boolean;                        // controlled when defined
  defaultOpen?: boolean;                 // default true
  onOpenChange?: (open: boolean, reason: DismissibleChangeReason) => void;
  intent?: NoticeIntent;                 // default "neutral"
  politeness?: NoticePoliteness;         // default from intent
  /** Auto-close after ms. Default undefined (no timer). Same validation as toast duration. */
  duration?: number;
  pauseOnHover?: boolean;                // default true (only matters with duration)
  pauseOnFocus?: boolean;                // default true
  pauseWhenHidden?: boolean;             // default true
  /** Banner only: announce when it opens after mount. Default true. */
  announce?: boolean;
  /** Banner only: fallback accessible name when no Title is rendered. */
  label?: string;
  animation?: AnimationSetting;
};

export type DismissibleState = Readonly<{
  open: boolean;        // logical state
  present: boolean;     // true while open or exiting — adapters render while present
  paused: boolean;
  timer: "running" | "paused" | "none";
}>;

export type DismissibleController = {
  getState(): DismissibleState;
  subscribe(listener: () => void): () => void;
  setOptions(options: Partial<DismissibleOptions>): void;
  open(): void;                                   // reason "programmatic"
  close(reason?: DismissibleChangeReason): void;  // default "programmatic"
  getRootProps(): ElementProps;
  getTitleProps(): ElementProps;
  getDescriptionProps(): ElementProps;
  getActionProps(): ElementProps;
  getCloseProps(options?: { label?: string }): ElementProps;
  getProgressProps(): ElementProps;
  destroy(): void;
};
```

### 5.1 State

- Uncontrolled: internal `open` from `defaultOpen`; `close()` sets it false and calls
  `onOpenChange(false, reason)`.
- Controlled (`open` defined): `close()` only calls `onOpenChange(false, reason)`; the visible
  state changes when the adapter passes the new `open` via `setOptions`. Same for `open()`.
- `present` stays `true` after `open → false` until the exit finishes (`waitForExit`, 03-1
  §6, on the registered root); then false and emit.
- Timer: when `duration` is finite and state is open, a `createTimer` runs; pause sources are
  local to this controller (hover / focus on the root, document hidden / window blur, same
  rules as 03-1 §5); elapsing → `close("timeout")`. Reopening restarts from full duration.

### 5.2 Root semantics

| | Alert | Banner |
| --- | --- | --- |
| default element (adapter) | `<div>` | `<div>` |
| marker | `data-notice-alert` | `data-notice-banner` |
| `role` | `alert` when politeness assertive, else `status` | `region` |
| live | implicit via role (Alert is in-flow content; insertion announces) | no live role; uses `announce()` on open transitions after mount when `announce !== false` |
| `aria-labelledby` / `aria-describedby` | registered Title / Description | registered Title (else `aria-label = label`) / Description |
| `id` | `createId("notice-alert")` or adapter-provided SSR-safe id (§5.4) | `createId("notice-banner")` / adapter id |
| `data-state`, `data-intent`, `data-dismissible`, `data-paused` | yes | yes |
| `hidden` | when `!present` and the adapter uses `forceMount` | same |
| style | `--notice-duration`, `--notice-remaining` when timed | same |

`data-dismissible` is present when a Close part is registered.

### 5.3 Parts

- Title / Description: ids `${rootId}-title` / `${rootId}-description`, registration like
  Toast (§1.2).
- Action: `type="button"`; no built-in behavior (consumer `onClick` only). Alert/Banner
  actions never close the notice implicitly — documented difference from Toast.Action.
- Close: `type="button"`, `aria-label = label ?? "Dismiss"`, click → `close("close")` unless
  prevented.
- Progress: same attrs as Toast Progress (§1.6) from the controller's timer; `data-timer="none"`
  without `duration`.

### 5.4 SSR ids

Alert/Banner render on the server. Adapters pass an id from the framework (`useId` in React
and Vue, a `props.id`/`$props.id()` in Svelte) through `setOptions({ id })` — add
`id?: string` to `DismissibleOptions`; `createId` is the browser-only fallback.

---

## 6. Exports

Core barrel adds: `announce`, `AnnounceOptions`, `createDismissibleController`,
`DismissibleController`, `DismissibleOptions`, `DismissibleState`, `ElementProps`,
`ElementEventMap`, `mergeProps`, `createRegionController`, `ToastRegionController`,
`ToastRegionOptions`, `ToastRegionState`, `EXIT_TIMEOUT`. Swipe tracker and the runner stay
internal.

## 7. Tests

| File | Cases |
| --- | --- |
| `toast-parts.test.ts` | each getter's attrs; unknown id safe; labelledby/describedby appear after registration; Action chain + preventDefault keeps open; Close hidden when not dismissible; Progress values across pause/resume/update (mock timers) |
| `swipe.test.ts` | direction none; 10 px slop; interactive-target ignored; damping against direction; threshold commit → reason swipe; velocity commit; cancel resets vars; click suppressed after commit; pause/resume swipe source |
| `announcer.test.ts` | lazy creation (no nodes before first call); polite vs assertive node; 100 ms set; same message twice re-read; merge in window; 7 s clear; re-append when removed; SSR no-op |
| `animation-runner.test.ts` | keyframes per slideFrom; reduced-motion stub → instant; missing `animate` resolves; exit awaited before `store.remove` |
| `dismissible-state.test.ts` | uncontrolled/controlled open/close; reasons; present during exit; onOpenChange calls |
| `dismissible-timer.test.ts` | duration auto-close; pause on hover/focus/hidden; reopen restarts; Progress attrs |
| `dismissible-roles.test.ts` | alert role by politeness; banner region + label fallback; banner announce only on later opens; ids from setOptions |

## 8. Done when

Core `typecheck`/`test` pass with coverage of every row above; the Core barrel's export list is
recorded in `packages/core/README.md` (internal reference only, 09-1) and nothing exported is
unused by at least one adapter plan.
