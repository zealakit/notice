# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitivas headless de Toast, Alert y Banner para React. Ofrece componentes compuestos, una API imperativa `toast()` sobre un único store global de página y un announcer a nivel de página. Tú controlas el estilo visual.

Estiliza cada parte con los atributos `data-*` y variables `--notice-*` de las [tablas de estilos principales](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md#styling). Notice no incluye CSS. Cuando la animación integrada está desactivada, tu animación de salida debe ser CSS: el adaptador espera a que termine (hasta 10 segundos) antes de eliminar el elemento.

> **Note**
> Notice es un conjunto enfocado y headless de primitivas de notificación: Toast, Alert y Banner. No incluye CSS ni renderiza marcado con estilos; cada parte expone atributos `data-*` y variables CSS para que lo estilices tú mismo. No implementa snackbars con colas entre pestañas, notificaciones push/OS ni centros de notificaciones.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Dependencias peer: `@zealakit/notice`, `@zealakit/ui-engine`, `react` y `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | store de la página | La cola que renderiza esta región. |
| `label` | `string` | `"Notifications"` | Nombre accesible; la etiqueta del atajo se añade al final. |
| `hotkey` | `readonly string[]` | `["F8"]` | Valores de `KeyboardEvent.code` y nombres de modificadores que deben pulsarse a la vez. Un array vacío lo desactiva. |
| `position` | `ToastPosition` | `"bottom-right"` | Se refleja como `data-position` para tu CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Dirección de deslizamiento que cierra un toast. |
| `swipeThreshold` | `number` | `50` | Píxeles que debe recorrer un deslizamiento para cerrar. |
| `pauseOnHover` | `boolean` | `true` | Pausa todos los temporizadores mientras el cursor está sobre la región. |
| `pauseOnFocus` | `boolean` | `true` | Pausa mientras el foco está dentro de la región. |
| `pauseWhenHidden` | `boolean` | `true` | Pausa cuando el documento está oculto o la ventana pierde el foco. |
| `expanded` | `boolean` | `undefined` | Fuerza el estado expandido en lugar de seguir hover y focus. |
| `gap` | `number` | `8` | Separación en px usada por `--notice-offset`. |
| `animation` | `AnimationSetting` | desactivado | Activa el fade-and-slide integrado para entrada y salida. |
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Renderiza un toast; la región establece la key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Props para el elemento lista interior. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | Reenviadas al `<section>` de la región; `ref` apunta a él. |

Monta la región una sola vez, cerca de la raíz de la aplicación. Renderiza un `<section>` etiquetado que contiene un `<ol>` y permanece montada cuando está vacía, de modo que el landmark y su atajo existan antes del primer toast.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

El renderizador predeterminado muestra título, descripción, acción y un botón de cierre `×`, cada uno solo cuando el registro lo tiene. Pasa `children` para renderizar tu propio toast.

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

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **requerido** | El contenido del título. |
| `id` | `string` | generado | Reutiliza un id para actualizar ese toast en lugar de añadir uno nuevo. |
| `intent` | `NoticeIntent` | `"neutral"` | Intención semántica; establece `data-intent`. |
| `title` | `ReactNode` | — | Alternativa al mensaje posicional; pasar ambos lanza error. |
| `description` | `ReactNode` | — | Contenido secundario. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` y un `onClick` opcional. |
| `duration` | `number` | predeterminado del store (5000) | Autocierre en ms; `Infinity` lo mantiene abierto. `loading` es `Infinity` por defecto. |
| `dismissible` | `boolean` | `true` | Cuando es false, Close, Escape y swipe no pueden cerrarlo. |
| `politeness` | `NoticePoliteness` | desde intent | Urgencia del anuncio. |
| `onDismiss` | `(toast, reason) => void` | — | Se llama una vez cuando el toast sale o se elimina. |
| `meta` | `Record<string, unknown>` | — | Tus datos, pasados sin modificar. |

Los métodos de atajo establecen el intent y prevalecen sobre `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. La llamada simple es neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` muestra un toast loading y lo resuelve al estado success o error. Un estado es contenido, un objeto patch o una función del valor resuelto; omite un estado para cerrar el toast en su lugar. Devuelve `{ id, result }`, donde `result` refleja la promesa de entrada.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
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

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

El store expone `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` y `destroy`. `pause()` y `resume()` usan la fuente `"manual"` por defecto.

Los temporizadores solo corren mientras hay una región conectada al store, así que los toasts lanzados antes de montar la región no expiran sin verse. Los toasts en cola no cuentan para `limit`. Conecta como máximo una región por store: una segunda conexión avisa porque cada toast se renderizaría dos veces.

## Toast

| Parte | Elemento | Props | Notas |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` o `id`, `asChild`, props de li | Registra el toast y lo proporciona a las partes. |
| `Toast.Title` | `div` | `asChild`, props de div | Usa por defecto el título del registro; sin contenido no renderiza nada. |
| `Toast.Description` | `div` | `asChild`, props de div | Usa por defecto la descripción del registro. |
| `Toast.Action` | `button` | `altText`, `asChild`, props de button | Cierra el toast tras la acción salvo que se prevenga. |
| `Toast.Close` | `button` | `label`, `asChild`, props de button | `label` es `"Close notification"` por defecto. |
| `Toast.Progress` | `div` | `asChild`, props de div | Expone el temporizador mediante atributos y variables. |

`Toast.Root` lanza un error si se renderiza fuera de `ToastRegion`. El contenido predeterminado solo se aplica cuando `children` es `undefined`; pasar `null` renderiza una parte vacía. Un Title o Description sin contenido y sin children no se renderiza, por lo que `aria-labelledby` y `aria-describedby` permanecen ausentes. `Toast.Action` advierte cuando `altText` está vacío.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Hacer clic en `Toast.Action` ejecuta el `onClick` propio de la parte, luego el `action.onClick` del registro y después cierra con motivo `"action"`. Llama a `event.preventDefault()` para detener el cierre.

## Alert

| Prop | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Visibilidad controlada; combínala con `onOpenChange`. |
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
| `asChild` | `boolean` | `false` | Renderiza el único hijo en lugar de un `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | Reenviadas al elemento raíz. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` y `Alert.Progress` aceptan `asChild` y las props nativas de su elemento predeterminado. `Alert.Action` nunca cierra el aviso; añade tu propio `onClick`. Un cierre, un timeout o un cierre programático establece `data-state="closed"` mientras se ejecuta la salida y luego desmonta.

El uso controlado mantiene `open` en tu estado; el componente solo informa los cambios:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` acepta las mismas props que `Alert.Root` más `announce` y `label`. Un banner es un landmark `role="region"`, así que se anuncia cuando se abre tras el montaje; pasa `announce={false}` para desactivarlo. Cuando no se renderiza ningún Title, `label` proporciona el nombre accesible.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` y `Banner.Progress` se comportan como sus equivalentes de Alert.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Devuelve el snapshot del store y vuelve a renderizar en cada cambio. Pasa un store para leer una cola aislada. Úsalo para contadores, un estado vacío o un botón "dismiss all".

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

La función devuelta es estable e ignora llamadas tras desmontar. `announce` también se exporta para código fuera de componentes. Llámala desde manejadores o efectos, no durante el render.

## Next.js App Router

Cada módulo empieza con `"use client"`, por lo que puedes importar el paquete desde un Server Component y renderizar la región en un layout; los componentes se hidratan en el cliente.

En un Server Component usa los nombres planos (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): un Server Component no puede acceder por punto a un módulo cliente, así que `<Alert.Root>` falla en build con "Element type is invalid". Las formas con punto `Alert.*`, `Banner.*` y `Toast.*` funcionan en Client Components.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Llamar a `toast()` durante el renderizado en servidor se ignora para el store global de página, con una advertencia única. Llámalo desde un efecto o un manejador de eventos, o pasa un store explícito creado por petición.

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

[Notice para React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
