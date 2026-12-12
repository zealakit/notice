# @zealakit/notice-vue

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Headless Toast-, Alert- und Banner-Primitives für Vue. Bietet Compound-Komponenten, eine imperative `toast()`-API über einen seitenweiten Store und einen seitenweiten Announcer. Du kontrollierst das visuelle Styling.

Style jedes Teil mit den `data-*`-Attributen und `--notice-*`-Variablen in den [Root-Styling-Tabellen](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md#styling). Notice liefert kein CSS. Wenn die eingebaute Animation deaktiviert ist, muss deine Exit-Animation aus CSS bestehen: Der Adapter wartet darauf (bis zu 10 Sekunden), bevor er das Element entfernt.

> **Note**
> Notice ist ein fokussiertes, headless Set von Benachrichtigungs-Primitives: Toast, Alert und Banner. Es liefert kein CSS und rendert kein gestyltes Markup; jedes Teil stellt `data-*`-Attribute und CSS-Variablen für eigenes Styling bereit. Snackbars mit Tab-übergreifenden Queues, Push-/OS-Benachrichtigungen und Notification-Center sind nicht implementiert.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

Peer-Abhängigkeiten: `@zealakit/notice`, `@zealakit/ui-engine` und `vue` `^3.5.2` (3.5.0 und 3.5.1 können die veröffentlichten Deklarationen nicht typprüfen).

## Import

```vue
<script setup lang="ts">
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
} from "@zealakit/notice-vue";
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
| `as` | `string \| Component` | `"section"` | Element oder Komponente, die als Region gerendert wird. |
| `listAttrs` | `Record<string, unknown>` | — | Attribute für das innere `<ol>`. |
| `...attrs` | — | — | Werden an das Region-Element durchgereicht und mit seinen Props zusammengeführt. |

Der Standard-Slot rendert einen Toast und erhält `{ toast, index }`; die Region setzt den Key. Die Region rendert eine benannte Landmark mit einer `<ol>` und bleibt auch im leeren Zustand gemountet.

```vue
<ToastRegion position="top-right" :hotkey="['F8']" :pause-on-hover="true" />
```

Übergib einen Slot, um deinen eigenen Toast zu rendern; ohne Slot zeigt der eingebaute Renderer Titel, Beschreibung, Action und einen `×`-Schließen-Button – jeweils nur, wenn der Datensatz ihn hat.

```vue
<template>
  <ToastRegion>
    <template #default="{ toast: record }">
      <Toast.Root :toast="record">
        <Toast.Title />
        <Toast.Description />
        <Toast.Close>×</Toast.Close>
      </Toast.Root>
    </template>
  </ToastRegion>
</template>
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

`NoticeContent` ist ein String, ein `VNode` oder eine Funktion, die `VNodeChild` zurückgibt. Die Shortcut-Methoden setzen den Intent und überschreiben `options.intent`: `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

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
} from "@zealakit/notice-vue";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Der Store stellt `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` und `destroy` bereit. `pause()` und `resume()` nutzen standardmäßig die Quelle `"manual"`.

Timer laufen nur, solange eine Region mit dem Store verbunden ist, sodass Toasts vor dem Mounten der Region nicht ungesehen ablaufen. Eingereihte Toasts zählen nicht gegen `limit`. Verbinde höchstens eine Region pro Store: Eine zweite Verbindung warnt, da jeder Toast doppelt gerendert würde.

## Toast

| Part | Element | Props | Hinweise |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` oder `id`, `as`, li-Attrs | Registriert den Toast und stellt ihn den Parts bereit. |
| `Toast.Title` | `div` | `as`, div-Attrs | Standardmäßig der Titel des Datensatzes; ohne Inhalt wird nichts gerendert. |
| `Toast.Description` | `div` | `as`, div-Attrs | Standardmäßig die Beschreibung des Datensatzes. |
| `Toast.Action` | `button` | `altText`, `as`, button-Attrs | Schließt den Toast nach der Action, sofern nicht verhindert. |
| `Toast.Close` | `button` | `label`, `as`, button-Attrs | `label` ist standardmäßig `"Close notification"`. |
| `Toast.Progress` | `div` | `as`, div-Attrs | Stellt den Timer über Attribute und Variablen bereit. |

`Toast.Root` wirft einen Fehler, wenn er außerhalb einer `ToastRegion` verwendet wird. Standardinhalte greifen nur ohne Standard-Slot; ohne Inhalt und ohne Slot wird nichts gerendert. `Toast.Action` warnt bei leerem `altText`. Die Komponenten sind Render-Funktionen mit mehrteiligen Namen (`NoticeToastRoot`), und das Paket liefert keine `.vue`-Dateien.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Ein Klick auf `Toast.Action` führt zuerst das eigene `@click` der Komponente aus, dann `action.onClick` des Datensatzes und schließt dann mit Grund `"action"`. Rufe `event.preventDefault()` auf, um das Schließen zu verhindern.

## Alert

| Prop | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Kontrollierte Sichtbarkeit für `v-model:open`. |
| `defaultOpen` | `boolean` | `true` | Anfangssichtbarkeit im unkontrollierten Modus. |
| `intent` | `NoticeIntent` | `"neutral"` | Setzt `data-intent` und die Standard-Politeness. |
| `politeness` | `NoticePoliteness` | aus Intent | `role="alert"` bei assertive, `status` bei polite. |
| `duration` | `number` | — | Auto-Close in ms; weglassen zum Offenhalten. |
| `pauseOnHover` | `boolean` | `true` | Pausiert den Auto-Close-Timer beim Hover. |
| `pauseOnFocus` | `boolean` | `true` | Pausiert den Timer, solange der Fokus innen liegt. |
| `pauseWhenHidden` | `boolean` | `true` | Pausiert, wenn das Dokument verborgen ist oder das Fenster den Fokus verliert. |
| `animation` | `AnimationSetting` | deaktiviert | Aktiviert das eingebaute Fade für Enter und Exit. |
| `forceMount` | `boolean` | `false` | Hält den Root im geschlossenen Zustand mit `hidden` gemountet. |
| `as` | `string \| Component` | `"div"` | Element oder Komponente, die als Root gerendert wird. |
| `...attrs` | — | — | Werden an das Root-Element durchgereicht. |

Emits: `update:open (open)` für `v-model:open` und `openChange (open, reason)`.

```vue
<template>
  <Alert.Root intent="warning">
    <Alert.Title>Storage almost full</Alert.Title>
    <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

Parts: `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress`; jeder akzeptiert `as`. `Alert.Action` schließt das Notice nie; füge dein eigenes `@click` hinzu. Der Standard-Slot von `Alert.Root` erhält `{ open, paused }`.

Kontrollierte Nutzung bindet die Sichtbarkeit mit `v-model:open`:

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(true);
</script>

<template>
  <Alert.Root v-model:open="open" intent="info">
    <Alert.Title>Heads up</Alert.Title>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

## Banner

`Banner.Root` nimmt dieselben Props wie `Alert.Root` plus `announce` und `label`. Ein Banner ist eine `role="region"`-Landmark, daher sagt es sich selbst an, wenn es nach dem Mounten öffnet; übergib `:announce="false"`, um das zu deaktivieren. Wenn kein Title gerendert wird, liefert `label` den barrierefreien Namen.

```vue
<script setup lang="ts">
import { ref } from "vue";

const bannerOpen = ref(true);
</script>

<template>
  <Banner.Root v-model:open="bannerOpen" label="Announcements">
    <Banner.Title>Scheduled maintenance tonight</Banner.Title>
    <Banner.Close label="Dismiss announcement">×</Banner.Close>
  </Banner.Root>
</template>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` und `Banner.Progress` verhalten sich wie ihre Alert-Pendants.

## useToasts

```ts
import { useToasts } from "@zealakit/notice-vue";

const snapshot = useToasts();
snapshot.value.toasts.length;
```

Gibt ein `shallowRef` des Store-Snapshots zurück, das sich bei jeder Änderung aktualisiert. Übergib einen Store, um eine isolierte Queue zu lesen. Nutze es für Zähler, einen Leerzustand oder einen „Alle schließen“-Button.

## useAnnounce

```ts
import { useAnnounce } from "@zealakit/notice-vue";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

Die zurückgegebene Funktion ist stabil und ignoriert Aufrufe nach Ende des Komponenten-Scopes. `announce` wird auch für Code außerhalb von Komponenten exportiert. Rufe sie aus Handlern oder Lifecycle-Hooks auf, nicht während des Renderns.

## Nuxt and SSR

Die Region rendert auf dem Server den leeren Server-Snapshot, sodass Server-Markup und erster Client-Render übereinstimmen. `Alert.Root` und `Banner.Root` rendern während SSR ihren anfänglichen offenen Zustand und hydrieren ohne Warnungen; IDs stammen aus Vues `useId()`.

Der Aufruf von `toast()` während des Server-Renderings wird für den seitenweiten Store mit einer einmaligen Warnung ignoriert. Rufe es stattdessen aus `onMounted`, einem Handler oder einem Client-only-Plugin auf oder übergib einen expliziten Store.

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

[Notice für Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)

## License

MIT © Zealakit
