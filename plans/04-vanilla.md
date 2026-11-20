# Plan 04: Vanilla adapter — `@zealakit/notice-vanilla`

Status: **proposal — not implemented**.

Order: **04**. Runs after `03-core-dom-2.md`. Independent of 05/06/07.

Scope: `packages/vanilla/src/**`, `packages/vanilla/tests/**`, `packages/vanilla/package.json`
(no new deps).

**Scope rule:** thin layer over Core controllers. No behavior that isn't in Core; Vanilla only
applies `ElementProps` to real elements and, optionally, creates the elements for you.

Spec contract: *"explicit lifecycle controllers (`createToastRegion`, `createAlert`,
`createBanner`) returning prop-getter dictionaries for DOM element binding and deterministic
`destroy` methods for teardown."*

---

## 1. Files

| File | Exports |
| --- | --- |
| `src/apply-props.ts` | `applyProps(element, props) → () => void` |
| `src/toast-region.ts` | `createToastRegion` |
| `src/default-render.ts` | internal default toast renderer |
| `src/alert.ts` | `createAlert` |
| `src/banner.ts` | `createBanner` |
| `src/index.ts` | barrel (§6) |

---

## 2. `applyProps(element, props)`

- Sets every `attrs` entry with a value (`setAttribute`), removes entries whose value is
  `undefined`.
- Applies `style` through `element.style.setProperty`.
- Adds `on` listeners (`addEventListener`), calls `ref(element)`.
- Returns a cleanup: removes listeners, removes the attributes/properties it set (restores
  previous values it overwrote, captured on first apply), calls `ref(null)`.
- **Re-applying** to the same element diffs against the previous application: attributes no
  longer present are removed, listeners are swapped only when the handler identity changed
  (Core keeps them stable, 03-1 §1), `ref` is not re-called. Implement with a `WeakMap<Element,
  AppliedState>`.

This is the primitive everything else in the package uses and is public for advanced use.

---

## 3. `createToastRegion`

```ts
export type ToastRegionRenderParts = {
  root(element: HTMLElement): void;
  title(element: HTMLElement): void;
  description(element: HTMLElement): void;
  action(element: HTMLElement, options: { altText: string }): void;
  close(element: HTMLElement, options?: { label?: string }): void;
  progress(element: HTMLElement): void;
};

export type ToastRegionVanillaOptions = ToastRegionOptions & {
  /** Managed mode: the controller creates the region + list inside this container. */
  container?: HTMLElement;
  /** Managed mode: build one toast. Default: §3.3. */
  render?: (toast: ToastRecord<ToastContent>, parts: ToastRegionRenderParts) => HTMLElement;
  /** Managed mode: patch an existing toast element when the record changes. Default: re-render. */
  update?: (toast: ToastRecord<ToastContent>, element: HTMLElement, parts: ToastRegionRenderParts) => void;
};

export type ToastRegionInstance = ToastRegionController & {
  /** Current toasts (snapshot.toasts). */
  getToasts(): readonly ToastRecord<ToastContent>[];
  destroy(): void;
};

export type ToastContent = string | Node;

export function createToastRegion(options?: ToastRegionVanillaOptions): ToastRegionInstance;
```

### 3.1 Prop-getter mode (no `container`)

Returns the Core controller's getters unchanged (`getRegionProps`, `getListProps`,
`getToastProps(id)`, …) plus `subscribe`. The consumer owns all DOM:

```ts
const region = createToastRegion({ position: "top-right" });
applyProps(sectionEl, region.getRegionProps());
applyProps(listEl, region.getListProps());
region.subscribe(() => renderMyToasts(region.getToasts()));  // consumer re-applies part props
```

### 3.2 Managed mode (`container` set)

- Creates `<section>` (region) and `<ol>` (list) inside `container` on creation, applies their
  props, re-applies on every controller emit.
- Keyed reconciliation by toast id: new records → `render()`, append in snapshot order;
  changed records (new object identity) → `update()` or replace; removed records → element
  removed **after** Core finished the exit (Core calls `store.remove`, the record disappears
  from the snapshot, then the element is removed).
- `parts.*` calls inside `render`/`update` record which element plays which part and apply the
  props; on every emit the adapter re-applies props for all recorded parts (cheap: diffed).
- Order in the DOM = snapshot order (oldest first); consumers reverse visually with CSS
  (`flex-direction: column-reverse`) — documented in 09-1.

### 3.3 Default renderer (`default-render.ts`)

When `render` is omitted, each toast becomes:

