# Plan 06: Vue adapter — `@zealakit/notice-vue`

Status: **proposal — not implemented**.

Order: **06**. Runs after `03-core-dom-2.md`. Independent of 04/05/07.

Scope: `packages/vue/src/**` (`.ts` only, render functions, **no `.vue` files** — Overlay and
Disclosure rule), `packages/vue/tests/**`.

**Scope rule:** thin views over Core controllers. Vue owns reactivity bridging
(`shallowRef` + Core `subscribe`), template refs, scoped slots and `v-model:open`.

Spec contract: *"scoped slots for reactive queue iteration and standard two-way
`v-model:open` bindings for dismissible alerts and banners."*

---

## 1. Files

```text
packages/vue/src/
├── index.ts
├── normalize-props.ts                 # ElementProps → Vue props (onPointerdown, onFocusin…)
├── composables/
│   ├── use-controller.ts              # create on setup, setOptions on watch, destroy onScopeDispose
│   ├── use-external-state.ts          # shallowRef mirror of controller/store state
│   ├── use-element-ref.ts             # template ref → Core ref(el) bridge
│   ├── use-toasts.ts
│   └── use-announce.ts
└── components/
    ├── shared/part.ts                 # defineComponent factory: (name, getter, defaultTag) → part
    ├── toast-region.ts
    ├── toast-parts.ts                 # ToastRoot, ToastTitle, …, DefaultToast
    ├── dismissible-parts.ts           # factory (kind) → Root/Title/…
    ├── alert.ts
    ├── banner.ts
    └── keys.ts                        # InjectionKeys
```

---

## 2. Reactivity bridge

- `useExternalState(subscribe, getState)` → `ShallowRef<T>`; subscribes in `setup` when on the
  client (`onMounted` to avoid SSR subscriptions), sets `.value = getState()` on emit,
  unsubscribes in `onScopeDispose`. During SSR it returns the server state once.
