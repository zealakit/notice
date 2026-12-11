# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitive Toast, Alert ແລະ Banner ແບບ headless ສຳລັບ React. ສະໜອງ compound component, imperative `toast()` API ເທິງ store ດຽວທົ່ວໜ້າ, ແລະ announcer ລະດັບໜ້າ. ທ່ານເປັນຜູ້ກຳນົດ style ທາງສາຍຕາເອງ.

ຈັດ style ທຸກສ່ວນດ້ວຍ attribute `data-*` ແລະ ຕົວປ່ຽນ `--notice-*` ໃນ [ຕາຕະລາງ styling ຫຼັກ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md#styling). Notice ບໍ່ມີ CSS ມາພ້ອມ. ເມື່ອປິດ animation ໃນຕົວ, animation ຂາອອກຂອງທ່ານຕ້ອງເປັນ CSS: adapter ຈະລໍຖ້າມັນ (ສູງສຸດ 10 ວິນາທີ) ກ່ອນລຶບ element ອອກ.

> **Note**
> Notice ແມ່ນຊຸດ primitive ການແຈ້ງເຕືອນແບບ headless ທີ່ເນັ້ນສະເພາະ: Toast, Alert ແລະ Banner. ມັນບໍ່ມີ CSS ແລະ ບໍ່ render markup ທີ່ມີ style; ທຸກສ່ວນເປີດເຜີຍ attribute `data-*` ແລະ ຕົວປ່ຽນ CSS ເພື່ອໃຫ້ທ່ານກຳນົດ style ເອງ. Snackbar ທີ່ມີຄິວຂ້າມແທັບ, ການແຈ້ງເຕືອນ push/OS ແລະ notification center ຍັງບໍ່ທັນໄດ້ພັດທະນາ.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice`, `@zealakit/ui-engine`, `react` ແລະ `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | store ທົ່ວໜ້າ | ຄິວທີ່ region ນີ້ render. |
| `label` | `string` | `"Notifications"` | ຊື່ທີ່ເຂົ້າເຖິງໄດ້; ປ້າຍ hotkey ຈະຖືກຕໍ່ທ້າຍ. |
| `hotkey` | `readonly string[]` | `["F8"]` | ຄ່າ `KeyboardEvent.code` ແລະ ຊື່ modifier ທີ່ຕ້ອງກົດພ້ອມກັນ. Array ວ່າງຈະປິດໃຊ້ງານ. |
| `position` | `ToastPosition` | `"bottom-right"` | ສະທ້ອນເປັນ `data-position` ສຳລັບ CSS ຂອງທ່ານ. |
| `swipeDirection` | `SwipeDirection` | `"right"` | ທິດທາງ swipe ທີ່ຈະປິດ toast. |
| `swipeThreshold` | `number` | `50` | ຈຳນວນ pixel ທີ່ຕ້ອງ swipe ເພື່ອປິດ. |
| `pauseOnHover` | `boolean` | `true` | ຢຸດ timer ທັງໝົດຊົ່ວຄາວເມື່ອ hover ໃສ່ region. |
| `pauseOnFocus` | `boolean` | `true` | ຢຸດຊົ່ວຄາວເມື່ອ focus ຢູ່ໃນ region. |
| `pauseWhenHidden` | `boolean` | `true` | ຢຸດຊົ່ວຄາວເມື່ອ document ຖືກເຊື່ອງ ຫຼື ໜ້າຕ່າງເສຍ focus. |
| `expanded` | `boolean` | `undefined` | ບັງຄັບສະຖານະຂະຫຍາຍແທນການຕາມ hover ແລະ focus. |
| `gap` | `number` | `8` | ໄລຍະຫ່າງເປັນ px ທີ່ໃຊ້ໂດຍ `--notice-offset`. |
| `animation` | `AnimationSetting` | ປິດ | ເປີດໃຊ້ fade-and-slide ໃນຕົວສຳລັບ enter ແລະ exit. |
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Render toast ໜຶ່ງອັນ; region ຈະກຳນົດ key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Prop ສຳລັບ element list ພາຍໃນ. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | ສົ່ງຕໍ່ໄປຍັງ `<section>` ຂອງ region; `ref` ຊີ້ໄປທີ່ມັນ. |

Mount region ໜຶ່ງຄັ້ງ, ໃກ້ກັບ app root. ມັນຈະ render `<section>` ທີ່ມີປ້າຍຊື່ເຊິ່ງບັນຈຸ `<ol>` ແລະ ຄົງການ mount ໄວ້ເຖິງຈະວ່າງ, ເພື່ອໃຫ້ landmark ແລະ hotkey ມີຢູ່ກ່ອນ toast ທຳອິດ.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Renderer ເລີ່ມຕົ້ນສະແດງ title, description, action ແລະ ປຸ່ມປິດ `×`, ແຕ່ລະອັນສະເພາະເມື່ອ record ມີມັນ. ສົ່ງ `children` ເພື່ອ render toast ຂອງທ່ານເອງ.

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

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **ຈຳເປັນ** | ເນື້ອຫາ title. |
| `id` | `string` | ສ້າງຂຶ້ນ | ໃຊ້ id ເດີມຊ້ຳເພື່ອອັບເດດ toast ນັ້ນແທນການເພີ່ມໃໝ່. |
| `intent` | `NoticeIntent` | `"neutral"` | ຄວາມໝາຍທາງ semantic; ຕັ້ງ `data-intent`. |
| `title` | `ReactNode` | — | ທາງເລືອກແທນຂໍ້ຄວາມຕາມຕຳແໜ່ງ; ການສົ່ງທັງສອງຈະ throw. |
| `description` | `ReactNode` | — | ເນື້ອຫາຮອງ. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` ແລະ `onClick` ທີ່ເລືອກໄດ້. |
| `duration` | `number` | ຄ່າເລີ່ມຕົ້ນ store (5000) | ປິດອັດຕະໂນມັດເປັນ ms; `Infinity` ຈະເປີດຄ້າງໄວ້. `loading` ເລີ່ມຕົ້ນເປັນ `Infinity`. |
| `dismissible` | `boolean` | `true` | ເມື່ອເປັນ false, Close, Escape ແລະ swipe ບໍ່ສາມາດປິດໄດ້. |
| `politeness` | `NoticePoliteness` | ຈາກ intent | ຄວາມຮີບດ່ວນຂອງການປະກາດ. |
| `onDismiss` | `(toast, reason) => void` | — | ເອີ້ນໜຶ່ງຄັ້ງເມື່ອ toast ອອກໄປ ຫຼື ຖືກລຶບ. |
| `meta` | `Record<string, unknown>` | — | ຂໍ້ມູນຂອງທ່ານ, ສົ່ງຜ່ານໂດຍບໍ່ປ່ຽນແປງ. |

ວິທີທາງລັດຈະຕັ້ງ intent ແລະ ຊະນະ `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. ການເອີ້ນແບບທຳມະດາແມ່ນ neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` ສະແດງ toast loading ແລະ ປ່ຽນເປັນສະຖານະ success ຫຼື error. ແຕ່ລະສະຖານະແມ່ນເນື້ອຫາ, patch object ຫຼື ຟັງຊັນຂອງຄ່າທີ່ settle; ລະສະຖານະໄວ້ເພື່ອປິດ toast ແທນ. ມັນສົ່ງຄືນ `{ id, result }`, ເຊິ່ງ `result` ສະທ້ອນ promise ຂາເຂົ້າ.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` ສົ່ງຄືນ `false` ສຳລັບ toast ທີ່ບໍ່ຮູ້ຈັກ ຫຼື ກຳລັງປິດ. `toast.dismiss(id?)` ປິດ toast ໜຶ່ງອັນ ຫຼື ທັງໝົດ. `toast.store` ແມ່ນ store ທີ່ API ຂຽນລົງໄປ.

## createToastStore

| ຕົວເລືອກ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | ຈຳນວນ toast ສູງສຸດທີ່ເປີດພ້ອມກັນ; ຈຳນວນເຕັມ ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | ຈັດຄິວ toast ໃໝ່, ຫຼື ປິດອັນທີ່ເປີດດົນສຸດດ້ວຍເຫດຜົນ `limit`. |
| `duration` | `number` | `5000` | ເວລາປິດອັດຕະໂນມັດເລີ່ມຕົ້ນສຳລັບ toast ທີ່ບໍ່ແມ່ນ loading; `Infinity` ຫຼື ຈຳນວນຈຳກັດ > 0. |
| `maxQueue` | `number` | `100` | ຈຳນວນ toast ສູງສຸດໃນຄິວເມື່ອ `overflow` ເປັນ `"queue"`; ຈຳນວນເຕັມ ≥ 0 ຫຼື `Infinity`. |

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

Store ເປີດເຜີຍ `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` ແລະ `destroy`. `pause()` ແລະ `resume()` ໃຊ້ແຫຼ່ງ `"manual"` ໂດຍຄ່າເລີ່ມຕົ້ນ.

Timer ຈະເຮັດວຽກສະເພາະເມື່ອມີ region ເຊື່ອມຕໍ່ກັບ store, ດັ່ງນັ້ນ toast ທີ່ສົ່ງກ່ອນ region mount ຈະບໍ່ໝົດອາຍຸໂດຍບໍ່ມີຄົນເຫັນ. Toast ທີ່ຢູ່ໃນຄິວບໍ່ນັບເຂົ້າໃນ `limit`. ເຊື່ອມຕໍ່ຢ່າງຫຼາຍໜຶ່ງ region ຕໍ່ store: ການເຊື່ອມຕໍ່ທີສອງຈະແຈ້ງເຕືອນເພາະທຸກ toast ຈະ render ສອງເທື່ອ.

## Toast

| Part | Element | Props | ໝາຍເຫດ |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` ຫຼື `id`, `asChild`, li props | ລົງທະບຽນ toast ແລະ ສະໜອງໃຫ້ສ່ວນຕ່າງໆ. |
| `Toast.Title` | `div` | `asChild`, div props | ຄ່າເລີ່ມຕົ້ນແມ່ນ title ຂອງ record; ບໍ່ມີເນື້ອຫາຈະບໍ່ render. |
| `Toast.Description` | `div` | `asChild`, div props | ຄ່າເລີ່ມຕົ້ນແມ່ນ description ຂອງ record. |
| `Toast.Action` | `button` | `altText`, `asChild`, button props | ປິດ toast ຫຼັງຈາກ action ຍົກເວັ້ນຖືກປ້ອງກັນ. |
| `Toast.Close` | `button` | `label`, `asChild`, button props | `label` ເລີ່ມຕົ້ນເປັນ `"Close notification"`. |
| `Toast.Progress` | `div` | `asChild`, div props | ເປີດເຜີຍ timer ຜ່ານ attribute ແລະ ຕົວປ່ຽນ. |

`Toast.Root` ຈະ throw ຖ້າ render ນອກ `ToastRegion`. ຄ່າເລີ່ມຕົ້ນຂອງເນື້ອຫາໃຊ້ສະເພາະເມື່ອ `children` ເປັນ `undefined`; ການສົ່ງ `null` ຈະ render ສ່ວນວ່າງ. Title ຫຼື Description ທີ່ບໍ່ມີເນື້ອຫາ ແລະ ບໍ່ມີ children ຈະບໍ່ຖືກ render, ດັ່ງນັ້ນ `aria-labelledby` ແລະ `aria-describedby` ຈຶ່ງບໍ່ມີ. `Toast.Action` ຈະແຈ້ງເຕືອນເມື່ອ `altText` ວ່າງ.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

ການກົດ `Toast.Action` ຈະແລ່ນ `onClick` ຂອງສ່ວນນັ້ນເອງ, ຈາກນັ້ນ `action.onClick` ຂອງ record, ແລ້ວປິດດ້ວຍເຫດຜົນ `"action"`. ເອີ້ນ `event.preventDefault()` ເພື່ອຢຸດການປິດ.

## Alert

| Prop | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `open` | `boolean` | — | ການສະແດງຜົນແບບ controlled; ຄູ່ກັບ `onOpenChange`. |
| `defaultOpen` | `boolean` | `true` | ການສະແດງຜົນເລີ່ມຕົ້ນເມື່ອ uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | ເອີ້ນທຸກຄັ້ງທີ່ການສະແດງຜົນປ່ຽນແປງ. |
| `intent` | `NoticeIntent` | `"neutral"` | ຕັ້ງ `data-intent` ແລະ politeness ເລີ່ມຕົ້ນ. |
| `politeness` | `NoticePoliteness` | ຈາກ intent | `role="alert"` ເມື່ອ assertive, `status` ເມື່ອ polite. |
| `duration` | `number` | — | ປິດອັດຕະໂນມັດເປັນ ms; ລະໄວ້ເພື່ອເປີດຄ້າງໄວ້. |
| `pauseOnHover` | `boolean` | `true` | ຢຸດ timer ປິດອັດຕະໂນມັດຊົ່ວຄາວເມື່ອ hover. |
| `pauseOnFocus` | `boolean` | `true` | ຢຸດ timer ຊົ່ວຄາວເມື່ອ focus ຢູ່ຂ້າງໃນ. |
| `pauseWhenHidden` | `boolean` | `true` | ຢຸດຊົ່ວຄາວເມື່ອ document ຖືກເຊື່ອງ ຫຼື ໜ້າຕ່າງເສຍ focus. |
| `animation` | `AnimationSetting` | ປິດ | ເປີດໃຊ້ fade ໃນຕົວສຳລັບ enter ແລະ exit. |
| `forceMount` | `boolean` | `false` | ຮັກສາ root ໃຫ້ mount ໄວ້ດ້ວຍ `hidden` ໃນຂະນະທີ່ປິດ. |
| `asChild` | `boolean` | `false` | Render ລູກອັນດຽວແທນ `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | ສົ່ງຕໍ່ໄປຍັງ root element. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` ແລະ `Alert.Progress` ຮັບ `asChild` ແລະ native props ຂອງ element ເລີ່ມຕົ້ນ. `Alert.Action` ບໍ່ເຄີຍປິດ notice; ໃຫ້ເພີ່ມ `onClick` ຂອງທ່ານເອງ. ການປິດ, timeout ຫຼື ການປິດຜ່ານໂຄ້ດຈະຕັ້ງ `data-state="closed"` ໃນລະຫວ່າງ exit, ແລ້ວ unmount.

ການໃຊ້ແບບ controlled ຈະເກັບ `open` ໄວ້ໃນ state ຂອງທ່ານ; component ພຽງແຕ່ລາຍງານການປ່ຽນແປງ:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` ຮັບ props ອັນດຽວກັນກັບ `Alert.Root` ບວກ `announce` ແລະ `label`. Banner ແມ່ນ landmark `role="region"`, ດັ່ງນັ້ນມັນຈະປະກາດຕົວເອງເມື່ອເປີດຫຼັງຈາກ mount; ສົ່ງ `announce={false}` ເພື່ອປິດ. ເມື່ອບໍ່ມີ Title ຖືກ render, `label` ຈະໃຫ້ຊື່ທີ່ເຂົ້າເຖິງໄດ້.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` ແລະ `Banner.Progress` ເຮັດວຽກຄືກັບສ່ວນ Alert ທີ່ຄູ່ກັນ.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

ສົ່ງຄືນ snapshot ຂອງ store ແລະ re-render ທຸກຄັ້ງທີ່ປ່ຽນແປງ. ສົ່ງ store ເພື່ອອ່ານຄິວແຍກ. ໃຊ້ມັນສຳລັບຕົວນັບ, empty-state ຫຼື ປຸ່ມ "dismiss all".

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

ຟັງຊັນທີ່ສົ່ງຄືນມີຄວາມຄົງທີ່ ແລະ ຂ້າມການເອີ້ນຫຼັງ unmount. `announce` ຍັງຖືກ export ສຳລັບໂຄ້ດນອກ component. ເອີ້ນມັນຈາກ handler ຫຼື effect, ບໍ່ແມ່ນລະຫວ່າງ render.

## Next.js App Router

ທຸກ module ເລີ່ມຕົ້ນດ້ວຍ `"use client"`, ດັ່ງນັ້ນທ່ານສາມາດ import package ຈາກ Server Component ແລະ render region ໃນ layout; component ຈະ hydrate ຢູ່ client.

ໃນ Server Component ໃຫ້ໃຊ້ຊື່ແບບຮາບ (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): Server Component ບໍ່ສາມາດເຂົ້າເຖິງ property ຂອງ client module ດ້ວຍຈຸດໄດ້, ດັ່ງນັ້ນ `<Alert.Root>` ຈະເຮັດໃຫ້ build ລົ້ມເຫຼວດ້ວຍ "Element type is invalid". ຮູບແບບມີຈຸດ `Alert.*`, `Banner.*` ແລະ `Toast.*` ໃຊ້ໄດ້ໃນ Client Component.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

ການເອີ້ນ `toast()` ລະຫວ່າງ server rendering ຈະຖືກຂ້າມສຳລັບ store ທົ່ວໜ້າ, ພ້ອມຄຳເຕືອນຄັ້ງດຽວ. ໃຫ້ເອີ້ນມັນຈາກ effect ຫຼື event handler ແທນ, ຫຼື ສົ່ງ store ທີ່ສ້າງສະເພາະສຳລັບແຕ່ລະ request.

## Styling hooks

| Part | Attributes |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

ຕາຕະລາງເຕັມຢູ່ໃນ [ພາບລວມຫຼັກ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md#styling). Toast ທີ່ມີ timer ເປີດເຜີຍເວລາທີ່ເຫຼືອໃນສ່ວນ progress; CSS ນີ້ແຕ້ມມັນ:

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

[Notice ສຳລັບ React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