```html
<li>                       <!-- parts.root -->
  <div>title</div>         <!-- parts.title, only if title -->
  <div>description</div>   <!-- parts.description, only if description -->
  <button>label</button>   <!-- parts.action, only if action -->
  <button>×</button>       <!-- parts.close, only if dismissible; text content "×" with the aria-label from Core -->
</li>
```

Content: `string` → `textContent`; `Node` → appended (cloned when the same node is reused by
an update). No classes, no styles.

### 3.4 Teardown

`destroy()`: Core controller destroy (disconnects store, removes document listeners), runs all
`applyProps` cleanups, removes the elements it created (managed mode). Idempotent. After
destroy, getters return empty props.

---

## 4. `createAlert` / `createBanner`

```ts
export type DismissibleElements = {
  root: HTMLElement;
  title?: HTMLElement;
  description?: HTMLElement;
  action?: HTMLElement;
  close?: HTMLElement;
  progress?: HTMLElement;
};

export type AlertOptions = Omit<DismissibleOptions, "kind" | "announce" | "label"> & {
  elements?: DismissibleElements;   // bind mode
  closeLabel?: string;
};
export type BannerOptions = Omit<DismissibleOptions, "kind"> & {
  elements?: DismissibleElements;
  closeLabel?: string;
};

export type DismissibleInstance = DismissibleController & {
  isOpen(): boolean;
  destroy(): void;
};

export function createAlert(options?: AlertOptions): DismissibleInstance;
export function createBanner(options?: BannerOptions): DismissibleInstance;
```

- Without `elements`: prop-getter mode, same as §3.1.
- With `elements`: binds each provided element with `applyProps`, re-applies on emit. When
  `present` becomes false, the root gets `hidden` (Vanilla never removes consumer elements);
  when it opens again `hidden` is removed. Exit animation still runs before `hidden` is set.
- `destroy()` restores every element to its pre-bind attributes (applyProps cleanups),
  destroys the controller. Idempotent.

---

## 5. Re-exports

From Core: `toast` (typed `ToastFn<ToastContent>` = `createToastApi<ToastContent>(
getDefaultToastStore())`), `createToastStore`, `getDefaultToastStore`, `announce`, and types
`ToastStore`, `ToastStoreOptions`, `ToastRecord`, `ToastOptions`, `ToastUpdate`, `ToastId`,
`ToastDismissReason`, `ToastPromiseStates`, `ToastPromiseResult`, `NoticeIntent`,
`NoticePoliteness`, `ToastPosition`, `SwipeDirection`, `ToastRegionOptions`,
`DismissibleOptions`, `DismissibleChangeReason`, `ElementProps`, `AnimationSetting`,
`AnimationConfig`, `AnimationEasing`.

## 6. Barrel

`createToastRegion`, `createAlert`, `createBanner`, `applyProps`, the re-exports (§5), and the
Vanilla types (`ToastContent`, `ToastRegionVanillaOptions`, `ToastRegionRenderParts`,
`ToastRegionInstance`, `AlertOptions`, `BannerOptions`, `DismissibleElements`,
`DismissibleInstance`).

---

## 7. Tests (`packages/vanilla/tests/`)

| File | Cases |
| --- | --- |
| `apply-props.test.ts` | set/remove attrs; style vars; listeners; cleanup restores previous values; re-apply diff; ref once |
| `region-managed.test.ts` | creates section/ol; default renderer markup per record shape; custom render/update; keyed order; element removed only after exit (stub getAnimations) |
| `region-getters.test.ts` | prop-getter mode with consumer DOM; subscribe fires on toast() |
| `region-behavior.test.ts` | end-to-end on real DOM: hotkey focus, Escape dismiss, hover pause (mock timers), Close/Action, swipe via pointer events |
| `alert.test.ts` | bind mode; role by intent; close → hidden; controlled open via setOptions; timer + Progress; destroy restores |
| `banner.test.ts` | region role + label; announce on reopen (announcer nodes text after 100 ms) |
| `toast-api.test.ts` | `toast` from Vanilla writes to the default store; same store as Core's `getDefaultToastStore()` |
| `ssr.test.ts` | import `dist/index.js` without DOM globals; `createToastRegion()` without container doesn't touch DOM |
| `teardown.test.ts` | destroy twice; no listeners left on document (counter helper) |

## 8. Done when

`pnpm --filter @zealakit/notice-vanilla run typecheck` / `test` pass; the barrel exports only
§6; `examples/vanilla` (08) can be written against this API without reaching into Core.
