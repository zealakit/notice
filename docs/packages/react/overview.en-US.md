# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast, Alert, and Banner primitives for React. Provides compound components, an imperative `toast()` API over one page-wide store, and a page-level announcer. You own the visual styling.

Style every part with the `data-*` attributes and `--notice-*` variables in the [root styling tables](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling). Notice ships no CSS. When the built-in animation is disabled, your exit animation must be CSS: the adapter waits for it (up to 10 seconds) before removing the element.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`, `@zealakit/ui-engine`, `react`, and `react-dom` `^18.0.0 || ^19.0.0`.

## Import

```tsx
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
} from "@zealakit/notice-react";
```

## ToastRegion

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | page-wide store | The queue this region renders. |
| `label` | `string` | `"Notifications"` | Accessible name; the hotkey label is appended. |
| `hotkey` | `readonly string[]` | `["F8"]` | `KeyboardEvent.code` values and modifier names that must all be pressed. An empty array disables it. |
| `position` | `ToastPosition` | `"bottom-right"` | Reflected as `data-position` for your CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Direction that dismisses a swiped toast. |
| `swipeThreshold` | `number` | `50` | Pixels a swipe must travel to dismiss. |
| `pauseOnHover` | `boolean` | `true` | Pause every timer while the region is hovered. |
| `pauseOnFocus` | `boolean` | `true` | Pause while focus is inside the region. |
| `pauseWhenHidden` | `boolean` | `true` | Pause when the document is hidden or the window loses focus. |
| `expanded` | `boolean` | `undefined` | Force the expanded state instead of following hover and focus. |
| `gap` | `number` | `8` | Gap in px used by `--notice-offset`. |
| `animation` | `AnimationSetting` | disabled | Enable the built-in fade-and-slide for enter and exit. |
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Render one toast; the region sets the key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Props for the inner list element. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | Forwarded to the region `<section>`; `ref` targets it. |

Mount the region once, near the app root. It renders a labelled `<section>` containing an `<ol>` and stays mounted while empty, so the landmark and its hotkey exist before the first toast.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

The default renderer shows the title, description, action, and a `×` close button, each only when the record has it. Pass `children` to render your own toast.

```tsx
import { Toast, ToastRegion, type ToastRecord } from "@zealakit/notice-react";
import type { ReactNode } from "react";

function ToastCard({ toast }: { toast: ToastRecord<ReactNode> }) {
  return (
    <Toast.Root toast={toast}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  );
}

export function Notifications() {
  return <ToastRegion>{(toast) => <ToastCard toast={toast} />}</ToastRegion>;
}
```

## toast()

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **required** | The title content. |
| `id` | `string` | generated | Reuse an id to update that toast instead of adding one. |
| `intent` | `NoticeIntent` | `"neutral"` | Semantic intent; sets `data-intent`. |
| `title` | `ReactNode` | — | Alternative to the positional message; passing both throws. |
| `description` | `ReactNode` | — | Secondary content. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText`, and an optional `onClick`. |
| `duration` | `number` | store default (5000) | Auto-dismiss in ms; `Infinity` keeps it open. `loading` defaults to `Infinity`. |
| `dismissible` | `boolean` | `true` | When false, Close, Escape, and swipe cannot dismiss it. |
| `politeness` | `NoticePoliteness` | from intent | Announcement urgency. |
| `onDismiss` | `(toast, reason) => void` | — | Called once when the toast leaves or is removed. |
| `meta` | `Record<string, unknown>` | — | Your data, passed through untouched. |

The shortcut methods set the intent and win over `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. The plain call is neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` shows a loading toast and settles it into the success or error state. A state is content, a patch object, or a function of the settled value; omit a state to dismiss the toast instead. It returns `{ id, result }`, where `result` mirrors the input promise.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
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

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

The store exposes `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume`, and `destroy`. `pause()` and `resume()` default to the `"manual"` source.

Timers run only while a region is connected to the store, so toasts fired before the region mounts do not expire unseen. Queued toasts do not count toward `limit`. Connect at most one region per store: a second connection warns because every toast would render twice.

## Toast

| Part | Element | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` or `id`, `asChild`, li props | Registers the toast and provides it to the parts. |
| `Toast.Title` | `div` | `asChild`, div props | Defaults to the record title; no content renders nothing. |
| `Toast.Description` | `div` | `asChild`, div props | Defaults to the record description. |
| `Toast.Action` | `button` | `altText`, `asChild`, button props | Closes the toast after the action unless prevented. |
| `Toast.Close` | `button` | `label`, `asChild`, button props | `label` defaults to `"Close notification"`. |
| `Toast.Progress` | `div` | `asChild`, div props | Exposes the timer through attributes and variables. |

`Toast.Root` throws if it is rendered outside a `ToastRegion`. Content defaults apply only when `children` is `undefined`; passing `null` renders an empty part. A Title or Description with no content and no children is not rendered, so `aria-labelledby` and `aria-describedby` stay absent. `Toast.Action` warns when `altText` is empty.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Clicking `Toast.Action` runs the part's own `onClick`, then the record's `action.onClick`, then dismisses with reason `"action"`. Call `event.preventDefault()` to stop the dismissal.

## Alert

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controlled visibility; pair it with `onOpenChange`. |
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
| `asChild` | `boolean` | `false` | Render the single child instead of a `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | Forwarded to the root element. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, and `Alert.Progress` accept `asChild` and the native props of their default element. `Alert.Action` never closes the notice; add your own `onClick`. A close, a timeout, or a programmatic close sets `data-state="closed"` while the exit runs, then unmounts.

Controlled usage keeps `open` in your state; the component only reports changes:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` takes the same props as `Alert.Root` plus `announce` and `label`. A banner is a `role="region"` landmark, so it announces itself when it opens after mount; pass `announce={false}` to disable that. When no Title is rendered, `label` supplies the accessible name.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close`, and `Banner.Progress` behave like their Alert counterparts.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Returns the store snapshot and re-renders on every change. Pass a store to read a scoped queue. Use it for counters, an empty-state, or a "dismiss all" button.

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

The returned function is stable and ignores calls after unmount. `announce` is also exported for code outside components. Call it from handlers or effects, not during render.

## Next.js App Router

Every module starts with `"use client"`, so you can import the package from a Server Component and render the region in a layout; the components hydrate on the client.

In a Server Component use the flat names (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): a Server Component cannot dot into a client module, so `<Alert.Root>` fails the build with "Element type is invalid". The dotted `Alert.*`, `Banner.*`, and `Toast.*` forms work in Client Components.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Calling `toast()` during server rendering is ignored for the page-wide store, with a one-time warning. Call it from an effect or an event handler instead, or pass an explicit store created per request.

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

[Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
