# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitivas headless de Toast, Alert y Banner para Svelte. Ofrece partes compuestas, una API imperativa `toast()` sobre un único store global de página y un announcer a nivel de página. Tú controlas el estilo visual.

Estiliza cada parte con los atributos `data-*` y variables `--notice-*` de las [tablas de estilos principales](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md#styling). Notice no incluye CSS. Cuando la animación integrada está desactivada, tu animación de salida debe ser CSS: el paquete espera a que termine (hasta 10 segundos) antes de eliminar el elemento.

> **Note**
> Notice es un conjunto enfocado y headless de primitivas de notificación: Toast, Alert y Banner. No incluye CSS ni renderiza marcado con estilos; cada parte expone atributos `data-*` y variables CSS para que lo estilices tú mismo. No implementa snackbars con colas entre pestañas, notificaciones push/OS ni centros de notificaciones.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Dependencias peer: `@zealakit/notice`, `@zealakit/ui-engine` y `svelte` `^5.26.0` (versiones 5.x anteriores fallan al renderizar `Alert.Root` en servidor). El paquete usa únicamente runas y snippets de Svelte 5.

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | store de la página | La cola que renderiza esta región. |
| `label` | `string` | `"Notifications"` | Nombre accesible; la etiqueta del atajo se añade al final. |
| `hotkey` | `string[]` | `["F8"]` | Valores de `KeyboardEvent.code` y nombres de modificadores que deben pulsarse a la vez. Un array vacío lo desactiva. |
| `position` | `ToastPosition` | `"bottom-right"` | Se refleja como `data-position` para tu CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Dirección de deslizamiento que cierra un toast. |
| `swipeThreshold` | `number` | `50` | Píxeles que debe recorrer un deslizamiento para cerrar. |
| `pauseOnHover` | `boolean` | `true` | Pausa todos los temporizadores mientras el cursor está sobre la región. |
| `pauseOnFocus` | `boolean` | `true` | Pausa mientras el foco está dentro de la región. |
| `pauseWhenHidden` | `boolean` | `true` | Pausa cuando el documento está oculto o la ventana pierde el foco. |
| `expanded` | `boolean` | `undefined` | Fuerza el estado expandido en lugar de seguir hover y focus. |
| `gap` | `number` | `8` | Separación en px usada por `--notice-offset`. |
| `animation` | `AnimationSetting` | desactivado | Activa el fade-and-slide integrado para entrada y salida. |
| `as` | `string` | `"section"` | Elemento a renderizar como la región. |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | Renderiza un toast; la región establece la key. |
| `listProps` | `HTMLOlAttributes` | — | Atributos para el `<ol>` interior. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Reenviadas al elemento de la región, combinadas con sus props. |

La región renderiza un landmark etiquetado que contiene un `<ol>` y permanece montada cuando está vacía, de modo que el landmark y su atajo existan antes del primer toast.

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Sin un snippet `children`, el renderizador integrado muestra título, descripción, acción y un botón de cierre `×`, cada uno solo cuando el registro lo tiene. Pasa un snippet para renderizar tu propio toast.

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **requerido** | El contenido del título. |
| `id` | `string` | generado | Reutiliza un id para actualizar ese toast en lugar de añadir uno nuevo. |
| `intent` | `NoticeIntent` | `"neutral"` | Intención semántica; establece `data-intent`. |
| `title` | `NoticeContent` | — | Alternativa al mensaje posicional; pasar ambos lanza error. |
| `description` | `NoticeContent` | — | Contenido secundario. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText` y un `onClick` opcional. |
| `duration` | `number` | predeterminado del store (5000) | Autocierre en ms; `Infinity` lo mantiene abierto. `loading` es `Infinity` por defecto. |
| `dismissible` | `boolean` | `true` | Cuando es false, Close, Escape y swipe no pueden cerrarlo. |
| `politeness` | `NoticePoliteness` | desde intent | Urgencia del anuncio. |
| `onDismiss` | `(toast, reason) => void` | — | Se llama una vez cuando el toast sale o se elimina. |
| `meta` | `Record<string, unknown>` | — | Tus datos, pasados sin modificar. |

`NoticeContent` es un string o un `Snippet`. Los métodos de atajo establecen el intent y prevalecen sobre `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` muestra un toast loading y lo resuelve al estado success o error. Un estado es contenido, un objeto patch o una función del valor resuelto; omite un estado para cerrar el toast en su lugar. Devuelve `{ id, result }`, donde `result` refleja la promesa de entrada.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` devuelve `false` para un toast desconocido o cerrándose. `toast.dismiss(id?)` cierra un toast o todos. `toast.store` es el store en el que escribe la API.

## createToastStore

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Máximo de toasts abiertos a la vez; entero ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Encola el nuevo toast o cierra el más antiguo abierto con motivo `limit`. |
| `duration` | `number` | `5000` | Autocierre predeterminado para toasts no loading; `Infinity` o número finito > 0. |
| `maxQueue` | `number` | `100` | Máximo de toasts en cola cuando `overflow` es `"queue"`; entero ≥ 0 o `Infinity`. |

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

El store expone `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` y `destroy`. `pause()` y `resume()` usan la fuente `"manual"` por defecto.

Los temporizadores solo corren mientras hay una región conectada al store, así que los toasts lanzados antes de montar la región no expiran sin verse. Los toasts en cola no cuentan para `limit`. Conecta como máximo una región por store: una segunda conexión avisa porque cada toast se renderizaría dos veces.

## Toast

| Parte | Elemento | Props | Notas |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` o `id`, `as`, atributos li | Registra el toast y lo proporciona a las partes. |
| `Toast.Title` | `div` | `as`, snippet `children`, atributos div | Usa por defecto el título del registro; sin contenido no renderiza nada. |
| `Toast.Description` | `div` | `as`, snippet `children`, atributos div | Usa por defecto la descripción del registro. |
| `Toast.Action` | `button` | `altText`, `as`, snippet `children`, atributos button | Cierra el toast tras la acción salvo que se prevenga. |
| `Toast.Close` | `button` | `label`, `as`, snippet `children`, atributos button | `label` es `"Close notification"` por defecto. |
| `Toast.Progress` | `div` | `as`, snippet `children`, atributos div | Expone el temporizador mediante atributos y variables. |

`Toast.Root` lanza un error si se usa fuera de `ToastRegion`. El snippet `children` de una parte recibe `{ toast }`. El contenido predeterminado solo se aplica sin snippet; sin contenido y sin snippet no renderiza nada, por lo que `aria-labelledby` y `aria-describedby` permanecen ausentes. `Toast.Action` advierte cuando `altText` está vacío.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Hacer clic en `Toast.Action` ejecuta el `onclick` propio de la parte, luego el `action.onClick` del registro y después cierra con motivo `"action"`. Llama a `event.preventDefault()` para detener el cierre.

## Alert

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Visibilidad enlazable para `bind:open`. |
| `defaultOpen` | `boolean` | `true` | Visibilidad inicial cuando no está controlada. |
| `onOpenChange` | `(open, reason) => void` | — | Se llama en cada cambio de visibilidad. |
| `intent` | `NoticeIntent` | `"neutral"` | Establece `data-intent` y el politeness predeterminado. |
| `politeness` | `NoticePoliteness` | desde intent | `role="alert"` cuando es assertive, `status` cuando es polite. |
| `duration` | `number` | — | Autocierre en ms; omítelo para mantenerlo abierto. |
| `pauseOnHover` | `boolean` | `true` | Pausa el temporizador de autocierre al pasar el cursor. |
| `pauseOnFocus` | `boolean` | `true` | Pausa el temporizador mientras el foco está dentro. |
| `pauseWhenHidden` | `boolean` | `true` | Pausa cuando el documento está oculto o la ventana pierde el foco. |
| `animation` | `AnimationSetting` | desactivado | Activa el fade integrado para entrada y salida. |
| `forceMount` | `boolean` | `false` | Mantiene la raíz montada con `hidden` mientras está cerrada. |
| `as` | `string` | `"div"` | Elemento a renderizar como la raíz. |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | Contenido de la raíz; recibe el estado actual. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Reenviadas al elemento raíz. |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Partes: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; cada una acepta `as`. `Alert.Action` nunca cierra el aviso; añade tu propio `onclick`.

El uso controlado enlaza la visibilidad con `bind:open`:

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

`Banner.Root` acepta las mismas props que `Alert.Root` más `announce` y `label`. Un banner es un landmark `role="region"`, así que se anuncia cuando se abre tras el montaje; pasa `announce={false}` para desactivarlo. Cuando no se renderiza ningún Title, `label` proporciona el nombre accesible.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` y `Banner.Progress` se comportan como sus equivalentes de Alert.

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` devuelve un objeto con un getter reactivo `current` que contiene el snapshot del store. Léelo en una plantilla, `$derived` o un efecto. Pasa un store para leer una cola aislada.

## announce

No hay `useAnnounce` en Svelte: `announce` es una función simple, el equivalente idiomático.

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

Llámala desde manejadores, efectos o módulos, no durante el renderizado. Es un no-op en el servidor.

## SvelteKit

La región renderiza el snapshot de servidor vacío en el servidor, de modo que el marcado del servidor y el primer render del cliente coinciden. `Alert.Root` y `Banner.Root` renderizan su estado abierto inicial durante SSR y se hidratan sin advertencias; los ids son estables en SSR.

Llamar a `toast()` durante el renderizado en servidor se ignora para el store global de página, con una advertencia única. Llámalo desde `onMount`, un manejador de eventos o un módulo solo de cliente, o pasa un store explícito.

## Styling hooks

| Parte | Atributos |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

Las tablas completas están en el [resumen principal](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md#styling). Un toast con temporizador expone su tiempo restante en la parte progress; este CSS lo dibuja:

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

[Notice para Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
