# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Kernel công khai, độc lập framework đứng sau `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` và `@zealakit/notice-svelte`. Kernel không có runtime dependency, peer-depend vào `@zealakit/ui-engine`, không import framework và không kèm CSS.

Core sở hữu mọi hành vi không thuộc lifecycle của framework: toast store, timer, nguồn pause, imperative API, announcer, controller region và dismissible, bộ từ vựng `data-*` và animation runner. Adapter chuyển các dictionary prop do Core trả về thành idiom render của framework.

> **Note**
> Notice là bộ primitive thông báo headless, tập trung: Toast, Alert và Banner. Không kèm CSS và không render markup có kiểu dáng; mọi phần đều phơi bày thuộc tính `data-*` và biến CSS để bạn tự style. Snackbar có hàng đợi xuyên tab, thông báo push/OS và notification center chưa được triển khai.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Thư mục | Sở hữu |
| --- | --- |
| `types/` | Hợp đồng công khai: intent, toast record, tuỳ chọn store/region/dismissible, `ElementProps`, kiểu animation. |
| `store/` | `createToastStore`: record, hàng đợi admission, snapshot, subscription, pause set, timing và store mặc định cấp trang. |
| `timer/` | `createTimer` và pause-source set dùng bởi store và dismissible controller. |
| `api/` | `createToastApi`: các shortcut `toast()`, `toast.promise`, `update` và `dismiss`. |
| `props/` | Gộp `ElementProps` (`mergeProps`) và mô hình prop getter. |
| `region/` | Region controller: landmark, hotkey, focus, pause wiring, đo đạc, announcement và exit. |
| `presence/` | `waitForExit` và `EXIT_TIMEOUT` (10 giây). |
| `toast/` | Toast part getter: ARIA id, swipe wiring, Close, Action và Progress. |
| `gesture/` | Swipe tracker cho toast root. |
| `announce/` | Announcer cấp trang: hai live region ẩn trực quan, thường trú. |
| `animation/` | Chuẩn hoá animation và runner fade-and-slide tích hợp. |
| `dismissible/` | Alert và Banner controller cùng part getter. |
| `attributes/` | Bộ từ vựng `data-*` và `--notice-*` cùng formatter giá trị. |
| `utils/` | Global state, DOM guard, id, warning và emitter nội bộ. |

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
