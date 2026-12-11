# @zealakit/notice-react

[English](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitives headless de Toast, Alert et Banner pour React. Fournit des composants composés, une API impérative `toast()` sur un store unique à l'échelle de la page et un announcer au niveau de la page. Vous maîtrisez le style visuel.

Stylisez chaque partie avec les attributs `data-*` et variables `--notice-*` des [tableaux de style principaux](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md#styling). Notice ne fournit aucun CSS. Lorsque l'animation intégrée est désactivée, votre animation de sortie doit être en CSS : l'adaptateur l'attend (jusqu'à 10 secondes) avant de supprimer l'élément.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine
```

Dépendances peer : `@zealakit/notice`, `@zealakit/ui-engine`, `react` et `react-dom` `^18.0.0 || ^19.0.0`.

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

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<ReactNode>` | store de la page | La file que cette région rend. |
| `label` | `string` | `"Notifications"` | Nom accessible ; le libellé du raccourci est ajouté à la suite. |
| `hotkey` | `readonly string[]` | `["F8"]` | Valeurs `KeyboardEvent.code` et noms de modificateurs devant tous être pressés. Un tableau vide le désactive. |
| `position` | `ToastPosition` | `"bottom-right"` | Reflété comme `data-position` pour votre CSS. |
| `swipeDirection` | `SwipeDirection` | `"right"` | Direction de balayage qui ferme un toast. |
| `swipeThreshold` | `number` | `50` | Pixels qu'un balayage doit parcourir pour fermer. |
| `pauseOnHover` | `boolean` | `true` | Met en pause tous les minuteurs pendant le survol de la région. |
| `pauseOnFocus` | `boolean` | `true` | Met en pause tant que le focus est dans la région. |
| `pauseWhenHidden` | `boolean` | `true` | Met en pause quand le document est masqué ou la fenêtre perd le focus. |
| `expanded` | `boolean` | `undefined` | Force l'état étendu au lieu de suivre le survol et le focus. |
| `gap` | `number` | `8` | Espacement en px utilisé par `--notice-offset`. |
| `animation` | `AnimationSetting` | désactivé | Active le fade-and-slide intégré pour l'entrée et la sortie. |
| `children` | `(toast: ToastRecord<ReactNode>, index: number) => ReactNode` | `DefaultToast` | Rend un toast ; la région définit la key. |
| `listProps` | `ComponentPropsWithoutRef<"ol">` | — | Props pour l'élément liste interne. |
| `...section props` | `ComponentPropsWithoutRef<"section">` | — | Transmises au `<section>` de la région ; `ref` le cible. |

Montez la région une fois, près de la racine de l'application. Elle rend un `<section>` étiqueté contenant un `<ol>` et reste montée à vide, afin que le landmark et son raccourci existent avant le premier toast.

```tsx
<ToastRegion position="top-right" hotkey={["F8"]} pauseOnHover />
```

Le moteur de rendu par défaut affiche le titre, la description, l'action et un bouton de fermeture `×`, chacun uniquement si l'enregistrement le possède. Passez `children` pour rendre votre propre toast.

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

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `message` | `ReactNode` | **requis** | Le contenu du titre. |
| `id` | `string` | généré | Réutilisez un id pour mettre à jour ce toast au lieu d'en ajouter un. |
| `intent` | `NoticeIntent` | `"neutral"` | Intention sémantique ; définit `data-intent`. |
| `title` | `ReactNode` | — | Alternative au message positionnel ; passer les deux lève une erreur. |
| `description` | `ReactNode` | — | Contenu secondaire. |
| `action` | `ToastAction<ReactNode>` | — | `label`, `altText` et un `onClick` optionnel. |
| `duration` | `number` | défaut du store (5000) | Fermeture auto en ms ; `Infinity` le garde ouvert. `loading` vaut `Infinity` par défaut. |
| `dismissible` | `boolean` | `true` | Si false, Close, Escape et le balayage ne peuvent pas le fermer. |
| `politeness` | `NoticePoliteness` | selon intent | Urgence de l'annonce. |
| `onDismiss` | `(toast, reason) => void` | — | Appelé une fois quand le toast part ou est supprimé. |
| `meta` | `Record<string, unknown>` | — | Vos données, transmises intactes. |

Les méthodes raccourcis définissent l'intent et priment sur `options.intent` : `toast.info`, `toast.success`, `toast.warning`, `toast.error`, `toast.loading`. L'appel simple est neutral.

```tsx
toast("Draft saved", { description: "You can keep editing." });
toast.success("Saved", { duration: 3000 });
toast.error("Sync failed", { duration: Infinity });
```

`toast.promise(input, states, options?)` affiche un toast loading et le résout en état success ou error. Un état est un contenu, un objet patch ou une fonction de la valeur résolue ; omettez un état pour fermer le toast à la place. Il renvoie `{ id, result }`, où `result` reflète la promesse d'entrée.

```tsx
const { result } = toast.promise(saveDocument(), {
  loading: "Saving…",
  success: "Saved",
  error: (error) => `Could not save: ${(error as Error).message}`,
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

```tsx
import { createToastStore, getDefaultToastStore } from "@zealakit/notice-react";

getDefaultToastStore().configure({ limit: 5, overflow: "dismiss-oldest" });

const widgetStore = createToastStore<ReactNode>({ limit: 2, duration: 3000 });
```

Le store expose `add`, `update`, `dismiss`, `remove`, `clear`, `get`, `getTiming`, `getSnapshot`, `getServerSnapshot`, `subscribe`, `configure`, `getOptions`, `connect`, `pause`, `resume` et `destroy`. `pause()` et `resume()` utilisent la source `"manual"` par défaut.

Les minuteurs ne tournent que tant qu'une région est connectée au store, donc les toasts émis avant le montage de la région n'expirent pas sans être vus. Les toasts en file ne comptent pas dans `limit`. Connectez au plus une région par store : une seconde connexion avertit car chaque toast serait rendu deux fois.

## Toast

| Partie | Élément | Props | Notes |
| --- | --- | --- | --- |
| `Toast.Root` | `li` | `toast` ou `id`, `asChild`, props li | Enregistre le toast et le fournit aux parties. |
| `Toast.Title` | `div` | `asChild`, props div | Prend par défaut le titre de l'enregistrement ; sans contenu, ne rend rien. |
| `Toast.Description` | `div` | `asChild`, props div | Prend par défaut la description de l'enregistrement. |
| `Toast.Action` | `button` | `altText`, `asChild`, props button | Ferme le toast après l'action sauf si empêché. |
| `Toast.Close` | `button` | `label`, `asChild`, props button | `label` vaut `"Close notification"` par défaut. |
| `Toast.Progress` | `div` | `asChild`, props div | Expose le minuteur via des attributs et variables. |

`Toast.Root` lève une erreur s'il est rendu hors d'un `ToastRegion`. Le contenu par défaut ne s'applique que si `children` vaut `undefined` ; passer `null` rend une partie vide. Un Title ou Description sans contenu et sans children n'est pas rendu, donc `aria-labelledby` et `aria-describedby` restent absents. `Toast.Action` avertit quand `altText` est vide.

```tsx
toast("Message archived", {
  action: {
    label: "Undo",
    altText: "Undo archive",
    onClick: () => toast.info("Message restored"),
  },
});
```

Cliquer sur `Toast.Action` exécute le `onClick` propre de la partie, puis le `action.onClick` de l'enregistrement, puis ferme avec la raison `"action"`. Appelez `event.preventDefault()` pour stopper la fermeture.

## Alert

| Prop | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Visibilité contrôlée ; associez-la à `onOpenChange`. |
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
| `asChild` | `boolean` | `false` | Rend l'unique enfant au lieu d'un `<div>`. |
| `...div props` | `ComponentPropsWithoutRef<"div">` | — | Transmises à l'élément racine. |

```tsx
<Alert.Root intent="warning">
  <Alert.Title>Storage almost full</Alert.Title>
  <Alert.Description>Delete a few files to keep syncing.</Alert.Description>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

`Alert.Title`, `Alert.Description`, `Alert.Action`, `Alert.Close` et `Alert.Progress` acceptent `asChild` et les props natives de leur élément par défaut. `Alert.Action` ne ferme jamais la notification ; ajoutez votre propre `onClick`. Une fermeture, un délai ou une fermeture programmatique définit `data-state="closed"` pendant la sortie, puis démonte.

L'usage contrôlé conserve `open` dans votre état ; le composant ne fait que signaler les changements :

```tsx
const [open, setOpen] = useState(true);

<Alert.Root open={open} onOpenChange={setOpen} intent="info">
  <Alert.Title>Heads up</Alert.Title>
  <Alert.Close>×</Alert.Close>
</Alert.Root>
```

## Banner

`Banner.Root` prend les mêmes props que `Alert.Root` plus `announce` et `label`. Une bannière est un landmark `role="region"`, elle s'annonce donc à l'ouverture après montage ; passez `announce={false}` pour le désactiver. Lorsqu'aucun Title n'est rendu, `label` fournit le nom accessible.

```tsx
<Banner.Root open={bannerOpen} onOpenChange={setBannerOpen} label="Announcements">
  <Banner.Title>Scheduled maintenance tonight</Banner.Title>
  <Banner.Close>×</Banner.Close>
</Banner.Root>
```

`Banner.Title`, `Banner.Description`, `Banner.Action`, `Banner.Close` et `Banner.Progress` se comportent comme leurs équivalents Alert.

## useToasts

```tsx
import { useToasts } from "@zealakit/notice-react";

const { toasts, queued, paused } = useToasts();
```

Renvoie le snapshot du store et se re-rend à chaque changement. Passez un store pour lire une file isolée. Utilisez-le pour des compteurs, un état vide ou un bouton "dismiss all".

## useAnnounce

```tsx
import { useAnnounce } from "@zealakit/notice-react";

const announce = useAnnounce();
announce("Report exported", { politeness: "assertive" });
```

La fonction renvoyée est stable et ignore les appels après démontage. `announce` est aussi exporté pour le code hors composants. Appelez-la depuis des gestionnaires ou des effets, pas pendant le rendu.

## Next.js App Router

Chaque module commence par `"use client"`, vous pouvez donc importer le paquet depuis un Server Component et rendre la région dans un layout ; les composants s'hydratent côté client.

Dans un Server Component, utilisez les noms plats (`AlertRoot`, `AlertTitle`, `BannerRoot`, …) : un Server Component ne peut pas accéder par point à un module client, donc `<Alert.Root>` échoue au build avec "Element type is invalid". Les formes pointées `Alert.*`, `Banner.*` et `Toast.*` fonctionnent dans les Client Components.

```tsx
"use client";

import { ToastRegion } from "@zealakit/notice-react";

export function Toaster() {
  return <ToastRegion position="bottom-right" />;
}
```

Appeler `toast()` pendant le rendu serveur est ignoré pour le store de la page, avec un avertissement unique. Appelez-le plutôt depuis un effet ou un gestionnaire d'événement, ou passez un store explicite créé par requête.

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

[Notice pour React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)

## License

MIT © Zealakit
