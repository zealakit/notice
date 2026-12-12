# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast, Alert, and Banner primitives for Svelte. Provides compound parts, an imperative `toast()` API over one page-wide store, and a page-level announcer. You own the visual styling.

Style every part with the `data-*` attributes and `--notice-*` variables in the [root styling tables](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling). Notice ships no CSS. When the built-in animation is disabled, your exit animation must be CSS: the package waits for it (up to 10 seconds) before removing the element.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`, `@zealakit/ui-engine`, and `svelte` `^5.26.0` (earlier 5.x releases fail to server-render `Alert.Root`). The package uses Svelte 5 runes and snippets only.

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

## ToastRegion

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | page-wide store | The queue this region renders. |
| `label` | `string` | `"Notifications"` | Accessible name; the hotkey label is appended. |
| `hotkey` | `string[]` | `["F8"]` | `KeyboardEvent.code` values and modifier names that must all be pressed. An empty array disables it. |
| `position` | `ToastPosition` | `"bottom-right"` | Reflected as `data-position` for your CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Direction that dismisses a swiped toast. |
| `swipeThreshold` | `number` | `50` | Pixels a swipe must travel to dismiss. |
| `pauseOnHover` | `boolean` | `true` | Pause every timer while the region is hovered. |
| `pauseOnFocus` | `boolean` | `true` | Pause while focus is inside the region. |
| `pauseWhenHidden` | `boolean` | `true` | Pause when the document is hidden or the window loses focus. |
| `expanded` | `boolean` | `undefined` | Force the expanded state instead of following hover and focus. |
| `gap` | `number` | `8` | Gap in px used by `--notice-offset`. |
| `animation` | `AnimationSetting` | disabled | Enable the built-in fade-and-slide for enter and exit. |
| `as` | `string` | `"section"` | Element to render as the region. |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | Render one toast; the region sets the key. |
| `listProps` | `HTMLOlAttributes` | — | Attributes for the inner `<ol>`. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Forwarded to the region element, merged with its props. |

The region renders a labelled landmark containing an `<ol>` and stays mounted while empty, so the landmark and its hotkey exist before the first toast.

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Without a `children` snippet the built-in renderer shows the title, description, action, and a `×` close button, each only when the record has it. Pass a snippet to render your own toast.

```svelte
<script lang="ts">
  import { Toast, ToastRegion } from "@zealakit/notice-svelte";
</script>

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **required** | The title content. |
| `id` | `string` | generated | Reuse an id to update that toast instead of adding one. |
| `intent` | `NoticeIntent` | `"neutral"` | Semantic intent; sets `data-intent`. |
| `title` | `NoticeContent` | — | Alternative to the positional message; passing both throws. |
| `description` | `NoticeContent` | — | Secondary content. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText`, and an optional `onClick`. |
| `duration` | `number` | store default (5000) | Auto-dismiss in ms; `Infinity` keeps it open. `loading` defaults to `Infinity`. |
| `dismissible` | `boolean` | `true` | When false, Close, Escape, and swipe cannot dismiss it. |
| `politeness` | `NoticePoliteness` | from intent | Announcement urgency. |
| `onDismiss` | `(toast, reason) => void` | — | Called once when the toast leaves or is removed. |
| `meta` | `Record<string, unknown>` | — | Your data, passed through untouched. |

`NoticeContent` is a string or a `Snippet`. The shortcut methods set the intent and win over `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` shows a loading toast and settles it into the success or error state. A state is content, a patch object, or a function of the settled value; omit a state to dismiss the toast instead. It returns `{ id, result }`, where `result` mirrors the input promise.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` returns `false` for an unknown or closing toast. `toast.dismiss(id?)` dismisses one toast or all of them. `toast.store` is the store the API writes to.

## createToastStore

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Maximum toasts open at once; an integer ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Queue the new toast, or dismiss the oldest open one with reason `limit`. |
| `duration` | `number` | `5000` | Default auto-dismiss for non-loading toasts; `Infinity` or a finite number > 0. |
| `maxQueue` | `number` | `100` | Maximum queued toasts when `overflow` is `"queue"`; an integer ≥ 0 or `Infinity`. |

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

The store exposes `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume`, and `destroy`. `pause()` and `resume()` default to the `"manual"` source.

