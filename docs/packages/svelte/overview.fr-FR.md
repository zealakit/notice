# @zealakit/notice-svelte

[English](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitives headless de Toast, Alert et Banner pour Svelte. Fournit des parties composées, une API impérative `toast()` sur un store unique à l'échelle de la page et un announcer au niveau de la page. Vous maîtrisez le style visuel.

Stylisez chaque partie avec les attributs `data-*` et variables `--notice-*` des [tableaux de style principaux](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md#styling). Notice ne fournit aucun CSS. Lorsque l'animation intégrée est désactivée, votre animation de sortie doit être en CSS : le paquet l'attend (jusqu'à 10 secondes) avant de supprimer l'élément.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-svelte @zealakit/ui-engine
```

Dépendances peer : `@zealakit/notice`, `@zealakit/ui-engine` et `svelte` `^5.26.0` (les versions 5.x antérieures échouent lors du rendu serveur de `Alert.Root`). Le paquet utilise uniquement les runes et snippets de Svelte 5.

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

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<NoticeContent>` | store de la page | La file que cette région rend. |
| `label` | `string` | `"Notifications"` | Nom accessible ; le libellé du raccourci est ajouté à la suite. |
| `hotkey` | `string[]` | `["F8"]` | Valeurs `KeyboardEvent.code` et noms de modificateurs devant tous être pressés. Un tableau vide le désactive. |
| `position` | `ToastPosition` | `"bottom-right"` | Reflété comme `data-position` pour votre CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Direction de balayage qui ferme un toast. |
| `swipeThreshold` | `number` | `50` | Pixels qu'un balayage doit parcourir pour fermer. |
| `pauseOnHover` | `boolean` | `true` | Met en pause tous les minuteurs pendant le survol de la région. |
| `pauseOnFocus` | `boolean` | `true` | Met en pause tant que le focus est dans la région. |
| `pauseWhenHidden` | `boolean` | `true` | Met en pause quand le document est masqué ou la fenêtre perd le focus. |
| `expanded` | `boolean` | `undefined` | Force l'état étendu au lieu de suivre le survol et le focus. |
| `gap` | `number` | `8` | Espacement en px utilisé par `--notice-offset`. |
| `animation` | `AnimationSetting` | désactivé | Active le fade-and-slide intégré pour l'entrée et la sortie. |
| `as` | `string` | `"section"` | Élément à rendre comme la région. |
| `children` | `Snippet<[ToastRecord<NoticeContent>, number]>` | `DefaultToast` | Rend un toast ; la région définit la key. |
| `listProps` | `HTMLOlAttributes` | — | Attributs pour le `<ol>` interne. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Transmis à l'élément de la région, fusionnés avec ses props. |

La région rend un landmark étiqueté contenant un `<ol>` et reste montée à vide, afin que le landmark et son raccourci existent avant le premier toast.

```svelte
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Sans snippet `children`, le moteur de rendu intégré affiche le titre, la description, l'action et un bouton de fermeture `×`, chacun uniquement si l'enregistrement le possède. Passez un snippet pour rendre votre propre toast.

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

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `message` | `NoticeContent` | **requis** | Le contenu du titre. |
| `id` | `string` | généré | Réutilisez un id pour mettre à jour ce toast au lieu d'en ajouter un. |
| `intent` | `NoticeIntent` | `"neutral"` | Intention sémantique ; définit `data-intent`. |
| `title` | `NoticeContent` | — | Alternative au message positionnel ; passer les deux lève une erreur. |
| `description` | `NoticeContent` | — | Contenu secondaire. |
| `action` | `ToastAction<NoticeContent>` | — | `label`, `altText` et un `onClick` optionnel. |
| `duration` | `number` | défaut du store (5000) | Fermeture auto en ms ; `Infinity` le garde ouvert. `loading` vaut `Infinity` par défaut. |
| `dismissible` | `boolean` | `true` | Si false, Close, Escape et le balayage ne peuvent pas le fermer. |
| `politeness` | `NoticePoliteness` | selon intent | Urgence de l'annonce. |
| `onDismiss` | `(toast, reason) => void` | — | Appelé une fois quand le toast part ou est supprimé. |
| `meta` | `Record<string, unknown>` | — | Vos données, transmises intactes. |

`NoticeContent` est une chaîne ou un `Snippet`. Les méthodes raccourcis définissent l'intent et priment sur `options.intent` : `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

```ts
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` affiche un toast loading et le résout en état success ou error. Un état est un contenu, un objet patch ou une fonction de la valeur résolue ; omettez un état pour fermer le toast à la place. Il renvoie `{ id, result }`, où `result` reflète la promesse d'entrée.

```ts
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: (value: string) => `Changes saved: ${value}`,
  error: (error: unknown) => `Could not save: ${(error as Error).message}`,
});

await result;
```

`toast.update(id, patch)` renvoie `false` pour un toast inconnu ou en cours de fermeture. `toast.dismiss(id?)` ferme un toast ou tous. `toast.store` est le store dans lequel écrit l'API.

## createToastStore

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `limit` | `number` | `3` | Nombre maximal de toasts ouverts simultanément ; entier ≥ 1. |
| `overflow` | `"queue" \| "dismiss-oldest"` | `"queue"` | Met le nouveau toast en file ou ferme le plus ancien ouvert avec la raison `limit`. |
| `duration` | `number` | `5000` | Fermeture auto par défaut des toasts non loading ; `Infinity` ou nombre fini > 0. |
| `maxQueue` | `number` | `100` | Nombre maximal de toasts en file quand `overflow` vaut `"queue"` ; entier ≥ 0 ou `Infinity`. |

```ts
import {
  createToastStore,
  getDefaultToastStore,
  type NoticeContent,
} from "@zealakit/notice-svelte";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Le store expose `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` et `destroy`. `pause()` et `resume()` utilisent la source `"manual"` par défaut.

Les minuteurs ne tournent que tant qu'une région est connectée au store, donc les toasts émis avant le montage de la région n'expirent pas sans être vus. Les toasts en file ne comptent pas dans `limit`. Connectez au plus une région par store : une seconde connexion avertit car chaque toast serait rendu deux fois.

## Toast

| Partie | Élément | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` ou `id`, `as`, attributs li | Enregistre le toast et le fournit aux parties. |
| `Toast.Title` | `div` | `as`, snippet `children`, attributs div | Prend par défaut le titre de l'enregistrement ; sans contenu, ne rend rien. |
| `Toast.Description` | `div` | `as`, snippet `children`, attributs div | Prend par défaut la description de l'enregistrement. |
| `Toast.Action` | `button` | `altText`, `as`, snippet `children`, attributs button | Ferme le toast après l'action sauf si empêché. |
| `Toast.Close` | `button` | `label`, `as`, snippet `children`, attributs button | `label` vaut `"Close notification"` par défaut. |
| `Toast.Progress` | `div` | `as`, snippet `children`, attributs div | Expose le minuteur via des attributs et variables. |

`Toast.Root` lève une erreur s'il est utilisé hors d'un `ToastRegion`. Le snippet `children` d'une partie reçoit `{ toast }`. Le contenu par défaut ne s'applique que sans snippet ; sans contenu et sans snippet, ne rend rien, donc `aria-labelledby` et `aria-describedby` restent absents. `Toast.Action` avertit quand `altText` est vide.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Cliquer sur `Toast.Action` exécute le `onclick` propre de la partie, puis le `action.onClick` de l'enregistrement, puis ferme avec la raison `"action"`. Appelez `event.preventDefault()` pour stopper la fermeture.

## Alert

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Visibilité connectable pour `bind:open`. |
| `defaultOpen` | `boolean` | `true` | Visibilité initiale en mode non contrôlé. |
| `onOpenChange` | `(open, reason) => void` | — | Appelé à chaque changement de visibilité. |
| `intent` | `NoticeIntent` | `"neutral"` | Définit `data-intent` et la politeness par défaut. |
| `politeness` | `NoticePoliteness` | selon intent | `role="alert"` si assertive, `status` si polite. |
| `duration` | `number` | — | Fermeture automatique en ms ; omettez pour garder ouvert. |
| `pauseOnHover` | `boolean` | `true` | Met en pause le minuteur de fermeture automatique au survol. |
| `pauseOnFocus` | `boolean` | `true` | Met en pause le minuteur tant que le focus est à l'intérieur. |
| `pauseWhenHidden` | `boolean` | `true` | Met en pause quand le document est masqué ou la fenêtre perd le focus. |
| `animation` | `AnimationSetting` | désactivé | Active le fade intégré pour l'entrée et la sortie. |
| `forceMount` | `boolean` | `false` | Garde la racine montée avec `hidden` tant qu'elle est fermée. |
| `as` | `string` | `"div"` | Élément à rendre comme racine. |
| `children` | `Snippet<[{ open: boolean; paused: boolean }]>` | — | Contenu racine ; reçoit l'état actuel. |
| `...rest` | `HTMLAttributes<HTMLElement>` | — | Transmis à l'élément racine. |

```svelte
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

Parties : `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress` ; chacune accepte `as`. `Alert.Action` ne ferme jamais la notification ; ajoutez votre propre `onclick`.

L'usage contrôlé lie la visibilité avec `bind:open` :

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

`Banner.Root` prend les mêmes props que `Alert.Root` plus `announce` et `label`. Une bannière est un landmark `role="region"`, elle s'annonce donc à l'ouverture après montage ; passez `announce={false}` pour le désactiver. Lorsqu'aucun Title n'est rendu, `label` fournit le nom accessible.

```svelte
<script lang="ts">
  let bannerOpen = $state(true);
</script>

<Banner.Root bind:open={bannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` et `Banner.Progress` se comportent comme leurs équivalents Alert.

## useToasts

```svelte
<script lang="ts">
  import { useToasts } from "@zealakit/notice-svelte";

  const toasts = useToasts();
</script>

<p>{toasts.current.toasts.length} visible</p>
```

`useToasts(store?)` renvoie un objet avec un getter réactif `current` contenant le snapshot du store. Lisez-le dans un template, un `$derived` ou un effet. Passez un store pour lire une file isolée.

## announce

Il n'y a pas de `useAnnounce` dans Svelte : `announce` est une fonction simple, l'équivalent idiomatique.

```svelte
<script lang="ts">
  import { announce } from "@zealakit/notice-svelte";
</script>

<button type="button" onclick={() => announce("Report exported")}>
  Announce
</button>
```

Appelez-la depuis des gestionnaires, des effets ou des modules, pas pendant le rendu. C'est un no-op sur le serveur.

## SvelteKit

La région rend le snapshot serveur vide sur le serveur, de sorte que le balisage serveur et le premier rendu client correspondent. `Alert.Root` et `Banner.Root` rendent leur état ouvert initial pendant le SSR et s'hydratent sans avertissements ; les ids sont stables en SSR.

Appeler `toast()` pendant le rendu serveur est ignoré pour le store de la page, avec un avertissement unique. Appelez-le plutôt depuis `onMount`, un gestionnaire d'événement ou un module client uniquement, ou passez un store explicite.

## Styling hooks

| Partie | Attributs |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Parts | `data-notice-part` (`title`, `description`, `action`, `close`, `progress`), `data-state`, `data-intent` |

Les tableaux complets se trouvent dans l'[aperçu principal](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md#styling). Un toast minuté expose son temps restant sur la partie progress ; ce CSS le dessine :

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

[Notice pour Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

## License

MIT © Zealakit
