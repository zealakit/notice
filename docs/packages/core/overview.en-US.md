# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Public, framework-independent kernel behind `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue`, and `@zealakit/notice-svelte`. It has zero runtime dependencies, peer-depends on `@zealakit/ui-engine`, imports no framework, and ships no CSS.

Core owns every behavior that is not framework lifecycle: the toast store, timers, pause sources, the imperative API, the announcer, the region and dismissible controllers, the `data-*` vocabulary, and the animation runner. Adapters translate the prop dictionaries Core returns into their own rendering idioms.

> **Note**
> Notice is a focused, headless set of notification primitives: Toast, Alert, and Banner. It ships no CSS and renders no styled markup; every part exposes `data-*` attributes and CSS variables so you style it yourself. Snackbars with queues across tabs, push/OS notifications and notification centers are not implemented.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Folder | Owns |
| --- | --- |
| `types/` | Public contracts: intents, toast records, store/region/dismissible options, `ElementProps`, animation types. |
| `store/` | `createToastStore`: records, admission queue, snapshots, subscription, pause set, timing, and the page-wide default store. |
| `timer/` | `createTimer` and the pause-source set used by the store and the dismissible controller. |
| `api/` | `createToastApi`: `toast()` shortcuts, `toast.promise`, `update`, and `dismiss`. |
| `props/` | `ElementProps` merging (`mergeProps`) and the prop-getter model. |
| `region/` | Region controller: landmark, hotkey, focus, pause wiring, measurement, announcement, and exit. |
| `presence/` | `waitForExit` and `EXIT_TIMEOUT` (10 seconds). |
| `toast/` | Toast part getters: ARIA ids, swipe wiring, Close, Action, and Progress. |
| `gesture/` | Swipe tracker for toast roots. |
| `announce/` | The page-level announcer: two permanent visually hidden live regions. |
| `animation/` | Animation normalization and the built-in fade-and-slide runner. |
| `dismissible/` | Alert and Banner controller plus part getters. |
| `attributes/` | The `data-*` and `--notice-*` vocabulary and value formatters. |
| `utils/` | Global state, DOM guards, ids, warnings, and the internal emitter. |

## Public exports

```ts
// Runtime
createToastStore, getDefaultToastStore, createToastApi, announce,
createRegionController, createDismissibleController, mergeProps,
normalizeAnimationConfig, runNoticeAnimation, EXIT_TIMEOUT,
getGlobalState, createId, isBrowser, ownerDocument, ownerWindow, contains,
nextFrame, warnOnce, assertIntent, resolvePoliteness, boolAttr, px, ms, ratio,
ATTR_*, VAR_*, NOTICE_INTENTS, DEFAULT_INTENT, DEFAULT_TOAST_LIMIT,
DEFAULT_TOAST_DURATION, DEFAULT_ANIMATION_DURATION, DEFAULT_ANIMATION_DELAY,
DEFAULT_ANIMATION_EASING
```

```ts
// Types
NoticeIntent, NoticePoliteness, NoticePart, ToastId, ToastDismissReason,
ToastState, ToastAction, ToastOptions, ToastUpdate, ToastRecord, ToastStore,
ToastStoreOptions, ToastStoreSnapshot, PauseSource, ToastFn, ToastPromiseState,
ToastPromiseStates, ToastPromiseResult, ToastPosition, SwipeDirection,
ToastRegionOptions, ToastRegionController, ToastRegionState, ToastLayout,
RegionDeps, DismissibleKind, DismissibleChangeReason, DismissibleOptions,
DismissibleController, DismissibleState, DismissibleDeps, ElementEventMap,
ElementProps, AnimationTimingFunction, AnimationEasing, AnimationConfig,
AnimationSetting, ResolvedAnimationConfig, SlideFrom, AnnounceOptions
```

## License

MIT © Zealakit
