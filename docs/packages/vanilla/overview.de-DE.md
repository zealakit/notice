# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast-, Alert- und Banner-Primitives für reines TypeScript und JavaScript. Bietet explizite Controller mit Prop-Gettern, einen Managed-Modus, der das Markup für dich baut, und dieselbe imperative `toast()`-API wie die Framework-Adapter. Du kontrollierst das visuelle Styling.

Style jedes Teil mit den `data-*`-Attributen und `--notice-*`-Variablen in den [Root-Styling-Tabellen](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md#styling). Notice liefert kein CSS. Wenn die eingebaute Animation deaktiviert ist, muss deine Exit-Animation aus CSS bestehen: Der Controller wartet darauf (bis zu 10 Sekunden), bevor er den Toast entfernt.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Peer-Abhängigkeiten: `@zealakit/notice` und `@zealakit/ui-engine`. Nur ESM.

## Public API

| Export | Zweck |
| --- | --- |
| `createToastRegion(options?)` | Erstellt den Toast-Region-Controller. Ohne `container` liefert er Prop-Getter; mit `container` baut und aktualisiert er auch das Markup. |
| `createAlert(options?)` | Erstellt einen Alert-Controller, optional an bestehende Elemente gebunden. |
| `createBanner(options?)` | Erstellt einen Banner-Controller, optional an bestehende Elemente gebunden. |
| `applyProps(element, props)` | Wendet ein Core-Prop-Dictionary auf ein Element an; gibt ein Cleanup zurück, das es wiederherstellt. |
| `toast(message, options?)` | Imperative API auf dem seitenweiten Standard-Store; außerdem `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | Eine isolierte Queue für ein Widget, Modal oder einen Test. |
| `getDefaultToastStore()` | Der seitenweite Store, in den jeder `toast()`-Aufruf schreibt. |
| `announce(message, options?)` | Sendet Text an Screenreader, ohne etwas zu rendern. |

### `createToastRegion` options

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | seitenweiter Store | Die Queue, die diese Region rendert. |
| `label` | `string` | `"Notifications"` | Barrierefreier Name; das Hotkey-Label wird angehängt. |
| `hotkey` | `readonly string[]` | `["F8"]` | `KeyboardEvent.code`-Werte und Modifier-Namen, die alle gedrückt sein müssen. Ein leeres Array deaktiviert ihn. |
| `position` | `ToastPosition` | `"bottom-right"` | Als `data-position` für dein CSS gespiegelt. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Wischrichtung, die einen Toast schließt. |
| `swipeThreshold` | `number` | `50` | Pixel, die eine Wischgeste zum Schließen zurücklegen muss. |
| `pauseOnHover` | `boolean` | `true` | Pausiert alle Timer, solange die Region gehovert ist. |
| `pauseOnFocus` | `boolean` | `true` | Pausiert, solange der Fokus innerhalb der Region liegt. |
| `pauseWhenHidden` | `boolean` | `true` | Pausiert, wenn das Dokument verborgen ist oder das Fenster den Fokus verliert. |
| `expanded` | `boolean` | `undefined` | Erzwingt den erweiterten Zustand, statt Hover und Fokus zu folgen. |
| `gap` | `number` | `8` | Abstand in px für `--notice-offset`. |
| `animation` | `AnimationSetting` | deaktiviert | Aktiviert das eingebaute Fade-and-Slide für Enter und Exit. |
| `container` | `HTMLElement` | — | Managed-Modus: Erstellt Region und Liste innerhalb dieses Elements. |
| `render` | `(toast, parts) => HTMLElement` | eingebauter Renderer | Managed-Modus: Baut einen Toast. |
| `update` | `(toast, element, parts) => void` | Re-Render bei Inhaltsänderung | Managed-Modus: Aktualisiert ein bestehendes Toast-Element. |

`ToastContent` ist `string | Node`. Ohne `container` fasst der Controller das DOM nicht an, bis du seine Props anwendest. Mit `container` erstellt er ein `<section>` und ein `<ol>`, ordnet Toasts per ID zu und entfernt ein Element erst, nachdem Core seinen Exit abgeschlossen hat.

### `createAlert` / `createBanner` options

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Bindet diese Elemente (`root`, `title`, `description`, `action`, `close`, `progress`), statt Prop-Getter zu nutzen. |
| `open` | `boolean` | — | Kontrollierte Sichtbarkeit; übergib den neuen Wert über `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Anfangssichtbarkeit im unkontrollierten Modus. |
| `onOpenChange` | `(open, reason) => void` | — | Wird bei jeder Sichtbarkeitsänderung aufgerufen. |
| `intent` | `NoticeIntent` | `"neutral"` | Setzt `data-intent` und die Standard-Politeness. |
| `politeness` | `NoticePoliteness` | aus Intent | Dringlichkeit der Ansage. |
| `duration` | `number` | — | Auto-Close in ms; weglassen zum Offenhalten. |
| `pauseOnHover` | `boolean` | `true` | Pausiert den Auto-Close-Timer beim Hover. |
| `pauseOnFocus` | `boolean` | `true` | Pausiert den Timer, solange der Fokus innen liegt. |
| `pauseWhenHidden` | `boolean` | `true` | Pausiert, wenn das Dokument verborgen ist oder das Fenster den Fokus verliert. |
| `animation` | `AnimationSetting` | deaktiviert | Aktiviert das eingebaute Fade für Enter und Exit. |
| `id` | `string` | Element-ID oder generiert | Root-ID für die ARIA-Verdrahtung. |
| `closeLabel` | `string` | `"Dismiss"` | Barrierefreier Name des Schließen-Buttons. |
| `label` | `string` | — | Nur Banner: Barrierefreier Name, bis ein Title registriert wird. |
| `announce` | `boolean` | `true` | Nur Banner: Ansagen, wenn es nach dem Mounten öffnet. |

Beide Controller geben den Core-Controller plus `isOpen()` und `destroy()` zurück. Ohne `elements` erhältst du `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` und `getProgressProps()`.

## Markup

Der eingebaute Renderer erzeugt dieses Markup, ohne Klassen und ohne Styles:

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

Attribute ändern sich mit dem Zustand: `data-paused` während ein Timer pausiert, `data-expanded` solange die Region offen ist, `data-swipe` während einer Geste und `data-state="closed"` während eines Exits. Toast-Roots stellen `--notice-index`, `--notice-height` und `--notice-offset` fürs Stapeln bereit.

## Usage

`createToastRegion` gibt den Core-Controller plus `getToasts()` und ein idempotentes `destroy()` zurück. Ohne `container` wendest du die Getter für Region, Liste und Teile auf eigene Elemente an, wie im zweiten Beispiel.

Der Managed-Modus erstellt und aktualisiert die Region für dich:

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Der Prop-Getter-Modus arbeitet mit deinen eigenen Elementen. `applyProps` vergleicht Attribute und Listener, und sein Cleanup stellt den vorherigen Zustand wieder her:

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

`destroy()` ist idempotent. Es trennt den Store, entfernt Dokument-Listener, stellt jedes gebundene Element wieder her und entfernt die vom Managed-Modus erstellten Elemente. Nach `destroy()` liefern die Region-Getter leere Props.

Bewahre im Prop-Getter-Modus jedes `applyProps`-Cleanup auf und führe es aus, bevor du das Element entfernst. Bei gebundenen Alerts und Bannern stellt `destroy()` die Elemente auf ihre Attribute vor dem Binden zurück; es entfernt sie nie.

Eine Region ohne `container` zu erstellen berührt das DOM nicht und ist daher während SSR sicher. `toast()` auf dem Server wird für den seitenweiten Store mit einer einmaligen Warnung ignoriert.

## Styling hooks

| Part | Attribute |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

Die vollständigen Tabellen stehen in der [Root-Übersicht](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md#styling). Ein zeitgesteuerter Toast stellt seine verbleibende Zeit am Progress-Teil bereit; dieses CSS zeichnet ihn:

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

[Notice für Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