Timers run only while a region is connected to the store, so toasts fired before the region mounts do not expire unseen. Queued toasts do not count toward `limit`. Connect at most one region per store: a second connection warns because every toast would render twice.

## Toast

| Part | Element | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` or `id`, `as`, li attributes | Registers the toast and provides it to the parts. |
| `Toast.Title` | `div` | `as`, `children` snippet, div attributes | Defaults to the record title; no content renders nothing. |
| `Toast.Description` | `div` | `as`, `children` snippet, div attributes | Defaults to the record description. |
| `Toast.Action` | `button` | `altText`, `as`, `children` snippet, button attributes | Closes the toast after the action unless prevented. |
| `Toast.Close` | `button` | `label`, `as`, `children` snippet, button attributes | `label` defaults to `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, `children` snippet, div attributes | Exposes the timer through attributes and variables. |

`Toast.Root` throws if it is used outside a `ToastRegion`. A part's `children` snippet receives `{ toast }`. Default content applies only without a snippet; no content and no snippet renders nothing, so `aria-labelledby` and `aria-describedby` stay absent. `Toast.Action` warns when `altText` is empty.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Clicking `Toast.Action` runs the part's own `onclick`, then the record's `action.onClick`, then dismisses with reason `"action"`. Call `event.preventDefault()` to stop the dismissal.

## Alert

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Bindable visibility for `bind:open`. |
| `defaultOpen` | `boolean` | `true` | Initial visibility when uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | Called on every visibility change. |
| `intent` | `NoticeIntent` | `"neutral"` | Sets `data-intent` and the default politeness. |
| `politeness` | `NoticePoliteness` | from intent | `role="alert"` when assertive, `status` when polite. |
| `duration` | `number` | — | Auto-close in ms; omit to keep it open. |
| `pauseOnHover` | `boolean` | `true` | Pause the auto-close timer on hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause the timer while focus is inside. |
| `pauseWhenHidden` | `boolean` | `true` | Pause when the document is hidden or the window loses focus. |
| `animation` | `AnimationSetting` | disabled | Enable the built-in fade for enter and exit. |
| `forceMount` | `boolean` | `false` | Keep the root mounted with `hidden` while closed. |
| `as` | `string` | `"div"` | Element to render as the root. |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | Root content; receives the current state. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Forwarded to the root element. |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; each accepts `as`. `Alert.Action` never closes the notice; add your own `onclick`.

Controlled usage binds visibility with `bind:open`:

```svelte
<script lang="ts">
  let open = $state(true);
</script>

<Alert.Root bind:open intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` takes the same props as `Alert.Root` plus `announce` and `label`. A banner is a `role="region"` landmark, so it announces itself when it opens after mount; pass `announce={false}` to disable that. When no Title is rendered, `label` supplies the accessible name.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close`, and `Banner.Progress` behave like their Alert counterparts.

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` returns an object with a reactive `current` getter holding the store snapshot. Read it in a template, `$derived`, or an effect. Pass a store to read a scoped queue.

## announce

There is no `useAnnounce` in Svelte: `announce` is a plain function, the idiomatic equivalent.

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

Call it from handlers, effects, or modules, not during rendering. It is a no-op on the server.

## SvelteKit

The region renders the empty server snapshot on the server, so server markup and the first client render match. `Alert.Root` and `Banner.Root` render their initial open state during SSR and hydrate without warnings; ids are SSR-stable.

Calling `toast()` during server rendering is ignored for the page-wide store, with a one-time warning. Call it from `onMount`, an event handler, or a client-only module instead, or pass an explicit store.

## Styling hooks

| Part | Attributes |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

The full tables are in the [root overview](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling). A timed toast exposes its remaining time on the progress part; this CSS draws it:

```css
[data-notice-part="progress"] {
  transform-origin: left;
  transform: scaleX(var(--notice-progress, 1));
}

[data-notice-part="progress"][data-timer="running"] {
  animation: notice-progress var(--notice-remaining, 0ms) linear forwards;
}

[data-notice-part="progress"][data-timer="paused"] {
  animation-play-state: paused;
}

@keyframes notice-progress {
  from {
    transform: scaleX(var(--notice-progress, 1));
  }
  to {
    transform: scaleX(0);
  }
}
```

## Agent Skill

[Notice for Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
