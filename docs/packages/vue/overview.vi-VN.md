# @zealakit/notice-vue

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Bộ primitive Toast, Alert và Banner headless cho Vue. Cung cấp compound component, API `toast()` mệnh lệnh trên một store cấp trang và announcer cấp trang. Bạn tự quyết định visual styling.

Style mọi part bằng thuộc tính `data-*` và biến `--notice-*` trong [bảng styling tổng quan](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md#styling). Notice không kèm CSS. Khi animation tích hợp bị tắt, animation thoát của bạn phải là CSS: adapter chờ nó (tối đa 10 giây) trước khi gỡ phần tử.

> **Note**
> Notice là bộ primitive thông báo headless, tập trung: Toast, Alert và Banner. Không kèm CSS và không render markup có kiểu dáng; mọi phần đều phơi bày thuộc tính `data-*` và biến CSS để bạn tự style. Snackbar có hàng đợi xuyên tab, thông báo push/OS và notification center chưa được triển khai.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

Peer dependency: `@zealakit/notice`, `@zealakit/ui-engine` và `vue` `^3.5.2` (3.5.0 và 3.5.1 không type-check được các khai báo đã phát hành).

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | store cấp trang | Hàng đợi mà region này render. |
| `label` | `string` | `"Notifications"` | Tên truy cập; nhãn hotkey được nối thêm. |
| `hotkey` | `string[]` | `["F8"]` | Giá trị `KeyboardEvent.code` và tên modifier phải được nhấn cùng lúc. Mảng rỗng tắt hotkey. |
| `position` | `ToastPosition` | `"bottom-right"` | Được phản chiếu thành `data-position` cho CSS của bạn. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Hướng swipe để dismiss toast. |
| `swipeThreshold` | `number` | `50` | Số pixel swipe phải đi để dismiss. |
| `pauseOnHover` | `boolean` | `true` | Pause mọi timer khi hover region. |
| `pauseOnFocus` | `boolean` | `true` | Pause khi focus nằm trong region. |
| `pauseWhenHidden` | `boolean` | `true` | Pause khi document bị ẩn hoặc window mất focus. |
| `expanded` | `boolean` | `undefined` | Ép trạng thái mở rộng thay vì theo hover và focus. |
| `gap` | `number` | `8` | Khoảng cách tính bằng px dùng cho `--notice-offset`. |
| `animation` | `AnimationSetting` | tắt | Bật fade-and-slide tích hợp cho enter và exit. |
| `as` | `string \| Component` | `"section"` | Phần tử hoặc component để render làm region. |
| `listAttrs` | `Record<string, unknown>` | — | Thuộc tính cho `<ol>` bên trong. |
| `...attrs` | — | — | Fall through tới phần tử region, được gộp với prop của nó. |

Slot mặc định render một toast và nhận `{ toast, index }`; region tự đặt key. Region render một landmark có label chứa `<ol>` và vẫn được gắn khi rỗng.

```vue
<ToastRegion position="top-right" :hotkey="['F8']" :pause-on-hover="true" />
```

Truyền slot để tự render toast; nếu không có, renderer tích hợp hiển thị title, description, action và nút đóng `×`, mỗi thứ chỉ khi record có.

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

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **bắt buộc** | Nội dung title. |
| `id` | `string` | được tạo | Dùng lại id để cập nhật toast đó thay vì thêm mới. |
| `intent` | `NoticeIntent` | `"neutral"` | Ý nghĩa ngữ nghĩa; đặt `data-intent`. |
| `title` | `NoticeContent` | — | Thay thế cho message vị trí; truyền cả hai sẽ throw. |
| `description` | `NoticeContent` | — | Nội dung phụ. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText` và `onClick` tuỳ chọn. |
| `duration` | `number` | mặc định store (5000) | Tự dismiss tính bằng ms; `Infinity` giữ nó mở. `loading` mặc định `Infinity`. |
| `dismissible` | `boolean` | `true` | Khi false, Close, Escape và swipe không thể dismiss. |
| `politeness` | `NoticePoliteness` | theo intent | Độ khẩn cấp của announcement. |
| `onDismiss` | `(toast, reason) => void` | — | Được gọi một lần khi toast rời đi hoặc bị gỡ. |
| `meta` | `Record<string, unknown>` | — | Dữ liệu của bạn, được truyền nguyên vẹn. |

`NoticeContent` là string, `VNode` hoặc hàm trả về `VNodeChild`. Các phương thức shortcut đặt intent và thắng `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` hiển thị toast loading và chuyển nó sang trạng thái success hoặc error. Mỗi state là content, một object patch hoặc một hàm nhận giá trị đã settle; bỏ qua một state để dismiss toast thay vì cập nhật. Nó trả về `{ id, result }`, trong đó `result` phản chiếu promise đầu vào.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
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

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-vue";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Store cung cấp `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` và `destroy`. `pause()` và `resume()` mặc định dùng nguồn `"manual"`.

Timer chỉ chạy khi có region kết nối với store, nên toast phát ra trước khi region mount sẽ không hết hạn khi không ai thấy. Toast đang xếp hàng không tính vào `limit`. Chỉ kết nối một region cho mỗi store: kết nối thứ hai sẽ cảnh báo vì mọi toast sẽ render hai lần.

## Toast

| Part | Phần tử | Prop | Ghi chú |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` hoặc `id`, `as`, thuộc tính li | Đăng ký toast và cung cấp nó cho các part. |
| `Toast.Title` | `div` | `as`, thuộc tính div | Mặc định là title của record; không có nội dung thì không render. |
| `Toast.Description` | `div` | `as`, thuộc tính div | Mặc định là description của record. |
| `Toast.Action` | `button` | `altText`, `as`, thuộc tính button | Đóng toast sau action trừ khi bị prevent. |
| `Toast.Close` | `button` | `label`, `as`, thuộc tính button | `label` mặc định là `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, thuộc tính div | Phơi bày timer qua thuộc tính và biến. |

`Toast.Root` throw nếu được dùng ngoài `ToastRegion`. Nội dung mặc định chỉ áp dụng khi không có slot mặc định; không có nội dung và không có slot thì không render gì. `Toast.Action` cảnh báo khi `altText` rỗng. Các component là render function với tên nhiều từ (`NoticeToastRoot`), và package không chứa file `.vue`.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Nhấn `Toast.Action` chạy `@click` của component, rồi `action.onClick` của record, rồi dismiss với lý do `"action"`. Gọi `event.preventDefault()` để chặn việc dismiss.

## Alert

| Prop | Kiểu | Mặc định | Mô tả |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Hiển thị controlled cho `v-model:open`. |
| `defaultOpen` | `boolean` | `true` | Hiển thị ban đầu khi uncontrolled. |
| `intent` | `NoticeIntent` | `"neutral"` | Đặt `data-intent` và politeness mặc định. |
| `politeness` | `NoticePoliteness` | theo intent | `role="alert"` khi assertive, `status` khi polite. |
| `duration` | `number` | — | Tự đóng tính bằng ms; bỏ qua để giữ mở. |
| `pauseOnHover` | `boolean` | `true` | Pause timer tự đóng khi hover. |
| `pauseOnFocus` | `boolean` | `true` | Pause timer khi focus nằm bên trong. |
| `pauseWhenHidden` | `boolean` | `true` | Pause khi document bị ẩn hoặc window mất focus. |
| `animation` | `AnimationSetting` | tắt | Bật fade tích hợp cho enter và exit. |
| `forceMount` | `boolean` | `false` | Giữ root được gắn với `hidden` khi đóng. |
| `as` | `string \| Component` | `"div"` | Phần tử hoặc component để render làm root. |
| `...attrs` | — | — | Fall through tới phần tử root. |

Emits: `update:open (open)` cho `v-model:open`, và `openChange (open, reason)`.

```vue
<template>
  <Alert.Root intent="warning">
    <Alert.Title>Storage almost full</Alert.Title>
    <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; mỗi part nhận `as`. `Alert.Action` không bao giờ đóng notice; hãy thêm `@click` của bạn. Slot mặc định của `Alert.Root` nhận `{ open, paused }`.

Controlled usage bind hiển thị bằng `v-model:open`:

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

`Banner.Root` nhận cùng prop với `Alert.Root` cộng thêm `announce` và `label`. Banner là landmark `role="region"`, nên nó tự thông báo khi mở sau mount; truyền `:announce="false"` để tắt. Khi không có Title nào được render, `label` cung cấp tên truy cập.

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

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` và `Banner.Progress` hoạt động như bản Alert tương ứng.

## useToasts

```ts
import { useToasts } from "@zealakit/notice-vue";

const snapshot = useToasts();
snapshot.value.toasts.length;
```

Trả về `shallowRef` của snapshot store, cập nhật mỗi khi thay đổi. Truyền store để đọc hàng đợi riêng. Dùng cho counter, empty-state hoặc nút "dismiss all".

## useAnnounce

```ts
import { useAnnounce } from "@zealakit/notice-vue";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

Hàm trả về ổn định và bỏ qua lời gọi sau khi scope của component kết thúc. `announce` cũng được export cho code ngoài component. Gọi từ handler hoặc lifecycle hook, không gọi trong render.

## Nuxt and SSR

Region render server snapshot rỗng trên server, nên markup server và lần render client đầu tiên khớp nhau. `Alert.Root` và `Banner.Root` render trạng thái mở ban đầu trong SSR và hydrate không có warning; id đến từ `useId()` của Vue.

Gọi `toast()` trong server rendering bị bỏ qua với store cấp trang, kèm một cảnh báo một lần. Hãy gọi từ `onMounted`, event handler hoặc plugin chỉ chạy client, hoặc truyền một store riêng.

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

[Notice cho Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)

## License

MIT © Zealakit
