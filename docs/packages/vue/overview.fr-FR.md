# @zealakit/notice-vue

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitives headless de Toast, Alert et Banner pour Vue. Fournit des composants composés, une API impérative `toast()` sur un store unique à l'échelle de la page et un announcer au niveau de la page. Vous maîtrisez le style visuel.

Stylisez chaque partie avec les attributs `data-*` et variables `--notice-*` des [tableaux de style principaux](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md#styling). Notice ne fournit aucun CSS. Lorsque l'animation intégrée est désactivée, votre animation de sortie doit être en CSS : l'adaptateur l'attend (jusqu'à 10 secondes) avant de supprimer l'élément.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vue @zealakit/ui-engine
```

Dépendances peer : `@zealakit/notice`, `@zealakit/ui-engine` et `vue` `^3.5.2` (3.5.0 et 3.5.1 ne peuvent pas vérifier les types des déclarations publiées).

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
| `as` | `string \| Component` | `"section"` | Élément ou composant à rendre comme la région. |
| `listAttrs` | `Record<string, unknown>` | — | Attributs pour le `<ol>` interne. |
| `...attrs` | — | — | Transmis à l'élément de la région, fusionnés avec ses props. |

Le slot par défaut rend un toast et reçoit `{ toast, index }` ; la région définit la key. La région rend un landmark étiqueté contenant un `<ol>` et reste montée à vide.

```vue
<ToastRegion position="top-right" :hotkey="['F8']" :pause-on-hover="true" />
```

Passez un slot pour rendre votre propre toast ; sans slot, le moteur de rendu intégré affiche le titre, la description, l'action et un bouton de fermeture `×`, chacun uniquement si l'enregistrement le possède.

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

`NoticeContent` est une chaîne, un `VNode` ou une fonction renvoyant `VNodeChild`. Les méthodes raccourcis définissent l'intent et priment sur `options.intent` : `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`.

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
} from "@zealakit/notice-vue";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<NoticeContent>({ limit: 2, duration: 3000 });
```

Le store expose `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` et `destroy`. `pause()` et `resume()` utilisent la source `"manual"` par défaut.

Les minuteurs ne tournent que tant qu'une région est connectée au store, donc les toasts émis avant le montage de la région n'expirent pas sans être vus. Les toasts en file ne comptent pas dans `limit`. Connectez au plus une région par store : une seconde connexion avertit car chaque toast serait rendu deux fois.

## Toast

| Partie | Élément | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` ou `id`, `as`, attrs li | Enregistre le toast et le fournit aux parties. |
| `Toast.Title` | `div` | `as`, attrs div | Prend par défaut le titre de l'enregistrement ; sans contenu, ne rend rien. |
| `Toast.Description` | `div` | `as`, attrs div | Prend par défaut la description de l'enregistrement. |
| `Toast.Action` | `button` | `altText`, `as`, attrs button | Ferme le toast après l'action sauf si empêché. |
| `Toast.Close` | `button` | `label`, `as`, attrs button | `label` vaut `"Close notification"` par défaut. |
| `Toast.Progress` | `div` | `as`, attrs div | Expose le minuteur via des attributs et variables. |

`Toast.Root` lève une erreur s'il est utilisé hors d'un `ToastRegion`. Le contenu par défaut ne s'applique que sans slot par défaut ; sans contenu et sans slot, ne rend rien. `Toast.Action` avertit quand `altText` est vide. Les composants sont des fonctions de rendu aux noms multi-mots (`NoticeToastRoot`), et le paquet ne fournit aucun fichier `.vue`.

```ts
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Cliquer sur `Toast.Action` exécute le `@click` propre du composant, puis le `action.onClick` de l'enregistrement, puis ferme avec la raison `"action"`. Appelez `event.preventDefault()` pour stopper la fermeture.

## Alert

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Visibilité contrôlée pour `v-model:open`. |
| `defaultOpen` | `boolean` | `true` | Visibilité initiale en mode non contrôlé. |
| `intent` | `NoticeIntent` | `"neutral"` | Définit `data-intent` et la politeness par défaut. |
| `politeness` | `NoticePoliteness` | selon intent | `role="alert"` si assertive, `status` si polite. |
| `duration` | `number` | — | Fermeture automatique en ms ; omettez pour garder ouvert. |
| `pauseOnHover` | `boolean` | `true` | Met en pause le minuteur de fermeture automatique au survol. |
| `pauseOnFocus` | `boolean` | `true` | Met en pause le minuteur tant que le focus est à l'intérieur. |
| `pauseWhenHidden` | `boolean` | `true` | Met en pause quand le document est masqué ou la fenêtre perd le focus. |
| `animation` | `AnimationSetting` | désactivé | Active le fade intégré pour l'entrée et la sortie. |
| `forceMount` | `boolean` | `false` | Garde la racine montée avec `hidden` tant qu'elle est fermée. |
| `as` | `string \| Component` | `"div"` | Élément ou composant à rendre comme racine. |
| `...attrs` | — | — | Transmis à l'élément racine. |

Émet : `update:open (open)` pour `v-model:open`, et `openChange (open, reason)`.

```vue
<template>
  <Alert.Root intent="warning">
    <Alert.Title>Storage almost full</Alert.Title>
    <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
    <Alert.Close>×</Alert.Close>
  </Alert.Root>
</template>
```

Parties : `Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close`, `Alert.Progress` ; chacune accepte `as`. `Alert.Action` ne ferme jamais la notification ; ajoutez votre propre `@click`. Le slot par défaut de `Alert.Root` reçoit `{ open, paused }`.

L'usage contrôlé lie la visibilité avec `v-model:open` :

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

`Banner.Root` prend les mêmes props que `Alert.Root` plus `announce` et `label`. Une bannière est un landmark `role="region"`, elle s'annonce donc à l'ouverture après montage ; passez `:announce="false"` pour le désactiver. Lorsqu'aucun Title n'est rendu, `label` fournit le nom accessible.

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

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` et `Banner.Progress` se comportent comme leurs équivalents Alert.

## useToasts

```ts
import { useToasts } from "@zealakit/notice-vue";

const snapshot = useToasts();
snapshot.value.toasts.length;
```

Renvoie un `shallowRef` du snapshot du store qui se met à jour à chaque changement. Passez un store pour lire une file isolée. Utilisez-le pour des compteurs, un état vide ou un bouton "dismiss all".

## useAnnounce

```ts
import { useAnnounce } from "@zealakit/notice-vue";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

La fonction renvoyée est stable et ignore les appels après la fin de portée du composant. `announce` est aussi exporté pour le code hors composants. Appelez-la depuis des gestionnaires ou des hooks de cycle de vie, pas pendant le rendu.

## Nuxt and SSR

La région rend le snapshot serveur vide sur le serveur, de sorte que le balisage serveur et le premier rendu client correspondent. `Alert.Root` et `Banner.Root` rendent leur état ouvert initial pendant le SSR et s'hydratent sans avertissements ; les ids proviennent de `useId()` de Vue.

Appeler `toast()` pendant le rendu serveur est ignoré pour le store de la page, avec un avertissement unique. Appelez-le plutôt depuis `onMounted`, un gestionnaire ou un plugin client uniquement, ou passez un store explicite.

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

[Notice pour Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)

## License

MIT © Zealakit
