# Notice for Svelte

Headless, accessible Toast, Alert, Banner, and screen-reader announcements for Svelte 5. Notice owns state, timers, focus, and announcements; your CSS owns every pixel.

## Install

```bash
npm install @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer dependency: `svelte` `^5.26.0` (earlier 5.x releases fail to server-render `Alert.Root`). The package uses runes and snippets only. `@zealakit/notice` and `@zealakit/ui-engine` are required peer dependencies.

## Import

```svelte
<script lang="ts">
  import {
    Alert,
    Banner,
    Toast,
    ToastRegion,
    createToastStore,
    getDefaultToastStore,
    toast,
    useToasts,
  } from "@zealakit/notice-svelte";
</script>
```

## Rules

- Mount exactly one `<ToastRegion />` per store, at the app root, and never unmount it conditionally. The region is the landmark and the F8 target.
- Call `toast.*` from handlers, effects, or plain modules. Never call it during render or during SSR.
- Use `createToastStore()` plus a second `<ToastRegion store={store} />` for widget-, modal-, or feature-scoped queues.
- Give every `Toast.Action` an `altText`; screen readers announce it with the toast.
- Style with `data-*` attributes and `--notice-*` variables. There are no style props and no classes.
- Persistent toasts need `duration: Infinity`; keep them dismissible unless the alert is blocking.
- Import framework primitives from `@zealakit/notice-svelte` (or headless core APIs directly from `@zealakit/notice`).

## ToastRegion

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Props: `store`, `label` (default `"Notifications"`), `hotkey` (default `["F8"]`), `position` (default `"bottom-right"`, data only), `swipeDirection` (default `"right"`), `swipeThreshold` (default `50`), `pauseOnHover`, `pauseOnFocus`, `pauseWhenHidden` (all default `true`), `expanded`, `gap` (default `8`), `animation`, `as` (default `"section"`), `listProps`. Other attributes fall through to the region element.

Without a `children` snippet it renders the default toast: title, description, action, and a `×` close button, each only when the record has it. Pass a snippet to own the markup:

```svelte
<ToastRegion>
  {#snippet children(record)}
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  {/snippet}
</ToastRegion>
```

## toast()

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

Shortcuts: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`; they set the intent and win over `options.intent`. Options: `id`, `intent`, `title`, `description`, `action`, `duration`, `dismissible`, `politeness`, `onDismiss`, `meta`. Content is a string or a `Snippet`.

Durations: non-loading toasts default to the store duration (5000 ms); `loading` defaults to `Infinity`; changing away from `loading` resets the duration to the store default. Timers run only while a region is connected.

Promise:

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
});
```

A state is content, a patch object, or a function of the settled value; omit a state to dismiss. `result` mirrors the input promise.

Update and dismiss: `toast.update(id, patch)` returns `false` for unknown or closing toasts; `toast.dismiss(id?)` closes one or all.

## Toast

| Part | Default element | Notes |
| --- | --- | --- |
| `Toast.Root` | `li` | Takes `toast` or `id`; must be inside a region. |
| `Toast.Title` | `div` | Defaults to the record title; no content renders nothing. |
| `Toast.Description` | `div` | Defaults to the record description. |
| `Toast.Action` | `button` | Runs its own `onclick`, then the record action, then closes unless prevented. |
| `Toast.Close` | `button` | `label` defaults to `"Close notification"`. |
| `Toast.Progress` | `div` | Exposes the timer as `data-timer` and `--notice-remaining`. |

Every part accepts `as` and a `children` snippet receiving `{ toast }`. Action example:

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

## Alert

In-flow feedback; its role announces it (`alert` for assertive, `status` for polite).

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Props: `open`, `defaultOpen` (default `true`), `onOpenChange`, `intent`, `politeness`, `duration` (no timer by default), `pauseOnHover`, `pauseOnFocus`, `pauseWhenHidden`, `animation`, `forceMount`, `as`. The root's `children` snippet receives `{ open, paused }`. Controlled usage binds with `bind:open`:

```svelte
<script lang="ts">
  let open = $state(true);
</script>

<Alert.Root bind:open intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Action` never closes the notice; add your own `onclick`.

## Banner

A page-level `role="region"` landmark that announces itself when it opens after mount.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

Same props as `Alert.Root` plus `announce` (default `true`) and `label` (fallback accessible name when no Title is rendered).

## Styling

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-notice-toast][data-state="closed"] {
  animation: notice-out 160ms ease-in forwards;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}

@keyframes notice-out {
  to {
    opacity: 0;
    translate: 0 8px;
  }
}
```

Full attribute and variable tables: <https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling>.

## Verify

- `pnpm --filter @zealakit/notice-svelte run typecheck` and `run test` pass.
- F8 moves focus to the toast list; Escape dismisses the focused toast and moves focus.
- Hovering the region pauses every timer; the Progress part stops.
- `toast.error(...)` is announced assertively; `toast.success(...)` politely.
- SSR renders an empty region and the initial Alert/Banner state, with no hydration warnings.
- The component leaves the DOM only after the exit finishes (or after the 10 s cap).

## Full API

<https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md>
