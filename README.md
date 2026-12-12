# Zealakit Notice

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

Headless, accessible Toast, Alert, and Banner primitives for Vanilla TypeScript, React, Vue, and Svelte. Notice owns the state, timers, focus, and announcement wiring; you own every pixel.

Status: **`1.0.0-beta.4` — beta pre-release; APIs may change until `1.0.0`.**

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Highlights

- **Zero-provider `toast()` & isolated queues**: Call `toast.success("Saved")` anywhere, or create scoped stores with `createToastStore(...)`.
- **Accessible by default**: Page-level announcer, polite/assertive announcements, F8 region hotkey, Escape dismissal, swipe gestures, and pause on hover/focus.
- **SSR-safe & styling contract**: No browser globals at import time, plus `data-*` state hooks and `--notice-*` CSS variables across Vanilla, React, Vue, and Svelte.

## Quick Install

```bash
# Headless core only
pnpm add @zealakit/notice @zealakit/ui-engine

# Framework adapters (core + adapter + engine)
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

## Packages

- [`@zealakit/notice`](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) — Framework-independent store, timer, announcer, and prop-getter kernel.
- [`@zealakit/notice-vanilla`](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) — Vanilla JS / TS controllers, managed mode, and imperative `toast()`.
- [`@zealakit/notice-react`](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) — React 18 / 19 compound components and `toast()`.
- [`@zealakit/notice-vue`](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) — Vue 3.5+ compound components and `toast()`.
- [`@zealakit/notice-svelte`](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) — Svelte 5 compound parts and `toast()`.

## Agent Skills

- [Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md) · [React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md) · [Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md) · [Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

---

### 👉 [Read full documentation](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md)

---

## License

MIT © Zealakit
