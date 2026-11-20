# Plan 07: Svelte adapter — `@zealakit/notice-svelte`

Status: **proposal — not implemented**.

Order: **07**. Runs after `03-core-dom-2.md`. Independent of 04/05/06.

Scope: `packages/svelte/src/**`, `packages/svelte/tests/**`. Built with `svelte-package`,
type-checked with `svelte-check`, tests compile `.svelte` through the `registerHooks` loader
in `tests/setup.ts` (Overlay pattern).

**Scope rule:** Svelte 5 runes only (`$props`, `$state`, `$derived`, `$effect`,
`$bindable`, snippets). Components are thin over Core controllers; no stores API
(`svelte/store`) in the public surface.

Spec contract: *"native Svelte 5 snippet blocks for rendering active toast queues alongside
standard bindable visibility props."*

---

## 1. Files

```text
packages/svelte/src/
├── index.ts                           # root entry, re-exports parts (Overlay: components exported from root)
├── normalize-props.ts                 # ElementProps → spreadable Svelte props (onclick, style string)
├── state/
│   ├── controller.svelte.ts           # createControllerState(create, getOptions) → { controller, state }
│   └── use-toasts.svelte.ts           # useToasts(store?) → { readonly current }
└── parts/
    ├── context.ts                     # region / toast-item / dismissible contexts (getContext/setContext)
    ├── types.ts                       # *Props types
    ├── toast-region.svelte
    ├── toast-root.svelte
    ├── toast-part.svelte              # Title/Description/Action/Close/Progress share one file, `part` prop
    ├── toast-title.svelte  toast-description.svelte  toast-action.svelte  toast-close.svelte  toast-progress.svelte   # thin wrappers over toast-part
    ├── default-toast.svelte
    ├── dismissible-root.svelte        # shared by Alert/Banner, `kind` prop
    ├── dismissible-part.svelte
    ├── alert-root.svelte  banner-root.svelte
    └── index.ts                       # exports + namespace objects
```

---

## 2. Bridging

- `createControllerState`: creates the Core controller in the component script, mirrors
  `getState()` into `$state.raw` via `subscribe` inside `$effect` (client only, so SSR never
  subscribes), calls `setOptions` from a `$effect` that reads the props, destroys on effect
  teardown.
- Element registration: `bind:this={el}` + `$effect(() => { ref(el); return () => ref(null); })`.
- `normalize-props.ts`: attrs as is; `style` → `"--a: b; --c: d"` string merged with the
  consumer `style` string; `on.click` → `onclick`, `focusin` → `onfocusin`, …; consumer
  handlers first, ours skipped on `defaultPrevented`.

## 3. `ToastRegion`

```svelte
<ToastRegion position="top-right" store={widgetStore}>
  {#snippet children(toast, index)}
    <Toast.Root {toast}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  {/snippet}
</ToastRegion>
```

Props: `ToastRegionOptions` + `store`, `children?: Snippet<[ToastRecord<NoticeContent>,
number]>`, `as?: string` (default `section`), `listProps?: HTMLAttributes<HTMLOListElement>`,
`...rest` on the section. Renders `{#each toasts as toast, index (toast.id)}` inside `<ol>`;
falls back to `<DefaultToast />` when `children` is absent.

`NoticeContent` (Svelte) = `string | Snippet`; default content renders strings as text and
snippets with `{@render}`.

## 4. `Toast` parts

Same parts, defaults and rules as React/Vue (05-1 §6). Each accepts `as`, `children?:
Snippet<[{ toast: ToastRecord<NoticeContent> }]>`, `...rest`. Root prop `toast` (or `id`).
Missing region → `Error("[notice-svelte] <Toast.Root> must be used inside <ToastRegion>.")`.

Namespace objects (`<Toast.Root>` works in Svelte 5 with dotted component names):
`export const Toast = { Root, Title, Description, Action, Close, Progress }`, plus flat
`ToastRoot`, ….

## 5. Alert / Banner

```svelte
<script lang="ts">
  let open = $state(true);
</script>
<Alert.Root bind:open intent="warning" onOpenChange={(o, reason) => …}>
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Description>…</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

- `open = $bindable()`; when the parent did not bind and passed nothing, the component is
  uncontrolled from `defaultOpen` (default true). Core `onOpenChange` writes `open` (bindable)
  and calls the `onOpenChange` prop.
- Ids: `props.id ?? $props.id()` (Svelte 5.20+ SSR-stable id; peer stays `^5.0.0`, fallback to
  Core `createId` in `onMount` when `$props.id` is unavailable — Overlay's `nextId` pattern).
- Renders while `present || forceMount`.
- Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`;
  same for `Banner`. Banner extra props `announce`, `label`.

## 6. Extras

- `useToasts(store?)` → object with `get current(): ToastStoreSnapshot` backed by
  `createSubscriber` from `svelte/reactivity`.
- `announce` re-exported (no `useAnnounce` — a plain function is idiomatic in Svelte;
  documented as the Svelte equivalent).

## 7. Barrel (`src/index.ts`)

`ToastRegion`, `Toast`, flat `Toast*`, `DefaultToast`, `Alert`, flat `Alert*`, `Banner`, flat
`Banner*`, `useToasts`, `toast` (`ToastFn<NoticeContent>`), `createToastStore`,
`getDefaultToastStore`, `announce`, `NoticeContent`, `*Props` types and the shared type list
(05-2 §6).

---

## 8. Tests (compiled `.svelte` via loader, `node --conditions=browser`)

| File | Cases |
| --- | --- |
| `normalize-props.test.ts` | style string merge; event names; consumer-first |
| `toast-region.test.ts` | `mount()` region; snippet args; keyed each; default toast; always rendered |
| `toast-parts.test.ts` | attrs; string vs snippet content; Root outside region throws |
| `toast-behavior.test.ts` | Close/Action/Escape/hover pause/exit (mock timers, stub getAnimations) |
| `alert.test.ts` | `bind:open` round trip (test fixture component); uncontrolled; reasons; forceMount |
| `banner.test.ts` | region role; announce on reopen |
| `use-toasts.test.ts` | `current` updates inside `$effect.root` |
| `ssr.test.ts` | `render()` from `svelte/server` without DOM: markup has region, alert, no toasts |
| `exports.test.ts` | barrel snapshot |

Fixtures live in `tests/fixtures/*.svelte` (compiled by the same loader).

## 9. Done when

`pnpm --filter @zealakit/notice-svelte run typecheck` (`svelte-check`) and `test` pass;
`dist/index.js` exports the components from the root entry; `examples/svelte` and the Svelte
island in `examples/astro` compile.
