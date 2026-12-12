# @zealakit/notice

[English](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Kernel ສາທາລະນະທີ່ບໍ່ຂຶ້ນກັບ framework ເຊິ່ງຢູ່ເບື້ອງຫຼັງ `@zealakit/notice-vanilla`, `@zealakit/notice-react`, `@zealakit/notice-vue` ແລະ `@zealakit/notice-svelte`. ມັນບໍ່ມີ runtime dependency, ມີ peer dependency ເປັນ `@zealakit/ui-engine`, ບໍ່ import framework ໃດໆ ແລະ ບໍ່ມີ CSS.

Core ເປັນເຈົ້າຂອງທຸກພຶດຕິກຳທີ່ບໍ່ແມ່ນ lifecycle ຂອງ framework: toast store, timer, ແຫຼ່ງຢຸດຊົ່ວຄາວ, imperative API, announcer, controller ຂອງ region ແລະ dismissible, ຄຳສັບ `data-*` ແລະ ຕົວແລ່ນ animation. Adapter ຈະແປ dictionary ຂອງ prop ທີ່ Core ສົ່ງຄືນໃຫ້ເປັນຮູບແບບການ render ຂອງ framework ນັ້ນໆ.

> **Note**
> Notice ແມ່ນຊຸດ primitive ການແຈ້ງເຕືອນແບບ headless ທີ່ເນັ້ນສະເພາະ: Toast, Alert ແລະ Banner. ມັນບໍ່ມີ CSS ແລະ ບໍ່ render markup ທີ່ມີ style; ທຸກສ່ວນເປີດເຜີຍ attribute `data-*` ແລະ ຕົວປ່ຽນ CSS ເພື່ອໃຫ້ທ່ານກຳນົດ style ເອງ. Snackbar ທີ່ມີຄິວຂ້າມແທັບ, ການແຈ້ງເຕືອນ push/OS ແລະ notification center ຍັງບໍ່ທັນໄດ້ພັດທະນາ.

## Install

```bash
pnpm add @zealakit/notice @zealakit/ui-engine
```

## Modules

| ໂຟນເດີ | ຮັບຜິດຊອບ |
| --- | --- |
| `types/` | ສັນຍາສາທາລະນະ: intent, toast record, ຕົວເລືອກ store/region/dismissible, `ElementProps`, ປະເພດ animation. |
| `store/` | `createToastStore`: record, ຄິວຮັບເຂົ້າ, snapshot, ການຕິດຕາມ, ຊຸດຢຸດຊົ່ວຄາວ, timing ແລະ store ເລີ່ມຕົ້ນທົ່ວໜ້າ. |
| `timer/` | `createTimer` ແລະ ຊຸດແຫຼ່ງຢຸດຊົ່ວຄາວທີ່ໃຊ້ໂດຍ store ແລະ controller ຂອງ dismissible. |
| `api/` | `createToastApi`: ທາງລັດ `toast()`, `toast.promise`, `update` ແລະ `dismiss`. |
| `props/` | ການລວມ `ElementProps` (`mergeProps`) ແລະ ຮູບແບບ prop getter. |
| `region/` | Region controller: landmark, hotkey, focus, ການເຊື່ອມຕໍ່ pause, ການວັດແທກ, ການປະກາດ ແລະ ການອອກ. |
| `presence/` | `waitForExit` ແລະ `EXIT_TIMEOUT` (10 ວິນາທີ). |
| `toast/` | Toast part getter: ARIA id, ການເຊື່ອມຕໍ່ swipe, Close, Action ແລະ Progress. |
| `gesture/` | ຕົວຕິດຕາມ swipe ສຳລັບ toast root. |
| `announce/` | Announcer ລະດັບໜ້າ: live region ຖາວອນສອງອັນທີ່ເຊື່ອງໄວ້ທາງສາຍຕາ. |
| `animation/` | ການປັບມາດຕະຖານ animation ແລະ ຕົວແລ່ນ fade-and-slide ໃນຕົວ. |
| `dismissible/` | Controller ຂອງ Alert ແລະ Banner ພ້ອມ part getter. |
| `attributes/` | ຄຳສັບ `data-*` ແລະ `--notice-*` ພ້ອມຕົວຈັດຮູບແບບຄ່າ. |
| `utils/` | Global state, DOM guard, id, ຄຳເຕືອນ ແລະ emitter ພາຍໃນ. |

## Public exports

```ts
// Runtime
createToastStore, getDefaultToastStore, createToastApi, announce,
createRegionController, createDismissibleController, mergeProps,
normalizeAnimationConfig, runNoticeAnimation, EXIT_TIMEOUT,
getGlobalState, createId, isBrowser, ownerDocument, ownerWindow, contains,
nextFrame, warnOnce, assertIntent, resolvePoliteness, boolAttr, px, ms, ratio,
ATTR_*, VAR_*, NOTICE_INTENTS, DEFAULT_INTENT, DEFAULT_TOAST_LIMIT,
DEFAULT_TOAST_DURATION, DEFAULT_ANIMATION_DURATION, DEFAULT_ANIMATION_DELAY,
DEFAULT_ANIMATION_EASING
```

```ts
// Types
NoticeIntent, NoticePoliteness, NoticePart, ToastId, ToastDismissReason,
ToastState, ToastAction, ToastOptions, ToastUpdate, ToastRecord, ToastStore,
ToastStoreOptions, ToastStoreSnapshot, PauseSource, ToastFn, ToastPromiseState,
ToastPromiseStates, ToastPromiseResult, ToastPosition, SwipeDirection,
ToastRegionOptions, ToastRegionController, ToastRegionState, ToastLayout,
RegionDeps, DismissibleKind, DismissibleChangeReason, DismissibleOptions,
DismissibleController, DismissibleState, DismissibleDeps, ElementEventMap,
ElementProps, AnimationTimingFunction, AnimationEasing, AnimationConfig,
AnimationSetting, ResolvedAnimationConfig, SlideFrom, AnnounceOptions
```

## License

MIT © Zealakit
