# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

公开的、框架无关内核，支撑 `@zealakit/notice-vanilla`、`@zealakit/notice-react`、`@zealakit/notice-vue` 和 `@zealakit/notice-svelte`。它没有运行时依赖，peer 依赖 `@zealakit/ui-engine`，不导入任何框架，也不附带 CSS。

Core 负责所有不属于框架生命周期的行为：toast store、计时器、暂停源、命令式 API、播报器、region 与 dismissible 控制器、`data-*` 词汇以及动画运行器。适配器把 Core 返回的属性字典转换为各自框架的渲染方式。

> **Note**
> Notice 是一组专注的无头通知原语：Toast、Alert 和 Banner。它不附带 CSS，也不渲染带样式的标记；每个部件都暴露 `data-*` 属性和 CSS 变量，样式由你决定。跨标签页队列的 Snackbar、推送/系统通知以及通知中心均未实现。

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| 目录 | 负责 |
| --- | --- |
| `types/` | 公开契约：intent、toast record、store/region/dismissible 选项、`ElementProps`、动画类型。 |
| `store/` | `createToastStore`：record、准入队列、快照、订阅、暂停集合、计时以及全页默认 store。 |
| `timer/` | `createTimer` 和 store 与 dismissible 控制器共用的暂停源集合。 |
| `api/` | `createToastApi`：`toast()` 快捷方法、`toast.promise`、`update` 和 `dismiss`。 |
| `props/` | `ElementProps` 合并（`mergeProps`）和属性 getter 模型。 |
| `region/` | Region 控制器：地标、热键、焦点、暂停接线、测量、播报和退出。 |
| `presence/` | `waitForExit` 和 `EXIT_TIMEOUT`（10 秒）。 |
| `toast/` | Toast 部件 getter：ARIA id、滑动接线、Close、Action 和 Progress。 |
| `gesture/` | 用于 toast 根节点的滑动跟踪器。 |
| `announce/` | 全页播报器：两个永久存在、视觉隐藏的 live region。 |
| `animation/` | 动画标准化和内置的 fade-and-slide 运行器。 |
| `dismissible/` | Alert 和 Banner 控制器及部件 getter。 |
| `attributes/` | `data-*` 与 `--notice-*` 词汇及取值格式化器。 |
| `utils/` | 全局状态、DOM 守卫、id、警告和内部 emitter。 |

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
