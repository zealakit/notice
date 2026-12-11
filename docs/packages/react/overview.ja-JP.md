# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

React 向けのヘッドレスな Toast、Alert、Banner プリミティブです。コンパウンドコンポーネント、ページ共通の store に対する命令的 `toast()` API、ページレベルのアナウンサーを提供します。ビジュアルスタイルはあなたが自由に定義します。

各パーツは[ルート概要のスタイル表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md#styling)にある `data-*` 属性と `--notice-*` 変数でスタイリングします。Notice は CSS を同梱しません。組み込みアニメーションが無効な場合、終了アニメーションは CSS で定義する必要があります。アダプターは終了を（最大 10 秒）待ってから要素を削除します。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`、`@zealakit/ui-engine`、`react`、`react-dom` `^18.0.0 || ^19.0.0`。

## Import

```tsx
import {
  Alert,
  Banner,
  Toast,
  ToastRegion,
  createToastStore,
  getDefaultToastStore,
  toast,
  useAnnounce,
  useToasts,
} from "@zealakit/notice-react";
```

## ToastRegion

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | ページ全体の store | この region が描画するキュー。 |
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
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | 1 つの toast を描画します。key は region が設定します。 |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | 内側のリスト要素への props。 |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | region の `<section>` へ転送されます。`ref` もこれを指します。 |

region はアプリルートの近くに 1 回だけマウントします。`<ol>` を含むラベル付き `<section>` を描画し、空の間もマウントされ続けるため、最初の toast の前からランドマークとホットキーが存在します。

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

デフォルトレンダラーはタイトル、説明、アクション、`×` 閉じるボタンを、レコードに存在するものだけ表示します。独自の toast を描画するには `children` を渡してください。

```tsx
import { Toast, ToastRegion, type ToastRecord } from "@zealakit/notice-react";
import type { ReactNode } from "react";

function ToastCard({ toast }: { toast: ToastRecord<ReactNode> }) {
  return (
    <Toast.Root toast={toast}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  );
}

export function Notifications() {
  return <ToastRegion>{(toast) => <ToastCard toast={toast} />}</ToastRegion>;
}
```

## toast()

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **必須** | タイトルのコンテンツ。 |
| `id` | `string` | 自動生成 | 既存の id を再利用して新しい toast を追加する代わりに更新します。 |
| `intent` | `NoticeIntent` | `"neutral"` | セマンティックな意図。`data-intent` を設定します。 |
| `title` | `ReactNode` | — | 位置引数の代替。両方渡すとエラーを投げます。 |
| `description` | `ReactNode` | — | 補足コンテンツ。 |
| `action` | `ToastAction<ReactNode>` | — | `label`、`altText`、および任意の `onClick`。 |
| `duration` | `number` | store のデフォルト (5000) | 自動閉じの ms。`Infinity` で開いたままになります。`loading` のデフォルトは `Infinity` です。 |
| `dismissible` | `boolean` | `true` | false の場合、Close、Escape、スワイプで閉じられません。 |
| `politeness` | `NoticePoliteness` | intent に応じる | アナウンスの緊急度。 |
| `onDismiss` | `(toast, reason) => void` | — | toast が離脱または削除されたときに 1 回呼ばれます。 |
| `meta` | `Record<string, unknown>` | — | そのまま保持される任意のデータ。 |

ショートカットメソッドは intent を設定し、`options.intent` より優先されます: `toast.info`、`toast.success`、`toast.warning`、`toast.error`、`toast.loading`。通常の呼び出しは neutral です。

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` は loading toast を表示し、確定時に success または error 状態へ更新します。各状態はコンテンツ、パッチオブジェクト、または確定値を受け取る関数です。状態を省略すると更新の代わりに toast を閉じます。戻り値は `{ id, result }` で、`result` は入力 promise をそのまま反映します。

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` は未知または終了中の toast に対して `false` を返します。`toast.dismiss(id?)` は 1 つまたはすべての toast を閉じます。`toast.store` は API が書き込む store です。

## createToastStore

| オプション | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | 同時に開ける toast の最大数（1 以上の整数）。 |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | 新しい toast をキューに入れるか、最も古い開いている toast を理由 `limit` で閉じます。 |
| `duration` | `number` | `5000` | loading 以外の toast のデフォルト自動閉じ時間。`Infinity` または 0 より大きい有限数。 |
| `maxQueue` | `number` | `100` | `overflow` が `"queue"` のときの最大キュー数（0 以上の整数または `Infinity`）。 |

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

store は `add`、`update`、`dismiss`、`remove`、`clear`、`get`、`getTiming`、`getSnapshot`、`getServerSnapshot`、`subscribe`、`configure`、`getOptions`、`connect`、`pause`、`resume`、`destroy` を公開します。`pause()` と `resume()` のデフォルトソースは `"manual"` です。

タイマーは region が store に接続されている間だけ動作するため、region のマウント前に発火した toast が見られないまま期限切れになることはありません。キュー内の toast は `limit` に含まれません。1 つの store には最大 1 つの region を接続してください。2 つ目を接続するとすべての toast が二重に描画されるため警告が出ます。

## Toast

| パーツ | 要素 | Props | メモ |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` または `id`、`asChild`、li props | toast を登録し、各パーツへ渡します。 |
| `Toast.Title` | `div` | `asChild`、div props | デフォルトはレコードのタイトル。コンテンツがなければ何も描画しません。 |
| `Toast.Description` | `div` | `asChild`、div props | デフォルトはレコードの説明。 |
| `Toast.Action` | `button` | `altText`、`asChild`、button props | 阻止されない限りアクション実行後に toast を閉じます。 |
| `Toast.Close` | `button` | `label`、`asChild`、button props | `label` のデフォルトは `"Close notification"`。 |
| `Toast.Progress` | `div` | `asChild`、div props | 属性と変数でタイマーを公開します。 |

`Toast.Root` は `ToastRegion` の外で描画されるとエラーを投げます。デフォルトコンテンツは `children` が `undefined` のときだけ適用され、`null` を渡すと空のパーツが描画されます。コンテンツも children もない Title や Description は描画されないため、`aria-labelledby` と `aria-describedby` は付与されません。`Toast.Action` は `altText` が空のとき警告を出します。

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

`Toast.Action` をクリックするとパーツ自身の `onClick`、次にレコードの `action.onClick` が実行され、その後理由 `"action"` で閉じられます。閉じるのを止めるには `event.preventDefault()` を呼び出してください。

## Alert

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 制御された表示状態。`onOpenChange` と組み合わせて使います。 |
| `defaultOpen` | `boolean` | `true` | 非制御時の初期表示状態。 |
| `onOpenChange` | `(open, reason) => void` | — | 表示状態が変わるたびに呼ばれます。 |
| `intent` | `NoticeIntent` | `"neutral"` | `data-intent` とデフォルトの politeness を設定します。 |
| `politeness` | `NoticePoliteness` | intent に応じる | assertive 時は `role="alert"`、polite 時は `status`。 |
| `duration` | `number` | — | 自動閉じの ms。省略すると開いたままになります。 |
| `pauseOnHover` | `boolean` | `true` | ホバー時に自動閉じタイマーを一時停止します。 |
| `pauseOnFocus` | `boolean` | `true` | 内部にフォーカスがある間タイマーを一時停止します。 |
| `pauseWhenHidden` | `boolean` | `true` | ドキュメントが非表示、またはウィンドウがフォーカスを失ったときに一時停止します。 |
| `animation` | `AnimationSetting` | 無効 | 入場・退場の組み込み fade を有効にします。 |
| `forceMount` | `boolean` | `false` | 閉じている間も `hidden` を付けてルートをマウントしたままにします。 |
| `asChild` | `boolean` | `false` | `<div>` の代わりに単一の子要素を描画します。 |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | ルート要素へ転送されます。 |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`、`Alert.Description`、`Alert.Action`、`Alert.Close`、`Alert.Progress` は `asChild` と各デフォルト要素のネイティブ props を受け取ります。`Alert.Action` は通知を閉じないため、独自の `onClick` を追加してください。閉じる操作、タイムアウト、またはプログラムによる閉じ操作では終了処理中に `data-state="closed"` が設定され、その後アンマウントされます。

制御された利用では `open` を自身の state に保持し、コンポーネントは変更を通知するだけになります:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` は `Alert.Root` と同じ props に加えて `announce` と `label` を受け取ります。Banner は `role="region"` のランドマークであり、マウント後に開いたとき自動でアナウンスします。無効にするには `announce={false}` を渡してください。Title が描画されないときは `label` がアクセシブルな名前を提供します。

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`、`Banner.Description`、`Banner.Action`、`Banner.Close`、`Banner.Progress` は対応する Alert のパーツと同様に振る舞います。

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

store のスナップショットを返し、変更のたびに再描画します。分離キューを読むには store を渡してください。カウンター、空状態表示、または「すべて閉じる」ボタンに使えます。

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

返される関数は参照が安定しており、アンマウント後の呼び出しを無視します。コンポーネント外のコード向けに `announce` もエクスポートされています。render 中ではなくハンドラーや effect から呼び出してください。

## Next.js App Router

すべてのモジュールは `"use client"` で始まるため、Server Component からパッケージをインポートしてレイアウトに region を描画でき、コンポーネントはクライアントでハイドレートされます。

Server Component ではフラットな名前（`AlertRoot`、`AlertTitle`、`BannerRoot` など）を使ってください。Server Component はクライアントモジュールのプロパティをドットアクセスできないため、`<Alert.Root>` は "Element type is invalid" でビルドに失敗します。ドット付きの `Alert.*`、`Banner.*`、`Toast.*` 形式は Client Component で動作します。

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

サーバー描画中の `toast()` 呼び出しはページ全体の store に対して無視され、1 回だけ警告を出します。代わりに effect やイベントハンドラーから呼び出すか、リクエストごとに作成した明示的な store を渡してください。

## Styling hooks

| パーツ | 属性 |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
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

[Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
