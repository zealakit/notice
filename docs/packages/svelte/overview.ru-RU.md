# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless-примитивы Toast, Alert и Banner для Svelte. Предоставляют составные части, императивный API `toast()` поверх единого store на странице и announcer уровня страницы. Визуальная стилизация остаётся за вами.

Стилизуйте каждую часть с помощью атрибутов `data-*` и переменных `--notice-*` из [корневых таблиц стилизации](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md#styling). Notice не поставляет CSS. Когда встроенная анимация отключена, анимация выхода должна быть на CSS: пакет ждёт её завершения (до 10 секунд) перед удалением элемента.

> **Note**
> Notice — это сфокусированный набор headless-примитивов уведомлений: Toast, Alert и Banner. Он не содержит CSS и не рендерит стилизованную разметку; каждая часть предоставляет атрибуты `data-*` и CSS-переменные для вашей стилизации. Snackbar с очередями между вкладками, push/OS-уведомления и центры уведомлений не реализованы.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer-зависимости: `@zealakit/notice`, `@zealakit/ui-engine` и `svelte` `^5.26.0` (более ранние версии 5.x не могут рендерить `Alert.Root` на сервере). Пакет использует только руны и сниппеты Svelte 5.

## Import

```svelte
<script lang="ts">
  import {
    Alert,
    Banner,
    Toast,
    ToastRegion,
    createToastStore,
    getDefaultToastStore,
    toast,
    useToasts,
  } from "@zealakit/notice-svelte";
</script>
```

## ToastRegion

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | общий store | Очередь, которую рендерит эта область. |
| `label` | `string` | `"Notifications"` | Доступное имя; метка горячей клавиши добавляется в конец. |
| `hotkey` | `string[]` | `["F8"]` | Значения `KeyboardEvent.code` и имена модификаторов, которые должны быть нажаты одновременно. Пустой массив отключает горячую клавишу. |
| `position` | `ToastPosition` | `"bottom-right"` | Отражается в `data-position` для вашего CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Направление свайпа, закрывающее toast. |
| `swipeThreshold` | `number` | `50` | Количество пикселей свайпа для закрытия. |
| `pauseOnHover` | `boolean` | `true` | Ставить на паузу все таймеры при наведении на область. |
| `pauseOnFocus` | `boolean` | `true` | Ставить на паузу, пока фокус внутри области. |
| `pauseWhenHidden` | `boolean` | `true` | Ставить на паузу при скрытии документа или потере фокуса окном. |
| `expanded` | `boolean` | `undefined` | Принудительно задаёт раскрытое состояние вместо отслеживания hover и focus. |
| `gap` | `number` | `8` | Отступ в px для `--notice-offset`. |
| `animation` | `AnimationSetting` | отключено | Включает встроенный fade-and-slide для входа и выхода. |
| `as` | `string` | `"section"` | Элемент для рендера области. |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | Рендер одного toast; ключ задаёт область. |
| `listProps` | `HTMLOlAttributes` | — | Атрибуты для внутреннего `<ol>`. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Пробрасываются на элемент области и объединяются с его пропсами. |

Область рендерит именованный landmark с `<ol>` внутри и остаётся смонтированной, пока пуста, чтобы landmark и его горячая клавиша существовали до первого toast.

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Без сниппета `children` встроенный рендерер показывает title, description, action и кнопку закрытия `×`, каждый элемент только если он есть в записи. Передайте сниппет, чтобы рендерить свой toast.

```svelte
<script lang="ts">
  import { Toast, ToastRegion } from "@zealakit/notice-svelte";
</script>

<ToastRegion>
  {#snippet children(record)}
    <Toast.Root toast={record}>
      <Toast.Title />
      <Toast.Description />
      <Toast.Close>×</Toast.Close>
    </Toast.Root>
  {/snippet}
</ToastRegion>
```

## toast()

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **обязательно** | Содержимое заголовка. |
| `id` | `string` | сгенерированный | Повторно используйте id, чтобы обновить существующий toast вместо создания нового. |
| `intent` | `NoticeIntent` | `"neutral"` | Семантический intent; задаёт `data-intent`. |
| `title` | `NoticeContent` | — | Альтернатива позиционному сообщению; передача обоих вызовет ошибку. |
| `description` | `NoticeContent` | — | Вторичное содержимое. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText` и опциональный `onClick`. |
| `duration` | `number` | по умолчанию store (5000) | Автозакрытие в ms; `Infinity` оставляет открытым. `loading` по умолчанию `Infinity`. |
| `dismissible` | `boolean` | `true` | При false Close, Escape и свайп не могут его закрыть. |
| `politeness` | `NoticePoliteness` | из intent | Срочность объявления. |
| `onDismiss` | `(toast, reason) => void` | — | Вызывается один раз, когда toast уходит или удаляется. |
| `meta` | `Record<string, unknown>` | — | Ваши данные, передаются без изменений. |

`NoticeContent` — это строка или `Snippet`. Методы-шорткаты задают intent и имеют приоритет над `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` показывает toast загрузки и переводит его в состояние success или error. Состояние — это содержимое, объект-патч или функция от результата; опустите состояние, чтобы вместо этого закрыть toast. Возвращает `{ id, result }`, где `result` повторяет исходный promise.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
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

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Store предоставляет `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` и `destroy`. `pause()` и `resume()` по умолчанию используют источник `"manual"`.

Таймеры работают только пока к store подключена область, поэтому toast, вызванные до монтирования области, не истекут незаметно. Toast в очереди не учитываются в `limit`. Подключайте не более одной области к store: второе подключение выдаст предупреждение, так как каждый toast отрендерится дважды.

## Toast

| Часть | Элемент | Пропсы | Примечания |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` или `id`, `as`, атрибуты li | Регистрирует toast и передаёт его частям. |
| `Toast.Title` | `div` | `as`, сниппет `children`, атрибуты div | По умолчанию заголовок записи; без содержимого ничего не рендерит. |
| `Toast.Description` | `div` | `as`, сниппет `children`, атрибуты div | По умолчанию описание записи. |
| `Toast.Action` | `button` | `altText`, `as`, сниппет `children`, атрибуты button | Закрывает toast после действия, если не отменено. |
| `Toast.Close` | `button` | `label`, `as`, сниппет `children`, атрибуты button | `label` по умолчанию `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, сниппет `children`, атрибуты div | Предоставляет таймер через атрибуты и переменные. |

`Toast.Root` выбрасывает ошибку при использовании вне `ToastRegion`. Сниппет `children` части получает `{ toast }`. Содержимое по умолчанию применяется только без сниппета; без содержимого и без сниппета ничего не рендерится, поэтому `aria-labelledby` и `aria-describedby` отсутствуют. `Toast.Action` предупреждает, если `altText` пуст.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Клик по `Toast.Action` запускает собственный `onclick` части, затем `action.onClick` записи, а затем закрывает toast с причиной `"action"`. Вызовите `event.preventDefault()`, чтобы отменить закрытие.

## Alert

| Prop | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Привязываемая видимость для `bind:open`. |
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
| `as` | `string` | `"div"` | Элемент для рендера корня. |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | Содержимое корня; получает текущее состояние. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Пробрасываются на корневой элемент. |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Части: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; каждая принимает `as`. `Alert.Action` никогда не закрывает уведомление; добавьте собственный `onclick`.

Управляемое использование привязывает видимость через `bind:open`:

```svelte
<script lang="ts">
  let open = $state(true);
</script>

<Alert.Root bind:open intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` принимает те же пропсы, что и `Alert.Root`, плюс `announce` и `label`. Banner является landmark с `role="region"`, поэтому он объявляет себя при открытии после монтирования; передайте `announce={false}`, чтобы отключить это. Когда Title не отрендерен, `label` задаёт доступное имя.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` и `Banner.Progress` ведут себя так же, как их аналоги в Alert.

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` возвращает объект с реактивным геттером `current`, содержащим snapshot store. Читайте его в шаблоне, `$derived` или эффекте. Передайте store, чтобы читать отдельную очередь.

## announce

В Svelte нет `useAnnounce`: `announce` — обычная функция, идиоматический эквивалент.

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

Вызывайте из обработчиков, эффектов или модулей, а не во время рендера. На сервере не выполняет никаких действий.

## SvelteKit

Область рендерит пустой серверный snapshot на сервере, поэтому серверная разметка и первый клиентский рендер совпадают. `Alert.Root` и `Banner.Root` рендерят своё начальное открытое состояние во время SSR и гидратируются без предупреждений; id стабильны для SSR.

Вызов `toast()` во время серверного рендеринга игнорируется для общего store страницы с однократным предупреждением. Вызывайте его из `onMount`, обработчика события или клиентского модуля, либо передавайте отдельный store.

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

[Notice для Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
