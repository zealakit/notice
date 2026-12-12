# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Публичное, независимое от фреймворка ядро для `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` и `@zealakit/notice-svelte`. Оно не имеет runtime-зависимостей, зависит через peer от `@zealakit/ui-engine`, не импортирует фреймворки и не поставляет CSS.

Core отвечает за всё, что не относится к жизненному циклу фреймворка: toast store, таймеры, источники паузы, императивный API, announcer, контроллеры region и dismissible, словарь `data-*` и раннер анимаций. Адаптеры переводят словари пропсов, возвращаемые Core, в идиомы рендеринга своего фреймворка.

> **Note**
> Notice — это сфокусированный набор headless-примитивов уведомлений: Toast, Alert и Banner. Он не содержит CSS и не рендерит стилизованную разметку; каждая часть предоставляет атрибуты `data-*` и CSS-переменные для вашей стилизации. Snackbar с очередями между вкладками, push/OS-уведомления и центры уведомлений не реализованы.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Папка | Ответственность |
| --- | --- |
| `types/` | Публичные контракты: intent, записи toast, опции store/region/dismissible, `ElementProps`, типы анимаций. |
| `store/` | `createToastStore`: записи, очередь приёма, snapshot'ы, подписка, набор пауз, тайминг и store по умолчанию на страницу. |
| `timer/` | `createTimer` и набор источников паузы, используемый store и контроллером dismissible. |
| `api/` | `createToastApi`: шорткаты `toast()`, `toast.promise`, `update` и `dismiss`. |
| `props/` | Объединение `ElementProps` (`mergeProps`) и модель prop-getter. |
| `region/` | Контроллер region: landmark, горячая клавиша, фокус, привязка паузы, измерения, объявление и выход. |
| `presence/` | `waitForExit` и `EXIT_TIMEOUT` (10 секунд). |
| `toast/` | Геттеры частей toast: ARIA id, привязка свайпа, Close, Action и Progress. |
| `gesture/` | Трекер свайпов для корней toast. |
| `announce/` | Announcer уровня страницы: два постоянных визуально скрытых live-region. |
| `animation/` | Нормализация анимации и встроенный раннер fade-and-slide. |
| `dismissible/` | Контроллер Alert и Banner плюс геттеры частей. |
| `attributes/` | Словарь `data-*` и `--notice-*`, а также форматтеры значений. |
| `utils/` | Глобальное состояние, DOM-гварды, id, предупреждения и внутренний эмиттер. |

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
