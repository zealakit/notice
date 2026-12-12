# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitive Toast, Alert ແລະ Banner ແບບ headless ທີ່ຮອງຮັບ accessibility ສຳລັບ Vanilla TypeScript, React, Vue ແລະ Svelte. Notice ຈັດການ state, timer, focus ແລະ ການປະກາດ; ທ່ານຄວບຄຸມທຸກພິກເຊວ.

- **Core (`@zealakit/notice`)** — kernel ສາທາລະນະທີ່ບໍ່ຂຶ້ນກັບ framework ສຳລັບ store, timer, announcer ແລະ prop getter ທີ່ໃຊ້ຮ່ວມກັນລະຫວ່າງ adapter.
- **Adapter** — controller ຂອງ Vanilla, compound component ຂອງ React, component ແບບ render-function ຂອງ Vue ແລະ part ຂອງ Svelte 5.
- **ປອດໄພສຳລັບ screen reader** — announcer ລະດັບໜ້າດຽວ; warning ແລະ error ຈະຖືກປະກາດແບບ assertive.
- **ປອດໄພສຳລັບ SSR** — ການ import package ບໍ່ແຕະຕ້ອງ browser global ແລະ server snapshot ຈະວ່າງສະເໝີ.

> **Note**
> Notice ແມ່ນຊຸດ primitive ການແຈ້ງເຕືອນແບບ headless ທີ່ເນັ້ນສະເພາະ: Toast, Alert ແລະ Banner. ມັນບໍ່ມີ CSS ແລະ ບໍ່ render markup ທີ່ມີ style; ທຸກສ່ວນເປີດເຜີຍ attribute `data-*` ແລະ ຕົວປ່ຽນ CSS ເພື່ອໃຫ້ທ່ານກຳນົດ style ເອງ. Snackbar ທີ່ມີຄິວຂ້າມແທັບ, ການແຈ້ງເຕືອນ push/OS ແລະ notification center ຍັງບໍ່ທັນໄດ້ພັດທະນາ.

## Packages