- `useElementRef(getRef)` → a function template ref: `(el) => coreRef(toElement(el))`
  (component instances resolve `$el`, Overlay's `toElement`).
- Props passed into Core via `watch(() => ({ ...props }), (o) => controller.setOptions(o),
  { flush: "pre" })`.

## 3. `normalize-props.ts`

Per 03-1 §1: attrs pass through (`tabindex` stays), `hidden=""` → `hidden: true`, `style`
object, `on.click` → `onClick`, `on.focusin` → `onFocusin`, `on.pointerdown` →
`onPointerdown`, … Consumer listeners (from `attrs` fallthrough) are merged with
`mergeProps` order: consumer first.

---

## 4. `ToastRegion`

```ts
props: {
  store: Object as PropType<ToastStore<NoticeContent>>,
  label: String, hotkey: Array as PropType<string[]>, position: String as PropType<ToastPosition>,
  swipeDirection: String as PropType<SwipeDirection>, swipeThreshold: Number,
  pauseOnHover: { type: Boolean, default: undefined }, pauseOnFocus: …, pauseWhenHidden: …,
  expanded: { type: Boolean, default: undefined }, gap: Number,
  animation: [Boolean, Object] as PropType<AnimationSetting>,
  as: { type: [String, Object] as PropType<string | Component>, default: "section" },
}
slots: { default?: (scope: { toast: ToastRecord<NoticeContent>; index: number }) => VNode[] }
```

Usage:

```vue
<ToastRegion position="top-right">
  <template #default="{ toast }">
    <Toast.Root :toast="toast">
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  </template>
</ToastRegion>
```

- Renders `h(as, regionProps, [h("ol", listProps, items)])`; always rendered.
- `items` = toasts mapped to `h(ToastItemProvider, { key: toast.id, id: toast.id }, () =>
  slots.default?.({ toast, index }) ?? h(DefaultToast))` — the region sets keys.
- `inheritAttrs` → applied to the `<section>` (merged with region props); `listAttrs` prop for
  the `<ol>`.
- `NoticeContent` (Vue) = `string | VNode | (() => VNodeChild)`; the default content renderer
  calls functions, renders strings as text, VNodes as is.

## 5. `Toast` parts

`ToastRoot` (`as` default `"li"`, prop `toast` or `id`), `ToastTitle`, `ToastDescription`
(`div`), `ToastAction` (`button`, prop `altText`), `ToastClose` (`button`, prop `label`),
`ToastProgress` (`div`). All accept `as`. Default slot content = record content (same rules
as React 05-1 §6, including: no content + no slot → render nothing). Missing region →
`Error("[notice-vue] <ToastRoot> must be used inside <ToastRegion>.")`.

Namespace export `Toast = { Root: ToastRoot, Title: ToastTitle, … }` — works in `<script
setup>` as `<Toast.Root>` — plus the flat components. Component `name`s are
`NoticeToastRoot`, … (multi-word, Vue lint rule).

## 6. Alert / Banner

```ts
props: {
  open: { type: Boolean, default: undefined },        // v-model:open
  defaultOpen: { type: Boolean, default: true },
  intent, politeness, duration, pauseOnHover, pauseOnFocus, pauseWhenHidden, animation,
  forceMount: Boolean, as: { default: "div" },
  // Banner only:
  announce: { type: Boolean, default: true }, label: String,
}
emits: { "update:open": (open: boolean) => true, openChange: (open: boolean, reason: DismissibleChangeReason) => true }
```

- Controlled when `open !== undefined` (i.e. `v-model:open` bound); Core `onOpenChange` emits
  `update:open` and `openChange`.
- `useId()` (Vue ≥ 3.5) for SSR-stable ids → `setOptions({ id })`.
- Render while `present || forceMount`.
- Parts: `AlertTitle`, `AlertDescription`, `AlertAction`, `AlertClose`, `AlertProgress` and
  Banner equivalents; namespace objects `Alert` and `Banner`.
- Default slot of Root receives `{ open, paused }` for convenience (Overlay passes `{ open }`
  to slots).

## 7. Composables

- `useToasts(store?) → ShallowRef<ToastStoreSnapshot<NoticeContent>>`.
- `useAnnounce() → (message, options?) => void` — stable, ignored after scope dispose.

## 8. Barrel

Mirror of React's §6 list (05-2) with Vue names: `ToastRegion`, `Toast`, flat `Toast*`,
`DefaultToast`, `Alert`, flat `Alert*`, `Banner`, flat `Banner*`, `useToasts`, `useAnnounce`,
`toast` (`ToastFn<NoticeContent>`), `createToastStore`, `getDefaultToastStore`, `announce`,
`NoticeContent` and the same type list.

---

## 9. Tests (`@vue/test-utils`, against `dist`)

| File | Cases |
| --- | --- |
| `normalize-props.test.ts` | event name mapping, hidden, style |
| `toast-region.test.ts` | always rendered; scoped slot args; keys; default toast; `as`; attrs fallthrough |
| `toast-parts.test.ts` | attrs per part; default content for string/VNode/function; Root outside region throws |
| `toast-behavior.test.ts` | Close/Action/Escape; hover pause (mock timers); exit before unmount |
| `alert.test.ts` | `v-model:open` round-trip; `openChange` reasons; uncontrolled; forceMount; role by intent |
| `banner.test.ts` | region role; announce on reopen only |
| `use-toasts.test.ts`, `use-announce.test.ts` | reactivity; stable fn; disposed scope ignored |
| `ssr.test.ts` | `renderToString` (vue/server-renderer) without DOM; ids stable; region empty |
| `exports.test.ts` | barrel snapshot |

## 10. Done when

`pnpm --filter @zealakit/notice-vue run typecheck` / `test` pass; `packages/vue/src` contains
no `.vue` files; `examples/vue` and the Vue island in `examples/astro` compile.
