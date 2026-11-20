# Plan 05 · part 1: React adapter — `ToastRegion`, `Toast.*`, `useToasts`

Status: **proposal — not implemented**.

Order: **05-1**. Runs after `03-core-dom-2.md`. Part 2 (`05-react-2.md`) adds Alert, Banner,
`useAnnounce` and the SSR/test pass.

Scope: `packages/react/src/{normalize-props.ts,slot.tsx,hooks/**,components/toast/**,components/shared/**,index.ts}`,
`packages/react/tests/{toast-*,region-*,use-toasts,normalize-props,slot}.test.ts`.

**Scope rule:** React components are thin views over Core controllers. Behavior lives in Core;
React owns subscription (`useSyncExternalStore`), element registration (callback refs),
`asChild` composition and render-function children. Every file with hooks/components starts
with `"use client"`.

Spec contract: *"render-function children for dynamic toast lists, standard
controlled/uncontrolled prop pairs (`open` / `defaultOpen` / `onOpenChange`), and a
lightweight hook (`useAnnounce`)."*

---

## 1. Files

```text
packages/react/src/
├── index.ts
├── normalize-props.ts          # ElementProps → React props
├── slot.tsx                    # Slot + composeRefs (Overlay's, adapted)
├── hooks/
│   ├── use-controller.ts       # create-once Core controller + setOptions sync + destroy
│   ├── use-external-state.ts   # useSyncExternalStore wrapper (getState/getServerState)
│   └── use-toasts.ts
└── components/
    ├── shared/
    │   ├── part.tsx            # renders <as|Slot> with normalized props
    │   └── types.ts            # PartProps<E>, NoticeContent
    └── toast/
        ├── region.tsx          # ToastRegion
        ├── context.ts          # RegionContext, ToastItemContext
        ├── toast-root.tsx
        ├── toast-parts.tsx     # Title, Description, Action, Close, Progress
        ├── default-toast.tsx   # default renderer
        └── index.ts            # Toast namespace + flat exports
```

---

## 2. `normalize-props.ts`

`toReactProps(props: ElementProps): Record<string, unknown>` per 03-1 §1 table:
- `tabindex` → `tabIndex`; other attrs unchanged (`aria-*`, `data-*`, `role`, `id`, `type`,
  `hidden` — `hidden=""` → `hidden: true`).
- `style` → object with the custom properties (React accepts `--x` keys).
- `on.click` → `onClick: (e) => handler(e.nativeEvent)` and so on; `focusin`/`focusout` →
  `onFocus`/`onBlur`. Wrappers are memoized per handler identity (WeakMap) so React sees
  stable props.
- `ref` → returned separately (`[props, ref]`) to be composed with consumer refs.

Consumer `onX` props run **before** Core handlers; Core handlers are skipped when the
consumer called `event.preventDefault()` (`mergeProps` semantics, 03-1 §1).

## 3. `Slot` / `asChild`

Copied from Overlay's `components/slot.tsx` (cloneElement merge, `composeRefs`,
consumer-first handlers, `className`/`style` merge). Every part accepts `asChild?: boolean`;
when true it renders its single child element with the merged props instead of its default
element. `as` is **not** offered in React (Overlay parity: React uses `asChild`).

## 4. Hooks

### 4.1 `useController(create, options)`

- Creates the Core controller once (`useState(() => create(options))`), calls
  `setOptions(options)` in `useLayoutEffect` (isomorphic: `useEffect` on server) when options
  change (shallow compare), destroys on unmount.
- Strict Mode: the controller is created once per mount instance; connect/disconnect is
  driven by refs (03-1 §2), so the double-invoke of effects leaves one connection.

### 4.2 `useToasts(store?)`

```ts
export function useToasts<T = ReactNode>(store?: ToastStore<T>): ToastStoreSnapshot<T>;
```

`useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot)` with
`store ?? getDefaultToastStore()`. For custom UIs (counters, "clear all" visibility).

---

## 5. `ToastRegion`

```tsx
export type ToastRegionProps = ToastRegionOptions & {
  store?: ToastStore<ReactNode>;
  /** Render one toast. Default: <DefaultToast /> (§7). */
  children?: (toast: ToastRecord<ReactNode>, index: number) => ReactNode;
  asChild?: boolean;
  /** Props for the inner <ol>. */
  listProps?: ComponentPropsWithoutRef<"ol">;
} & Omit<ComponentPropsWithoutRef<"section">, "children">;

export const ToastRegion: ForwardRefExoticComponent<ToastRegionProps & RefAttributes<HTMLElement>>;
```

- Creates the region controller (`useController(createRegionController, options)`), reads
  its state with `useSyncExternalStore(controller.subscribe, controller.getState,
  getServerState)`; server state = `{ snapshot: store.getServerSnapshot(), expanded: false,
  heights: empty }`.
