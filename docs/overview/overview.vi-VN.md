# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Bộ primitive Toast, Alert và Banner headless, có accessibility cho Vanilla TypeScript, React, Vue và Svelte. Notice quản lý state, timer, focus và announcer; bạn quyết định mọi pixel.

- **Core (`@zealakit/notice`)** — kernel công khai, độc lập framework cho store, timer, announcer và prop getter dùng chung giữa các adapter.
- **Adapter** — controller Vanilla, compound component React, component render-function Vue và part Svelte 5.
- **An toàn cho screen reader** — một announcer cấp trang; warning và error được thông báo assertive.
- **An toàn SSR** — import package không bao giờ chạm browser global, và server snapshot luôn rỗng.

> **Note**
> Notice là bộ primitive thông báo headless, tập trung: Toast, Alert và Banner. Không kèm CSS và không render markup có kiểu dáng; mọi phần đều phơi bày thuộc tính `data-*` và biến CSS để bạn tự style. Snackbar có hàng đợi xuyên tab, thông báo push/OS và notification center chưa được triển khai.

## Packages

| Package | Framework/Runtime | Tài liệu |
| --- | --- | --- |
| `@zealakit/notice` | Core headless (độc lập framework) | [Tổng quan](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Tổng quan](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Tổng quan](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Tổng quan](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Tổng quan](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) |

