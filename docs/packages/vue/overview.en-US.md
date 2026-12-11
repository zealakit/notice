# @zealakit/notice-vue

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast, Alert, and Banner primitives for Vue. Provides compound components, an imperative `toast()` API over one page-wide store, and a page-level announcer. You own the visual styling.

Style every part with the `data-*` attributes and `--notice-*` variables in the [root styling tables](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling). Notice ships no CSS. When the built-in animation is disabled, your exit animation must be CSS: the adapter waits for it (up to 10 seconds) before removing the element.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`, `@zealakit/ui-engine`, and `vue` `^3.5.2` (3.5.0 and 3.5.1 cannot type-check the published declarations).

## Import

```vue
<script setup lang="ts">
import {
  Alert,
  Banner,
  Toast,
  ToastRegion,
  createToastStore,
  getDefaultToastStore,
  toast,
  useAnnounce,
  useToasts,
} from "@zealakit/notice-vue";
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
| `as` | `string \| Component` | `"section"` | Element or component to render as the region. |
| `listAttrs` | `Record<string, unknown>` | — | Attributes for the inner `<ol>`. |
| `...attrs` | — | — | Fall through to the region element, merged with its props. |

The default slot renders one toast and receives `{ toast, index }`; the region sets the key. The region renders a labelled landmark containing an `<ol>` and stays mounted while empty.

```vue
<ToastRegion position="top-right" :hotkey="['F8']" :pause-on-hover="true" />
```

Pass a slot to render your own toast; without one the built-in renderer shows the title, description, action, and a `×` close button, each only when the record has it.

```vue
<template>
  <ToastRegion>
    <template #default="{ toast: record }">
      <Toast.Root :toast="record">
        <Toast.Title />
        <Toast.Description />
        <Toast.Close>×</Toast.Close>
      </Toast.Root>
    </template>
  </ToastRegion>
</template>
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

`NoticeContent` is a string, a `VNode`, or a function returning `VNodeChild`. The shortcut methods set the intent and win over `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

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
} from "@zealakit/notice-vue";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

The store exposes `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume`, and `destroy`. `pause()` and `resume()` default to the `"manual"` source.

Timers run only while a region is connected to the store, so toasts fired before the region mounts do not expire unseen. Queued toasts do not count toward `limit`. Connect at most one region per store: a second connection warns because every toast would render twice.

## Toast

| Part | Element | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` or `id`, `as`, li attrs | Registers the toast and provides it to the parts. |
| `Toast.Title` | `div` | `as`, div attrs | Defaults to the record title; no content renders nothing. |
| `Toast.Description` | `div` | `as`, div attrs | Defaults to the record description. |
| `Toast.Action` | `button` | `altText`, `as`, button attrs | Closes the toast after the action unless prevented. |
| `Toast.Close` | `button` | `label`, `as`, button attrs | `label` defaults to `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, div attrs | Exposes the timer through attributes and variables. |

`Toast.Root` throws if it is used outside a `ToastRegion`. Default content applies only without a default slot; no content and no slot renders nothing. `Toast.Action` warns when `altText` is empty. The components are render functions and multi-word names (`NoticeToastRoot`), and the package ships no `.vue` files.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Clicking `Toast.Action` runs the component's own `@click`, then the record's `action.onClick`, then dismisses with reason `"action"`. Call `event.preventDefault()` to stop the dismissal.

## Alert

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controlled visibility for `v-model:open`. |
| `defaultOpen` | `boolean` | `true` | Initial visibility when uncontrolled. |
| `intent` | `NoticeIntent` | `"neutral"` | Sets `data-intent` and the default politeness. |
| `politeness` | `NoticePoliteness` | from intent | `role="alert"` when assertive, `status` when polite. |
| `duration` | `number` | — | Auto-close in ms; omit to keep it open. |
| `pauseOnHover` | `boolean` | `true` | Pause the auto-close timer on hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause the timer while focus is inside. |
| `pauseWhenHidden` | `boolean` | `true` | Pause when the document is hidden or the window loses focus. |
| `animation` | `AnimationSetting` | disabled | Enable the built-in fade for enter and exit. |
| `forceMount` | `boolean` | `false` | Keep the root mounted with `hidden` while closed. |
| `as` | `string \| Component` | `"div"` | Element or component to render as the root. |
| `...attrs` | — | — | Fall through to the root element. |

Emits: `update:open (open)` for `v-model:open`, and `openChange (open, reason)`.

```vue
<template>
  <Alert.Root intent="warning">
    <Alert.Title>Storage almost full</Alert.Title>
    <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; each accepts `as`. `Alert.Action` never closes the notice; add your own `@click`. The default slot of `Alert.Root` receives `{ open, paused }`.

Controlled usage binds visibility with `v-model:open`:

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(true);
</script>

<template>
  <Alert.Root v-model:open="open" intent="info">
    <Alert.Title>Heads up</Alert.Title>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

## Banner

`Banner.Root` takes the same props as `Alert.Root` plus `announce` and `label`. A banner is a `role="region"` landmark, so it announces itself when it opens after mount; pass `:announce="false"` to disable that. When no Title is rendered, `label` supplies the accessible name.

```vue
<script setup lang="ts">
import { ref } from "vue";

const bannerOpen = ref(true);
</script>

<template>
  <Banner.Root v-model:open="bannerOpen" label="Announcements">
    <Banner.Title>Scheduled maintenance tonight</Banner.Title>
    <Banner.Close label="Dismiss announcement">×</Banner.Close>
  </Banner.Root>
</template>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close`, and `Banner.Progress` behave like their Alert counterparts.

## useToasts

```ts
import { useToasts } from "@zealakit/notice-vue";

const snapshot = useToasts();
snapshot.value.toasts.length;
```

Returns a `shallowRef` of the store snapshot that updates on every change. Pass a store to read a scoped queue. Use it for counters, an empty-state, or a "dismiss all" button.

## useAnnounce

```ts
import { useAnnounce } from "@zealakit/notice-vue";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

The returned function is stable and ignores calls after the component's scope ends. `announce` is also exported for code outside components. Call it from handlers or lifecycle hooks, not during render.

## Nuxt and SSR

The region renders the empty server snapshot on the server, so server markup and the first client render match. `Alert.Root` and `Banner.Root` render their initial open state during SSR and hydrate without warnings; ids come from Vue's `useId()`.

Calling `toast()` during server rendering is ignored for the page-wide store, with a one-time warning. Call it from `onMounted`, a handler, or a client-only plugin instead, or pass an explicit store.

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

[Notice for Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)

## License

MIT © Zealakit
