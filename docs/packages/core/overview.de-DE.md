# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Öffentlicher, framework-unabhängiger Kernel hinter `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` und `@zealakit/notice-svelte`. Er hat keine Laufzeitabhängigkeiten, hängt als Peer von `@zealakit/ui-engine` ab, importiert kein Framework und liefert kein CSS mit.

Core übernimmt jedes Verhalten außerhalb des Framework-Lebenszyklus: den Toast-Store, Timer, Pause-Quellen, die imperative API, den Announcer, die Region- und Dismissible-Controller, das `data-*`-Vokabular und den Animation-Runner. Adapter übersetzen die von Core zurückgegebenen Prop-Dictionaries in ihre eigenen Rendering-Idiome.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Ordner | Zuständigkeit |
| --- | --- |
| `types/` | Öffentliche Verträge: Intents, Toast-Records, Store-/Region-/Dismissible-Optionen, `ElementProps`, Animationstypen. |
| `store/` | `createToastStore`: Records, Aufnahme-Queue, Snapshots, Subscription, Pause-Set, Timing und der seitenweite Standard-Store. |
| `timer/` | `createTimer` und das Pause-Quellen-Set für den Store und den Dismissible-Controller. |
| `api/` | `createToastApi`: `toast()`-Shortcuts, `toast.promise`, `update` und `dismiss`. |
| `props/` | `ElementProps`-Zusammenführung (`mergeProps`) und das Prop-Getter-Modell. |
| `region/` | Region-Controller: Landmark, Hotkey, Fokus, Pause-Verdrahtung, Messung, Ansage und Exit. |
| `presence/` | `waitForExit` und `EXIT_TIMEOUT` (10 Sekunden). |
| `toast/` | Toast-Part-Getter: ARIA-IDs, Swipe-Verdrahtung, Close, Action und Progress. |
| `gesture/` | Swipe-Tracker für Toast-Roots. |
| `announce/` | Der seitenweite Announcer: zwei permanente, visuell verborgene Live-Regionen. |
| `animation/` | Animations-Normalisierung und der eingebaute Fade-and-Slide-Runner. |
| `dismissible/` | Alert- und Banner-Controller sowie Part-Getter. |
| `attributes/` | Das `data-*`- und `--notice-*`-Vokabular sowie Wertformatierer. |
| `utils/` | Globaler State, DOM-Guards, IDs, Warnungen und der interne Emitter. |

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
