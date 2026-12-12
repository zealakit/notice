# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitivas headless y accesibles de Toast, Alert y Banner para Vanilla TypeScript, React, Vue y Svelte. Notice gestiona el estado, los temporizadores, el foco y los anuncios; tú controlas cada píxel.

- **Core (`@zealakit/notice`)** — núcleo público e independiente de framework con store, temporizadores, announcer y prop getters compartido entre adaptadores.
- **Adaptadores** — controladores Vanilla, componentes compuestos React, componentes con función de renderizado Vue y partes Svelte 5.
- **Seguro para lectores de pantalla** — un único announcer a nivel de página; warning y error se anuncian de forma assertive.
- **Seguro para SSR** — importar un paquete nunca toca globales del navegador y el snapshot de servidor siempre está vacío.

> **Note**
> Notice es un conjunto enfocado y headless de primitivas de notificación: Toast, Alert y Banner. No incluye CSS ni renderiza marcado con estilos; cada parte expone atributos `data-*` y variables CSS para que lo estilices tú mismo. No implementa snackbars con colas entre pestañas, notificaciones push/OS ni centros de notificaciones.

## Packages

| Paquete | Framework/Runtime | Documentación |
| --- | --- | --- |
| `@zealakit/notice` | Núcleo headless (agnóstico de framework) | [Resumen](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.es-ES.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Resumen](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Resumen](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Resumen](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Resumen](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) |

