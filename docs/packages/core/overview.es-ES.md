# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Núcleo público e independiente de framework detrás de `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` y `@zealakit/notice-svelte`. Tiene cero dependencias en tiempo de ejecución, depende como peer de `@zealakit/ui-engine`, no importa ningún framework y no incluye CSS.

Core gestiona todo comportamiento ajeno al ciclo de vida del framework: el toast store, temporizadores, fuentes de pausa, la API imperativa, el announcer, los controladores de región y dismissible, el vocabulario `data-*` y el ejecutor de animaciones. Los adaptadores traducen los diccionarios de props que devuelve Core a sus propios modismos de renderizado.

> **Note**
> Notice es un conjunto enfocado y headless de primitivas de notificación: Toast, Alert y Banner. No incluye CSS ni renderiza marcado con estilos; cada parte expone atributos `data-*` y variables CSS para que lo estilices tú mismo. No implementa snackbars con colas entre pestañas, notificaciones push/OS ni centros de notificaciones.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Carpeta | Responsabilidad |
| --- | --- |
| `types/` | Contratos públicos: intents, registros de toast, opciones de store/región/dismissible, `ElementProps`, tipos de animación. |
| `store/` | `createToastStore`: registros, cola de admisión, snapshots, suscripción, conjunto de pausas, temporización y el store predeterminado para toda la página. |
| `timer/` | `createTimer` y el conjunto de fuentes de pausa usado por el store y el controlador dismissible. |
| `api/` | `createToastApi`: atajos de `toast()`, `toast.promise`, `update` y `dismiss`. |
| `props/` | Fusión de `ElementProps` (`mergeProps`) y el modelo de prop getters. |
| `region/` | Controlador de región: landmark, atajo, foco, cableado de pausas, medición, anuncio y salida. |
| `presence/` | `waitForExit` y `EXIT_TIMEOUT` (10 segundos). |
| `toast/` | Getters de partes de toast: ids ARIA, cableado de swipe, Close, Action y Progress. |
| `gesture/` | Rastreador de deslizamiento para raíces de toast. |
| `announce/` | El announcer a nivel de página: dos regiones live permanentes y visualmente ocultas. |
| `animation/` | Normalización de animaciones y el ejecutor fade-and-slide integrado. |
| `dismissible/` | Controlador de Alert y Banner más getters de partes. |
| `attributes/` | El vocabulario `data-*` y `--notice-*` y formateadores de valores. |
| `utils/` | Estado global, guardas de DOM, ids, advertencias y el emisor interno. |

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
