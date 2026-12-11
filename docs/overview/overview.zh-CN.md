# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

面向 Vanilla TypeScript、React、Vue 和 Svelte 的无头、可访问的 Toast、Alert 和 Banner 原语。Notice 负责状态、计时器、焦点和播报接线；每个像素由你掌控。

- **Core（`@zealakit/notice`）** — 公开的、框架无关的 store、计时器、播报器和属性 getter 内核，由各适配器共享。
- **适配器** — Vanilla 控制器、React 复合组件、Vue 渲染函数组件和 Svelte 5 部件。
- **对屏幕阅读器友好** — 全页只有一个播报器；warning 和 error 以 assertive 播报。
- **SSR 安全** — 导入包时绝不触碰浏览器全局对象，服务端快照始终为空。

> **Note**
> Notice 是一组专注的无头通知原语：Toast、Alert 和 Banner。它不附带 CSS，也不渲染带样式的标记；每个部件都暴露 `data-*` 属性和 CSS 变量，样式由你决定。跨标签页队列的 Snackbar、推送/系统通知以及通知中心均未实现。

## Packages

| Package | Framework/Runtime | 文档 |
| --- | --- | --- |
| `@zealakit/notice` | 无头内核（框架无关） | [概览](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [概览](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) |
| `@zealakit/notice-react` | React 18 / 19 | [概览](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [概览](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [概览](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) |

安装 `@zealakit/notice`、`@zealakit/ui-engine` 以及你所用框架的适配器（例如 `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`），或者直接安装 `@zealakit/notice` 和 `@zealakit/ui-engine` 进行无头使用（`pnpm add @zealakit/notice @zealakit/ui-engine`）。

## Features

- **零 Provider 的 `toast()`** — 在事件处理器、模块或 API 拦截器中调用 `toast.success("Saved")`。每个适配器的 `toast` 都写入同一个全页 store。
- **每个 store 一个 `ToastRegion`** — 带标签的地标，带 F8 热键、焦点管理，以及悬停或聚焦时暂停。
- **需要时使用独立队列** — `createToastStore({ limit, overflow, duration, maxQueue })` 加第二个 region，用于 widget 或 modal 内的 toast。
- **复合部件** — `Toast.*`、`Alert.*` 和 `Banner.*`，支持受控和非受控可见性。
- **样式契约而非样式** — `data-*` 状态钩子和 `--notice-*` 变量；没有 class，也没有 CSS。
- **默认可访问** — polite 和 assertive 播报、Escape 关闭、滑动手势以及 reduced motion 支持。
- **SSR 安全** — 稳定的服务端快照，导入时不访问浏览器全局对象。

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

Notice 不附带 CSS。使用下面的属性和变量为各个部件设置样式。退出动画运行期间会存在 `data-state="closed"`，因此请把退出过渡放在 CSS keyframes 中，或启用内置动画。

### Attributes

| 属性 | 值 | 设置于 | 用途 |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Region 包裹元素 | 标记 toast 地标。 |
| `data-notice-list` | `""` | Region 列表 | 承载 toast 的 `<ol>`。 |
| `data-notice-toast` | `""` | Toast 根节点 | 标记一个 toast。 |
| `data-notice-alert` | `""` | Alert 根节点 | 标记一个 alert。 |
| `data-notice-banner` | `""` | Banner 根节点 | 标记一个 banner。 |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | 子部件 | 标识元素渲染的部件。 |
| `data-state` | `open`, `closed` | 根节点和部件 | 退出期间为 `closed`。 |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | 根节点和部件 | 语义意图。 |
| `data-paused` | 有 / 无 | Region、toast 根节点、progress、带计时的根节点 | 某个暂停源处于活动状态。 |
| `data-timer` | `running`, `paused`, `none` | Progress | 自动关闭计时器状态。 |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast 根节点 | 手势阶段；空闲时不存在。 |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast 根节点、region | 已配置的滑动方向。 |
| `data-index` | `0` … `n` | Toast 根节点 | 堆叠顺序；`0` 是最新的。 |
| `data-front` | 有 / 无 | Toast 根节点 | 最新的可见 toast。 |
| `data-expanded` | 有 / 无 | Region、toast 根节点 | Region 被悬停、聚焦或强制展开。 |
| `data-position` | `top-left` … `bottom-right` | Region | 已配置的位置，供你的 CSS 使用。 |
| `data-empty` | 有 / 无 | Region | 没有打开或正在关闭的 toast。 |
| `data-dismissible` | 有 / 无 | Toast 根节点、dismissible 根节点 | 已注册 Close 部件。 |

### CSS variables

| 变量 | 设置于 | 值 |
| --- | --- | --- |
| `--notice-index` | Toast 根节点 | 与 `data-index` 相同的值。 |
| `--notice-count` | Region、toast 根节点 | 可见 toast 的数量。 |
| `--notice-height` | Toast 根节点 | 测量到的高度，单位为 px。 |
| `--notice-offset` | Toast 根节点 | 更新的 toast 高度与间隔之和，单位为 px。 |
| `--notice-front-height` | Region | 最新 toast 的高度，单位为 px。 |
| `--notice-swipe-x` | Toast 根节点 | 实时水平拖动偏移，单位为 px。 |
| `--notice-swipe-y` | Toast 根节点 | 实时垂直拖动偏移，单位为 px。 |
| `--notice-duration` | Progress、带计时的根节点 | 自动关闭总时长，单位为 ms。 |
| `--notice-remaining` | Progress、带计时的根节点 | 上次状态变化时的剩余时间，单位为 ms。 |
| `--notice-progress` | Progress | 上次状态变化时的 `remaining / duration`，0–1。 |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **地标与热键。** Region 是一个有名称的 `section`；F8 将焦点移到 toast 列表。使用 `hotkey` 选项修改，或传入 `[]` 移除。
- **播报。** Toast 内容通过 `@zealakit/ui-engine` 的两个页面级 live region（懒创建）朗读：neutral、info、success 和 loading 使用 `polite`；warning 和 error 使用 `assertive`。Toast 自身不使用 `aria-live`，因为在 live region 中动态插入内容在各类屏幕阅读器上并不可靠。
- **焦点。** Toast 根节点在 Tab 顺序中。Escape 关闭当前聚焦的 toast，并把焦点移到下一个 toast，然后上一个，最后是列表。Toast 出现时绝不抢占焦点。
- **暂停。** 悬停、聚焦、文档隐藏或窗口失焦都会暂停 store 中的所有计时器。滑动期间暂停，直到松开。
- **动效。** 设置 `animation` 启用内置 fade-and-slide，或自行设置 `data-state="closed"` 样式。当 `prefers-reduced-motion: reduce` 时，内置动画会跳过。退出等待上限为 10 秒。

### Toasts and modal dialogs

来自 `@zealakit/overlay-*` 的模态对话框会让页面其余部分变为 inert，而 toast 区域属于页面。由此有两条规则，二者都已针对 overlay 的 release candidate 测试：

- **模态打开期间产生的 toast 仍会被朗读。** overlay 的 inert 处理会有意跳过 `aria-live` 元素，因此 engine 的 live region 位于 inert 子树之外，消息仍会被读出（X21）。
- **模态打开期间无法到达 toast 区域。** 该区域处于 inert 状态，Tab 与 F8 都无法把焦点移入；模态关闭后 F8 恢复正常（X22，engine E17）。模态期间出现的 toast 在关闭后仍然存在，按其自身计时器处理。

如果需要在模态打开期间仍能访问 toast，请把该区域渲染在模态内容树**内部**（engine E17），而不是旁边。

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
