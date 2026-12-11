# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless-примитивы Toast, Alert и Banner для чистого TypeScript и JavaScript. Предоставляют явные контроллеры с prop getter'ами, управляемый режим, который сам строит разметку, и тот же императивный API `toast()`, что и адаптеры фреймворков. Визуальная стилизация остаётся за вами.

Стилизуйте каждую часть с помощью атрибутов `data-*` и переменных `--notice-*` из [корневых таблиц стилизации](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md#styling). Notice не поставляет CSS. Когда встроенная анимация отключена, анимация выхода должна быть на CSS: контроллер ждёт её завершения (до 10 секунд) перед удалением toast.

> **Note**
> Notice — это сфокусированный набор headless-примитивов уведомлений: Toast, Alert и Banner. Он не содержит CSS и не рендерит стилизованную разметку; каждая часть предоставляет атрибуты `data-*` и CSS-переменные для вашей стилизации. Snackbar с очередями между вкладками, push/OS-уведомления и центры уведомлений не реализованы.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer-зависимости: `@zealakit/notice` и `@zealakit/ui-engine`. Только ESM.

## Public API

| Экспорт | Назначение |
| --- | --- |
| `createToastRegion(options?)` | Создаёт контроллер области toast. Без `container` возвращает prop getter'ы; с `container` также строит и обновляет разметку. |
| `createAlert(options?)` | Создаёт контроллер alert, опционально привязанный к существующим элементам. |
| `createBanner(options?)` | Создаёт контроллер banner, опционально привязанный к существующим элементам. |
| `applyProps(element, props)` | Применяет словарь пропсов Core к элементу; возвращает функцию очистки для восстановления. |
| `toast(message, options?)` | Императивный API поверх общего store страницы; также `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | Изолированная очередь для виджета, модального окна или теста. |
| `getDefaultToastStore()` | Общий store страницы, куда пишет каждый вызов `toast()`. |
| `announce(message, options?)` | Отправляет текст screen reader'ам без рендеринга разметки. |

### `createToastRegion` options

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | общий store | Очередь, которую рендерит эта область. |
| `label` | `string` | `"Notifications"` | Доступное имя; метка горячей клавиши добавляется в конец. |
| `hotkey` | `readonly string[]` | `["F8"]` | Значения `KeyboardEvent.code` и имена модификаторов, которые должны быть нажаты одновременно. Пустой массив отключает горячую клавишу. |
| `position` | `ToastPosition` | `"bottom-right"` | Отражается в `data-position` для вашего CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Направление свайпа, закрывающее toast. |
| `swipeThreshold` | `number` | `50` | Количество пикселей свайпа для закрытия. |
| `pauseOnHover` | `boolean` | `true` | Ставить на паузу все таймеры при наведении на область. |
| `pauseOnFocus` | `boolean` | `true` | Ставить на паузу, пока фокус внутри области. |
| `pauseWhenHidden` | `boolean` | `true` | Ставить на паузу при скрытии документа или потере фокуса окном. |
| `expanded` | `boolean` | `undefined` | Принудительно задаёт раскрытое состояние вместо отслеживания hover и focus. |
| `gap` | `number` | `8` | Отступ в px для `--notice-offset`. |
| `animation` | `AnimationSetting` | отключено | Включает встроенный fade-and-slide для входа и выхода. |
| `container` | `HTMLElement` | — | Управляемый режим: создаёт region и список внутри этого элемента. |
| `render` | `(toast, parts) => HTMLElement` | встроенный рендерер | Управляемый режим: строит один toast. |
| `update` | `(toast, element, parts) => void` | перерисовка при изменении содержимого | Управляемый режим: обновляет существующий элемент toast. |

`ToastContent` — это `string | Node`. Без `container` контроллер не трогает DOM, пока вы не примените его пропсы. С `container` он создаёт `<section>` и `<ol>`, связывает toast по id и удаляет элемент только после завершения выхода в Core.

### `createAlert` / `createBanner` options

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Привязать эти элементы (`root`, `title`, `description`, `action`, `close`, `progress`) вместо использования prop getter'ов. |
| `open` | `boolean` | — | Управляемая видимость; передавайте новое значение через `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Начальная видимость в неуправляемом режиме. |
| `onOpenChange` | `(open, reason) => void` | — | Вызывается при каждом изменении видимости. |
| `intent` | `NoticeIntent` | `"neutral"` | Задаёт `data-intent` и politeness по умолчанию. |
| `politeness` | `NoticePoliteness` | из intent | Срочность объявления. |
| `duration` | `number` | — | Автозакрытие в ms; опустите, чтобы оставить открытым. |
| `pauseOnHover` | `boolean` | `true` | Ставить таймер автозакрытия на паузу при наведении. |
| `pauseOnFocus` | `boolean` | `true` | Ставить таймер на паузу, пока фокус внутри. |
| `pauseWhenHidden` | `boolean` | `true` | Ставить на паузу при скрытии документа или потере фокуса окном. |
| `animation` | `AnimationSetting` | отключено | Включает встроенный fade для входа и выхода. |
| `id` | `string` | id элемента или сгенерированный | Корневой id для ARIA-связей. |
| `closeLabel` | `string` | `"Dismiss"` | Доступное имя кнопки закрытия. |
| `label` | `string` | — | Только Banner: доступное имя до регистрации Title. |
| `announce` | `boolean` | `true` | Только Banner: объявлять при открытии после монтирования. |

Оба контроллера возвращают контроллер Core плюс `isOpen()` и `destroy()`. Без `elements` вы получаете `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` и `getProgressProps()`.

## Markup

Встроенный рендерер создаёт следующую разметку без классов и стилей:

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

Атрибуты меняются в зависимости от состояния: `data-paused` при паузе таймера, `data-expanded` при открытии области, `data-swipe` во время жеста и `data-state="closed"` во время выхода. Корни toast предоставляют `--notice-index`, `--notice-height` и `--notice-offset` для стекинга.

## Usage

`createToastRegion` возвращает контроллер Core плюс `getToasts()` и идемпотентный `destroy()`. Без `container` применяйте геттеры области, списка и частей к вашим элементам, как во втором примере.

Управляемый режим создаёт и обновляет область за вас:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Режим prop-getter работает с вашими элементами. `applyProps` сравнивает атрибуты и слушатели, а его функция очистки восстанавливает прежнее состояние:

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

`destroy()` идемпотентен. Он отключает store, удаляет слушатели документа, восстанавливает каждый привязанный элемент и удаляет элементы, созданные управляемым режимом. После `destroy()` геттеры области возвращают пустые пропсы.

В режиме prop-getter сохраняйте каждую функцию очистки `applyProps` и вызывайте её перед удалением элемента. Для привязанных alert и banner `destroy()` возвращает элементы к атрибутам до привязки; он никогда их не удаляет.

Создание области без `container` не обращается к DOM, поэтому безопасно при SSR. `toast()` на сервере игнорируется для общего store страницы с однократным предупреждением.

## Styling hooks

| Часть | Атрибуты |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

Полные таблицы находятся в [корневом обзоре](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md#styling). Toast с таймером передаёт оставшееся время в часть progress; этот CSS отрисовывает его:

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

[Notice для Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
