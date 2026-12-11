# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

面向 Svelte 的无头 Toast、Alert 和 Banner 原语。提供复合部件、基于单一全页 store 的命令式 `toast()` API，以及全页播报器。视觉样式由你掌控。

使用[根概览样式表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md#styling)中的 `data-*` 属性和 `--notice-*` 变量为每个部件设置样式。Notice 不附带 CSS。内置动画关闭时，退出动画必须由 CSS 完成：包会等待它（最多 10 秒）后再移除元素。

> **Note**
> Notice 是一组专注的无头通知原语：Toast、Alert 和 Banner。它不附带 CSS，也不渲染带样式的标记；每个部件都暴露 `data-*` 属性和 CSS 变量，样式由你决定。跨标签页队列的 Snackbar、推送/系统通知以及通知中心均未实现。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer 依赖：`@zealakit/notice`、`@zealakit/ui-engine` 和 `svelte` `^5.26.0`（更早的 5.x 版本无法在服务端渲染 `Alert.Root`）。包只使用 Svelte 5 runes 和 snippet。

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

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | 全页 store | 此 region 渲染的队列。 |
| `label` | `string` | `"Notifications"` | 无障碍名称；热键标签会附加在后面。 |
| `hotkey` | `string[]` | `["F8"]` | 需要同时按下的 `KeyboardEvent.code` 值和修饰键名。空数组会禁用热键。 |
| `position` | `ToastPosition` | `"bottom-right"` | 反射为 `data-position`，供你的 CSS 使用。 |
| `swipeDirection` | `SwipeDirection` | `"right"` | 触发关闭的滑动方向。 |
| `swipeThreshold` | `number` | `50` | 触发关闭所需的滑动像素数。 |
| `pauseOnHover` | `boolean` | `true` | 悬停 region 时暂停所有计时器。 |
| `pauseOnFocus` | `boolean` | `true` | 焦点位于 region 内时暂停。 |
| `pauseWhenHidden` | `boolean` | `true` | 文档隐藏或窗口失焦时暂停。 |
| `expanded` | `boolean` | `undefined` | 强制展开状态，而不是跟随悬停和焦点。 |
| `gap` | `number` | `8` | 用于 `--notice-offset` 的间距，单位为 px。 |
| `animation` | `AnimationSetting` | 关闭 | 启用内置的进入和退出 fade-and-slide。 |
| `as` | `string` | `"section"` | 用作 region 的元素。 |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | 渲染一个 toast；key 由 region 设置。 |
| `listProps` | `HTMLOlAttributes` | — | 内部 `<ol>` 的属性。 |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | 转发到 region 元素，并与其 props 合并。 |

Region 渲染带标签的地标和内部 `<ol>`，即使为空也保持挂载，因此在第一个 toast 之前地标和热键就已存在。

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

没有 `children` snippet 时，内置渲染器显示标题、描述、操作和 `×` 关闭按钮，仅在记录包含时渲染。传入 snippet 可自定义 toast。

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

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **必需** | 标题内容。 |
| `id` | `string` | 自动生成 | 复用 id 来更新已有 toast，而不是新增。 |
| `intent` | `NoticeIntent` | `"neutral"` | 语义意图；设置 `data-intent`。 |
| `title` | `NoticeContent` | — | 位置参数的替代；同时传入两者会抛错。 |
| `description` | `NoticeContent` | — | 次要内容。 |
| `action` | `ToastAction<NoticeContent>` | — | `label`、`altText` 和可选的 `onClick`。 |
| `duration` | `number` | store 默认值（5000） | 自动关闭毫秒数；`Infinity` 保持打开。`loading` 默认 `Infinity`。 |
| `dismissible` | `boolean` | `true` | 为 false 时，Close、Escape 和滑动都无法关闭。 |
| `politeness` | `NoticePoliteness` | 依据 intent | 播报紧急程度。 |
| `onDismiss` | `(toast, reason) => void` | — | 在 toast 离开或被移除时调用一次。 |
| `meta` | `Record<string, unknown>` | — | 你的数据，原样透传。 |

`NoticeContent` 是字符串或 `Snippet`。快捷方法会设置 intent，并优先于 `options.intent`：`toast.info`、`toast.success`、`toast.warning`、`toast.error`、`toast.loading`。

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` 显示 loading toast，并在完成时转为 success 或 error 状态。状态可以是内容、补丁对象，或接收完成值的函数；省略某个状态则改为关闭 toast。它返回 `{ id, result }`，其中 `result` 与输入 promise 一致。

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` 对未知或正在关闭的 toast 返回 `false`。`toast.dismiss(id?)` 关闭一个或全部 toast。`toast.store` 是该 API 写入的 store。

## createToastStore

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | 同时打开的最大 toast 数；整数 ≥ 1。 |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | 将新 toast 排队，或以原因 `limit` 关闭最旧的打开 toast。 |
| `duration` | `number` | `5000` | 非 loading toast 的默认自动关闭时间；`Infinity` 或大于 0 的有限数。 |
| `maxQueue` | `number` | `100` | `overflow` 为 `"queue"` 时排队的最大 toast 数；整数 ≥ 0 或 `Infinity`。 |

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

store 提供 `add`、`update`、`dismiss`、`remove`、`clear`、`get`、`getTiming`、`getSnapshot`、`getServerSnapshot`、`subscribe`、`configure`、`getOptions`、`connect`、`pause`、`resume` 和 `destroy`。`pause()` 和 `resume()` 默认使用 `"manual"` 来源。

计时器只在有 region 连接到 store 时运行，因此 region 挂载前触发的 toast 不会在无人看见时过期。排队中的 toast 不计入 `limit`。每个 store 只连接一个 region：第二个连接会发出警告，因为每个 toast 会被渲染两次。

## Toast

| 部件 | 元素 | Props | 说明 |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` 或 `id`、`as`、li 属性 | 注册 toast 并把记录提供给各部件。 |
| `Toast.Title` | `div` | `as`、`children` snippet、div 属性 | 默认为记录标题；无内容时不渲染。 |
| `Toast.Description` | `div` | `as`、`children` snippet、div 属性 | 默认为记录描述。 |
| `Toast.Action` | `button` | `altText`、`as`、`children` snippet、button 属性 | 执行操作后关闭 toast，除非被阻止。 |
| `Toast.Close` | `button` | `label`、`as`、`children` snippet、button 属性 | `label` 默认为 `"Close notification"`。 |
| `Toast.Progress` | `div` | `as`、`children` snippet、div 属性 | 通过属性和变量暴露计时器。 |

`Toast.Root` 在 `ToastRegion` 外使用会抛错。部件的 `children` snippet 接收 `{ toast }`。默认内容仅在没有 snippet 时生效；没有内容也没有 snippet 时不渲染，因此 `aria-labelledby` 和 `aria-describedby` 不会出现。`Toast.Action` 在 `altText` 为空时警告。

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

点击 `Toast.Action` 会先执行部件自身的 `onclick`，再执行记录的 `action.onClick`，然后以原因 `"action"` 关闭。调用 `event.preventDefault()` 可阻止关闭。

## Alert

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 可用于 `bind:open` 的可绑定可见性。 |
| `defaultOpen` | `boolean` | `true` | 非受控时的初始可见性。 |
| `onOpenChange` | `(open, reason) => void` | — | 每次可见性变化时调用。 |
| `intent` | `NoticeIntent` | `"neutral"` | 设置 `data-intent` 和默认 politeness。 |
| `politeness` | `NoticePoliteness` | 依据 intent | assertive 时为 `role="alert"`，polite 时为 `status`。 |
| `duration` | `number` | — | 自动关闭毫秒数；省略则保持打开。 |
| `pauseOnHover` | `boolean` | `true` | 悬停时暂停自动关闭计时器。 |
| `pauseOnFocus` | `boolean` | `true` | 焦点在内部时暂停计时器。 |
| `pauseWhenHidden` | `boolean` | `true` | 文档隐藏或窗口失焦时暂停。 |
| `animation` | `AnimationSetting` | 关闭 | 启用内置的进入和退出 fade。 |
| `forceMount` | `boolean` | `false` | 关闭时保留根节点并设置 `hidden`。 |
| `as` | `string` | `"div"` | 用作根节点的元素。 |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | 根节点内容；接收当前状态。 |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | 转发到根元素。 |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

部件：`Alert.Title`、`Alert.Description`、`Alert.Action`、`Alert.Close`、`Alert.Progress`；每个都接受 `as`。`Alert.Action` 从不关闭通知；请添加自己的 `onclick`。

受控用法通过 `bind:open` 绑定可见性：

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

`Banner.Root` 接受与 `Alert.Root` 相同的 props，另加 `announce` 和 `label`。Banner 是 `role="region"` 地标，因此挂载后打开时会自行播报；传入 `announce={false}` 可禁用。未渲染 Title 时，`label` 提供无障碍名称。

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`、`Banner.Description`、`Banner.Action`、`Banner.Close` 和 `Banner.Progress` 的行为与对应的 Alert 部件相同。

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` 返回一个对象，其响应式 `current` getter 持有 store 快照。可在模板、`$derived` 或 effect 中读取。传入 store 可读取独立队列。

## announce

Svelte 没有 `useAnnounce`：`announce` 是普通函数，是符合习惯的等价物。

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

请从事件处理器、effect 或模块中调用，不要在渲染期间调用。它在服务端是 no-op。

## SvelteKit

Region 在服务端渲染空的服务端快照，因此服务端标记与首次客户端渲染一致。`Alert.Root` 和 `Banner.Root` 在 SSR 时渲染初始打开状态，hydrate 时不会产生警告；id 在服务端与客户端保持稳定。

在服务端渲染期间调用 `toast()` 会被全页 store 忽略，并发出一次性警告。请从 `onMount`、事件处理器或仅客户端模块调用，或传入单独的 store。

## Styling hooks

| 部件 | 属性 |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

完整表格在[根概览](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md#styling)中。带计时的 toast 会在 progress 部件上暴露剩余时间；以下 CSS 可绘制它：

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
