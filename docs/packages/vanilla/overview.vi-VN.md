# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Bộ primitive Toast, Alert và Banner headless cho TypeScript và JavaScript thuần. Cung cấp controller tường minh trả về prop getter, chế độ managed tự dựng markup, và cùng API `toast()` mệnh lệnh như các adapter framework. Bạn tự quyết định visual styling.

Style mọi part bằng thuộc tính `data-*` và biến `--notice-*` trong [bảng styling tổng quan](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md#styling). Notice không kèm CSS. Khi animation tích hợp bị tắt, animation thoát của bạn phải là CSS: controller chờ nó (tối đa 10 giây) trước khi gỡ toast.

> **Note**
> Notice là bộ primitive thông báo headless, tập trung: Toast, Alert và Banner. Không kèm CSS và không render markup có kiểu dáng; mọi phần đều phơi bày thuộc tính `data-*` và biến CSS để bạn tự style. Snackbar có hàng đợi xuyên tab, thông báo push/OS và notification center chưa được triển khai.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer dependency: `@zealakit/notice` và `@zealakit/ui-engine`. Chỉ ESM.

## Public API

| Export | Mục đích |
| --- | --- |
| `createToastRegion(options?)` | Tạo controller region. Không có `container` thì trả về prop getter; có `container` thì dựng và reconcile markup. |
| `createAlert(options?)` | Tạo alert controller, có thể bind vào các phần tử có sẵn. |
| `createBanner(options?)` | Tạo banner controller, có thể bind vào các phần tử có sẵn. |
| `applyProps(element, props)` | Áp dictionary prop của Core lên một phần tử; trả về cleanup khôi phục nó. |
| `toast(message, options?)` | API mệnh lệnh trên store mặc định cấp trang; kèm `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | Hàng đợi riêng cho widget, modal hoặc test. |
| `getDefaultToastStore()` | Store cấp trang mà mọi lời gọi `toast()` ghi vào. |
| `announce(message, options?)` | Gửi text tới screen reader mà không render gì. |

### `createToastRegion` options

| Tuỳ chọn | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | store cấp trang | Hàng đợi mà region này render. |
| `label` | `string` | `"Notifications"` | Tên truy cập; nhãn hotkey được nối thêm. |
| `hotkey` | `readonly string[]` | `["F8"]` | Giá trị `KeyboardEvent.code` và tên modifier phải được nhấn cùng lúc. Mảng rỗng tắt hotkey. |
| `position` | `ToastPosition` | `"bottom-right"` | Được phản chiếu thành `data-position` cho CSS của bạn. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Hướng swipe để dismiss toast. |
| `swipeThreshold` | `number` | `50` | Số pixel swipe phải đi để dismiss. |
| `pauseOnHover` | `boolean` | `true` | Pause mọi timer khi hover region. |
| `pauseOnFocus` | `boolean` | `true` | Pause khi focus nằm trong region. |
| `pauseWhenHidden` | `boolean` | `true` | Pause khi document bị ẩn hoặc window mất focus. |
| `expanded` | `boolean` | `undefined` | Ép trạng thái mở rộng thay vì theo hover và focus. |
| `gap` | `number` | `8` | Khoảng cách tính bằng px dùng cho `--notice-offset`. |
| `animation` | `AnimationSetting` | tắt | Bật fade-and-slide tích hợp cho enter và exit. |
| `container` | `HTMLElement` | — | Managed mode: tạo region và list bên trong phần tử này. |
| `render` | `(toast, parts) => HTMLElement` | renderer tích hợp | Managed mode: dựng một toast. |
| `update` | `(toast, element, parts) => void` | re-render khi nội dung đổi | Managed mode: patch phần tử toast có sẵn. |

`ToastContent` là `string | Node`. Không có `container` thì controller không chạm DOM cho tới khi bạn áp prop của nó. Có `container` thì nó tạo `<section>` và `<ol>`, đặt key theo id và chỉ gỡ phần tử sau khi Core chạy xong exit.

### `createAlert` / `createBanner` options

| Tuỳ chọn | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Bind các phần tử này (`root`, `title`, `description`, `action`, `close`, `progress`) thay vì dùng prop getter. |
| `open` | `boolean` | — | Hiển thị controlled; truyền giá trị mới qua `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Hiển thị ban đầu khi uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | Được gọi mỗi khi hiển thị thay đổi. |
| `intent` | `NoticeIntent` | `"neutral"` | Đặt `data-intent` và politeness mặc định. |
| `politeness` | `NoticePoliteness` | theo intent | Độ khẩn cấp của announcement. |
| `duration` | `number` | — | Tự đóng tính bằng ms; bỏ qua để giữ mở. |
| `pauseOnHover` | `boolean` | `true` | Pause timer tự đóng khi hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause timer khi focus nằm bên trong. |
| `pauseWhenHidden` | `boolean` | `true` | Pause khi document bị ẩn hoặc window mất focus. |
| `animation` | `AnimationSetting` | tắt | Bật fade tích hợp cho enter và exit. |
| `id` | `string` | id phần tử hoặc được tạo | Id root dùng cho ARIA wiring. |
| `closeLabel` | `string` | `"Dismiss"` | Tên truy cập của nút đóng. |
| `label` | `string` | — | Chỉ Banner: tên truy cập dùng cho tới khi có Title. |
| `announce` | `boolean` | `true` | Chỉ Banner: thông báo khi mở sau mount. |

Cả hai controller trả về Core controller cộng `isOpen()` và `destroy()`. Không có `elements` thì bạn có `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` và `getProgressProps()`.

## Markup

Renderer tích hợp tạo markup sau, không class và không style:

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

Thuộc tính thay đổi theo state: `data-paused` khi timer bị pause, `data-expanded` khi region mở, `data-swipe` trong lúc gesture, và `data-state="closed"` trong lúc exit. Toast root phơi bày `--notice-index`, `--notice-height` và `--notice-offset` cho việc xếp chồng.

## Usage

`createToastRegion` trả về Core controller cộng `getToasts()` và `destroy()` idempotent. Không có `container` thì áp getter của region, list và các part lên phần tử bạn sở hữu, như ví dụ thứ hai.

Managed mode tự tạo và reconcile region cho bạn:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Prop-getter mode xử lý các phần tử bạn sở hữu. `applyProps` diff thuộc tính và listener, cleanup của nó khôi phục trạng thái trước đó:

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

`destroy()` idempotent. Nó ngắt kết nối store, gỡ document listener, khôi phục mọi phần tử đã bind và gỡ các phần tử do managed mode tạo. Sau `destroy()`, getter của region trả về prop rỗng.

Với prop-getter mode, giữ cleanup của từng `applyProps` và chạy trước khi gỡ phần tử. Với alert và banner đã bind, `destroy()` khôi phục phần tử về thuộc tính trước khi bind; nó không bao giờ gỡ chúng.

Tạo region không có `container` không chạm DOM, nên an toàn khi dựng trong SSR. `toast()` trên server bị bỏ qua với store cấp trang, kèm một cảnh báo một lần.

## Styling hooks

| Part | Thuộc tính |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

Bảng đầy đủ nằm trong [tổng quan root](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md#styling). Toast có timer phơi bày thời gian còn lại trên progress part; CSS này vẽ nó:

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

[Notice cho Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
