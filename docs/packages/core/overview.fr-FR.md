# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Noyau public et indépendant de framework derrière `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` et `@zealakit/notice-svelte`. Il n'a aucune dépendance d'exécution, dépend en peer de `@zealakit/ui-engine`, n'importe aucun framework et ne fournit aucun CSS.

Core gère tout comportement hors cycle de vie du framework : le toast store, les minuteurs, les sources de pause, l'API impérative, l'announcer, les contrôleurs de région et dismissible, le vocabulaire `data-*` et l'exécuteur d'animation. Les adaptateurs traduisent les dictionnaires de props renvoyés par Core dans leurs propres idiomes de rendu.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| Dossier | Responsabilité |
| --- | --- |
| `types/` | Contrats publics : intents, enregistrements toast, options store/région/dismissible, `ElementProps`, types d'animation. |
| `store/` | `createToastStore` : enregistrements, file d'admission, snapshots, abonnement, ensemble de pauses, minutage et store par défaut de la page. |
| `timer/` | `createTimer` et l'ensemble des sources de pause utilisé par le store et le contrôleur dismissible. |
| `api/` | `createToastApi` : raccourcis `toast()`, `toast.promise`, `update` et `dismiss`. |
| `props/` | Fusion de `ElementProps` (`mergeProps`) et modèle de prop getters. |
| `region/` | Contrôleur de région : landmark, raccourci, focus, câblage de pause, mesure, annonce et sortie. |
| `presence/` | `waitForExit` et `EXIT_TIMEOUT` (10 secondes). |
| `toast/` | Getters des parties toast : ids ARIA, câblage du swipe, Close, Action et Progress. |
| `gesture/` | Suivi de balayage pour les racines toast. |
| `announce/` | L'announcer au niveau de la page : deux régions live permanentes visuellement masquées. |
| `animation/` | Normalisation d'animation et exécuteur fade-and-slide intégré. |
| `dismissible/` | Contrôleur Alert et Banner plus getters de parties. |
| `attributes/` | Le vocabulaire `data-*` et `--notice-*` et formateurs de valeurs. |
| `utils/` | État global, gardes DOM, ids, avertissements et émetteur interne. |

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
