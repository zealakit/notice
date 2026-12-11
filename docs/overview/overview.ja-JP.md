# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Vanilla TypeScript、React、Vue、Svelte 向けのヘッドレスでアクセシブルな Toast、Alert、Banner プリミティブです。Notice は状態、タイマー、フォーカス、アナウンス配線を担い、見た目はすべてあなたが制御します。

- **Core（`@zealakit/notice`）** — 各アダプターで共有される、フレームワーク非依存の公開 store・タイマー・アナウンサー・prop getter カーネル。
- **アダプター** — Vanilla コントローラー、React コンパウンドコンポーネント、Vue レンダー関数コンポーネント、Svelte 5 パーツ。
- **スクリーンリーダー対応** — ページ全体で 1 つのアナウンサーを共有し、warning と error は assertive に読み上げます。
- **SSR セーフ** — パッケージをインポートしてもブラウザーグローバルに触れず、サーバーの snapshot は常に空です。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Packages

| パッケージ | フレームワーク/ランタイム | ドキュメント |
| --- | --- | --- |
| `@zealakit/notice` | ヘッドレスコア（フレームワーク非依存） | [概要](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [概要](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) |
| `@zealakit/notice-react` | React 18 / 19 | [概要](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [概要](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [概要](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) |

`@zealakit/notice`、`@zealakit/ui-engine`、およびお使いのフレームワーク用アダプター 1 つをインストールします（例: `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`）。ヘッドレス利用の場合は `@zealakit/notice` と `@zealakit/ui-engine` を直接インストールします（`pnpm add @zealakit/notice @zealakit/ui-engine`）。

## Features

- **Provider 不要の `toast()`** — イベントハンドラー、モジュール、API インターセプターから `toast.success("Saved")` を呼び出せます。すべてのアダプターの `toast` がページ共通の store に書き込みます。
- **store ごとに 1 つの `ToastRegion`** — ラベル付きランドマーク、F8 ホットキー、フォーカス管理、ホバー・フォーカス時の一時停止を備えます。
- **必要に応じた分離キュー** — `createToastStore({ limit, overflow, duration, maxQueue })` と 2 つ目の region で、ウィジェットやモーダル単位の toast を扱えます。
- **コンパウンドパーツ** — `Toast.*`、`Alert.*`、`Banner.*` を提供し、制御・非制御の両方の表示状態に対応します。
- **スタイルではなくスタイリング契約** — `data-*` 状態フックと `--notice-*` 変数を提供し、クラスも CSS も持ちません。
- **デフォルトでアクセシブル** — polite と assertive のアナウンス、Escape による閉じ操作、スワイプジェスチャー、reduced-motion に対応します。
- **SSR セーフ** — 安定したサーバースナップショットを返し、インポート時にブラウザーグローバルへアクセスしません。

## Quick start

### Vanilla

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved");

// When the page unmounts:
region.destroy();
```

### React

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

```tsx
import { ToastRegion, toast } from "@zealakit/notice-react";

export function App() {
  return (
    <>
      <button type="button" onClick={() => toast.success("Saved")}>
        Save
      </button>
      <ToastRegion />
    </>
  );
}
```

### Vue

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

```vue
<script setup lang="ts">
import { ToastRegion, toast } from "@zealakit/notice-vue";
</script>

<template>
  <button type="button" @click="toast.success('Saved')">Save</button>
  <ToastRegion />
</template>
```

### Svelte

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

```svelte
<script lang="ts">
  import { ToastRegion, toast } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => toast.success("Saved")}>Save</button>
<ToastRegion />
```

## Styling

Notice は CSS を同梱しません。以下の属性と変数で各パーツをスタイリングします。終了アニメーション中は `data-state="closed"` が付与されるため、終了トランジションは CSS keyframes で定義するか、組み込みアニメーションを有効にしてください。

### Attributes

| 属性 | 値 | 付与先 | 用途 |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Region ラッパー | toast ランドマークを示します。 |
| `data-notice-list` | `""` | Region リスト | toast を積む `<ol>` です。 |
| `data-notice-toast` | `""` | Toast ルート | 1 つの toast を示します。 |
| `data-notice-alert` | `""` | Alert ルート | 1 つの alert を示します。 |
| `data-notice-banner` | `""` | Banner ルート | 1 つの banner を示します。 |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | サブパーツ | 要素が描画するパーツを識別します。 |
| `data-state` | `open`, `closed` | ルートおよびパーツ | 終了処理中は `closed` になります。 |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | ルートおよびパーツ | セマンティックな意図を示します。 |
| `data-paused` | あり / なし | Region、toast ルート、progress、タイマー付きルート | 一時停止ソースが有効です。 |
| `data-timer` | `running`, `paused`, `none` | Progress | 自動閉じタイマーの状態です。 |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast ルート | ジェスチャーのフェーズ。待機時は付与されません。 |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast ルート、region | 設定されたスワイプ方向です。 |
| `data-index` | `0` … `n` | Toast ルート | 積み重ね順。`0` が最新です。 |
| `data-front` | あり / なし | Toast ルート | 最新の表示中 toast です。 |
| `data-expanded` | あり / なし | Region、toast ルート | region がホバー・フォーカス中、または強制展開中です。 |
| `data-position` | `top-left` … `bottom-right` | Region | CSS 向けに公開される設定済み位置です。 |
| `data-empty` | あり / なし | Region | 開いている・閉じている toast がありません。 |
| `data-dismissible` | あり / なし | Toast ルート、dismissible ルート | Close パーツが登録されています。 |

### CSS variables

| 変数 | 付与先 | 値 |
| --- | --- | --- |
| `--notice-index` | Toast ルート | `data-index` と同じ値。 |
| `--notice-count` | Region、toast ルート | 表示中の toast 数。 |
| `--notice-height` | Toast ルート | 計測された高さ（px）。 |
| `--notice-offset` | Toast ルート | より新しい toast の高さとギャップの合計（px）。 |
| `--notice-front-height` | Region | 最新 toast の高さ（px）。 |
| `--notice-swipe-x` | Toast ルート | 現在の水平ドラッグ変位（px）。 |
| `--notice-swipe-y` | Toast ルート | 現在の垂直ドラッグ変位（px）。 |
| `--notice-duration` | Progress、タイマー付きルート | 自動閉じの総時間（ms）。 |
| `--notice-remaining` | Progress、タイマー付きルート | 直近の状態変化時点の残り時間（ms）。 |
| `--notice-progress` | Progress | 直近の状態変化時点の `remaining / duration`（0–1）。 |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **ランドマークとホットキー。** region は名前付き `section` であり、F8 で toast リストへフォーカスを移動します。変更する場合は `hotkey` オプションを使い、無効化する場合は `[]` を渡します。
- **アナウンス。** toast の内容は `@zealakit/ui-engine` のページ共通 live region 2 つ（遅延生成）を通して読み上げられます。neutral、info、success、loading は `polite`、warning と error は `assertive` です。live region への動的挿入はスクリーンリーダー間で不安定なため、toast 自身には `aria-live` を付けません。
- **フォーカス。** toast ルートは Tab 順に含まれます。Escape はフォーカス中の toast を閉じ、次の toast、前の toast、リストの順にフォーカスを移します。toast 出現時にフォーカスを奪うことはありません。
- **一時停止。** ホバー、フォーカス、ドキュメント非表示、ウィンドウのフォーカス喪失により store 内の全タイマーが一時停止します。スワイプ中は指を離すまで一時停止します。
- **モーション。** `animation` を指定すると組み込みの fade-and-slide が有効になります。あるいは `data-state="closed"` を自身でスタイリングします。`prefers-reduced-motion: reduce` の場合、組み込みアニメーションはスキップされます。終了待機の上限は 10 秒です。

### Toasts and modal dialogs

`@zealakit/overlay-*` のモーダルダイアログはページの残りを inert にし、toast region もそのページの一部になります。これに伴い 2 つのルールがあり、どちらも overlay の release candidate に対してテストされています。

- **モーダル表示中に発生した toast も読み上げられる。** overlay の inert 処理は `aria-live` 要素を意図的に除外するため、engine の live region は inert サブツリーの外に残り、メッセージが読み上げられます（X21）。
- **モーダル表示中は toast region に到達できない。** inert 状態のため Tab と F8 では中にフォーカスを移せません。モーダルを閉じると F8 は再び動作します（X22、engine E17）。モーダル中に現れた toast は、自身のタイマーに従って閉じた後も残ります。

モーダル表示中も toast に到達できるようにしたい場合は、モーダルの隣ではなくモーダルのコンテンツツリー**内部**に region を描画してください（engine E17）。

## Agent Skills

- [Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice for Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice for Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## Development

```bash
pnpm install
pnpm build
pnpm test
pnpm check
pnpm dev:react
```

## License

MIT © Zealakit
