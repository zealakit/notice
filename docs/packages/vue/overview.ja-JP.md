# @zealakit/notice-vue

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Vue 向けのヘッドレスな Toast、Alert、Banner プリミティブです。コンパウンドコンポーネント、ページ共通の store に対する命令的 `toast()` API、ページレベルのアナウンサーを提供します。ビジュアルスタイルはあなたが自由に定義します。

各パーツは[ルート概要のスタイル表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md#styling)にある `data-*` 属性と `--notice-*` 変数でスタイリングします。Notice は CSS を同梱しません。組み込みアニメーションが無効な場合、終了アニメーションは CSS で定義する必要があります。アダプターは終了を（最大 10 秒）待ってから要素を削除します。

> **Note**
> Notice は Toast、Alert、Banner に特化したヘッドレス通知プリミティブ集です。CSS を同梱せずスタイル付きマークアップも描画しません。すべてのパーツが `data-*` 属性と CSS 変数を公開するため、スタイルは自身で定義します。タブ間キュー付き Snackbar、プッシュ/OS 通知、通知センターは実装していません。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`、`@zealakit/ui-engine`、`vue` `^3.5.2`（3.5.0 と 3.5.1 は公開された型定義を型チェックできません）。

## Import

```vue
<script setup lang="ts">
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
} from "@zealakit/notice-vue";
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
| `as` | `string \| Component` | `"section"` | region として描画する要素またはコンポーネント。 |
| `listAttrs` | `Record<string, unknown>` | — | 内側の `<ol>` への属性。 |
| `...attrs` | — | — | region 要素へフォールスルーし、その props とマージされます。 |

デフォルトスロットは 1 つの toast を描画し、`{ toast, index }` を受け取ります。key は region が設定します。region は `<ol>` を含むラベル付きランドマークを描画し、空の間もマウントされ続けます。

```vue
<ToastRegion position="top-right" :hotkey="['F8']" :pause-on-hover="true" />
```

独自の toast を描画するにはスロットを渡してください。スロットがない場合、組み込みレンダラーはタイトル、説明、アクション、`×` 閉じるボタンを、レコードに存在するものだけ表示します。

```vue
<template>
  <ToastRegion>
    <template #default="{ toast: record }">
      <Toast.Root :toast="record">
        <Toast.Title />
        <Toast.Description />
        <Toast.Close>×</Toast.Close>
      </Toast.Root>
    </template>
  </ToastRegion>
</template>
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

`NoticeContent` は文字列、`VNode`、または `VNodeChild` を返す関数です。ショートカットメソッドは intent を設定し、`options.intent` より優先されます: `toast.info`、`toast.success`、`toast.warning`、`toast.error`、`toast.loading`。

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
} from "@zealakit/notice-vue";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

store は `add`、`update`、`dismiss`、`remove`、`clear`、`get`、`getTiming`、`getSnapshot`、`getServerSnapshot`、`subscribe`、`configure`、`getOptions`、`connect`、`pause`、`resume`、`destroy` を公開します。`pause()` と `resume()` のデフォルトソースは `"manual"` です。

タイマーは region が store に接続されている間だけ動作するため、region のマウント前に発火した toast が見られないまま期限切れになることはありません。キュー内の toast は `limit` に含まれません。1 つの store には最大 1 つの region を接続してください。2 つ目を接続するとすべての toast が二重に描画されるため警告が出ます。

## Toast

| パーツ | 要素 | Props | メモ |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` または `id`、`as`、li attrs | toast を登録し、各パーツへ渡します。 |
| `Toast.Title` | `div` | `as`、div attrs | デフォルトはレコードのタイトル。コンテンツがなければ何も描画しません。 |
| `Toast.Description` | `div` | `as`、div attrs | デフォルトはレコードの説明。 |
| `Toast.Action` | `button` | `altText`、`as`、button attrs | 阻止されない限りアクション実行後に toast を閉じます。 |
| `Toast.Close` | `button` | `label`、`as`、button attrs | `label` のデフォルトは `"Close notification"`。 |
| `Toast.Progress` | `div` | `as`、div attrs | 属性と変数でタイマーを公開します。 |

`Toast.Root` は `ToastRegion` の外で使われるとエラーを投げます。デフォルトコンテンツはデフォルトスロットがないときだけ適用され、コンテンツもスロットもなければ何も描画しません。`Toast.Action` は `altText` が空のとき警告を出します。コンポーネントは複数語の名称（`NoticeToastRoot`）を持つレンダー関数であり、パッケージは `.vue` ファイルを含みません。

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

