# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

素の TypeScript と JavaScript 向けのヘッドレスな Toast、Alert、Banner プリミティブです。prop getter を返す明示的なコントローラー、マークアップを自動構築するマネージドモード、そしてフレームワークアダプターと同じ命令的 `toast()` API を提供します。ビジュアルスタイルはあなたが自由に定義します。

各パーツは[ルート概要のスタイル表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md#styling)にある `data-*` 属性と `--notice-*` 変数でスタイリングします。Notice は CSS を同梱しません。組み込みアニメーションが無効な場合、終了アニメーションは CSS で定義する必要があります。コントローラーは終了を（最大 10 秒）待ってから toast を削除します。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice` と `@zealakit/ui-engine`。ESM のみ。

## Public API

| エクスポート | 用途 |
| --- | --- |
| `createToastRegion(options?)` | toast region コントローラーを作成します。`container` なしでは prop getter を返し、`container` ありではマークアップの構築と調停も行います。 |
| `createAlert(options?)` | alert コントローラーを作成します（既存要素へのバインドも可能）。 |
| `createBanner(options?)` | banner コントローラーを作成します（既存要素へのバインドも可能）。 |
| `applyProps(element, props)` | Core の prop 辞書を要素へ適用し、元に戻すクリーンアップ関数を返します。 |
| `toast(message, options?)` | ページ全体のデフォルト store に対する命令的 API。`toast.info`、`.success`、`.warning`、`.error`、`.loading`、`.promise`、`.update`、`.dismiss` も備えます。 |
| `createToastStore(options?)` | ウィジェット、モーダル、テスト用の分離キューを作成します。 |
| `getDefaultToastStore()` | すべての `toast()` 呼び出しが書き込むページ全体の store です。 |
| `announce(message, options?)` | 何も描画せずにスクリーンリーダーへテキストを送ります。 |

### `createToastRegion` options

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | ページ全体の store | この region が描画するキュー。 |
| `label` | `string` | `"Notifications"` | アクセシブルな名前。ホットキーのラベルが末尾に付きます。 |
| `hotkey` | `readonly string[]` | `["F8"]` | 同時に押す必要がある `KeyboardEvent.code` 値と修飾キー名。空配列で無効化します。 |
| `position` | `ToastPosition` | `"bottom-right"` | CSS 用に `data-position` へ反映されます。 |
| `swipeDirection` | `SwipeDirection` | `"right"` | スワイプで toast を閉じる方向。 |
| `swipeThreshold` | `number` | `50` | 閉じるために必要なスワイプの移動ピクセル数。 |
| `pauseOnHover` | `boolean` | `true` | region にホバーしている間すべてのタイマーを一時停止します。 |
| `pauseOnFocus` | `boolean` | `true` | フォーカスが region 内にある間一時停止します。 |
| `pauseWhenHidden` | `boolean` | `true` | ドキュメントが非表示、またはウィンドウがフォーカスを失ったときに一時停止します。 |
| `expanded` | `boolean` | `undefined` | ホバーやフォーカスに追従せず展開状態を強制します。 |
| `gap` | `number` | `8` | `--notice-offset` で使われる px 単位のギャップ。 |
| `animation` | `AnimationSetting` | 無効 | 入場・退場の組み込み fade-and-slide を有効にします。 |
| `container` | `HTMLElement` | — | マネージドモード: この要素内に region とリストを作成します。 |
| `render` | `(toast, parts) => HTMLElement` | 組み込みレンダラー | マネージドモード: 1 つの toast を構築します。 |
| `update` | `(toast, element, parts) => void` | 内容変更時に再描画 | マネージドモード: 既存の toast 要素を更新します。 |

`ToastContent` は `string | Node` です。`container` なしでは prop を適用するまでコントローラーは DOM に触れません。`container` ありでは `<section>` と `<ol>` を作成し、id で toast を識別し、Core が終了処理を完了した後にのみ要素を削除します。

### `createAlert` / `createBanner` options

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | prop getter の代わりにこれらの要素（`root`、`title`、`description`、`action`、`close`、`progress`）をバインドします。 |
| `open` | `boolean` | — | 制御された表示状態。新しい値は `setOptions` で渡します。 |
| `defaultOpen` | `boolean` | `true` | 非制御時の初期表示状態。 |
| `onOpenChange` | `(open, reason) => void` | — | 表示状態が変わるたびに呼ばれます。 |
| `intent` | `NoticeIntent` | `"neutral"` | `data-intent` とデフォルトの politeness を設定します。 |
| `politeness` | `NoticePoliteness` | intent に応じる | アナウンスの緊急度。 |
| `duration` | `number` | — | 自動閉じの ms。省略すると開いたままになります。 |
| `pauseOnHover` | `boolean` | `true` | ホバー時に自動閉じタイマーを一時停止します。 |
| `pauseOnFocus` | `boolean` | `true` | 内部にフォーカスがある間タイマーを一時停止します。 |
| `pauseWhenHidden` | `boolean` | `true` | ドキュメントが非表示、またはウィンドウがフォーカスを失ったときに一時停止します。 |
| `animation` | `AnimationSetting` | 無効 | 入場・退場の組み込み fade を有効にします。 |
| `id` | `string` | 要素の id または自動生成 | ARIA 配線に使われるルート id。 |
| `closeLabel` | `string` | `"Dismiss"` | 閉じるボタンのアクセシブルな名前。 |
| `label` | `string` | — | Banner のみ: Title が登録されるまで使われるアクセシブルな名前。 |
| `announce` | `boolean` | `true` | Banner のみ: マウント後に開いたときにアナウンスします。 |

両コントローラーとも Core コントローラーに加えて `isOpen()` と `destroy()` を返します。`elements` なしでは `getRootProps()`、`getTitleProps()`、`getDescriptionProps()`、`getActionProps()`、`getCloseProps()`、`getProgressProps()` が利用できます。

## Markup

組み込みレンダラーは次のマークアップをクラスもスタイルもなしで生成します:

```html
<section data-notice-region data-position="bottom-right" data-state="open">
  <ol data-notice-list>
    <li data-notice-toast data-state="open" data-intent="success" tabindex="0">
      <div data-notice-part="title">Saved</div>
      <div data-notice-part="description">Your draft is safe.</div>
      <button data-notice-part="action" type="button">Undo</button>
      <button data-notice-part="close" type="button" aria-label="Close notification">×</button>
    </li>
  </ol>
</section>
```

属性は状態に応じて変化します。タイマー一時停止中は `data-paused`、region 展開中は `data-expanded`、ジェスチャー中は `data-swipe`、終了中は `data-state="closed"` が付きます。toast ルートは積み重ね用に `--notice-index`、`--notice-height`、`--notice-offset` を公開します。

## Usage

`createToastRegion` は Core コントローラーに加えて `getToasts()` と冪等な `destroy()` を返します。`container` なしでは 2 つ目の例のように、region・リスト・各パーツの getter を自前の要素へ適用します。

マネージドモードは region の作成と調停を自動で行います:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

prop-getter モードは自前の要素を扱います。`applyProps` は属性とリスナーを差分適用し、そのクリーンアップ関数が以前の状態を復元します:

```ts
import { applyProps, createToastRegion } from "@zealakit/notice-vanilla";

const region = createToastRegion();
const section = document.querySelector<HTMLElement>("#toasts");

if (section) {
  const cleanup = applyProps(section, region.getRegionProps());
  window.addEventListener("pagehide", () => {
    cleanup();
    region.destroy();
  });
}
```

## Lifecycle

`destroy()` は冪等です。store を切断し、document リスナーを削除し、バインドした全要素を復元し、マネージドモードが作成した要素を削除します。`destroy()` 後は region の getter は空の prop を返します。

prop-getter モードでは各 `applyProps` のクリーンアップを保持し、要素を削除する前に実行してください。バインド済みの alert と banner では、`destroy()` は要素をバインド前の属性へ戻すだけで削除はしません。

`container` なしで region を作成しても DOM には触れないため、SSR 中の構築は安全です。サーバー上の `toast()` はページ全体の store に対して無視され、1 回だけ警告を出します。

## Styling hooks

| パーツ | 属性 |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

完全な表は[ルート概要](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md#styling)にあります。タイマー付き toast は progress パーツに残り時間を公開し、次の CSS で描画できます:

```css
[data-notice-part="progress"] {
  transform-origin: left;
  transform: scaleX(var(--notice-progress, 1));
}

[data-notice-part="progress"][data-timer="running"] {
  animation: notice-progress var(--notice-remaining, 0ms) linear forwards;
}

[data-notice-part="progress"][data-timer="paused"] {
  animation-play-state: paused;
}

@keyframes notice-progress {
  from {
    transform: scaleX(var(--notice-progress, 1));
  }
  to {
    transform: scaleX(0);
  }
}
```

## Agent Skill

[Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
