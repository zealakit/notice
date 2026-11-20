# Plan 03 · part 1: prop-getter model and the region controller

Status: **proposal — not implemented**.

Order: **03-1**. Runs after `02-core-store-2.md`. Part 2 (`03-core-dom-2.md`) adds the Toast
part getters, swipe, the announcer, the animation runner and the Alert/Banner controller; the
region controller here calls into them through the interfaces fixed in §7.

Scope: `packages/core/src/{props,region,presence}/**`, `packages/core/tests/region-*.test.ts`,
`packages/core/tests/props.test.ts`, `packages/core/tests/presence.test.ts`.

**Scope rule:** Core still renders nothing. Controllers compute attributes and own DOM
listeners on elements the adapter gives them (via `ref`). No DOM work at import time or at
controller creation; listeners attach when the first element ref arrives and detach on
`destroy()` / `ref(null)`.

---

## 1. Prop-getter model — `props/element-props.ts`

```ts
export type ElementEventMap = {
  click: MouseEvent;
  keydown: KeyboardEvent;
  pointerdown: PointerEvent;
  pointermove: PointerEvent;
  pointerup: PointerEvent;
  pointercancel: PointerEvent;
  pointerenter: PointerEvent;
  pointerleave: PointerEvent;
  focusin: FocusEvent;
  focusout: FocusEvent;
};

export type ElementProps = {
  /** DOM attribute names (`aria-*`, `data-*`, `role`, `id`, `tabindex`, `type`, `hidden`). `undefined` = absent. */
  attrs: Record<string, string | undefined>;
  /** CSS custom properties only (`--notice-*`). */
  style?: Record<`--${string}`, string>;
  /** Native-event handlers. Adapters map names (React onFocus ← focusin, etc.). */
  on?: { [K in keyof ElementEventMap]?: (event: ElementEventMap[K]) => void };
  /** Element registration. Called with the element on mount and `null` on unmount. */
  ref?: (element: HTMLElement | null) => void;
};

export function mergeProps(...props: (ElementProps | undefined)[]): ElementProps;
```

`mergeProps` rules (used by adapters to combine consumer props with ours):
- `attrs` / `style`: later wins, **except** `aria-describedby`/`aria-labelledby`, which are
  space-joined and de-duplicated.
- `on`: handlers chained in argument order; a later handler is skipped when the event is
  `defaultPrevented` by an earlier one. Consumer props go **first** so they can prevent ours
  (same rule as Overlay's React `Slot`).
- `ref`: all refs called.

Getter results must be **pure functions of controller state**: calling a getter twice without
a state change returns deep-equal objects; handler and ref identities are **stable** per
(controller, part, id) so frameworks don't rebind listeners every render (cache them in a
`Map` keyed by `part:id`).

Adapter normalization contract (implemented in 04–07, specified here so Core stays
neutral):