- Renders `<section {...regionProps}><ol {...listProps}>{items}</ol></section>`; always
  renders, even when empty.
- `items` = `snapshot.toasts.map((t, i) => <ToastItemContext.Provider key={t.id}
  value={t.id}>{children ? children(t, i) : <DefaultToast />}</ToastItemContext.Provider>)`.
  The `key` is set by the region so consumers can't forget it.
- Provides `RegionContext` (controller) for parts.
- Not portalled by default (headless; consumers place it at the root). A `container`/portal
  option is out of scope (consumers can wrap it in `createPortal`).

## 6. `Toast` parts

```tsx
<Toast.Root toast={toast}>            // or <ToastRoot toast={toast}>
  <Toast.Title />                     // children default: toast.title
  <Toast.Description />               // children default: toast.description
  <Toast.Action altText="Undo">Undo</Toast.Action>   // children default: toast.action.label; altText default: toast.action.altText
  <Toast.Close />                     // children default: none (consumer adds an icon) — aria-label from Core
  <Toast.Progress />
</Toast.Root>
```

| Part | Default element | Props (besides `asChild` + native props of the element) |
| --- | --- | --- |
| `Toast.Root` | `li` | `toast: ToastRecord<ReactNode>` (or `id: ToastId`; one required) |
| `Toast.Title` | `div` | — |
| `Toast.Description` | `div` | — |
| `Toast.Action` | `button` | `altText?: string` (required when the record has no action), `onClick` |
| `Toast.Close` | `button` | `label?: string` |
| `Toast.Progress` | `div` | — |

- Root reads `RegionContext` + the toast id, gets `controller.getToastProps(id)`, merges with
  consumer props, composes refs. Throws `Error("[notice-react] <Toast.Root> must be rendered
  inside <ToastRegion>.")` without a region.
- Parts read `ToastItemContext` (provided by Root too, so a Root used outside the region's
  item context still works) and call the matching getter.
- A part renders its default content only when `children` is `undefined`; `null` renders
  nothing.
- `Toast.Title`/`Description` with no content and no children render `null` (and therefore
  don't register — `aria-labelledby` stays absent).
- Action's `onClick` from the compound part runs first, then the record's `action.onClick`,
  then dismiss (unless prevented).
- Exports: `Toast` namespace object `{ Root, Title, Description, Action, Close, Progress }`
  **and** flat `ToastRoot`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`,
  `ToastProgress` with their `*Props` types (Overlay uses flat names; the namespace object is
  the spec's `Root/Title/…` shape).

## 7. Default renderer — `default-toast.tsx`

Used when `ToastRegion` has no `children`:

```tsx
<Toast.Root>
  {title && <Toast.Title />}
  {description && <Toast.Description />}
  {action && <Toast.Action />}
  {dismissible && <Toast.Close>×</Toast.Close>}
</Toast.Root>
```

No classes, no styles. Exported as `DefaultToast` so consumers can wrap it.

## 8. Typed `toast` and re-exports

```ts
export const toast: ToastFn<ReactNode> = createToastApi<ReactNode>(getDefaultToastStore());
```

Plus `createToastStore`, `getDefaultToastStore`, `announce` and the type list from 04 §5.
`isToastUpdate` must treat React elements as content (`$$typeof` check, 02-2 §4.1) — covered by
a React-side test too.

---

## 9. Tests (this part)

React tests use `createElement as h` (no JSX in tests), `@testing-library/react`, happy-dom
via `tests/setup.ts`, against `dist`.

| File | Cases |
| --- | --- |
| `normalize-props.test.ts` | tabIndex, hidden, style vars, event name mapping, nativeEvent passed, wrapper identity stable |
| `slot.test.ts` | asChild merges props/refs; consumer preventDefault skips ours |
| `use-toasts.test.ts` | updates on toast(); server snapshot in `renderToString` |
| `region-render.test.ts` | section/ol rendered when empty; keys; render-function args; default renderer markup; listProps |
| `toast-parts.test.ts` | every part's attrs; default content; `null` children; labelledby only with Title; Root outside region throws |
| `toast-behavior.test.ts` | Close/Action/Escape dismiss; Action prevented; hover pause (mock timers); exit waits (stub getAnimations) before unmount |
| `toast-promise.test.ts` | `toast.promise` with a React element as success content (not treated as patch) |
| `strict-mode.test.ts` | `<StrictMode>` region: one store connection, toasts still expire |

## 10. Done when

React `typecheck`/`test` pass for this part; `ToastRegion` + `Toast.*` + `useToasts` + `toast`
are exported; Alert/Banner are **not** exported yet (05-2).