Instala `@zealakit/notice`, `@zealakit/ui-engine` y un adaptador para tu framework (por ejemplo `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), o instala `@zealakit/notice` y `@zealakit/ui-engine` directamente para uso headless (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` sin provider** — llama a `toast.success("Saved")` desde un manejador de eventos, un módulo o un interceptor de API. El `toast` de cada adaptador escribe en un único store para toda la página.
- **Un `ToastRegion` por store** — landmark etiquetado con atajo F8, gestión de foco y pausa al pasar el cursor o enfocar.
- **Colas aisladas cuando las necesitas** — `createToastStore({ limit, overflow, duration, maxQueue })` más una segunda región para toasts dentro de un widget o modal.
- **Partes compuestas** — `Toast.*`, `Alert.*` y `Banner.*`, con visibilidad controlada y no controlada.
- **Contrato de estilos, no estilos** — hooks de estado `data-*` y variables `--notice-*`; sin clases ni CSS.
- **Accesible por defecto** — anuncios polite y assertive, Escape para cerrar, gestos de deslizamiento y soporte para reduced motion.
- **Seguro para SSR** — snapshots de servidor estables y sin globales del navegador al importar.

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

Notice no incluye CSS. Estiliza las partes con los atributos y variables siguientes. `data-state="closed"` está presente mientras se ejecuta una salida, así que mantén las transiciones de salida en CSS keyframes o activa la animación integrada.

### Attributes

| Atributo | Valores | Se aplica en | Propósito |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Contenedor de región | Marca el landmark de toasts. |
| `data-notice-list` | `""` | Lista de región | El `<ol>` que apila los toasts. |
| `data-notice-toast` | `""` | Raíz de toast | Marca un toast. |
| `data-notice-alert` | `""` | Raíz de alert | Marca un alert. |
| `data-notice-banner` | `""` | Raíz de banner | Marca un banner. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Subpartes | Identifica la parte que renderiza un elemento. |
| `data-state` | `open`, `closed` | Raíces y partes | `closed` mientras se ejecuta la salida. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Raíces y partes | Intención semántica. |
| `data-paused` | presente / ausente | Región, raíz de toast, progress, raíz con temporizador | Hay una fuente de pausa activa. |
| `data-timer` | `running`, `paused`, `none` | Progress | Estado del temporizador de autocierre. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Raíz de toast | Fase del gesto; ausente en reposo. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Raíz de toast, región | Dirección de deslizamiento configurada. |
| `data-index` | `0` … `n` | Raíz de toast | Orden de apilamiento; `0` es el más reciente. |
| `data-front` | presente / ausente | Raíz de toast | El toast visible más reciente. |
| `data-expanded` | presente / ausente | Región, raíz de toast | La región tiene hover, foco o está forzada a abrirse. |
| `data-position` | `top-left` … `bottom-right` | Región | Posición configurada, para tu CSS. |
| `data-empty` | presente / ausente | Región | No hay toasts abiertos ni cerrándose. |
| `data-dismissible` | presente / ausente | Raíz de toast, raíz dismissible | Se ha registrado una parte Close. |

### CSS variables

| Variable | Se aplica en | Valor |
| --- | --- | --- |
| `--notice-index` | Raíz de toast | Mismo valor que `data-index`. |
| `--notice-count` | Región, raíz de toast | Número de toasts visibles. |
| `--notice-height` | Raíz de toast | Altura medida en px. |
| `--notice-offset` | Raíz de toast | Suma de alturas y espacios de toasts más recientes en px. |
| `--notice-front-height` | Región | Altura del toast más reciente en px. |
| `--notice-swipe-x` | Raíz de toast | Desplazamiento horizontal en vivo del arrastre en px. |
| `--notice-swipe-y` | Raíz de toast | Desplazamiento vertical en vivo del arrastre en px. |
| `--notice-duration` | Progress, raíces con temporizador | Tiempo total de autocierre en ms. |
| `--notice-remaining` | Progress, raíces con temporizador | Tiempo restante en el último cambio de estado en ms. |
| `--notice-progress` | Progress | `remaining / duration` en el último cambio de estado, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark y atajo.** La región es un `section` con nombre; F8 mueve el foco a la lista de toasts. Usa la opción `hotkey` para cambiarlo o pasa `[]` para eliminarlo.
- **Anuncios.** El contenido del toast se lee mediante las dos regiones live a nivel de página de `@zealakit/ui-engine` (creadas de forma diferida): `polite` para neutral, info, success y loading; `assertive` para warning y error. Los toasts nunca usan `aria-live` directamente porque la inserción dinámica en una región live no es fiable entre lectores de pantalla.
- **Foco.** Las raíces de toast están en el orden de tabulación. Escape cierra el toast enfocado y mueve el foco al siguiente toast, luego al anterior y después a la lista. El foco nunca se roba cuando aparece un toast.
- **Pausa.** Pasar el cursor, enfocar, ocultar el documento o desenfocar la ventana pausa todos los temporizadores del store. Deslizar lo pausa hasta soltar.
- **Movimiento.** Configura `animation` para activar el fade-and-slide integrado o estiliza `data-state="closed"` por tu cuenta. Con `prefers-reduced-motion: reduce`, la animación integrada se omite. Las esperas de salida tienen un límite de 10 segundos.

### Toasts and modal dialogs

Un diálogo modal de `@zealakit/overlay-*` vuelve inert al resto de la página, y la región de toasts forma parte de esa página. Se siguen dos reglas, ambas probadas contra el release candidate de overlay:

- **Un toast lanzado mientras hay un modal abierto se sigue anunciando.** El pase inert de overlay omite deliberadamente los elementos `aria-live`, por lo que la región live del engine queda fuera del subárbol inert y el mensaje se lee (X21).
- **No se puede alcanzar la región de toasts mientras el modal está abierto.** Es inert, así que Tab y F8 no pueden poner el foco dentro; cuando se cierra el modal, F8 vuelve a funcionar (X22, engine E17). Los toasts que aparecen durante el modal siguen ahí después, sujetos a sus propios temporizadores.

Si necesitas que los toasts sigan siendo accesibles durante un modal, renderiza la región **dentro** del árbol de contenido del modal (engine E17) en lugar de junto a él.

## Agent Skills

- [Notice para Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice para React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice para Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice para Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