| `ElementProps` | Vanilla | React | Vue | Svelte |
| --- | --- | --- | --- | --- |
| `attrs.tabindex` | attribute | `tabIndex` | `tabindex` | `tabindex` |
| `attrs.*` other | attribute | as is | as is | as is |
| `style` | `style.setProperty` | style object | style object | `style` string `--a: b;` |
| `on.click` | `addEventListener` | `onClick` (pass `e.nativeEvent`) | `onClick` | `onclick` |
| `on.focusin` / `focusout` | listener | `onFocus` / `onBlur` (React's bubble) | `onFocusin` / `onFocusout` | `onfocusin` / `onfocusout` |
| `on.pointer*` | listener | `onPointerDown` … | `onPointerdown` … | `onpointerdown` … |
| `ref` | called by `applyProps` | callback ref | template ref + `watch` | `bind:this` + `$effect` |

---

## 2. Region controller — `region/create-region-controller.ts`

```ts
export type ToastRegionOptions = {
  store?: ToastStore<unknown>;        // default: getDefaultToastStore()
  /** Accessible name. Default "Notifications". The hotkey label is appended: "Notifications (F8)". */
  label?: string;
  /** Keys that must all be pressed. KeyboardEvent.code values or "altKey" | "ctrlKey" | "metaKey" | "shiftKey". Default ["F8"]. Empty array disables. */
  hotkey?: readonly string[];
  position?: ToastPosition;           // default "bottom-right"; data only
  swipeDirection?: SwipeDirection;    // default "right"
  swipeThreshold?: number;            // px, default 50
  pauseOnHover?: boolean;             // default true
  pauseOnFocus?: boolean;             // default true (focus inside region)
  pauseWhenHidden?: boolean;          // default true (document hidden or window blur)
  /** Force the expanded state. Default undefined = expand on hover/focus. */
  expanded?: boolean;
  /** Gap between toasts used in --notice-offset, px. Default 8. */
  gap?: number;
  animation?: AnimationSetting;       // 01 §6; runner in 03-2 §4
};

export type ToastRegionState = Readonly<{
  snapshot: ToastStoreSnapshot<unknown>;
  expanded: boolean;
  heights: ReadonlyMap<ToastId, number>;
}>;

export type ToastRegionController = {
  getState(): ToastRegionState;
  subscribe(listener: () => void): () => void;
  setOptions(options: ToastRegionOptions): void;   // shallow merge; store change re-connects
  getRegionProps(): ElementProps;
  getListProps(): ElementProps;
  // Toast parts (implemented in 03-2 §1; listed here because they read region state):
  getToastProps(id: ToastId): ElementProps;
  getTitleProps(id: ToastId): ElementProps;
  getDescriptionProps(id: ToastId): ElementProps;
  getActionProps(id: ToastId, options: { altText: string }): ElementProps;
  getCloseProps(id: ToastId, options?: { label?: string }): ElementProps;
  getProgressProps(id: ToastId): ElementProps;
  dismiss(id: ToastId, reason?: ToastDismissReason): void;
  destroy(): void;
};

export function createRegionController(options?: ToastRegionOptions): ToastRegionController;
```

Creation does no DOM work and does **not** connect to the store. The store is connected when
the region element ref arrives (`getRegionProps().ref(el)`) and disconnected on `ref(null)`
or `destroy()`. This keeps SSR and React Strict Mode double-mount safe: connect/disconnect is
symmetric per element.

State subscription: the controller subscribes to the store on connect and re-emits; it also
emits on `expanded` and `heights` changes. One controller emit per store emit (batched).

### 2.1 Region element (`getRegionProps`)

Rendered by adapters as a `<section>` (overridable element).

| Attr | Value |
| --- | --- |
| `role` | `region` |
| `aria-label` | `${label} (${hotkeyLabel})` or `label` when hotkey empty; hotkeyLabel = codes joined with `+`, `Key`/`Digit` prefixes stripped, modifiers as `Alt`/`Ctrl`/`Meta`/`Shift` |
| `tabindex` | `-1` |
| `data-notice-region` | `""` |
| `data-position` | option |
| `data-swipe-direction` | option |
| `data-expanded` | bool |
| `data-paused` | `snapshot.paused` |
| `data-empty` | `toasts.length === 0` |
| style | `--notice-count`, `--notice-front-height` |
| on | `pointerenter` / `pointerleave` (hover pause + expand), `focusin` / `focusout` (focus pause + expand) |

The region element is always rendered, even when empty, so the landmark and hotkey exist
before the first toast. (Adapters must not unmount it when empty.)

### 2.2 List element (`getListProps`)

Rendered as `<ol>`: `tabindex="-1"`, `data-notice-list=""`. The hotkey target. Toast roots are
its `<li>` children.

---

## 3. Hotkey — `region/hotkey.ts`

- One `keydown` listener on the owner document per controller, added on connect.
- Matches when every listed code / modifier is active (`event.code` for keys,
  `event.altKey` etc. for modifiers). Ignored when `event.repeat` or when the key event
  originates in an editable element **and** the hotkey has no modifier.
- On match: remember `document.activeElement` as `returnFocus` (only if focus is outside the
  region), focus the list element, `preventDefault()`.
- No toasts → still focuses the (empty) list; the region's `aria-label` tells the user where
  they are.

## 4. Focus management — `region/focus.ts`

- Toast roots get `tabindex="0"` (03-2 §1.1) so Tab moves through toasts in DOM order.
- **Escape** while focus is inside a dismissible toast → `dismiss(id, "escape")`, then focus
  moves: next toast root (newer) → previous (older) → list element.
- When the last toast leaves while focus is inside the region → restore `returnFocus` if it is
  still connected, else blur to `document.body`. `returnFocus` is cleared once focus leaves
  the region by the user.
- Dismissal by Close/Action/swipe follows the same focus move when the dismissed toast
  contained focus.
- The controller never moves focus when a toast is *added* (no focus stealing).

## 5. Pause and expand wiring

| Trigger | Condition | Store call | Expand |
| --- | --- | --- | --- |
| `pointerenter` region | `pauseOnHover` | `pause("hover")` | `expanded = true` |
| `pointerleave` region | — | `resume("hover")` | false unless focus inside |
| `focusin` region | `pauseOnFocus` | `pause("focus")` | true |
| `focusout` region (relatedTarget outside) | — | `resume("focus")` | false unless hovered |
| `visibilitychange` → hidden | `pauseWhenHidden` | `pause("hidden")` | — |
| `visibilitychange` → visible | — | `resume("hidden")` | — |
| window `blur` / `focus` | `pauseWhenHidden` | `pause("blur")` / `resume("blur")` | — |
| `options.expanded` defined | — | — | forced to that value |

Pointer events with `pointerType === "touch"` do not toggle hover (touch has no hover; a tap
would otherwise pause forever). On disconnect the controller resumes every source it paused.

## 6. Presence and exit — `presence/wait-for-exit.ts`

```ts
export function waitForExit(element: HTMLElement, config: ResolvedAnimationConfig): Promise<void>;
```

When a record turns `closing`:
1. Its root gets `data-state="closed"` on the next adapter render (record state drives it).
2. The controller waits one animation frame (so CSS sees the new attribute), then:
   - `config.enabled` → run the built-in exit (03-2 §4) and await it;
   - else → `element.getAnimations({ subtree: true })` filtered to finite iterations; await
     `Promise.allSettled(a.finished)`; none → resolve immediately.
3. Then `store.remove(id)`.

Guards: element unregistered (`ref(null)`) before finishing → remove immediately; a hard cap
of `10_000 ms` resolves stuck animations (constant `EXIT_TIMEOUT`). Enter uses the same model
in reverse (data-state `open` is set from the first render; built-in enter runs on register
when enabled).

## 7. Measurement — `region/measure.ts`

- One `ResizeObserver` per controller (created lazily when the first toast root registers;
  skipped when `ResizeObserver` is undefined, heights stay 0).
- Heights are `borderBoxSize[0].blockSize` (fallback `getBoundingClientRect().height`).
- Derived per toast (newest index 0):
  - `--notice-index`, `data-index`, `data-front` (index 0),
  - `--notice-offset` = Σ heights of newer toasts + `gap × index`,
  - `--notice-height`,
  - region `--notice-front-height`, `--notice-count`.
- Height changes emit (batched to one emit per frame via `requestAnimationFrame` when
  available, else microtask).

## 8. Announcement trigger

The region decides **when** to announce; the announcer (03-2 §3) decides **how**.

- Announce when a toast first becomes visible (`open` in the snapshot and its root
  registered), and again whenever its `revision` changes while open (e.g. promise settled).
- Text = Title element `textContent` + `". "` + Description `textContent` (+ `". " +
  action.altText` when an action exists), trimmed; read one frame after registration so
  frameworks have rendered children. Fallback when elements are missing: string `title` /
  `description` from the record. Empty text → nothing announced.
- Politeness = `record.politeness`.
- Toasts never get `role="status"`/`aria-live` themselves (dynamic insertion into live regions
  is unreliable across screen readers); the announcer's permanent live regions are used
  instead.

## 9. Tests

| File | Cases |
| --- | --- |
| `props.test.ts` | mergeProps attr precedence, aria id joining, handler chaining + preventDefault skip, ref fan-out; getter identity stability |
| `region-connect.test.ts` | no DOM work on create; connect on region ref; disconnect on ref(null)/destroy; Strict-Mode style ref(el) → ref(null) → ref(el) leaves count 1; store swap via setOptions |
| `region-attrs.test.ts` | label + hotkey label formatting (F8, alt+KeyT → "Alt+T", empty hotkey); data-position/empty/paused/expanded; style vars |
| `region-hotkey.test.ts` | match/no match; modifiers; repeat ignored; editable target rule; focus to list; returnFocus stored only from outside |
| `region-focus.test.ts` | Escape dismiss + focus move order; non-dismissible ignores Escape; last toast restores focus; no focus move on add |
| `region-pause.test.ts` | hover/focus/visibility/blur → store pause sources; touch pointer ignored; expanded forced; resume all on disconnect |
| `region-measure.test.ts` | stub ResizeObserver; offsets with gap; index/front; no RO → zeros |
| `presence.test.ts` | getAnimations finished awaited; infinite animations ignored; unregister mid-exit removes; EXIT_TIMEOUT via mock timers |
| `region-announce.test.ts` | stub announcer: first visible, revision change, text composition, fallback strings, politeness passthrough, empty text skipped |

## 10. Done when

Core `typecheck`/`test` pass; `grep` shows no `document`/`window` access outside functions
called from `ref`/listeners; every test destroys its controller and leaves no listeners
(assert via a patched `addEventListener` counter in `tests/support/dom.ts`).
