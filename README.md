# Zealakit Notice

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless, accessible Toast, Alert, and Banner primitives for Vanilla TypeScript, React, Vue, and Svelte. Notice owns the state, timers, focus, and announcement wiring; you own every pixel.

Status: **`1.0.0-beta.3` — beta pre-release; APIs may change until `1.0.0`.**

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Or install `@zealakit/notice` and `@zealakit/ui-engine` directly for headless usage without a framework adapter.

## Documentation

- **Full Overview:**
  - [English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md)
  - [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md)
  - [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md)
  - [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md)
  - [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md)
  - [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md)
  - [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md)
  - [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md)
  - [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)
- **Packages:**
  - `@zealakit/notice` ([npm card](https://github.com/zealakit/notice/blob/main/packages/core/README.md)): [English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)
  - `@zealakit/notice-vanilla` ([npm card](https://github.com/zealakit/notice/blob/main/packages/vanilla/README.md)): [English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)
  - `@zealakit/notice-react` ([npm card](https://github.com/zealakit/notice/blob/main/packages/react/README.md)): [English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)
  - `@zealakit/notice-vue` ([npm card](https://github.com/zealakit/notice/blob/main/packages/vue/README.md)): [English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)
  - `@zealakit/notice-svelte` ([npm card](https://github.com/zealakit/notice/blob/main/packages/svelte/README.md)): [English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) · [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) · [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) · [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) · [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) · [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) · [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) · [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) · [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

## Agent Skills

- [Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice for Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice for Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
