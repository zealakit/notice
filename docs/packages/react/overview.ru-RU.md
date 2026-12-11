# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless-примитивы Toast, Alert и Banner для React. Предоставляют составные компоненты, императивный API `toast()` поверх единого store на странице и announcer уровня страницы. Визуальная стилизация остаётся за вами.

Стилизуйте каждую часть с помощью атрибутов `data-*` и переменных `--notice-*` из [корневых таблиц стилизации](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md#styling). Notice не поставляет CSS. Когда встроенная анимация отключена, анимация выхода должна быть на CSS: адаптер ждёт её завершения (до 10 секунд) перед удалением элемента.

> **Note**
> Notice — это сфокусированный набор headless-примитивов уведомлений: Toast, Alert и Banner. Он не содержит CSS и не рендерит стилизованную разметку; каждая часть предоставляет атрибуты `data-*` и CSS-переменные для вашей стилизации. Snackbar с очередями между вкладками, push/OS-уведомления и центры уведомлений не реализованы.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer-зависимости: `@zealakit/notice`, `@zealakit/ui-engine`, `react` и `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | общий store | Очередь, которую рендерит эта область. |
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
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Рендер одного toast; ключ задаёт область. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Пропсы для внутреннего элемента списка. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | Пробрасываются в `<section>` области; `ref` указывает на него. |

Смонтируйте область один раз, ближе к корню приложения. Она рендерит именованный `<section>` с `<ol>` внутри и остаётся смонтированной, пока пуста, чтобы landmark и горячая клавиша существовали до первого toast.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Рендерер по умолчанию показывает title, description, action и кнопку закрытия `×`, каждый элемент только если он есть в записи. Передайте `children`, чтобы рендерить свой toast.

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

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **обязательно** | Содержимое заголовка. |
| `id` | `string` | сгенерированный | Повторно используйте id, чтобы обновить существующий toast вместо создания нового. |
| `intent` | `NoticeIntent` | `"neutral"` | Семантический intent; задаёт `data-intent`. |
| `title` | `ReactNode` | — | Альтернатива позиционному сообщению; передача обоих вызовет ошибку. |
| `description` | `ReactNode` | — | Вторичное содержимое. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` и опциональный `onClick`. |
| `duration` | `number` | по умолчанию store (5000) | Автозакрытие в ms; `Infinity` оставляет открытым. `loading` по умолчанию `Infinity`. |
| `dismissible` | `boolean` | `true` | При false Close, Escape и свайп не могут его закрыть. |
| `politeness` | `NoticePoliteness` | из intent | Срочность объявления. |
| `onDismiss` | `(toast, reason) => void` | — | Вызывается один раз, когда toast уходит или удаляется. |
| `meta` | `Record<string, unknown>` | — | Ваши данные, передаются без изменений. |

Методы-шорткаты задают intent и имеют приоритет над `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. Обычный вызов имеет intent `neutral`.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` показывает toast загрузки и переводит его в состояние success или error. Состояние — это содержимое, объект-патч или функция от результата; опустите состояние, чтобы вместо этого закрыть toast. Возвращает `{ id, result }`, где `result` повторяет исходный promise.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` возвращает `false` для неизвестного или закрывающегося toast. `toast.dismiss(id?)` закрывает один toast или все сразу. `toast.store` — это store, в который пишет API.

## createToastStore

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Максимум одновременно открытых toast; целое ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Ставить новый toast в очередь или закрывать самый старый открытый с причиной `limit`. |
| `duration` | `number` | `5000` | Автозакрытие по умолчанию для не-loading toast; `Infinity` или конечное число > 0. |
| `maxQueue` | `number` | `100` | Максимум toast в очереди при `overflow` равном `"queue"`; целое ≥ 0 или `Infinity`. |

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

Store предоставляет `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` и `destroy`. `pause()` и `resume()` по умолчанию используют источник `"manual"`.

Таймеры работают только пока к store подключена область, поэтому toast, вызванные до монтирования области, не истекут незаметно. Toast в очереди не учитываются в `limit`. Подключайте не более одной области к store: второе подключение выдаст предупреждение, так как каждый toast отрендерится дважды.

## Toast

| Часть | Элемент | Пропсы | Примечания |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` или `id`, `asChild`, пропсы li | Регистрирует toast и передаёт его частям. |
| `Toast.Title` | `div` | `asChild`, пропсы div | По умолчанию заголовок записи; без содержимого ничего не рендерит. |
| `Toast.Description` | `div` | `asChild`, пропсы div | По умолчанию описание записи. |
| `Toast.Action` | `button` | `altText`, `asChild`, пропсы button | Закрывает toast после действия, если не отменено. |
| `Toast.Close` | `button` | `label`, `asChild`, пропсы button | `label` по умолчанию `"Close notification"`. |
| `Toast.Progress` | `div` | `asChild`, пропсы div | Предоставляет таймер через атрибуты и переменные. |

`Toast.Root` выбрасывает ошибку при рендере вне `ToastRegion`. Содержимое по умолчанию применяется только когда `children` равно `undefined`; передача `null` рендерит пустую часть. Title или Description без содержимого и без children не рендерятся, поэтому `aria-labelledby` и `aria-describedby` отсутствуют. `Toast.Action` предупреждает, если `altText` пуст.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Клик по `Toast.Action` запускает собственный `onClick` части, затем `action.onClick` записи, а затем закрывает toast с причиной `"action"`. Вызовите `event.preventDefault()`, чтобы отменить закрытие.

## Alert

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Управляемая видимость; используйте вместе с `onOpenChange`. |
| `defaultOpen` | `boolean` | `true` | Начальная видимость в неуправляемом режиме. |
| `onOpenChange` | `(open, reason) => void` | — | Вызывается при каждом изменении видимости. |
| `intent` | `NoticeIntent` | `"neutral"` | Задаёт `data-intent` и politeness по умолчанию. |
| `politeness` | `NoticePoliteness` | из intent | `role="alert"` при assertive, `status` при polite. |
| `duration` | `number` | — | Автозакрытие в ms; опустите, чтобы оставить открытым. |
| `pauseOnHover` | `boolean` | `true` | Ставить таймер автозакрытия на паузу при наведении. |
| `pauseOnFocus` | `boolean` | `true` | Ставить таймер на паузу, пока фокус внутри. |
| `pauseWhenHidden` | `boolean` | `true` | Ставить на паузу при скрытии документа или потере фокуса окном. |
| `animation` | `AnimationSetting` | отключено | Включает встроенный fade для входа и выхода. |
| `forceMount` | `boolean` | `false` | Держит корень смонтированным с `hidden`, пока он закрыт. |
| `asChild` | `boolean` | `false` | Рендерит единственного потомка вместо `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | Пробрасываются на корневой элемент. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` и `Alert.Progress` принимают `asChild` и нативные пропсы своего элемента по умолчанию. `Alert.Action` никогда не закрывает уведомление; добавьте собственный `onClick`. Закрытие, таймаут или программное закрытие выставляют `data-state="closed"` на время выхода, затем размонтируют элемент.

Управляемое использование хранит `open` в вашем состоянии; компонент только сообщает об изменениях:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` принимает те же пропсы, что и `Alert.Root`, плюс `announce` и `label`. Banner является landmark с `role="region"`, поэтому он объявляет себя при открытии после монтирования; передайте `announce={false}`, чтобы отключить это. Когда Title не отрендерен, `label` задаёт доступное имя.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` и `Banner.Progress` ведут себя так же, как их аналоги в Alert.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Возвращает snapshot store и перерисовывает при каждом изменении. Передайте store, чтобы читать отдельную очередь. Используйте для счётчиков, пустого состояния или кнопки «dismiss all».

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

Возвращаемая функция стабильна и игнорирует вызовы после размонтирования. `announce` также экспортируется для кода вне компонентов. Вызывайте из обработчиков или эффектов, а не во время рендера.

## Next.js App Router

Каждый модуль начинается с `"use client"`, поэтому пакет можно импортировать из Server Component и рендерить область в layout; компоненты гидратируются на клиенте.

В Server Component используйте плоские имена (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): Server Component не может обращаться через точку к клиентскому модулю, поэтому `<Alert.Root>` падает при сборке с ошибкой "Element type is invalid". Точечные формы `Alert.*`, `Banner.*` и `Toast.*` работают в Client Component.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Вызов `toast()` во время серверного рендеринга игнорируется для общего store страницы с однократным предупреждением. Вызывайте его из эффекта или обработчика события, либо передавайте явный store, создаваемый на запрос.

## Styling hooks

| Часть | Атрибуты |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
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

[Notice для React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
