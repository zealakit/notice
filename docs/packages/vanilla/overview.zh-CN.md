# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

面向原生 TypeScript 和 JavaScript 的无头 Toast、Alert 和 Banner 原语。提供返回属性 getter 的显式控制器、自动构建标记的托管模式，以及与框架适配器相同的命令式 `toast()` API。视觉样式由你掌控。

使用[根概览样式表](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md#styling)中的 `data-*` 属性和 `--notice-*` 变量为每个部件设置样式。Notice 不附带 CSS。内置动画关闭时，退出动画必须由 CSS 完成：控制器会等待它（最多 10 秒）后再移除 toast。

> **Note**
> Notice 是一组专注的无头通知原语：Toast、Alert 和 Banner。它不附带 CSS，也不渲染带样式的标记；每个部件都暴露 `data-*` 属性和 CSS 变量，样式由你决定。跨标签页队列的 Snackbar、推送/系统通知以及通知中心均未实现。

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer 依赖：`@zealakit/notice` 和 `@zealakit/ui-engine`。仅支持 ESM。

## Public API

| 导出 | 用途 |
| --- | --- |
| `createToastRegion(options?)` | 创建 toast region 控制器。没有 `container` 时返回属性 getter；有 `container` 时还会构建并协调标记。 |
| `createAlert(options?)` | 创建 alert 控制器，可选择绑定到已有元素。 |
| `createBanner(options?)` | 创建 banner 控制器，可选择绑定到已有元素。 |
| `applyProps(element, props)` | 将 Core 属性字典应用到元素；返回可恢复原状的清理函数。 |
| `toast(message, options?)` | 基于全页默认 store 的命令式 API；还有 `toast.info`、`.success`、`.warning`、`.error`、`.loading`、`.promise`、`.update`、`.dismiss`。 |
| `createToastStore(options?)` | 用于 widget、modal 或测试的独立队列。 |
| `getDefaultToastStore()` | 每次 `toast()` 调用写入的全页 store。 |
| `announce(message, options?)` | 将文本发送给屏幕阅读器，不渲染任何内容。 |

### `createToastRegion` options

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | 全页 store | 此 region 渲染的队列。 |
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
| `container` | `HTMLElement` | — | 托管模式：在此元素内创建 region 和列表。 |
| `render` | `(toast, parts) => HTMLElement` | 内置渲染器 | 托管模式：构建一个 toast。 |
| `update` | `(toast, element, parts) => void` | 内容变化时重新渲染 | 托管模式：更新已有 toast 元素。 |

`ToastContent` 是 `string | Node`。没有 `container` 时，控制器在你应用其属性之前不触碰 DOM。有 `container` 时，它会创建 `<section>` 和 `<ol>`，按 id 设置 key，并且只在 Core 完成退出后才移除元素。

### `createAlert` / `createBanner` options

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | 绑定这些元素（`root`、`title`、`description`、`action`、`close`、`progress`），而不是使用属性 getter。 |
| `open` | `boolean` | — | 受控可见性；通过 `setOptions` 传入新值。 |
| `defaultOpen` | `boolean` | `true` | 非受控时的初始可见性。 |
| `onOpenChange` | `(open, reason) => void` | — | 每次可见性变化时调用。 |
| `intent` | `NoticeIntent` | `"neutral"` | 设置 `data-intent` 和默认 politeness。 |
| `politeness` | `NoticePoliteness` | 依据 intent | 播报紧急程度。 |
| `duration` | `number` | — | 自动关闭毫秒数；省略则保持打开。 |
| `pauseOnHover` | `boolean` | `true` | 悬停时暂停自动关闭计时器。 |
| `pauseOnFocus` | `boolean` | `true` | 焦点在内部时暂停计时器。 |
| `pauseWhenHidden` | `boolean` | `true` | 文档隐藏或窗口失焦时暂停。 |
| `animation` | `AnimationSetting` | 关闭 | 启用内置的进入和退出 fade。 |
| `id` | `string` | 元素 id 或自动生成 | 用于 ARIA 接线的根 id。 |
| `closeLabel` | `string` | `"Dismiss"` | 关闭按钮的无障碍名称。 |
| `label` | `string` | — | 仅 Banner：在注册 Title 之前使用的无障碍名称。 |
| `announce` | `boolean` | `true` | 仅 Banner：挂载后打开时播报。 |

两个控制器都返回 Core 控制器，另加 `isOpen()` 和 `destroy()`。没有 `elements` 时，你会得到 `getRootProps()`、`getTitleProps()`、`getDescriptionProps()`、`getActionProps()`、`getCloseProps()` 和 `getProgressProps()`。

## Markup

内置渲染器生成以下标记，没有 class，也没有样式：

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

属性随状态变化：计时器暂停时出现 `data-paused`，region 打开时出现 `data-expanded`，手势期间出现 `data-swipe`，退出期间出现 `data-state="closed"`。Toast 根节点暴露 `--notice-index`、`--notice-height` 和 `--notice-offset` 用于堆叠。

## Usage

`createToastRegion` 返回 Core 控制器，另加 `getToasts()` 和幂等的 `destroy()`。没有 `container` 时，把 region、列表和各部件的 getter 应用到自己拥有的元素上，如第二个示例所示。

托管模式为你创建并协调 region：

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

属性 getter 模式处理你自己拥有的元素。`applyProps` 会对比属性和监听器，其清理函数恢复之前的状态：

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

`destroy()` 是幂等的。它会断开 store、移除文档监听器、恢复所有已绑定元素，并移除托管模式创建的元素。调用 `destroy()` 后，region 的 getter 返回空属性。

在属性 getter 模式下，保留每次 `applyProps` 的清理函数，并在移除元素前调用它。对于已绑定的 alert 和 banner，`destroy()` 会把元素恢复到绑定前的属性；它从不移除元素。

创建不带 `container` 的 region 不会触碰 DOM，因此在 SSR 期间构造是安全的。服务端的 `toast()` 会被全页 store 忽略，并发出一次性警告。

## Styling hooks

| 部件 | 属性 |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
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

[Notice for Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
