# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Bộ primitive Toast, Alert và Banner headless cho React. Cung cấp compound component, API `toast()` mệnh lệnh trên một store cấp trang và announcer cấp trang. Bạn tự quyết định visual styling.

Style mọi part bằng thuộc tính `data-*` và biến `--notice-*` trong [bảng styling tổng quan](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md#styling). Notice không kèm CSS. Khi animation tích hợp bị tắt, animation thoát của bạn phải là CSS: adapter chờ nó (tối đa 10 giây) trước khi gỡ phần tử.

> **Note**
> Notice là bộ primitive thông báo headless, tập trung: Toast, Alert và Banner. Không kèm CSS và không render markup có kiểu dáng; mọi phần đều phơi bày thuộc tính `data-*` và biến CSS để bạn tự style. Snackbar có hàng đợi xuyên tab, thông báo push/OS và notification center chưa được triển khai.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer dependency: `@zealakit/notice`, `@zealakit/ui-engine`, `react` và `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | store cấp trang | Hàng đợi mà region này render. |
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
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Render một toast; region đặt key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Prop cho phần tử list bên trong. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | Được forward tới `<section>` của region; `ref` trỏ tới nó. |

Gắn region một lần, gần root của app. Nó render một `<section>` có label chứa `<ol>` và vẫn được gắn khi rỗng, để landmark và hotkey tồn tại trước toast đầu tiên.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Renderer mặc định hiển thị title, description, action và nút đóng `×`, mỗi thứ chỉ khi record có. Truyền `children` để tự render toast.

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **bắt buộc** | Nội dung title. |
| `id` | `string` | được tạo | Dùng lại id để cập nhật toast đó thay vì thêm mới. |
| `intent` | `NoticeIntent` | `"neutral"` | Ý nghĩa ngữ nghĩa; đặt `data-intent`. |
| `title` | `ReactNode` | — | Thay thế cho message vị trí; truyền cả hai sẽ throw. |
| `description` | `ReactNode` | — | Nội dung phụ. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` và `onClick` tuỳ chọn. |
| `duration` | `number` | mặc định store (5000) | Tự dismiss tính bằng ms; `Infinity` giữ nó mở. `loading` mặc định `Infinity`. |
| `dismissible` | `boolean` | `true` | Khi false, Close, Escape và swipe không thể dismiss. |
| `politeness` | `NoticePoliteness` | theo intent | Độ khẩn cấp của announcement. |
| `onDismiss` | `(toast, reason) => void` | — | Được gọi một lần khi toast rời đi hoặc bị gỡ. |
| `meta` | `Record<string, unknown>` | — | Dữ liệu của bạn, được truyền nguyên vẹn. |

Các phương thức shortcut đặt intent và thắng `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. Lời gọi thường là neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` hiển thị toast loading và chuyển nó sang trạng thái success hoặc error. Mỗi state là content, một object patch hoặc một hàm nhận giá trị đã settle; bỏ qua một state để dismiss toast thay vì cập nhật. Nó trả về `{ id, result }`, trong đó `result` phản chiếu promise đầu vào.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` trả về `false` với toast không tồn tại hoặc đang đóng. `toast.dismiss(id?)` dismiss một toast hoặc tất cả. `toast.store` là store mà API ghi vào.

## createToastStore

| Tuỳ chọn | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Số toast mở tối đa cùng lúc; số nguyên ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Xếp hàng toast mới, hoặc dismiss toast mở cũ nhất với lý do `limit`. |
| `duration` | `number` | `5000` | Tự dismiss mặc định cho toast không phải loading; `Infinity` hoặc số hữu hạn > 0. |
| `maxQueue` | `number` | `100` | Số toast xếp hàng tối đa khi `overflow` là `"queue"`; số nguyên ≥ 0 hoặc `Infinity`. |

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

Store cung cấp `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` và `destroy`. `pause()` và `resume()` mặc định dùng nguồn `"manual"`.

Timer chỉ chạy khi có region kết nối với store, nên toast phát ra trước khi region mount sẽ không hết hạn khi không ai thấy. Toast đang xếp hàng không tính vào `limit`. Chỉ kết nối một region cho mỗi store: kết nối thứ hai sẽ cảnh báo vì mọi toast sẽ render hai lần.

## Toast

| Part | Phần tử | Prop | Ghi chú |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` hoặc `id`, `asChild`, prop của li | Đăng ký toast và cung cấp nó cho các part. |
| `Toast.Title` | `div` | `asChild`, prop của div | Mặc định là title của record; không có nội dung thì không render. |
| `Toast.Description` | `div` | `asChild`, prop của div | Mặc định là description của record. |
| `Toast.Action` | `button` | `altText`, `asChild`, prop của button | Đóng toast sau action trừ khi bị prevent. |
| `Toast.Close` | `button` | `label`, `asChild`, prop của button | `label` mặc định là `"Close notification"`. |
| `Toast.Progress` | `div` | `asChild`, prop của div | Phơi bày timer qua thuộc tính và biến. |

`Toast.Root` throw nếu được render ngoài `ToastRegion`. Nội dung mặc định chỉ áp dụng khi `children` là `undefined`; truyền `null` sẽ render part rỗng. Title hoặc Description không có nội dung và không có children sẽ không được render, nên `aria-labelledby` và `aria-describedby` không xuất hiện. `Toast.Action` cảnh báo khi `altText` rỗng.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Nhấn `Toast.Action` chạy `onClick` của part, rồi `action.onClick` của record, rồi dismiss với lý do `"action"`. Gọi `event.preventDefault()` để chặn việc dismiss.

## Alert

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Hiển thị controlled; đi kèm `onOpenChange`. |
| `defaultOpen` | `boolean` | `true` | Hiển thị ban đầu khi uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | Được gọi mỗi khi hiển thị thay đổi. |
| `intent` | `NoticeIntent` | `"neutral"` | Đặt `data-intent` và politeness mặc định. |
| `politeness` | `NoticePoliteness` | theo intent | `role="alert"` khi assertive, `status` khi polite. |
| `duration` | `number` | — | Tự đóng tính bằng ms; bỏ qua để giữ mở. |
| `pauseOnHover` | `boolean` | `true` | Pause timer tự đóng khi hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause timer khi focus nằm bên trong. |
| `pauseWhenHidden` | `boolean` | `true` | Pause khi document bị ẩn hoặc window mất focus. |
| `animation` | `AnimationSetting` | tắt | Bật fade tích hợp cho enter và exit. |
| `forceMount` | `boolean` | `false` | Giữ root được gắn với `hidden` khi đóng. |
| `asChild` | `boolean` | `false` | Render phần tử con thay vì `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | Được forward tới phần tử root. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` và `Alert.Progress` nhận `asChild` cùng prop gốc của phần tử mặc định. `Alert.Action` không bao giờ đóng notice; hãy thêm `onClick` của bạn. Close, timeout hoặc đóng theo chương trình đặt `data-state="closed"` trong lúc exit, rồi unmount.

Controlled usage giữ `open` trong state của bạn; component chỉ báo thay đổi:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` nhận cùng prop với `Alert.Root` cộng thêm `announce` và `label`. Banner là landmark `role="region"`, nên nó tự thông báo khi mở sau mount; truyền `announce={false}` để tắt. Khi không có Title nào được render, `label` cung cấp tên truy cập.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` và `Banner.Progress` hoạt động như bản Alert tương ứng.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Trả về snapshot của store và re-render mỗi khi thay đổi. Truyền store để đọc hàng đợi riêng. Dùng cho counter, empty-state hoặc nút "dismiss all".

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

Hàm trả về ổn định và bỏ qua lời gọi sau khi unmount. `announce` cũng được export cho code ngoài component. Gọi từ handler hoặc effect, không gọi trong render.

## Next.js App Router

Mọi module bắt đầu bằng `"use client"`, nên bạn có thể import package từ Server Component và render region trong layout; component hydrate ở client.

Trong Server Component hãy dùng tên phẳng (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): Server Component không thể truy cập thuộc tính của module client, nên `<Alert.Root>` làm build lỗi với "Element type is invalid". Dạng có dấu chấm `Alert.*`, `Banner.*`, `Toast.*` dùng được trong Client Component.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Gọi `toast()` trong server rendering bị bỏ qua với store cấp trang, kèm một cảnh báo một lần. Hãy gọi từ effect hoặc event handler, hoặc truyền một store tạo riêng cho mỗi request.

## Styling hooks

| Part | Thuộc tính |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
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

[Notice cho React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