| Package | Framework/Runtime | ເອກະສານ |
| --- | --- | --- |
| `@zealakit/notice` | Core ແບບ headless (ບໍ່ຂຶ້ນກັບ framework) | [ພາບລວມ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [ພາບລວມ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) |
| `@zealakit/notice-react` | React 18 / 19 | [ພາບລວມ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [ພາບລວມ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [ພາບລວມ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) |

ຕິດຕັ້ງ `@zealakit/notice`, `@zealakit/ui-engine` ແລະ adapter ໜຶ່ງຕົວສຳລັບ framework ຂອງທ່ານ (ຕົວຢ່າງ `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), ຫຼື ຕິດຕັ້ງ `@zealakit/notice` ແລະ `@zealakit/ui-engine` ໂດຍກົງສຳລັບການໃຊ້ງານແບບ headless (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` ທີ່ບໍ່ຕ້ອງໃຊ້ provider** — ເອີ້ນ `toast.success("Saved")` ຈາກ event handler, module ຫຼື API interceptor. `toast` ຂອງທຸກ adapter ຈະຂຽນລົງ store ດຽວກັນທົ່ວໜ້າ.
- **ໜຶ່ງ `ToastRegion` ຕໍ່ໜຶ່ງ store** — landmark ທີ່ມີປ້າຍຊື່ພ້ອມປຸ່ມລັດ F8, ການຈັດການ focus ແລະ ການຢຸດຊົ່ວຄາວເມື່ອ hover ຫຼື focus.
- **ຄິວແຍກຕ່າງຫາກເມື່ອຕ້ອງການ** — `createToastStore({ limit, overflow, duration, maxQueue })` ພ້ອມ region ທີສອງສຳລັບ toast ພາຍໃນ widget ຫຼື modal.
- **Compound parts** — `Toast.*`, `Alert.*` ແລະ `Banner.*` ທີ່ຮອງຮັບການສະແດງຜົນທັງແບບ controlled ແລະ uncontrolled.
- **ສັນຍາ styling, ບໍ່ແມ່ນ style** — hook ສະຖານະ `data-*` ແລະ ຕົວປ່ຽນ `--notice-*`; ບໍ່ມີ class ແລະ ບໍ່ມີ CSS.
- **Accessible ໂດຍຄ່າເລີ່ມຕົ້ນ** — ການປະກາດແບບ polite ແລະ assertive, ກົດ Escape ເພື່ອປິດ, ທ່າທາງ swipe ແລະ ຮອງຮັບ reduced motion.
- **ປອດໄພສຳລັບ SSR** — server snapshot ທີ່ຄົງທີ່ ແລະ ບໍ່ເຂົ້າເຖິງ browser global ໃນເວລາ import.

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

Notice ບໍ່ມີ CSS ມາພ້ອມ. ຈັດ style ແຕ່ລະສ່ວນດ້ວຍ attribute ແລະ ຕົວປ່ຽນດ້ານລຸ່ມ. `data-state="closed"` ຈະມີຢູ່ໃນລະຫວ່າງທີ່ exit ກຳລັງເຮັດວຽກ, ດັ່ງນັ້ນໃຫ້ໃສ່ transition ຂາອອກໃນ CSS keyframes ຫຼື ເປີດໃຊ້ animation ທີ່ມີໃນຕົວ.

### Attributes

| Attribute | ຄ່າ | ໃສ່ໃນ | ຈຸດປະສົງ |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | ຕົວຫຸ້ມ region | ໝາຍ landmark ຂອງ toast. |
| `data-notice-list` | `""` | ລາຍການຂອງ region | `<ol>` ທີ່ວາງຊ້ອນ toast. |
| `data-notice-toast` | `""` | Toast root | ໝາຍ toast ໜຶ່ງອັນ. |
| `data-notice-alert` | `""` | Alert root | ໝາຍ alert ໜຶ່ງອັນ. |
| `data-notice-banner` | `""` | Banner root | ໝາຍ banner ໜຶ່ງອັນ. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | ສ່ວນຍ່ອຍ | ລະບຸສ່ວນທີ່ອົງປະກອບ render. |
| `data-state` | `open`, `closed` | Root ແລະ ສ່ວນຍ່ອຍ | ເປັນ `closed` ໃນລະຫວ່າງ exit. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Root ແລະ ສ່ວນຍ່ອຍ | ຄວາມໝາຍທາງ semantic. |
| `data-paused` | ມີ / ບໍ່ມີ | Region, toast root, progress, root ທີ່ມີ timer | ມີແຫຼ່ງຢຸດຊົ່ວຄາວເປີດໃຊ້ງານຢູ່. |
| `data-timer` | `running`, `paused`, `none` | Progress | ສະຖານະ timer ປິດອັດຕະໂນມັດ. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast root | ໄລຍະຂອງທ່າທາງ; ບໍ່ມີເມື່ອຢູ່ຊື່ໆ. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast root, region | ທິດທາງ swipe ທີ່ຕັ້ງຄ່າໄວ້. |
| `data-index` | `0` … `n` | Toast root | ລຳດັບການຊ້ອນ; `0` ແມ່ນອັນໃໝ່ສຸດ. |
| `data-front` | ມີ / ບໍ່ມີ | Toast root | toast ທີ່ສະແດງອັນໃໝ່ສຸດ. |
| `data-expanded` | ມີ / ບໍ່ມີ | Region, toast root | region ກຳລັງຖືກ hover, focus ຫຼື ບັງຄັບເປີດ. |
| `data-position` | `top-left` … `bottom-right` | Region | ຕຳແໜ່ງທີ່ຕັ້ງຄ່າໄວ້ ສຳລັບ CSS ຂອງທ່ານ. |
| `data-empty` | ມີ / ບໍ່ມີ | Region | ບໍ່ມີ toast ທີ່ເປີດ ຫຼື ກຳລັງປິດ. |
| `data-dismissible` | ມີ / ບໍ່ມີ | Toast root, dismissible root | ມີການລົງທະບຽນສ່ວນ Close ແລ້ວ. |

### CSS variables

| ຕົວປ່ຽນ | ໃສ່ໃນ | ຄ່າ |
| --- | --- | --- |
| `--notice-index` | Toast root | ຄ່າດຽວກັນກັບ `data-index`. |
| `--notice-count` | Region, toast root | ຈຳນວນ toast ທີ່ກຳລັງສະແດງ. |
| `--notice-height` | Toast root | ຄວາມສູງທີ່ວັດແທກໄດ້ ເປັນ px. |
| `--notice-offset` | Toast root | ຜົນບວກຄວາມສູງ ແລະ ໄລຍະຫ່າງຂອງ toast ທີ່ໃໝ່ກວ່າ ເປັນ px. |
| `--notice-front-height` | Region | ຄວາມສູງຂອງ toast ໃໝ່ສຸດ ເປັນ px. |
| `--notice-swipe-x` | Toast root | ໄລຍະລາກຕາມແນວນອນແບບສົດ ເປັນ px. |
| `--notice-swipe-y` | Toast root | ໄລຍະລາກຕາມແນວຕັ້ງແບບສົດ ເປັນ px. |
| `--notice-duration` | Progress, root ທີ່ມີ timer | ເວລາປິດອັດຕະໂນມັດທັງໝົດ ເປັນ ms. |
| `--notice-remaining` | Progress, root ທີ່ມີ timer | ເວລາທີ່ເຫຼືອໃນການປ່ຽນ state ຄັ້ງຫຼ້າສຸດ ເປັນ ms. |
| `--notice-progress` | Progress | `remaining / duration` ໃນການປ່ຽນ state ຄັ້ງຫຼ້າສຸດ, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark ແລະ hotkey.** Region ແມ່ນ `section` ທີ່ມີຊື່; F8 ຈະຍ້າຍ focus ໄປຍັງລາຍການ toast. ໃຊ້ຕົວເລືອກ `hotkey` ເພື່ອປ່ຽນ ຫຼື ສົ່ງ `[]` ເພື່ອລຶບອອກ.
- **ການປະກາດ.** ເນື້ອຫາ toast ຈະຖືກອ່ານຜ່ານ live region ລະດັບໜ້າສອງອັນຈາກ `@zealakit/ui-engine` (ສ້າງເມື່ອຕ້ອງໃຊ້): `polite` ສຳລັບ neutral, info, success ແລະ loading; `assertive` ສຳລັບ warning ແລະ error. ຕົວ toast ເອງບໍ່ໃຊ້ `aria-live` ເພາະການແຊກເຂົ້າ live region ແບບໄດນາມິກບໍ່ໝັ້ນຄົງໃນ screen reader ຫຼາຍຕົວ.
- **Focus.** Toast root ຢູ່ໃນລຳດັບ tab. Escape ຈະປິດ toast ທີ່ກຳລັງ focus ແລະ ຍ້າຍ focus ໄປຍັງ toast ຖັດໄປ, ຈາກນັ້ນ toast ກ່ອນໜ້າ, ແລ້ວຈຶ່ງໄປທີ່ລາຍການ. ຈະບໍ່ມີການແຍ່ງ focus ເມື່ອ toast ປາກົດ.
- **ການຢຸດຊົ່ວຄາວ.** ການ hover, focus, ເຊື່ອງ document ຫຼື ໜ້າຕ່າງເສຍ focus ຈະຢຸດ timer ທັງໝົດໃນ store ຊົ່ວຄາວ. ການ swipe ຈະຢຸດ timer ຈົນກວ່າຈະປ່ອຍມື.
- **ການເຄື່ອນໄຫວ.** ກຳນົດ `animation` ເພື່ອເປີດໃຊ້ fade-and-slide ໃນຕົວ ຫຼື ຈັດ style `data-state="closed"` ດ້ວຍຕົວທ່ານເອງ. ດ້ວຍ `prefers-reduced-motion: reduce`, animation ໃນຕົວຈະຖືກຂ້າມ. ການລໍຖ້າ exit ຖືກຈຳກັດໄວ້ທີ່ 10 ວິນາທີ.

### Toasts and modal dialogs

Modal dialog ຈາກ `@zealakit/overlay-*` ເຮັດໃຫ້ສ່ວນທີ່ເຫຼືອຂອງໜ້າເປັນ inert, ແລະ ບໍລິເວນ toast ກໍຢູ່ໃນໜ້ານັ້ນ. ມີສອງກົດທີ່ຕາມມາ ແລະ ທັງສອງໄດ້ຜ່ານການທົດສອບກັບ overlay release candidate ແລ້ວ:

- **Toast ທີ່ເກີດຂຶ້ນໃນຂະນະທີ່ modal ເປີດຢູ່ຍັງຄົງຖືກປະກາດ.** ຂັ້ນຕອນ inert ຂອງ overlay ຕັ້ງໃຈຂ້າມອົງປະກອບ `aria-live`, ດັ່ງນັ້ນ live region ຂອງ engine ຈຶ່ງຢູ່ນອກ inert subtree ແລະ ຂໍ້ຄວາມຍັງຖືກອ່ານ (X21).
- **ບໍ່ສາມາດເຂົ້າເຖິງບໍລິເວນ toast ໄດ້ໃນຂະນະທີ່ modal ເປີດຢູ່.** ມັນເປັນ inert, ດັ່ງນັ້ນ Tab ແລະ F8 ຈຶ່ງບໍ່ສາມາດນຳ focus ເຂົ້າໄປຂ້າງໃນໄດ້; ຫຼັງຈາກ modal ປິດ, F8 ຈະກັບມາເຮັດວຽກອີກ (X22, engine E17). Toast ທີ່ປາກົດໃນລະຫວ່າງ modal ຍັງຄົງຢູ່ຫຼັງຈາກປິດ ຕາມ timer ຂອງມັນເອງ.

ຖ້າທ່ານຕ້ອງການໃຫ້ toast ຍັງສາມາດເຂົ້າເຖິງໄດ້ໃນລະຫວ່າງ modal, ໃຫ້ render region **ພາຍໃນ** ຕົ້ນໄມ້ເນື້ອຫາຂອງ modal (engine E17) ແທນທີ່ຈະວາງໄວ້ຂ້າງໆ.

## Agent Skills

- [Notice ສຳລັບ Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice ສຳລັບ React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice ສຳລັບ Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice ສຳລັບ Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
