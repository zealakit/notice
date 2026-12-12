# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

`@zealakit/notice-vanilla`、`@zealakit/notice-react`、`@zealakit/notice-vue`、`@zealakit/notice-svelte` を支える、公開のフレームワーク非依存カーネルです。ランタイム依存はなく、`@zealakit/ui-engine` を peer dependency とし、フレームワークをインポートせず、CSS も同梱しません。

Core はフレームワークのライフサイクル以外のすべての振る舞い（toast store、タイマー、一時停止ソース、命令的 API、アナウンサー、region と dismissible コントローラー、`data-*` 語彙、アニメーションランナー）を担います。アダプターは Core が返す prop 辞書を各フレームワークの描画イディオムへ変換します。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| フォルダー | 担当 |
| --- | --- |
| `types/` | 公開コントラクト: intent、toast record、store/region/dismissible オプション、`ElementProps`、アニメーション型。 |
| `store/` | `createToastStore`: レコード、受け入れキュー、スナップショット、購読、一時停止セット、タイミング、ページ全体のデフォルト store。 |
| `timer/` | `createTimer` と store および dismissible コントローラーが使う一時停止ソースセット。 |
| `api/` | `createToastApi`: `toast()` ショートカット、`toast.promise`、`update`、`dismiss`。 |
| `props/` | `ElementProps` のマージ（`mergeProps`）と prop getter モデル。 |
| `region/` | Region コントローラー: ランドマーク、ホットキー、フォーカス、一時停止配線、計測、アナウンス、終了処理。 |
| `presence/` | `waitForExit` と `EXIT_TIMEOUT`（10 秒）。 |
| `toast/` | Toast パーツ getter: ARIA id、スワイプ配線、Close、Action、Progress。 |
| `gesture/` | toast ルート用スワイプトラッカー。 |
| `announce/` | ページレベルのアナウンサー: 視覚的に非表示な常設 live region 2 つ。 |
| `animation/` | アニメーション正規化と組み込みの fade-and-slide ランナー。 |
| `dismissible/` | Alert および Banner コントローラーとパーツ getter。 |
| `attributes/` | `data-*` と `--notice-*` 語彙および値フォーマッター。 |
| `utils/` | グローバル状態、DOM ガード、id、警告、内部エミッター。 |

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