Cài `@zealakit/notice`, `@zealakit/ui-engine` và một adapter cho framework của bạn (ví dụ `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), hoặc cài trực tiếp `@zealakit/notice` và `@zealakit/ui-engine` để dùng headless (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` không cần provider** — gọi `toast.success("Saved")` từ event handler, module hoặc API interceptor. `toast` của mọi adapter ghi vào cùng một store cấp trang.
- **Một `ToastRegion` cho mỗi store** — landmark có label, hotkey F8, quản lý focus và pause khi hover hoặc focus.
- **Hàng đợi riêng khi cần** — `createToastStore({ limit, overflow, duration, maxQueue })` cùng region thứ hai cho toast trong widget hoặc modal.
- **Compound part** — `Toast.*`, `Alert.*` và `Banner.*`, với hiển thị controlled và uncontrolled.
- **Hợp đồng styling, không phải style** — hook trạng thái `data-*` và biến `--notice-*`; không class, không CSS.
- **Accessible mặc định** — thông báo polite và assertive, Escape để dismiss, cử chỉ swipe và hỗ trợ reduced motion.
- **An toàn SSR** — server snapshot ổn định và không có browser global khi import.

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

Notice không kèm CSS. Style các part bằng thuộc tính và biến bên dưới. `data-state="closed"` xuất hiện trong lúc exit, nên hãy giữ transition thoát trong CSS keyframes hoặc bật animation tích hợp.

### Attributes

| Thuộc tính | Giá trị | Gắn trên | Mục đích |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Region wrapper | Đánh dấu landmark của toast. |
| `data-notice-list` | `""` | Danh sách của region | `<ol>` chứa các toast. |
| `data-notice-toast` | `""` | Toast root | Đánh dấu một toast. |
| `data-notice-alert` | `""` | Alert root | Đánh dấu một alert. |
| `data-notice-banner` | `""` | Banner root | Đánh dấu một banner. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Các part con | Xác định part mà phần tử render. |
| `data-state` | `open`, `closed` | Root và các part | `closed` trong lúc exit. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Root và các part | Ý nghĩa ngữ nghĩa. |
| `data-paused` | có / không | Region, toast root, progress, root có timer | Một nguồn pause đang hoạt động. |
| `data-timer` | `running`, `paused`, `none` | Progress | Trạng thái timer tự dismiss. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast root | Pha của cử chỉ; không có khi rảnh. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast root, region | Hướng swipe đã cấu hình. |
| `data-index` | `0` … `n` | Toast root | Thứ tự xếp chồng; `0` là mới nhất. |
| `data-front` | có / không | Toast root | Toast hiển thị mới nhất. |
| `data-expanded` | có / không | Region, toast root | Region đang hover, focus hoặc bị ép mở. |
| `data-position` | `top-left` … `bottom-right` | Region | Vị trí đã cấu hình, dành cho CSS của bạn. |
| `data-empty` | có / không | Region | Không có toast đang mở hoặc đang đóng. |
| `data-dismissible` | có / không | Toast root, dismissible root | Đã đăng ký part Close. |

### CSS variables

| Biến | Gắn trên | Giá trị |
| --- | --- | --- |
| `--notice-index` | Toast root | Cùng giá trị với `data-index`. |
| `--notice-count` | Region, toast root | Số toast đang hiển thị. |
| `--notice-height` | Toast root | Chiều cao đo được, tính bằng px. |
| `--notice-offset` | Toast root | Tổng chiều cao các toast mới hơn và khoảng cách, tính bằng px. |
| `--notice-front-height` | Region | Chiều cao của toast mới nhất, tính bằng px. |
| `--notice-swipe-x` | Toast root | Độ lệch kéo ngang trực tiếp, tính bằng px. |
| `--notice-swipe-y` | Toast root | Độ lệch kéo dọc trực tiếp, tính bằng px. |
| `--notice-duration` | Progress, root có timer | Tổng thời gian tự dismiss, tính bằng ms. |
| `--notice-remaining` | Progress, root có timer | Thời gian còn lại tại lần đổi state gần nhất, tính bằng ms. |
| `--notice-progress` | Progress | `remaining / duration` tại lần đổi state gần nhất, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark và hotkey.** Region là một `section` có tên; F8 đưa focus tới danh sách toast. Dùng tuỳ chọn `hotkey` để đổi, hoặc truyền `[]` để bỏ.
- **Thông báo.** Nội dung toast được đọc qua hai live region toàn trang của `@zealakit/ui-engine` (tạo lười): `polite` cho neutral, info, success và loading; `assertive` cho warning và error. Toast không tự dùng `aria-live`, vì chèn động vào live region không đáng tin cậy trên nhiều screen reader.
- **Focus.** Toast root nằm trong thứ tự tab. Escape dismiss toast đang focus và chuyển focus tới toast kế tiếp, rồi toast trước đó, rồi danh sách. Focus không bao giờ bị chiếm khi toast xuất hiện.
- **Pause.** Hover, focus, document bị ẩn hoặc window mất focus sẽ pause mọi timer trong store. Swipe pause timer cho tới khi thả tay.
- **Chuyển động.** Đặt `animation` để bật hiệu ứng fade-and-slide tích hợp, hoặc tự style `data-state="closed"`. Với `prefers-reduced-motion: reduce`, animation tích hợp bị bỏ qua. Thời gian chờ exit tối đa 10 giây.

### Toasts and modal dialogs

Một dialog modal từ `@zealakit/overlay-*` làm phần còn lại của trang thành inert, và vùng toast nằm trong phần đó. Có hai quy tắc, cả hai đều được test với bản overlay release candidate:

- **Toast xuất hiện khi modal đang mở vẫn được đọc.** Bước inert của overlay cố ý bỏ qua các phần tử `aria-live`, nên live region của engine nằm ngoài cây inert và thông báo vẫn được đọc (X21).
- **Không thể tới vùng toast khi modal đang mở.** Vùng này inert nên Tab và F8 không đưa focus vào được; sau khi modal đóng, F8 hoạt động lại (X22, engine E17). Toast xuất hiện trong lúc modal mở vẫn còn đó sau khi đóng, theo timer của chính nó.

Nếu bạn cần toast vẫn tới được trong lúc modal mở, hãy render vùng đó **bên trong** cây nội dung của modal (engine E17) thay vì đặt cạnh nó.

## Agent Skills

- [Notice cho Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice cho React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice cho Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice cho Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
