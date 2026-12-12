# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast-, Alert- und Banner-Primitives für Svelte. Bietet Compound-Parts, eine imperative `toast()`-API über einen seitenweiten Store und einen seitenweiten Announcer. Du kontrollierst das visuelle Styling.

Style jedes Teil mit den `data-*`-Attributen und `--notice-*`-Variablen in den [Root-Styling-Tabellen](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md#styling). Notice liefert kein CSS. Wenn die eingebaute Animation deaktiviert ist, muss deine Exit-Animation aus CSS bestehen: Das Paket wartet darauf (bis zu 10 Sekunden), bevor es das Element entfernt.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Peer-Abhängigkeiten: `@zealakit/notice`, `@zealakit/ui-engine` und `svelte` `^5.26.0` (frühere 5.x-Releases scheitern beim Server-Rendering von `Alert.Root`). Das Paket nutzt ausschließlich Svelte-5-Runes und Snippets.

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | seitenweiter Store | Die Queue, die diese Region rendert. |
| `label` | `string` | `"Notifications"` | Barrierefreier Name; das Hotkey-Label wird angehängt. |
| `hotkey` | `string[]` | `["F8"]` | `KeyboardEvent.code`-Werte und Modifier-Namen, die alle gedrückt sein müssen. Ein leeres Array deaktiviert ihn. |
| `position` | `ToastPosition` | `"bottom-right"` | Als `data-position` für dein CSS gespiegelt. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Wischrichtung, die einen Toast schließt. |
| `swipeThreshold` | `number` | `50` | Pixel, die eine Wischgeste zum Schließen zurücklegen muss. |
| `pauseOnHover` | `boolean` | `true` | Pausiert alle Timer, solange die Region gehovert ist. |
| `pauseOnFocus` | `boolean` | `true` | Pausiert, solange der Fokus innerhalb der Region liegt. |
| `pauseWhenHidden` | `boolean` | `true` | Pausiert, wenn das Dokument verborgen ist oder das Fenster den Fokus verliert. |
| `expanded` | `boolean` | `undefined` | Erzwingt den erweiterten Zustand, statt Hover und Fokus zu folgen. |
| `gap` | `number` | `8` | Abstand in px für `--notice-offset`. |
| `animation` | `AnimationSetting` | deaktiviert | Aktiviert das eingebaute Fade-and-Slide für Enter und Exit. |
| `as` | `string` | `"section"` | Element, das als Region gerendert wird. |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | Rendert einen Toast; die Region setzt den Key. |
| `listProps` | `HTMLOlAttributes` | — | Attribute für das innere `<ol>`. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | An das Region-Element weitergeleitet, mit seinen Props zusammengeführt. |

Die Region rendert eine benannte Landmark mit einer `<ol>` und bleibt auch im leeren Zustand gemountet, damit Landmark und Hotkey schon vor dem ersten Toast existieren.

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Ohne `children`-Snippet zeigt der eingebaute Renderer Titel, Beschreibung, Action und einen `×`-Schließen-Button – jeweils nur, wenn der Datensatz ihn hat. Übergib ein Snippet, um deinen eigenen Toast zu rendern.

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

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **erforderlich** | Der Titelinhalt. |
| `id` | `string` | generiert | ID wiederverwenden, um diesen Toast zu aktualisieren statt einen neuen hinzuzufügen. |
| `intent` | `NoticeIntent` | `"neutral"` | Semantischer Intent; setzt `data-intent`. |
| `title` | `NoticeContent` | — | Alternative zur positionalen Nachricht; beides anzugeben wirft einen Fehler. |
| `description` | `NoticeContent` | — | Sekundärer Inhalt. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText` und ein optionales `onClick`. |
| `duration` | `number` | Store-Standard (5000) | Auto-Dismiss in ms; `Infinity` hält ihn offen. `loading` nutzt standardmäßig `Infinity`. |
| `dismissible` | `boolean` | `true` | Bei false können Close, Escape und Swipe ihn nicht schließen. |
| `politeness` | `NoticePoliteness` | aus Intent | Dringlichkeit der Ansage. |
| `onDismiss` | `(toast, reason) => void` | — | Wird einmal aufgerufen, wenn der Toast geht oder entfernt wird. |
| `meta` | `Record<string, unknown>` | — | Deine Daten, unverändert durchgereicht. |

`NoticeContent` ist ein String oder ein `Snippet`. Die Shortcut-Methoden setzen den Intent und überschreiben `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` zeigt einen Loading-Toast und überführt ihn in den Zustand success oder error. Ein Zustand ist Inhalt, ein Patch-Objekt oder eine Funktion des Ergebnisses; lasse einen Zustand weg, um den Toast stattdessen zu schließen. Gibt `{ id, result }` zurück, wobei `result` das Eingabe-Promise spiegelt.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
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

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Der Store stellt `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` und `destroy` bereit. `pause()` und `resume()` nutzen standardmäßig die Quelle `"manual"`.

Timer laufen nur, solange eine Region mit dem Store verbunden ist, sodass Toasts vor dem Mounten der Region nicht ungesehen ablaufen. Eingereihte Toasts zählen nicht gegen `limit`. Verbinde höchstens eine Region pro Store: Eine zweite Verbindung warnt, da jeder Toast doppelt gerendert würde.

## Toast

| Part | Element | Props | Hinweise |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` oder `id`, `as`, li-Attribute | Registriert den Toast und stellt ihn den Parts bereit. |
| `Toast.Title` | `div` | `as`, `children`-Snippet, div-Attribute | Standardmäßig der Titel des Datensatzes; ohne Inhalt wird nichts gerendert. |
| `Toast.Description` | `div` | `as`, `children`-Snippet, div-Attribute | Standardmäßig die Beschreibung des Datensatzes. |
| `Toast.Action` | `button` | `altText`, `as`, `children`-Snippet, button-Attribute | Schließt den Toast nach der Action, sofern nicht verhindert. |
| `Toast.Close` | `button` | `label`, `as`, `children`-Snippet, button-Attribute | `label` ist standardmäßig `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, `children`-Snippet, div-Attribute | Stellt den Timer über Attribute und Variablen bereit. |

`Toast.Root` wirft einen Fehler, wenn er außerhalb einer `ToastRegion` verwendet wird. Das `children`-Snippet eines Parts erhält `{ toast }`. Standardinhalte greifen nur ohne Snippet; ohne Inhalt und ohne Snippet wird nichts gerendert, sodass `aria-labelledby` und `aria-describedby` fehlen. `Toast.Action` warnt bei leerem `altText`.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Ein Klick auf `Toast.Action` führt zuerst das eigene `onclick` des Parts aus, dann `action.onClick` des Datensatzes und schließt dann mit Grund `"action"`. Rufe `event.preventDefault()` auf, um das Schließen zu verhindern.

## Alert

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Bindbare Sichtbarkeit für `bind:open`. |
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
| `as` | `string` | `"div"` | Element, das als Root gerendert wird. |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | Root-Inhalt; erhält den aktuellen Zustand. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | An das Root-Element weitergeleitet. |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; jeder akzeptiert `as`. `Alert.Action` schließt das Notice nie; füge dein eigenes `onclick` hinzu.

Kontrollierte Nutzung bindet die Sichtbarkeit mit `bind:open`:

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

`Banner.Root` nimmt dieselben Props wie `Alert.Root` plus `announce` und `label`. Ein Banner ist eine `role="region"`-Landmark, daher sagt es sich selbst an, wenn es nach dem Mounten öffnet; übergib `announce={false}`, um das zu deaktivieren. Wenn kein Title gerendert wird, liefert `label` den barrierefreien Namen.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` und `Banner.Progress` verhalten sich wie ihre Alert-Pendants.

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` gibt ein Objekt mit einem reaktiven `current`-Getter zurück, der den Store-Snapshot hält. Lies ihn im Template, in `$derived` oder in einem Effect. Übergib einen Store, um eine isolierte Queue zu lesen.

## announce

Es gibt kein `useAnnounce` in Svelte: `announce` ist eine einfache Funktion, das idiomatische Äquivalent.

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

Rufe sie aus Handlern, Effects oder Modulen auf, nicht während des Renderns. Auf dem Server ist sie ein No-op.

## SvelteKit

Die Region rendert auf dem Server den leeren Server-Snapshot, sodass Server-Markup und erster Client-Render übereinstimmen. `Alert.Root` und `Banner.Root` rendern während SSR ihren anfänglichen offenen Zustand und hydrieren ohne Warnungen; IDs sind SSR-stabil.

Der Aufruf von `toast()` während des Server-Renderings wird für den seitenweiten Store mit einer einmaligen Warnung ignoriert. Rufe es stattdessen aus `onMount`, einem Event-Handler oder einem Client-only-Modul auf oder übergib einen expliziten Store.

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

[Notice für Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
