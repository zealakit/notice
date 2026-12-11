# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast, Alert, and Banner primitives for plain TypeScript and JavaScript. Provides explicit controllers that return prop getters, a managed mode that builds the markup for you, and the same imperative `toast()` API as the framework adapters. You own the visual styling.

Style every part with the `data-*` attributes and `--notice-*` variables in the [root styling tables](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md#styling). Notice ships no CSS. When the built-in animation is disabled, your exit animation must be CSS: the controller waits for it (up to 10 seconds) before removing the toast.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice` and `@zealakit/ui-engine`. ESM only.

## Public API

| Export | Purpose |
| --- | --- |
| `createToastRegion(options?)` | Create the toast region controller. Without `container` it returns prop getters; with `container` it also builds and reconciles the markup. |
| `createAlert(options?)` | Create an alert controller, optionally bound to existing elements. |
| `createBanner(options?)` | Create a banner controller, optionally bound to existing elements. |
| `applyProps(element, props)` | Apply a Core prop dictionary to an element; returns a cleanup that restores it. |
| `toast(message, options?)` | Imperative API over the page-wide default store; also `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | An isolated queue for a widget, modal, or test. |
| `getDefaultToastStore()` | The page-wide store every `toast()` call writes to. |
| `announce(message, options?)` | Send text to screen readers without rendering anything. |

### `createToastRegion` options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | page-wide store | The queue this region renders. |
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
| `container` | `HTMLElement` | — | Managed mode: create the region and list inside this element. |
| `render` | `(toast, parts) => HTMLElement` | built-in renderer | Managed mode: build one toast. |
| `update` | `(toast, element, parts) => void` | re-render on content change | Managed mode: patch an existing toast element. |

`ToastContent` is `string | Node`. Without `container` the controller does no DOM work until you apply its props. With `container` it creates a `<section>` and an `<ol>`, keys toasts by id, and removes an element only after Core finishes its exit.

### `createAlert` / `createBanner` options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Bind these elements (`root`, `title`, `description`, `action`, `close`, `progress`) instead of using prop getters. |
| `open` | `boolean` | — | Controlled visibility; pass the new value through `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Initial visibility when uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | Called on every visibility change. |
| `intent` | `NoticeIntent` | `"neutral"` | Sets `data-intent` and the default politeness. |
| `politeness` | `NoticePoliteness` | from intent | Announcement urgency. |
| `duration` | `number` | — | Auto-close in ms; omit to keep it open. |
| `pauseOnHover` | `boolean` | `true` | Pause the auto-close timer on hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause the timer while focus is inside. |
| `pauseWhenHidden` | `boolean` | `true` | Pause when the document is hidden or the window loses focus. |
| `animation` | `AnimationSetting` | disabled | Enable the built-in fade for enter and exit. |
| `id` | `string` | element id or generated | Root id used for the ARIA wiring. |
| `closeLabel` | `string` | `"Dismiss"` | Accessible name of the close button. |
| `label` | `string` | — | Banner only: accessible name used until a Title is registered. |
| `announce` | `boolean` | `true` | Banner only: announce when it opens after mount. |

Both controllers return the Core controller plus `isOpen()` and `destroy()`. Without `elements` you get `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()`, and `getProgressProps()`.

## Markup

The built-in renderer produces this markup, with no classes and no styles:

```html
<section data-notice-region data-position="bottom-right" data-state="open">
  <ol data-notice-list>
    <li data-notice-toast data-state="open" data-intent="success" tabindex="0">
      <div data-notice-part="title">Saved</div>
      <div data-notice-part="description">Your draft is safe.</div>
      <button data-notice-part="action" type="button">Undo</button>
      <button data-notice-part="close" type="button" aria-label="Close notification">×</button>
    </li>
  </ol>
</section>
```

Attributes change with state: `data-paused` while a timer is paused, `data-expanded` while the region is open, `data-swipe` during a gesture, and `data-state="closed"` while an exit runs. Toast roots expose `--notice-index`, `--notice-height`, and `--notice-offset` for stacking.

## Usage

`createToastRegion` returns the Core controller plus `getToasts()` and an idempotent `destroy()`. Without `container`, apply the region, list, and part getters to elements you own, as the second example does.

Managed mode creates and reconciles the region for you:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Prop-getter mode handles elements you own. `applyProps` diffs attributes and listeners, and its cleanup restores the previous state:

```ts
import { applyProps, createToastRegion } from "@zealakit/notice-vanilla";

const region = createToastRegion();
const section = document.querySelector<HTMLElement>("#toasts");

if (section) {
  const cleanup = applyProps(section, region.getRegionProps());
  window.addEventListener("pagehide", () => {
    cleanup();
    region.destroy();
  });
}
```

## Lifecycle

`destroy()` is idempotent. It disconnects the store, removes document listeners, restores every bound element, and removes the elements managed mode created. After `destroy()`, the region getters return empty props.

For prop-getter mode, keep each `applyProps` cleanup and run it before removing the element. For bound alerts and banners, `destroy()` restores the elements to their pre-bind attributes; it never removes them.

Creating a region without `container` does not touch the DOM, so it is safe to construct during SSR. `toast()` on the server is ignored for the page-wide store, with a one-time warning.

## Styling hooks

| Part | Attributes |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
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

[Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
