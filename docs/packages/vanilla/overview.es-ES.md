# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitivas headless de Toast, Alert y Banner para TypeScript y JavaScript puro. Ofrece controladores explícitos que devuelven prop getters, un modo gestionado que construye el marcado por ti y la misma API imperativa `toast()` que los adaptadores de frameworks. Tú controlas el estilo visual.

Estiliza cada parte con los atributos `data-*` y variables `--notice-*` de las [tablas de estilos principales](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md#styling). Notice no incluye CSS. Cuando la animación integrada está desactivada, tu animación de salida debe ser CSS: el controlador espera a que termine (hasta 10 segundos) antes de eliminar el toast.

> **Note**
> Notice es un conjunto enfocado y headless de primitivas de notificación: Toast, Alert y Banner. No incluye CSS ni renderiza marcado con estilos; cada parte expone atributos `data-*` y variables CSS para que lo estilices tú mismo. No implementa snackbars con colas entre pestañas, notificaciones push/OS ni centros de notificaciones.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Dependencias peer: `@zealakit/notice` y `@zealakit/ui-engine`. Solo ESM.

## Public API

| Exportación | Propósito |
| --- | --- |
| `createToastRegion(options?)` | Crea el controlador de la región de toasts. Sin `container` devuelve prop getters; con `container` también construye y reconcilia el marcado. |
| `createAlert(options?)` | Crea un controlador de alert, opcionalmente enlazado a elementos existentes. |
| `createBanner(options?)` | Crea un controlador de banner, opcionalmente enlazado a elementos existentes. |
| `applyProps(element, props)` | Aplica un diccionario de props de Core a un elemento; devuelve una limpieza que lo restaura. |
| `toast(message, options?)` | API imperativa sobre el store predeterminado de la página; también `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | Una cola aislada para un widget, modal o prueba. |
| `getDefaultToastStore()` | El store global de la página en el que escribe cada llamada a `toast()`. |
| `announce(message, options?)` | Envía texto a los lectores de pantalla sin renderizar nada. |

### `createToastRegion` options

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | store de la página | La cola que renderiza esta región. |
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
| `container` | `HTMLElement` | — | Modo gestionado: crea la región y la lista dentro de este elemento. |
| `render` | `(toast, parts) => HTMLElement` | renderizador integrado | Modo gestionado: construye un toast. |
| `update` | `(toast, element, parts) => void` | re-renderiza al cambiar el contenido | Modo gestionado: actualiza un elemento toast existente. |

`ToastContent` es `string | Node`. Sin `container`, el controlador no toca el DOM hasta que aplicas sus props. Con `container`, crea un `<section>` y un `<ol>`, identifica los toasts por id y elimina un elemento solo después de que Core termine su salida.

### `createAlert` / `createBanner` options

| Opción | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Enlaza estos elementos (`root`, `title`, `description`, `action`, `close`, `progress`) en lugar de usar prop getters. |
| `open` | `boolean` | — | Visibilidad controlada; pasa el nuevo valor mediante `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Visibilidad inicial cuando no está controlada. |
| `onOpenChange` | `(open, reason) => void` | — | Se llama en cada cambio de visibilidad. |
| `intent` | `NoticeIntent` | `"neutral"` | Establece `data-intent` y el politeness predeterminado. |
| `politeness` | `NoticePoliteness` | desde intent | Urgencia del anuncio. |
| `duration` | `number` | — | Autocierre en ms; omítelo para mantenerlo abierto. |
| `pauseOnHover` | `boolean` | `true` | Pausa el temporizador de autocierre al pasar el cursor. |
| `pauseOnFocus` | `boolean` | `true` | Pausa el temporizador mientras el foco está dentro. |
| `pauseWhenHidden` | `boolean` | `true` | Pausa cuando el documento está oculto o la ventana pierde el foco. |
| `animation` | `AnimationSetting` | desactivado | Activa el fade integrado para entrada y salida. |
| `id` | `string` | id del elemento o generado | Id raíz usado para el cableado ARIA. |
| `closeLabel` | `string` | `"Dismiss"` | Nombre accesible del botón de cierre. |
| `label` | `string` | — | Solo Banner: nombre accesible usado hasta que se registra un Title. |
| `announce` | `boolean` | `true` | Solo Banner: anuncia cuando se abre tras el montaje. |

Ambos controladores devuelven el controlador de Core más `isOpen()` y `destroy()`. Sin `elements` obtienes `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` y `getProgressProps()`.

## Markup

El renderizador integrado produce este marcado, sin clases y sin estilos:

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

Los atributos cambian con el estado: `data-paused` mientras un temporizador está en pausa, `data-expanded` mientras la región está abierta, `data-swipe` durante un gesto y `data-state="closed"` mientras se ejecuta una salida. Las raíces de toast exponen `--notice-index`, `--notice-height` y `--notice-offset` para el apilamiento.

## Usage

`createToastRegion` devuelve el controlador de Core más `getToasts()` y un `destroy()` idempotente. Sin `container`, aplica los getters de región, lista y partes a elementos tuyos, como hace el segundo ejemplo.

El modo gestionado crea y reconcilia la región por ti:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

El modo prop-getter trabaja con elementos tuyos. `applyProps` compara atributos y listeners, y su limpieza restaura el estado anterior:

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

`destroy()` es idempotente. Desconecta el store, elimina los listeners del documento, restaura cada elemento enlazado y elimina los elementos creados por el modo gestionado. Tras `destroy()`, los getters de la región devuelven props vacías.

Para el modo prop-getter, conserva cada limpieza de `applyProps` y ejecútala antes de eliminar el elemento. Para alerts y banners enlazados, `destroy()` devuelve los elementos a sus atributos previos al enlace; nunca los elimina.

Crear una región sin `container` no toca el DOM, por lo que es seguro construirla durante SSR. `toast()` en el servidor se ignora para el store de la página, con una advertencia única.

## Styling hooks

| Parte | Atributos |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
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

[Notice para Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
