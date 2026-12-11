# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless, barrierefreie Toast-, Alert- und Banner-Primitives für Vanilla TypeScript, React, Vue und Svelte. Notice übernimmt State, Timer, Fokus und Ansagen; du kontrollierst jedes Pixel.

- **Core (`@zealakit/notice`)** — öffentlicher, framework-unabhängiger Store-, Timer-, Announcer- und Prop-Getter-Kernel für alle Adapter.
- **Adapter** — Vanilla-Controller, React-Compound-Komponenten, Vue-Render-Function-Komponenten und Svelte-5-Teile.
- **Screenreader-sicher** — ein seitenweiter Announcer; warning und error werden assertive angesagt.
- **SSR-sicher** — der Import eines Pakets greift nie auf Browser-Globals zu, und der Server-Snapshot ist immer leer.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Packages

| Paket | Framework/Runtime | Dokumentation |
| --- | --- | --- |
| `@zealakit/notice` | Headless Core (framework-unabhängig) | [Übersicht](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.de-DE.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Übersicht](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Übersicht](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Übersicht](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Übersicht](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md) |

Installiere `@zealakit/notice`, `@zealakit/ui-engine` und einen Adapter für dein Framework (z. B. `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`) oder installiere `@zealakit/notice` und `@zealakit/ui-engine` direkt für den headless Einsatz (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` ohne Provider** — rufe `toast.success("Saved")` aus einem Event-Handler, Modul oder API-Interceptor auf. Das `toast` jedes Adapters schreibt in einen seitenweiten Store.
- **Eine `ToastRegion` pro Store** — benannte Landmark mit F8-Hotkey, Fokusverwaltung und Pause bei Hover oder Fokus.
- **Isolierte Queues bei Bedarf** — `createToastStore({ limit, overflow, duration, maxQueue })` plus eine zweite Region für Widget- oder Modal-Toasts.
- **Compound Parts** — `Toast.*`, `Alert.*` und `Banner.*`, mit kontrollierter und unkontrollierter Sichtbarkeit.
- **Styling-Vertrag statt Styles** — `data-*`-Zustands-Hooks und `--notice-*`-Variablen; keine Klassen und kein CSS.
- **Standardmäßig barrierefrei** — polite und assertive Ansagen, Escape zum Schließen, Wischgesten und Unterstützung für reduced motion.
- **SSR-sicher** — stabile Server-Snapshots und keine Browser-Globals beim Import.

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

Notice liefert kein CSS. Style die Teile über die Attribute und Variablen unten. `data-state="closed"` ist während des Exits gesetzt; halte Exit-Transitions daher in CSS-Keyframes oder aktiviere die eingebaute Animation.

### Attributes

| Attribut | Werte | Gesetzt auf | Zweck |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Region-Wrapper | Markiert die Toast-Landmark. |
| `data-notice-list` | `""` | Region-Liste | Das `<ol>`, das die Toasts stapelt. |
| `data-notice-toast` | `""` | Toast-Root | Markiert einen Toast. |
| `data-notice-alert` | `""` | Alert-Root | Markiert einen Alert. |
| `data-notice-banner` | `""` | Banner-Root | Markiert ein Banner. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Sub-Parts | Kennzeichnet den Teil, den ein Element rendert. |
| `data-state` | `open`, `closed` | Roots und Parts | `closed` während des Exits. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Roots und Parts | Semantischer Intent. |
| `data-paused` | vorhanden / abwesend | Region, Toast-Root, Progress, zeitgesteuerter Root | Eine Pause-Quelle ist aktiv. |
| `data-timer` | `running`, `paused`, `none` | Progress | Status des Auto-Dismiss-Timers. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Toast-Root | Gestenphase; im Ruhezustand abwesend. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Toast-Root, Region | Konfigurierte Wischrichtung. |
| `data-index` | `0` … `n` | Toast-Root | Stapelreihenfolge; `0` ist der neueste. |
| `data-front` | vorhanden / abwesend | Toast-Root | Der neueste sichtbare Toast. |
| `data-expanded` | vorhanden / abwesend | Region, Toast-Root | Die Region ist gehovert, fokussiert oder erzwungen geöffnet. |
| `data-position` | `top-left` … `bottom-right` | Region | Konfigurierte Position für dein CSS. |
| `data-empty` | vorhanden / abwesend | Region | Keine offenen oder schließenden Toasts. |
| `data-dismissible` | vorhanden / abwesend | Toast-Root, Dismissible-Root | Ein Close-Part ist registriert. |

### CSS variables

| Variable | Gesetzt auf | Wert |
| --- | --- | --- |
| `--notice-index` | Toast-Root | Gleicher Wert wie `data-index`. |
| `--notice-count` | Region, Toast-Root | Anzahl sichtbarer Toasts. |
| `--notice-height` | Toast-Root | Gemessene Höhe in px. |
| `--notice-offset` | Toast-Root | Summe der Höhen und Abstände neuerer Toasts in px. |
| `--notice-front-height` | Region | Höhe des neuesten Toasts in px. |
| `--notice-swipe-x` | Toast-Root | Live-Horizontalversatz beim Ziehen in px. |
| `--notice-swipe-y` | Toast-Root | Live-Vertikalversatz beim Ziehen in px. |
| `--notice-duration` | Progress, zeitgesteuerte Roots | Gesamte Auto-Dismiss-Zeit in ms. |
| `--notice-remaining` | Progress, zeitgesteuerte Roots | Verbleibende Zeit bei der letzten Zustandsänderung in ms. |
| `--notice-progress` | Progress | `remaining / duration` bei der letzten Zustandsänderung, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark und Hotkey.** Die Region ist eine benannte `section`; F8 setzt den Fokus auf die Toast-Liste. Nutze die Option `hotkey` zum Ändern oder übergib `[]`, um ihn zu entfernen.
- **Ansagen.** Toast-Inhalte werden über die beiden seitenweiten Live-Regionen von `@zealakit/ui-engine` (lazy erstellt) vorgelesen: `polite` für neutral, info, success und loading; `assertive` für warning und error. Toasts selbst nutzen nie `aria-live`, da dynamisches Einfügen in eine Live-Region bei Screenreadern unzuverlässig ist.
- **Fokus.** Toast-Roots liegen in der Tab-Reihenfolge. Escape schließt den fokussierten Toast und setzt den Fokus auf den nächsten Toast, dann den vorherigen, dann die Liste. Der Fokus wird beim Erscheinen eines Toasts nie gestohlen.
- **Pausieren.** Hover, Fokus, ein verborgenes Dokument oder ein nicht fokussiertes Fenster pausieren alle Timer im Store. Wischen pausiert bis zum Loslassen.
- **Bewegung.** Setze `animation`, um das eingebaute Fade-and-Slide zu aktivieren, oder style `data-state="closed"` selbst. Bei `prefers-reduced-motion: reduce` wird die eingebaute Animation übersprungen. Exit-Wartezeiten sind auf 10 Sekunden begrenzt.

### Toasts and modal dialogs

Ein modaler Dialog aus `@zealakit/overlay-*` setzt den Rest der Seite auf inert, und die Toast-Region ist Teil dieser Seite. Daraus folgen zwei Regeln, beide gegen den Overlay-Release-Candidate getestet:

- **Ein Toast während eines offenen Modals wird weiterhin angesagt.** Der Inert-Pass von Overlay überspringt absichtlich `aria-live`-Elemente, sodass die Live-Region der Engine außerhalb des Inert-Teilbaums bleibt und die Nachricht vorgelesen wird (X21).
- **Die Toast-Region ist bei offenem Modal nicht erreichbar.** Sie ist inert, daher können Tab und F8 keinen Fokus hineinlegen; nach dem Schließen des Modals funktioniert F8 wieder (X22, Engine E17). Toasts, die während des Modals erscheinen, bleiben danach gemäß ihren eigenen Timern erhalten.

Wenn Toasts während eines Modals erreichbar bleiben sollen, rendere die Region **innerhalb** des Inhaltsbaums des Modals (Engine E17) statt daneben.

## Agent Skills

- [Notice für Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice für React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice für Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice für Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
