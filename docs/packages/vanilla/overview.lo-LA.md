# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitive Toast, Alert ແລະ Banner ແບບ headless ສຳລັບ TypeScript ແລະ JavaScript ທຳມະດາ. ສະໜອງ controller ທີ່ຊັດເຈນເຊິ່ງສົ່ງຄືນ prop getter, ໂໝດ managed ທີ່ສ້າງ markup ໃຫ້ທ່ານ, ແລະ imperative `toast()` API ອັນດຽວກັນກັບ framework adapter. ທ່ານເປັນຜູ້ກຳນົດ style ທາງສາຍຕາເອງ.

ຈັດ style ທຸກສ່ວນດ້ວຍ attribute `data-*` ແລະ ຕົວປ່ຽນ `--notice-*` ໃນ [ຕາຕະລາງ styling ຫຼັກ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md#styling). Notice ບໍ່ມີ CSS ມາພ້ອມ. ເມື່ອປິດ animation ໃນຕົວ, animation ຂາອອກຂອງທ່ານຕ້ອງເປັນ CSS: controller ຈະລໍຖ້າມັນ (ສູງສຸດ 10 ວິນາທີ) ກ່ອນລຶບ toast ອອກ.

> **Note**
> Notice ແມ່ນຊຸດ primitive ການແຈ້ງເຕືອນແບບ headless ທີ່ເນັ້ນສະເພາະ: Toast, Alert ແລະ Banner. ມັນບໍ່ມີ CSS ແລະ ບໍ່ render markup ທີ່ມີ style; ທຸກສ່ວນເປີດເຜີຍ attribute `data-*` ແລະ ຕົວປ່ຽນ CSS ເພື່ອໃຫ້ທ່ານກຳນົດ style ເອງ. Snackbar ທີ່ມີຄິວຂ້າມແທັບ, ການແຈ້ງເຕືອນ push/OS ແລະ notification center ຍັງບໍ່ທັນໄດ້ພັດທະນາ.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer dependencies: `@zealakit/notice` ແລະ `@zealakit/ui-engine`. ຮອງຮັບ ESM ເທົ່ານັ້ນ.

## Public API

| Export | ຈຸດປະສົງ |
| --- | --- |
| `createToastRegion(options?)` | ສ້າງ controller ຂອງ toast region. ຖ້າບໍ່ມີ `container` ຈະສົ່ງຄືນ prop getter; ຖ້າມີ `container` ຈະສ້າງ ແລະ ປັບປຸງ markup ໃຫ້ດ້ວຍ. |
| `createAlert(options?)` | ສ້າງ alert controller, ສາມາດຜູກກັບ element ທີ່ມີຢູ່ແລ້ວໄດ້. |
| `createBanner(options?)` | ສ້າງ banner controller, ສາມາດຜູກກັບ element ທີ່ມີຢູ່ແລ້ວໄດ້. |
| `applyProps(element, props)` | ນຳໃຊ້ dictionary prop ຂອງ Core ໃສ່ element; ສົ່ງຄືນ cleanup ທີ່ກູ້ຄືນສະພາບເດີມ. |
| `toast(message, options?)` | Imperative API ເທິງ default store ທົ່ວໜ້າ; ພ້ອມດ້ວຍ `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | ຄິວແຍກສຳລັບ widget, modal ຫຼື ການທົດສອບ. |
| `getDefaultToastStore()` | Store ທົ່ວໜ້າທີ່ທຸກການເອີ້ນ `toast()` ຂຽນລົງໄປ. |
| `announce(message, options?)` | ສົ່ງຂໍ້ຄວາມໄປຫາ screen reader ໂດຍບໍ່ render ຫຍັງເລີຍ. |

### `createToastRegion` options

| ຕົວເລືອກ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | store ທົ່ວໜ້າ | ຄິວທີ່ region ນີ້ render. |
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
| `container` | `HTMLElement` | — | ໂໝດ managed: ສ້າງ region ແລະ list ພາຍໃນ element ນີ້. |
| `render` | `(toast, parts) => HTMLElement` | renderer ໃນຕົວ | ໂໝດ managed: ສ້າງ toast ໜຶ່ງອັນ. |
| `update` | `(toast, element, parts) => void` | re-render ເມື່ອເນື້ອຫາປ່ຽນ | ໂໝດ managed: ປັບປຸງ toast element ທີ່ມີຢູ່. |

`ToastContent` ແມ່ນ `string | Node`. ຖ້າບໍ່ມີ `container` controller ຈະບໍ່ແຕະ DOM ຈົນກວ່າທ່ານຈະນຳໃຊ້ prop ຂອງມັນ. ຖ້າມີ `container` ມັນຈະສ້າງ `<section>` ແລະ `<ol>`, ໃສ່ key ໃຫ້ toast ຕາມ id, ແລະ ລຶບ element ອອກຫຼັງຈາກ Core ສຳເລັດ exit ເທົ່ານັ້ນ.

### `createAlert` / `createBanner` options

| ຕົວເລືອກ | ປະເພດ | ຄ່າເລີ່ມຕົ້ນ | ຄຳອະທິບາຍ |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | ຜູກ element ເຫຼົ່ານີ້ (`root`, `title`, `description`, `action`, `close`, `progress`) ແທນການໃຊ້ prop getter. |
| `open` | `boolean` | — | ການສະແດງຜົນແບບ controlled; ສົ່ງຄ່າໃໝ່ຜ່ານ `setOptions`. |
| `defaultOpen` | `boolean` | `true` | ການສະແດງຜົນເລີ່ມຕົ້ນເມື່ອ uncontrolled. |
| `onOpenChange` | `(open, reason) => void` | — | ເອີ້ນທຸກຄັ້ງທີ່ການສະແດງຜົນປ່ຽນແປງ. |
| `intent` | `NoticeIntent` | `"neutral"` | ຕັ້ງ `data-intent` ແລະ politeness ເລີ່ມຕົ້ນ. |
| `politeness` | `NoticePoliteness` | ຈາກ intent | ຄວາມຮີບດ່ວນຂອງການປະກາດ. |
| `duration` | `number` | — | ປິດອັດຕະໂນມັດເປັນ ms; ລະໄວ້ເພື່ອເປີດຄ້າງໄວ້. |
| `pauseOnHover` | `boolean` | `true` | ຢຸດ timer ປິດອັດຕະໂນມັດຊົ່ວຄາວເມື່ອ hover. |
| `pauseOnFocus` | `boolean` | `true` | ຢຸດ timer ຊົ່ວຄາວເມື່ອ focus ຢູ່ຂ້າງໃນ. |
| `pauseWhenHidden` | `boolean` | `true` | ຢຸດຊົ່ວຄາວເມື່ອ document ຖືກເຊື່ອງ ຫຼື ໜ້າຕ່າງເສຍ focus. |
| `animation` | `AnimationSetting` | ປິດ | ເປີດໃຊ້ fade ໃນຕົວສຳລັບ enter ແລະ exit. |
| `id` | `string` | id ຂອງ element ຫຼື ສ້າງຂຶ້ນ | Root id ທີ່ໃຊ້ສຳລັບ ARIA wiring. |
| `closeLabel` | `string` | `"Dismiss"` | ຊື່ທີ່ເຂົ້າເຖິງໄດ້ຂອງປຸ່ມປິດ. |
| `label` | `string` | — | Banner ເທົ່ານັ້ນ: ຊື່ທີ່ເຂົ້າເຖິງໄດ້ທີ່ໃຊ້ຈົນກວ່າຈະມີການລົງທະບຽນ Title. |
| `announce` | `boolean` | `true` | Banner ເທົ່ານັ້ນ: ປະກາດເມື່ອເປີດຫຼັງຈາກ mount. |

ທັງສອງ controller ສົ່ງຄືນ Core controller ພ້ອມ `isOpen()` ແລະ `destroy()`. ຖ້າບໍ່ມີ `elements` ທ່ານຈະໄດ້ `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` ແລະ `getProgressProps()`.

## Markup

Renderer ໃນຕົວສ້າງ markup ນີ້, ໂດຍບໍ່ມີ class ແລະ ບໍ່ມີ style:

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

Attribute ປ່ຽນຕາມ state: `data-paused` ເມື່ອ timer ຖືກຢຸດຊົ່ວຄາວ, `data-expanded` ເມື່ອ region ເປີດ, `data-swipe` ໃນລະຫວ່າງທ່າທາງ, ແລະ `data-state="closed"` ໃນລະຫວ່າງ exit. Toast root ເປີດເຜີຍ `--notice-index`, `--notice-height` ແລະ `--notice-offset` ສຳລັບການວາງຊ້ອນ.

## Usage

`createToastRegion` ສົ່ງຄືນ Core controller ພ້ອມ `getToasts()` ແລະ `destroy()` ທີ່ idempotent. ຖ້າບໍ່ມີ `container`, ໃຫ້ນຳໃຊ້ getter ຂອງ region, list ແລະ part ໃສ່ element ທີ່ທ່ານເປັນເຈົ້າຂອງ, ຄືກັບຕົວຢ່າງທີສອງ.

ໂໝດ managed ສ້າງ ແລະ ປັບປຸງ region ໃຫ້ທ່ານ:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

ໂໝດ prop-getter ຈັດການ element ທີ່ທ່ານເປັນເຈົ້າຂອງ. `applyProps` ປຽບທຽບ attribute ແລະ listener, ແລະ cleanup ຂອງມັນຈະກູ້ຄືນສະຖານະກ່ອນໜ້າ:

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

`destroy()` ເປັນ idempotent. ມັນຕັດການເຊື່ອມຕໍ່ store, ລຶບ document listener, ກູ້ຄືນທຸກ element ທີ່ຜູກໄວ້, ແລະ ລຶບ element ທີ່ໂໝດ managed ສ້າງຂຶ້ນ. ຫຼັງຈາກ `destroy()`, getter ຂອງ region ຈະສົ່ງຄືນ prop ວ່າງ.

ສຳລັບໂໝດ prop-getter, ໃຫ້ເກັບ cleanup ຂອງແຕ່ລະ `applyProps` ໄວ້ ແລະ ເອີ້ນໃຊ້ກ່ອນລຶບ element. ສຳລັບ alert ແລະ banner ທີ່ຜູກໄວ້, `destroy()` ຈະກູ້ຄືນ element ກັບໄປເປັນ attribute ກ່ອນການຜູກ; ມັນຈະບໍ່ລຶບພວກມັນເລີຍ.

ການສ້າງ region ໂດຍບໍ່ມີ `container` ບໍ່ແຕະ DOM, ດັ່ງນັ້ນຈຶ່ງປອດໄພໃນການສ້າງລະຫວ່າງ SSR. `toast()` ເທິງ server ຈະຖືກຂ້າມສຳລັບ store ທົ່ວໜ້າ, ພ້ອມຄຳເຕືອນຄັ້ງດຽວ.

## Styling hooks

| Part | Attributes |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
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

[Notice ສຳລັບ Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
