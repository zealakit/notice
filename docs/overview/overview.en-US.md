# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless, accessible Toast, Alert, and Banner primitives for Vanilla TypeScript, React, Vue, and Svelte. Notice owns the state, timers, focus, and announcement wiring; you own every pixel.

- **Core (`@zealakit/notice`)** — a public, framework-independent store, timer, announcer, and prop-getter kernel shared across adapters.
- **Adapters** — Vanilla controllers, React compound components, Vue render-function components, and Svelte 5 parts.
- **Screen-reader safe** — one page-level announcer; warnings and errors are announced assertively.
- **SSR-safe** — importing a package never touches browser globals, and the server snapshot is always empty.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Packages

| Package | Framework/Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/notice` | Headless core (framework-agnostic) | [Overview](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Overview](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Overview](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Overview](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Overview](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) |

Install `@zealakit/notice`, `@zealakit/ui-engine`, and one adapter for your framework (for example `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), or install `@zealakit/notice` and `@zealakit/ui-engine` directly for headless usage (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **Zero-provider `toast()`** — call `toast.success("Saved")` from an event handler, a module, or an API interceptor. Every adapter's `toast` writes to one page-wide store.
- **One `ToastRegion` per store** — a labelled landmark with an F8 hotkey, focus management, and pause on hover or focus.
- **Isolated queues when you need them** — `createToastStore({ limit, overflow, duration, maxQueue })` plus a second region for widget- or modal-scoped toasts.
- **Compound parts** — `Toast.*`, `Alert.*`, and `Banner.*`, with controlled and uncontrolled visibility.
- **A styling contract, not styles** — `data-*` state hooks and `--notice-*` variables; no classes and no CSS.
- **Accessible by default** — polite and assertive announcements, Escape to dismiss, swipe gestures, and reduced-motion support.
- **SSR-safe** — stable server snapshots and no browser globals at import time.

## Quick start

### Vanilla

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved");

// When the page unmounts:
region.destroy();
```

### React

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

```tsx
import { ToastRegion, toast } from "@zealakit/notice-react";

export function App() {
  return (
    <>
      <button type="button" onClick={() => toast.success("Saved")}>
        Save
      </button>
      <ToastRegion />
    </>
  );
}
```

### Vue

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

```vue
<script setup lang="ts">
import { ToastRegion, toast } from "@zealakit/notice-vue";
</script>

<template>
  <button type="button" @click="toast.success('Saved')">Save</button>
  <ToastRegion />
</template>
```

### Svelte

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

```svelte
<script lang="ts">
  import { ToastRegion, toast } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => toast.success("Saved")}>Save</button>
<ToastRegion />
```

## Styling

Notice ships no CSS. Style the parts with the attributes and variables below. `data-state="closed"` is present while an exit runs, so keep exit transitions in CSS keyframes or enable the built-in animation.

### Attributes

| Attribute | Values | Set on | Purpose |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Region wrapper | Marks the toast landmark. |
| `data-notice-list` | `""` | Region list | The `<ol>` that stacks the toasts. |
| `data-notice-toast` | `""` | Toast root | Marks one toast. |
| `data-notice-alert` | `""` | Alert root | Marks one alert. |
| `data-notice-banner` | `""` | Banner root | Marks one banner. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Sub-parts | Identifies the part an element renders. |
| `data-state` | `open`, `closed` | Roots and parts | `closed` while the exit runs. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Roots and parts | Semantic intent. |
| `data-paused` | present / absent | Region, toast root, progress, timed root | A pause source is active. |
| `data-timer` | `running`, `paused`, `none` | Progress | Auto-dismiss timer state. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast root | Gesture phase; absent when idle. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast root, region | Configured swipe direction. |
| `data-index` | `0` … `n` | Toast root | Stacking order; `0` is the newest. |
| `data-front` | present / absent | Toast root | The newest visible toast. |
| `data-expanded` | present / absent | Region, toast root | The region is hovered, focused, or forced open. |
| `data-position` | `top-left` … `bottom-right` | Region | Configured position, for your CSS. |
| `data-empty` | present / absent | Region | No open or closing toasts. |
| `data-dismissible` | present / absent | Toast root, dismissible root | A Close part is registered. |

### CSS variables

| Variable | Set on | Value |
| --- | --- | --- |
| `--notice-index` | Toast root | Same value as `data-index`. |
| `--notice-count` | Region, toast root | Number of visible toasts. |
| `--notice-height` | Toast root | Measured height in px. |
| `--notice-offset` | Toast root | Sum of newer toast heights and gaps in px. |
| `--notice-front-height` | Region | Height of the newest toast in px. |
| `--notice-swipe-x` | Toast root | Live horizontal drag delta in px. |
| `--notice-swipe-y` | Toast root | Live vertical drag delta in px. |
| `--notice-duration` | Progress, timed roots | Total auto-dismiss time in ms. |
| `--notice-remaining` | Progress, timed roots | Time left at the last state change in ms. |
| `--notice-progress` | Progress | `remaining / duration` at the last state change, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark and hotkey.** The region is a named `section`; F8 moves focus to the toast list. Use the `hotkey` option to change it, or pass `[]` to remove it.
- **Announcements.** Toast content is read through the two page-wide live regions from `@zealakit/ui-engine` (created lazily): `polite` for neutral, info, success, and loading; `assertive` for warnings and errors. Toasts never use `aria-live` themselves, because dynamic insertion into a live region is unreliable across screen readers.
- **Focus.** Toast roots are in the tab order. Escape dismisses the focused toast and moves focus to the next toast, then the previous, then the list. Focus is never stolen when a toast appears.
- **Pausing.** Hover, focus, a hidden document, or a blurred window pauses every timer in the store. Swiping pauses it until release.
- **Motion.** Set `animation` to enable the built-in fade-and-slide, or style `data-state="closed"` yourself. With `prefers-reduced-motion: reduce`, the built-in animation is skipped. Exit waits are capped at 10 seconds.

### Toasts and modal dialogs

A modal dialog from `@zealakit/overlay-*` makes the rest of the page inert, and the toast region is part of that page. Two rules follow, and both are tested against the overlay release candidate:

- **A toast raised while a modal is open is still announced.** Overlay's inert pass deliberately skips `aria-live` elements, so the engine's live region stays outside the inert subtree and the message is read (X21).
- **The toast region cannot be reached while the modal is open.** It is inert, so Tab and F8 cannot put focus inside it; after the modal closes, F8 works again (X22, engine E17). Toasts that appear during the modal are still there afterwards, subject to their own timers.

If you need toasts to stay reachable during a modal, render the region **inside** the modal's content tree (engine E17) rather than next to it.

## Agent Skills

- [Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice for Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice for Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm check
pnpm dev:react
```

## License

MIT © Zealakit
