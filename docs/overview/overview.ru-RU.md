# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless, доступные примитивы Toast, Alert и Banner для Vanilla TypeScript, React, Vue и Svelte. Notice управляет состоянием, таймерами, фокусом и объявлениями; вы управляете каждым пикселем.

- **Core (`@zealakit/notice`)** — публичное, независимое от фреймворка ядро со store, таймерами, announcer и prop-getter'ами, общее для всех адаптеров.
- **Адаптеры** — контроллеры Vanilla, составные компоненты React, компоненты с render-функциями Vue и части Svelte 5.
- **Безопасно для screen reader** — один announcer на уровне страницы; warning и error объявляются assertive.
- **SSR-безопасность** — импорт пакета никогда не обращается к глобальным объектам браузера, а серверный snapshot всегда пуст.

> **Note**
> Notice — это сфокусированный набор headless-примитивов уведомлений: Toast, Alert и Banner. Он не содержит CSS и не рендерит стилизованную разметку; каждая часть предоставляет атрибуты `data-*` и CSS-переменные для вашей стилизации. Snackbar с очередями между вкладками, push/OS-уведомления и центры уведомлений не реализованы.

## Packages

| Пакет | Фреймворк/Среда | Документация |
| --- | --- | --- |
| `@zealakit/notice` | Headless-ядро (не зависит от фреймворка) | [Обзор](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.ru-RU.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Обзор](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Обзор](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Обзор](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Обзор](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) |

Установите `@zealakit/notice`, `@zealakit/ui-engine` и один адаптер для вашего фреймворка (например, `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), либо установите `@zealakit/notice` и `@zealakit/ui-engine` напрямую для headless-использования (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` без провайдера** — вызывайте `toast.success("Saved")` из обработчика события, модуля или API-перехватчика. `toast` каждого адаптера пишет в один store на всю страницу.
- **Один `ToastRegion` на store** — именованный landmark с горячей клавишей F8, управлением фокусом и паузой при наведении или фокусе.
- **Изолированные очереди при необходимости** — `createToastStore({ limit, overflow, duration, maxQueue })` плюс второй region для toast внутри виджетов или модальных окон.
- **Составные части** — `Toast.*`, `Alert.*` и `Banner.*` с управляемой и неуправляемой видимостью.
- **Контракт стилизации вместо стилей** — хуки состояния `data-*` и переменные `--notice-*`; без классов и без CSS.
- **Доступность по умолчанию** — polite и assertive объявления, Escape для закрытия, жесты свайпа и поддержка reduced motion.
- **SSR-безопасность** — стабильные серверные snapshot'ы и отсутствие обращений к глобальным объектам браузера при импорте.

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

Notice не поставляет CSS. Стилизуйте части с помощью атрибутов и переменных ниже. `data-state="closed"` присутствует во время анимации выхода, поэтому задавайте переходы выхода в CSS keyframes или включите встроенную анимацию.

### Attributes

| Атрибут | Значения | Где ставится | Назначение |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Обёртка region | Отмечает landmark списка toast. |
| `data-notice-list` | `""` | Список region | `<ol>`, в котором складываются toast. |
| `data-notice-toast` | `""` | Корень toast | Отмечает один toast. |
| `data-notice-alert` | `""` | Корень alert | Отмечает один alert. |
| `data-notice-banner` | `""` | Корень banner | Отмечает один banner. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Дочерние части | Определяет часть, которую рендерит элемент. |
| `data-state` | `open`, `closed` | Корни и части | `closed` во время выхода. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Корни и части | Семантический intent. |
| `data-paused` | есть / нет | Region, корень toast, progress, корень с таймером | Активен источник паузы. |
| `data-timer` | `running`, `paused`, `none` | Progress | Состояние таймера автозакрытия. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Корень toast | Фаза жеста; отсутствует в покое. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Корень toast, region | Настроенное направление свайпа. |
| `data-index` | `0` … `n` | Корень toast | Порядок стека; `0` — самый новый. |
| `data-front` | есть / нет | Корень toast | Самый новый видимый toast. |
| `data-expanded` | есть / нет | Region, корень toast | На region наведён курсор, фокус или он принудительно раскрыт. |
| `data-position` | `top-left` … `bottom-right` | Region | Настроенная позиция для вашего CSS. |
| `data-empty` | есть / нет | Region | Нет открытых или закрывающихся toast. |
| `data-dismissible` | есть / нет | Корень toast, корень dismissible | Зарегистрирована часть Close. |

### CSS variables

| Переменная | Где ставится | Значение |
| --- | --- | --- |
| `--notice-index` | Корень toast | То же значение, что `data-index`. |
| `--notice-count` | Region, корень toast | Количество видимых toast. |
| `--notice-height` | Корень toast | Измеренная высота в px. |
| `--notice-offset` | Корень toast | Сумма высот более новых toast и отступов в px. |
| `--notice-front-height` | Region | Высота самого нового toast в px. |
| `--notice-swipe-x` | Корень toast | Текущее смещение горизонтального свайпа в px. |
| `--notice-swipe-y` | Корень toast | Текущее смещение вертикального свайпа в px. |
| `--notice-duration` | Progress, корни с таймером | Общее время автозакрытия в ms. |
| `--notice-remaining` | Progress, корни с таймером | Оставшееся время на момент последнего изменения состояния в ms. |
| `--notice-progress` | Progress | `remaining / duration` на момент последнего изменения состояния, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark и горячая клавиша.** Region — это именованный `section`; F8 переносит фокус на список toast. Используйте опцию `hotkey`, чтобы изменить клавишу, или передайте `[]`, чтобы убрать её.
- **Объявления.** Содержимое toast читается через два live-region уровня страницы из `@zealakit/ui-engine` (создаются лениво): `polite` для neutral, info, success и loading; `assertive` для warning и error. Сами toast никогда не используют `aria-live`, так как динамическая вставка в live-region ненадёжна в разных screen reader'ах.
- **Фокус.** Корни toast находятся в порядке Tab. Escape закрывает сфокусированный toast и переносит фокус на следующий toast, затем на предыдущий, затем на список. Фокус никогда не перехватывается при появлении toast.
- **Пауза.** Наведение курсора, фокус, скрытие документа или потеря фокуса окном ставят на паузу все таймеры в store. Свайп ставит таймер на паузу до отпускания.
- **Движение.** Задайте `animation`, чтобы включить встроенный fade-and-slide, или стилизуйте `data-state="closed"` самостоятельно. При `prefers-reduced-motion: reduce` встроенная анимация пропускается. Ожидание выхода ограничено 10 секундами.

### Toasts and modal dialogs

Модальный диалог из `@zealakit/overlay-*` делает остальную часть страницы inert, и область toast является частью этой страницы. Из этого следуют два правила, оба проверены на release candidate overlay:

- **Toast, показанный при открытом модальном окне, всё равно объявляется.** Проход inert в overlay намеренно пропускает элементы `aria-live`, поэтому live-region движка остаётся вне inert-поддерева и сообщение зачитывается (X21).
- **Область toast недостижима, пока открыто модальное окно.** Она inert, поэтому Tab и F8 не могут поместить фокус внутрь; после закрытия модального окна F8 снова работает (X22, engine E17). Toast'ы, появившиеся во время модального окна, остаются там и после закрытия в соответствии со своими таймерами.

Если нужно, чтобы toast'ы оставались доступными во время модального окна, рендерите область **внутри** дерева содержимого модального окна (engine E17), а не рядом с ним.

## Agent Skills

- [Notice для Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice для React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice для Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice для Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
