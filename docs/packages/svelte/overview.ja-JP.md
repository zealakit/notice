# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Svelte 向けのヘッドレスな Toast、Alert、Banner プリミティブです。コンパウンドパーツ、ページ共通の store に対する命令的 `toast()` API、ページレベルのアナウンサーを提供します。ビジュアルスタイルはあなたが自由に定義します。

各パーツは[ルート概要のスタイル表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md#styling)にある `data-*` 属性と `--notice-*` 変数でスタイリングします。Notice は CSS を同梱しません。組み込みアニメーションが無効な場合、終了アニメーションは CSS で定義する必要があります。パッケージは終了を（最大 10 秒）待ってから要素を削除します。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`、`@zealakit/ui-engine`、`svelte` `^5.26.0`（それ以前の 5.x リリースでは `Alert.Root` のサーバー描画に失敗します）。このパッケージは Svelte 5 の runes と snippets のみを使用します。

## Import

```svelte
<script lang="ts">
  import {
    Alert,
    Banner,
    Toast,
    ToastRegion,
    createToastStore,
    getDefaultToastStore,
    toast,
    useToasts,
  } from "@zealakit/notice-svelte";
</script>
```

## ToastRegion

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | ページ全体の store | この region が描画するキュー。 |
| `label` | `string` | `"Notifications"` | アクセシブルな名前。ホットキーのラベルが末尾に付きます。 |
| `hotkey` | `string[]` | `["F8"]` | 同時に押す必要がある `KeyboardEvent.code` 値と修飾キー名。空配列で無効化します。 |
| `position` | `ToastPosition` | `"bottom-right"` | CSS 用に `data-position` へ反映されます。 |
| `swipeDirection` | `SwipeDirection` | `"right"` | スワイプで toast を閉じる方向。 |
| `swipeThreshold` | `number` | `50` | 閉じるために必要なスワイプの移動ピクセル数。 |
| `pauseOnHover` | `boolean` | `true` | region にホバーしている間すべてのタイマーを一時停止します。 |
| `pauseOnFocus` | `boolean` | `true` | フォーカスが region 内にある間一時停止します。 |
| `pauseWhenHidden` | `boolean` | `true` | ドキュメントが非表示、またはウィンドウがフォーカスを失ったときに一時停止します。 |
| `expanded` | `boolean` | `undefined` | ホバーやフォーカスに追従せず展開状態を強制します。 |
| `gap` | `number` | `8` | `--notice-offset` で使われる px 単位のギャップ。 |
| `animation` | `AnimationSetting` | 無効 | 入場・退場の組み込み fade-and-slide を有効にします。 |
| `as` | `string` | `"section"` | region として描画する要素。 |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | 1 つの toast を描画します。key は region が設定します。 |
| `listProps` | `HTMLOlAttributes` | — | 内側の `<ol>` への属性。 |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | region 要素へ転送され、その props とマージされます。 |

region は `<ol>` を含むラベル付きランドマークを描画し、空の間もマウントされ続けるため、最初の toast の前からランドマークとホットキーが存在します。

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

`children` snippet がない場合、組み込みレンダラーはタイトル、説明、アクション、`×` 閉じるボタンを、レコードに存在するものだけ表示します。独自の toast を描画するには snippet を渡してください。

```svelte
<script lang="ts">
  import { Toast, ToastRegion } from "@zealakit/notice-svelte";
</script>

<ToastRegion>
  {#snippet children(record)}
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  {/snippet}
</ToastRegion>
```

## toast()

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **必須** | タイトルのコンテンツ。 |
| `id` | `string` | 自動生成 | 既存の id を再利用して新しい toast を追加する代わりに更新します。 |
| `intent` | `NoticeIntent` | `"neutral"` | セマンティックな意図。`data-intent` を設定します。 |
| `title` | `NoticeContent` | — | 位置引数の代替。両方渡すとエラーを投げます。 |
| `description` | `NoticeContent` | — | 補足コンテンツ。 |
| `action` | `ToastAction<NoticeContent>` | — | `label`、`altText`、および任意の `onClick`。 |
| `duration` | `number` | store のデフォルト (5000) | 自動閉じの ms。`Infinity` で開いたままになります。`loading` のデフォルトは `Infinity` です。 |
| `dismissible` | `boolean` | `true` | false の場合、Close、Escape、スワイプで閉じられません。 |
| `politeness` | `NoticePoliteness` | intent に応じる | アナウンスの緊急度。 |
| `onDismiss` | `(toast, reason) => void` | — | toast が離脱または削除されたときに 1 回呼ばれます。 |
| `meta` | `Record<string, unknown>` | — | そのまま保持される任意のデータ。 |

`NoticeContent` は文字列または `Snippet` です。ショートカットメソッドは intent を設定し、`options.intent` より優先されます: `toast.info`、`toast.success`、`toast.warning`、`toast.error`、`toast.loading`。

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` は loading toast を表示し、確定時に success または error 状態へ更新します。各状態はコンテンツ、パッチオブジェクト、または確定値を受け取る関数です。状態を省略すると更新の代わりに toast を閉じます。戻り値は `{ id, result }` で、`result` は入力 promise をそのまま反映します。

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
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

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

store は `add`、`update`、`dismiss`、`remove`、`clear`、`get`、`getTiming`、`getSnapshot`、`getServerSnapshot`、`subscribe`、`configure`、`getOptions`、`connect`、`pause`、`resume`、`destroy` を公開します。`pause()` と `resume()` のデフォルトソースは `"manual"` です。

タイマーは region が store に接続されている間だけ動作するため、region のマウント前に発火した toast が見られないまま期限切れになることはありません。キュー内の toast は `limit` に含まれません。1 つの store には最大 1 つの region を接続してください。2 つ目を接続するとすべての toast が二重に描画されるため警告が出ます。

## Toast

| パーツ | 要素 | Props | メモ |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` または `id`、`as`、li attributes | toast を登録し、各パーツへ渡します。 |
| `Toast.Title` | `div` | `as`、`children` snippet、div attributes | デフォルトはレコードのタイトル。コンテンツがなければ何も描画しません。 |
| `Toast.Description` | `div` | `as`、`children` snippet、div attributes | デフォルトはレコードの説明。 |
| `Toast.Action` | `button` | `altText`、`as`、`children` snippet、button attributes | 阻止されない限りアクション実行後に toast を閉じます。 |
| `Toast.Close` | `button` | `label`、`as`、`children` snippet、button attributes | `label` のデフォルトは `"Close notification"`。 |
| `Toast.Progress` | `div` | `as`、`children` snippet、div attributes | 属性と変数でタイマーを公開します。 |

`Toast.Root` は `ToastRegion` の外で使われるとエラーを投げます。パーツの `children` snippet は `{ toast }` を受け取ります。デフォルトコンテンツは snippet がないときだけ適用され、コンテンツも snippet もなければ何も描画しないため、`aria-labelledby` と `aria-describedby` は付与されません。`Toast.Action` は `altText` が空のとき警告を出します。

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

`Toast.Action` をクリックするとパーツ自身の `onclick`、次にレコードの `action.onClick` が実行され、その後理由 `"action"` で閉じられます。閉じるのを止めるには `event.preventDefault()` を呼び出してください。

## Alert

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | `bind:open` 用のバインド可能な表示状態。 |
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
| `as` | `string` | `"div"` | ルートとして描画する要素。 |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | ルートコンテンツ。現在の状態を受け取ります。 |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | ルート要素へ転送されます。 |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

パーツ: `Alert.Title`、`Alert.Description`、`Alert.Action`、`Alert.Close`、`Alert.Progress`。それぞれ `as` を受け取ります。`Alert.Action` は通知を閉じないため、独自の `onclick` を追加してください。

制御された利用では `bind:open` で表示状態をバインドします:

```svelte
<script lang="ts">
  let open = $state(true);
</script>

<Alert.Root bind:open intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` は `Alert.Root` と同じ props に加えて `announce` と `label` を受け取ります。Banner は `role="region"` のランドマークであり、マウント後に開いたとき自動でアナウンスします。無効にするには `announce={false}` を渡してください。Title が描画されないときは `label` がアクセシブルな名前を提供します。

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`、`Banner.Description`、`Banner.Action`、`Banner.Close`、`Banner.Progress` は対応する Alert のパーツと同様に振る舞います。

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` は store スナップショットを保持するリアクティブな `current` getter を持つオブジェクトを返します。テンプレート、`$derived`、または effect で読み取ってください。分離キューを読むには store を渡してください。

## announce

Svelte には `useAnnounce` はなく、慣用的な同等物としてプレーンな関数 `announce` があります。

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

描画中ではなく、ハンドラー、effect、またはモジュールから呼び出してください。サーバー上では no-op です。

## SvelteKit

region はサーバー上で空のサーバースナップショットを描画するため、サーバーのマークアップと最初のクライアント描画が一致します。`Alert.Root` と `Banner.Root` は SSR 中に初期の開状態をそのまま描画し、警告なしでハイドレートします。id は SSR で安定しています。

サーバー描画中の `toast()` 呼び出しはページ全体の store に対して無視され、1 回だけ警告を出します。代わりに `onMount`、イベントハンドラー、クライアント専用モジュールから呼び出すか、明示的な store を渡してください。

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

[Notice for Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
