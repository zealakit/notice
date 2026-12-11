# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast-, Alert- und Banner-Primitives für React. Bietet Compound-Komponenten, eine imperative `toast()`-API über einen seitenweiten Store und einen seitenweiten Announcer. Du kontrollierst das visuelle Styling.

Style jedes Teil mit den `data-*`-Attributen und `--notice-*`-Variablen in den [Root-Styling-Tabellen](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md#styling). Notice liefert kein CSS. Wenn die eingebaute Animation deaktiviert ist, muss deine Exit-Animation aus CSS bestehen: Der Adapter wartet darauf (bis zu 10 Sekunden), bevor er das Element entfernt.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Peer-Abhängigkeiten: `@zealakit/notice`, `@zealakit/ui-engine`, `react` und `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | seitenweiter Store | Die Queue, die diese Region rendert. |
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
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Rendert einen Toast; die Region setzt den Key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Props für das innere Listenelement. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | An die Region-`<section>` weitergeleitet; `ref` zeigt darauf. |

Mounte die Region einmal nahe der App-Wurzel. Sie rendert eine benannte `<section>` mit einer `<ol>` und bleibt auch im leeren Zustand gemountet, damit Landmark und Hotkey schon vor dem ersten Toast existieren.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Der Standard-Renderer zeigt Titel, Beschreibung, Action und einen `×`-Schließen-Button – jeweils nur, wenn der Datensatz ihn hat. Übergib `children`, um deinen eigenen Toast zu rendern.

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **erforderlich** | Der Titelinhalt. |
| `id` | `string` | generiert | ID wiederverwenden, um diesen Toast zu aktualisieren statt einen neuen hinzuzufügen. |
| `intent` | `NoticeIntent` | `"neutral"` | Semantischer Intent; setzt `data-intent`. |
| `title` | `ReactNode` | — | Alternative zur positionalen Nachricht; beides anzugeben wirft einen Fehler. |
| `description` | `ReactNode` | — | Sekundärer Inhalt. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` und ein optionales `onClick`. |
| `duration` | `number` | Store-Standard (5000) | Auto-Dismiss in ms; `Infinity` hält ihn offen. `loading` nutzt standardmäßig `Infinity`. |
| `dismissible` | `boolean` | `true` | Bei false können Close, Escape und Swipe ihn nicht schließen. |
| `politeness` | `NoticePoliteness` | aus Intent | Dringlichkeit der Ansage. |
| `onDismiss` | `(toast, reason) => void` | — | Wird einmal aufgerufen, wenn der Toast geht oder entfernt wird. |
| `meta` | `Record<string, unknown>` | — | Deine Daten, unverändert durchgereicht. |

Die Shortcut-Methoden setzen den Intent und überschreiben `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. Der einfache Aufruf ist neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` zeigt einen Loading-Toast und überführt ihn in den Zustand success oder error. Ein Zustand ist Inhalt, ein Patch-Objekt oder eine Funktion des Ergebnisses; lasse einen Zustand weg, um den Toast stattdessen zu schließen. Gibt `{ id, result }` zurück, wobei `result` das Eingabe-Promise spiegelt.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` gibt `false` für einen unbekannten oder schließenden Toast zurück. `toast.dismiss(id?)` schließt einen Toast oder alle. `toast.store` ist der Store, in den die API schreibt.

## createToastStore

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Maximale gleichzeitig offene Toasts; Ganzzahl ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Neuen Toast einreihen oder ältesten offenen mit Grund `limit` schließen. |
| `duration` | `number` | `5000` | Standard-Auto-Dismiss für Nicht-Loading-Toasts; `Infinity` oder endliche Zahl > 0. |
| `maxQueue` | `number` | `100` | Maximale eingereihte Toasts bei `overflow` `"queue"`; Ganzzahl ≥ 0 oder `Infinity`. |

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

Der Store stellt `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` und `destroy` bereit. `pause()` und `resume()` nutzen standardmäßig die Quelle `"manual"`.

Timer laufen nur, solange eine Region mit dem Store verbunden ist, sodass Toasts vor dem Mounten der Region nicht ungesehen ablaufen. Eingereihte Toasts zählen nicht gegen `limit`. Verbinde höchstens eine Region pro Store: Eine zweite Verbindung warnt, da jeder Toast doppelt gerendert würde.

## Toast

| Part | Element | Props | Hinweise |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` oder `id`, `asChild`, li-Props | Registriert den Toast und stellt ihn den Parts bereit. |
| `Toast.Title` | `div` | `asChild`, div-Props | Standardmäßig der Titel des Datensatzes; ohne Inhalt wird nichts gerendert. |
| `Toast.Description` | `div` | `asChild`, div-Props | Standardmäßig die Beschreibung des Datensatzes. |
| `Toast.Action` | `button` | `altText`, `asChild`, button-Props | Schließt den Toast nach der Action, sofern nicht verhindert. |
| `Toast.Close` | `button` | `label`, `asChild`, button-Props | `label` ist standardmäßig `"Close notification"`. |
| `Toast.Progress` | `div` | `asChild`, div-Props | Stellt den Timer über Attribute und Variablen bereit. |

`Toast.Root` wirft einen Fehler, wenn er außerhalb einer `ToastRegion` gerendert wird. Standardinhalte greifen nur, wenn `children` `undefined` ist; `null` rendert einen leeren Part. Ein Title oder Description ohne Inhalt und ohne Children wird nicht gerendert, sodass `aria-labelledby` und `aria-describedby` fehlen. `Toast.Action` warnt bei leerem `altText`.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Ein Klick auf `Toast.Action` führt zuerst das eigene `onClick` des Parts aus, dann `action.onClick` des Datensatzes und schließt dann mit Grund `"action"`. Rufe `event.preventDefault()` auf, um das Schließen zu verhindern.

## Alert

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Kontrollierte Sichtbarkeit; kombiniere sie mit `onOpenChange`. |
| `defaultOpen` | `boolean` | `true` | Anfangssichtbarkeit im unkontrollierten Modus. |
| `onOpenChange` | `(open, reason) => void` | — | Wird bei jeder Sichtbarkeitsänderung aufgerufen. |
| `intent` | `NoticeIntent` | `"neutral"` | Setzt `data-intent` und die Standard-Politeness. |
| `politeness` | `NoticePoliteness` | aus Intent | `role="alert"` bei assertive, `status` bei polite. |
| `duration` | `number` | — | Auto-Close in ms; weglassen zum Offenhalten. |
| `pauseOnHover` | `boolean` | `true` | Pausiert den Auto-Close-Timer beim Hover. |
| `pauseOnFocus` | `boolean` | `true` | Pausiert den Timer, solange der Fokus innen liegt. |
| `pauseWhenHidden` | `boolean` | `true` | Pausiert, wenn das Dokument verborgen ist oder das Fenster den Fokus verliert. |
| `animation` | `AnimationSetting` | deaktiviert | Aktiviert das eingebaute Fade für Enter und Exit. |
| `forceMount` | `boolean` | `false` | Hält den Root im geschlossenen Zustand mit `hidden` gemountet. |
| `asChild` | `boolean` | `false` | Rendert das einzige Kind statt eines `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | An das Root-Element weitergeleitet. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` und `Alert.Progress` akzeptieren `asChild` und die nativen Props ihres Standardelements. `Alert.Action` schließt das Notice nie; füge dein eigenes `onClick` hinzu. Ein Schließen, Timeout oder programmatisches Schließen setzt `data-state="closed"` während des Exits und unmountet danach.

Kontrollierte Nutzung hält `open` in deinem State; die Komponente meldet nur Änderungen:

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` nimmt dieselben Props wie `Alert.Root` plus `announce` und `label`. Ein Banner ist eine `role="region"`-Landmark, daher sagt es sich selbst an, wenn es nach dem Mounten öffnet; übergib `announce={false}`, um das zu deaktivieren. Wenn kein Title gerendert wird, liefert `label` den barrierefreien Namen.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` und `Banner.Progress` verhalten sich wie ihre Alert-Pendants.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Gibt den Store-Snapshot zurück und rendert bei jeder Änderung neu. Übergib einen Store, um eine isolierte Queue zu lesen. Nutze es für Zähler, einen Leerzustand oder einen „Alle schließen“-Button.

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

Die zurückgegebene Funktion ist stabil und ignoriert Aufrufe nach dem Unmount. `announce` wird auch für Code außerhalb von Komponenten exportiert. Rufe sie aus Handlern oder Effects auf, nicht während des Renderns.

## Next.js App Router

Jedes Modul beginnt mit `"use client"`, sodass du das Paket aus einer Server Component importieren und die Region in einem Layout rendern kannst; die Komponenten hydrieren auf dem Client.

Verwende in einer Server Component die flachen Namen (`AlertRoot`, `AlertTitle`, `BannerRoot`, …): Eine Server Component kann nicht per Punkt auf ein Client-Modul zugreifen, daher schlägt `<Alert.Root>` beim Build mit "Element type is invalid" fehl. Die Punktformen `Alert.*`, `Banner.*` und `Toast.*` funktionieren in Client Components.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Der Aufruf von `toast()` während des Server-Renderings wird für den seitenweiten Store mit einer einmaligen Warnung ignoriert. Rufe es stattdessen aus einem Effect oder Event-Handler auf oder übergib einen pro Request erstellten Store.

## Styling hooks

| Part | Attribute |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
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

[Notice für React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