`Toast.Action` をクリックするとコンポーネント自身の `@click`、次にレコードの `action.onClick` が実行され、その後理由 `"action"` で閉じられます。閉じるのを止めるには `event.preventDefault()` を呼び出してください。

## Alert

| Prop | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | `v-model:open` 用の制御された表示状態。 |
| `defaultOpen` | `boolean` | `true` | 非制御時の初期表示状態。 |
| `intent` | `NoticeIntent` | `"neutral"` | `data-intent` とデフォルトの politeness を設定します。 |
| `politeness` | `NoticePoliteness` | intent に応じる | assertive 時は `role="alert"`、polite 時は `status`。 |
| `duration` | `number` | — | 自動閉じの ms。省略すると開いたままになります。 |
| `pauseOnHover` | `boolean` | `true` | ホバー時に自動閉じタイマーを一時停止します。 |
| `pauseOnFocus` | `boolean` | `true` | 内部にフォーカスがある間タイマーを一時停止します。 |
| `pauseWhenHidden` | `boolean` | `true` | ドキュメントが非表示、またはウィンドウがフォーカスを失ったときに一時停止します。 |
| `animation` | `AnimationSetting` | 無効 | 入場・退場の組み込み fade を有効にします。 |
| `forceMount` | `boolean` | `false` | 閉じている間も `hidden` を付けてルートをマウントしたままにします。 |
| `as` | `string \| Component` | `"div"` | ルートとして描画する要素またはコンポーネント。 |
| `...attrs` | — | — | ルート要素へフォールスルーします。 |

Emits: `v-model:open` 用の `update:open (open)`、および `openChange (open, reason)`。

```vue
<template>
  <Alert.Root intent="warning">
    <Alert.Title>Storage almost full</Alert.Title>
    <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

パーツ: `Alert.Title`、`Alert.Description`、`Alert.Action`、`Alert.Close`、`Alert.Progress`。それぞれ `as` を受け取ります。`Alert.Action` は通知を閉じないため、独自の `@click` を追加してください。`Alert.Root` のデフォルトスロットは `{ open, paused }` を受け取ります。

制御された利用では `v-model:open` で表示状態をバインドします:

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(true);
</script>

<template>
  <Alert.Root v-model:open="open" intent="info">
    <Alert.Title>Heads up</Alert.Title>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

## Banner

`Banner.Root` は `Alert.Root` と同じ props に加えて `announce` と `label` を受け取ります。Banner は `role="region"` のランドマークであり、マウント後に開いたとき自動でアナウンスします。無効にするには `:announce="false"` を渡してください。Title が描画されないときは `label` がアクセシブルな名前を提供します。

```vue
<script setup lang="ts">
import { ref } from "vue";

const bannerOpen = ref(true);
</script>

<template>
  <Banner.Root v-model:open="bannerOpen" label="Announcements">
    <Banner.Title>Scheduled maintenance tonight</Banner.Title>
    <Banner.Close label="Dismiss announcement">×</Banner.Close>
  </Banner.Root>
</template>
```

`Banner.Title`、`Banner.Description`、`Banner.Action`、`Banner.Close`、`Banner.Progress` は対応する Alert のパーツと同様に振る舞います。

## useToasts

```ts
import { useToasts } from "@zealakit/notice-vue";

const snapshot = useToasts();
snapshot.value.toasts.length;
```

変更のたびに更新される store スナップショットの `shallowRef` を返します。分離キューを読むには store を渡してください。カウンター、空状態表示、または「すべて閉じる」ボタンに使えます。

## useAnnounce

```ts
import { useAnnounce } from "@zealakit/notice-vue";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

返される関数は参照が安定しており、コンポーネントのスコープ終了後の呼び出しを無視します。コンポーネント外のコード向けに `announce` もエクスポートされています。render 中ではなくハンドラーやライフサイクルフックから呼び出してください。

## Nuxt and SSR

region はサーバー上で空のサーバースナップショットを描画するため、サーバーのマークアップと最初のクライアント描画が一致します。`Alert.Root` と `Banner.Root` は SSR 中に初期の開状態をそのまま描画し、警告なしでハイドレートします。id は Vue の `useId()` から生成されます。

サーバー描画中の `toast()` 呼び出しはページ全体の store に対して無視され、1 回だけ警告を出します。代わりに `onMounted`、ハンドラー、クライアント専用プラグインから呼び出すか、明示的な store を渡してください。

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

[Notice for Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)

## License

MIT © Zealakit
