# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

面向 React 的无头 Toast、Alert 和 Banner 原语。提供复合组件、基于单一全页 store 的命令式 `toast()` API，以及全页播报器。视觉样式由你掌控。

使用[根概览样式表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md#styling)中的 `data-*` 属性和 `--notice-*` 变量为每个部件设置样式。Notice 不附带 CSS。内置动画关闭时，退出动画必须由 CSS 完成：适配器会等待它（最多 10 秒）后再移除元素。

> **Note**
> Notice 是一组专注的无头通知原语：Toast、Alert 和 Banner。它不附带 CSS，也不渲染带样式的标记；每个部件都暴露 `data-*` 属性和 CSS 变量，样式由你决定。跨标签页队列的 Snackbar、推送/系统通知以及通知中心均未实现。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer 依赖：`@zealakit/notice`、`@zealakit/ui-engine`、`react` 和 `react-dom` `^18.0.0 || ^19.0.0`。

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

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | 全页 store | 此 region 渲染的队列。 |
| `label` | `string` | `"Notifications"` | 无障碍名称；热键标签会附加在后面。 |
| `hotkey` | `readonly string[]` | `["F8"]` | 需要同时按下的 `KeyboardEvent.code` 值和修饰键名。空数组会禁用热键。 |
| `position` | `ToastPosition` | `"bottom-right"` | 反射为 `data-position`，供你的 CSS 使用。 |
| `swipeDirection` | `SwipeDirection` | `"right"` | 触发关闭的滑动方向。 |
| `swipeThreshold` | `number` | `50` | 触发关闭所需的滑动像素数。 |
| `pauseOnHover` | `boolean` | `true` | 悬停 region 时暂停所有计时器。 |
| `pauseOnFocus` | `boolean` | `true` | 焦点位于 region 内时暂停。 |
| `pauseWhenHidden` | `boolean` | `true` | 文档隐藏或窗口失焦时暂停。 |
| `expanded` | `boolean` | `undefined` | 强制展开状态，而不是跟随悬停和焦点。 |
| `gap` | `number` | `8` | 用于 `--notice-offset` 的间距，单位为 px。 |
| `animation` | `AnimationSetting` | 关闭 | 启用内置的进入和退出 fade-and-slide。 |
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | 渲染一个 toast；key 由 region 设置。 |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | 内部列表元素的属性。 |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | 转发到 region 的 `<section>`；`ref` 指向它。 |

在应用根部附近挂载一次 region。它渲染带标签的 `<section>` 和内部的 `<ol>`，即使为空也保持挂载，因此在第一个 toast 之前地标和热键就已存在。

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

默认渲染器显示标题、描述、操作按钮和 `×` 关闭按钮，仅在记录包含时渲染。传入 `children` 可自定义 toast。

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

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **必需** | 标题内容。 |
| `id` | `string` | 自动生成 | 复用 id 来更新已有 toast，而不是新增。 |
| `intent` | `NoticeIntent` | `"neutral"` | 语义意图；设置 `data-intent`。 |
| `title` | `ReactNode` | — | 位置参数的替代；同时传入两者会抛错。 |
| `description` | `ReactNode` | — | 次要内容。 |
| `action` | `ToastAction<ReactNode>` | — | `label`、`altText` 和可选的 `onClick`。 |
| `duration` | `number` | store 默认值（5000） | 自动关闭毫秒数；`Infinity` 保持打开。`loading` 默认 `Infinity`。 |
| `dismissible` | `boolean` | `true` | 为 false 时，Close、Escape 和滑动都无法关闭。 |
| `politeness` | `NoticePoliteness` | 依据 intent | 播报紧急程度。 |
| `onDismiss` | `(toast, reason) => void` | — | 在 toast 离开或被移除时调用一次。 |
| `meta` | `Record<string, unknown>` | — | 你的数据，原样透传。 |

快捷方法会设置 intent，并优先于 `options.intent`：`toast.info`、`toast.success`、`toast.warning`、`toast.error`、`toast.loading`。普通调用是 neutral。

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` 显示 loading toast，并在完成时转为 success 或 error 状态。状态可以是内容、补丁对象，或接收完成值的函数；省略某个状态则改为关闭 toast。它返回 `{ id, result }`，其中 `result` 与输入 promise 一致。

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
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

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

store 提供 `add`、`update`、`dismiss`、`remove`、`clear`、`get`、`getTiming`、`getSnapshot`、`getServerSnapshot`、`subscribe`、`configure`、`getOptions`、`connect`、`pause`、`resume` 和 `destroy`。`pause()` 和 `resume()` 默认使用 `"manual"` 来源。

计时器只在有 region 连接到 store 时运行，因此 region 挂载前触发的 toast 不会在无人看见时过期。排队中的 toast 不计入 `limit`。每个 store 只连接一个 region：第二个连接会发出警告，因为每个 toast 会被渲染两次。

## Toast

| 部件 | 元素 | Props | 说明 |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` 或 `id`、`asChild`、li 属性 | 注册 toast 并把记录提供给各部件。 |
| `Toast.Title` | `div` | `asChild`、div 属性 | 默认为记录标题；无内容时不渲染。 |
| `Toast.Description` | `div` | `asChild`、div 属性 | 默认为记录描述。 |
| `Toast.Action` | `button` | `altText`、`asChild`、button 属性 | 执行操作后关闭 toast，除非被阻止。 |
| `Toast.Close` | `button` | `label`、`asChild`、button 属性 | `label` 默认为 `"Close notification"`。 |
| `Toast.Progress` | `div` | `asChild`、div 属性 | 通过属性和变量暴露计时器。 |

`Toast.Root` 在 `ToastRegion` 外渲染会抛错。默认内容仅在 `children` 为 `undefined` 时生效；传入 `null` 会渲染空部件。没有内容和 children 的 Title 或 Description 不会渲染，因此 `aria-labelledby` 和 `aria-describedby` 不会出现。`Toast.Action` 在 `altText` 为空时警告。

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

点击 `Toast.Action` 会先执行部件自身的 `onClick`，再执行记录的 `action.onClick`，然后以原因 `"action"` 关闭。调用 `event.preventDefault()` 可阻止关闭。

## Alert

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `open` | `boolean` | — | 受控可见性；与 `onOpenChange` 配合。 |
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
| `asChild` | `boolean` | `false` | 渲染单个子元素而不是 `<div>`。 |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | 转发到根元素。 |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`、`Alert.Description`、`Alert.Action`、`Alert.Close` 和 `Alert.Progress` 接受 `asChild` 及其默认元素的原生属性。`Alert.Action` 从不关闭通知；请添加自己的 `onClick`。关闭、超时或程序化关闭会在退出期间设置 `data-state="closed"`，然后卸载。

受控用法把 `open` 保存在你的 state 中；组件只报告变化：

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` 接受与 `Alert.Root` 相同的 props，另加 `announce` 和 `label`。Banner 是 `role="region"` 地标，因此挂载后打开时会自行播报；传入 `announce={false}` 可禁用。未渲染 Title 时，`label` 提供无障碍名称。

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`、`Banner.Description`、`Banner.Action`、`Banner.Close` 和 `Banner.Progress` 的行为与对应的 Alert 部件相同。

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

返回 store 快照，并在每次变化时重新渲染。传入 store 可读取独立队列。用于计数器、空状态或 “dismiss all” 按钮。

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

返回的函数身份稳定，并在卸载后忽略调用。`announce` 也导出给组件外的代码使用。请从事件处理器或 effect 调用，不要在渲染期间调用。

## Next.js App Router

每个模块都以 `"use client"` 开头，因此可以从 Server Component 导入包，并在 layout 中渲染 region；组件在客户端 hydrate。

在 Server Component 中请使用扁平名称（`AlertRoot`、`AlertTitle`、`BannerRoot` 等）：Server Component 无法访问客户端模块的属性，因此 `<Alert.Root>` 会导致构建失败并提示 "Element type is invalid"。带点号的 `Alert.*`、`Banner.*`、`Toast.*` 形式可在 Client Component 中使用。

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

在服务端渲染期间调用 `toast()` 会被全页 store 忽略，并发出一次性警告。请从 effect 或事件处理器调用，或传入为每个请求单独创建的 store。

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

[Notice for React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
