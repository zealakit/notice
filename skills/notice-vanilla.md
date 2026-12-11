# Notice for Vanilla

Headless, accessible Toast, Alert, Banner, and screen-reader announcements for plain TypeScript and JavaScript. Explicit controllers return prop getters; a managed mode can build the markup for you.

## Install

```bash
npm install @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice` and `@zealakit/ui-engine`. ESM only.

## Import

```ts
import {
  applyProps,
  announce,
  createAlert,
  createBanner,
  createToastRegion,
  createToastStore,
  getDefaultToastStore,
  toast,
} from "@zealakit/notice-vanilla";
```

## Rules

- Create one region per store. In managed mode pass a `container`; in prop-getter mode apply `getRegionProps()` and `getListProps()` yourself. Never create a second region for the same store.
- Call `toast.*` from event handlers, module setup, or API interceptors. It is safe before the region mounts: toasts wait, then start their timers when a region connects.
- Use `createToastStore()` plus a second region for widget-, modal-, or feature-scoped queues.
- Give every `Toast.Action` an `altText`; screen readers announce it with the toast.
- Style with `data-*` attributes and `--notice-*` variables. There are no style props and no classes.
- Persistent toasts need `duration: Infinity`; keep them dismissible unless the alert is blocking.
- Always call `destroy()` and the `applyProps` cleanups when the page or component goes away.
- Import framework primitives from `@zealakit/notice-vanilla` (or headless core APIs directly from `@zealakit/notice`).

## ToastRegion

Managed mode creates and reconciles the region for you:

```ts
const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Options: `store`, `label` (default `"Notifications"`), `hotkey` (default `["F8"]`), `position` (default `"bottom-right"`, data only), `swipeDirection` (default `"right"`), `swipeThreshold` (default `50`), `pauseOnHover`, `pauseOnFocus`, `pauseWhenHidden` (all default `true`), `expanded`, `gap` (default `8`), `animation`, plus `container`, `render`, and `update`.

Prop-getter mode owns the elements yourself. `applyProps` diffs attributes and listeners and returns a cleanup that restores the previous state:

```ts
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

Without a custom `render`, managed mode produces `<li>` roots with title, description, action, and a `×` close button, each only when the record has it.

## toast()

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

Shortcuts: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`; they set the intent and win over `options.intent`. Options: `id`, `intent`, `title`, `description`, `action`, `duration`, `dismissible`, `politeness`, `onDismiss`, `meta`. Content is `string | Node`; the message becomes the title, and passing `options.title` too throws.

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

| Getter | Default element | Notes |
| --- | --- | --- |
| `getToastProps(id)` | `li` | Root props: ARIA ids, swipe, focus, measurement. |
| `getTitleProps(id)` | `div` | Registers the title for `aria-labelledby`. |
| `getDescriptionProps(id)` | `div` | Registers the description for `aria-describedby`. |
| `getActionProps(id, { altText })` | `button` | Closes the toast after the action unless prevented. |
| `getCloseProps(id, { label? })` | `button` | `label` defaults to `"Close notification"`. |
| `getProgressProps(id)` | `div` | `data-timer`, `--notice-duration`, `--notice-remaining`, `--notice-progress`. |

Parts are applied with `applyProps(element, region.getToastProps(id))` and the matching part getter. Action example:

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

```ts
const alert = createAlert({
  intent: "warning",
  elements: {
    root: document.querySelector<HTMLElement>("#alert")!,
    title: document.querySelector<HTMLElement>("#alert-title")!,
    close: document.querySelector<HTMLElement>("#alert-close")!,
  },
});
```

Options: `elements` (`root`, `title`, `description`, `action`, `close`, `progress`), `open`, `defaultOpen` (default `true`), `onOpenChange`, `intent`, `politeness`, `duration` (no timer by default), `pauseOnHover`, `pauseOnFocus`, `pauseWhenHidden`, `animation`, `id`, `closeLabel` (default `"Dismiss"`). Without `elements` use the prop getters instead.

`Alert.Action` never closes the notice; add your own listener. Bound elements are never removed: when the alert closes, the root gets `hidden`.

## Banner

A page-level `role="region"` landmark that announces itself when it opens after mount.

```ts
const banner = createBanner({
  elements: { root: document.querySelector<HTMLElement>("#banner")! },
  label: "Announcements",
});
```

Same options as `createAlert` plus `announce` (default `true`) and `label` (fallback accessible name when no Title is registered).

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

- `pnpm --filter @zealakit/notice-vanilla run typecheck` and `run test` pass.
- F8 moves focus to the toast list; Escape dismisses the focused toast and moves focus.
- Hovering the region pauses every timer; the Progress part stops.
- `toast.error(...)` is announced assertively; `toast.success(...)` politely.
- `destroy()` removes document listeners and every element managed mode created; `applyProps` cleanups restore bound elements.
- The toast leaves the DOM only after the exit finishes (or after the 10 s cap).

## Full API

<https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md>
