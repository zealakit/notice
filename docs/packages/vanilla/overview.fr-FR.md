# @zealakit/notice-vanilla

[English](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitives headless de Toast, Alert et Banner pour TypeScript et JavaScript pur. Fournit des contrôleurs explicites qui renvoient des prop getters, un mode géré qui construit le balisage pour vous, et la même API impérative `toast()` que les adaptateurs de frameworks. Vous maîtrisez le style visuel.

Stylisez chaque partie avec les attributs `data-*` et variables `--notice-*` des [tableaux de style principaux](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md#styling). Notice ne fournit aucun CSS. Lorsque l'animation intégrée est désactivée, votre animation de sortie doit être en CSS : le contrôleur l'attend (jusqu'à 10 secondes) avant de supprimer le toast.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Install

```bash
pnpm add @zealakit/notice @zealakit/notice-vanilla @zealakit/ui-engine
```

Dépendances peer : `@zealakit/notice` et `@zealakit/ui-engine`. ESM uniquement.

## Public API

| Export | Rôle |
| --- | --- |
| `createToastRegion(options?)` | Crée le contrôleur de la région de toasts. Sans `container`, renvoie des prop getters ; avec `container`, construit et réconcilie aussi le balisage. |
| `createAlert(options?)` | Crée un contrôleur d'alerte, optionnellement lié à des éléments existants. |
| `createBanner(options?)` | Crée un contrôleur de bannière, optionnellement lié à des éléments existants. |
| `applyProps(element, props)` | Applique un dictionnaire de props Core à un élément ; renvoie un nettoyage qui le restaure. |
| `toast(message, options?)` | API impérative sur le store par défaut de la page ; aussi `toast.info`, `.success`, `.warning`, `.error`, `.loading`, `.promise`, `.update`, `.dismiss`. |
| `createToastStore(options?)` | Une file isolée pour un widget, une modale ou un test. |
| `getDefaultToastStore()` | Le store global de la page dans lequel écrit chaque appel à `toast()`. |
| `announce(message, options?)` | Envoie du texte aux lecteurs d'écran sans rien rendre. |

### `createToastRegion` options

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `store` | `ToastStore<ToastContent>` | store de la page | La file que cette région rend. |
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
| `container` | `HTMLElement` | — | Mode géré : crée la région et la liste dans cet élément. |
| `render` | `(toast, parts) => HTMLElement` | moteur de rendu intégré | Mode géré : construit un toast. |
| `update` | `(toast, element, parts) => void` | re-rendu au changement de contenu | Mode géré : met à jour un élément toast existant. |

`ToastContent` est `string | Node`. Sans `container`, le contrôleur ne touche pas au DOM tant que vous n'appliquez pas ses props. Avec `container`, il crée un `<section>` et un `<ol>`, identifie les toasts par id et ne supprime un élément qu'une fois la sortie de Core terminée.

### `createAlert` / `createBanner` options

| Option | Type | Par défaut | Description |
| --- | --- | --- | --- |
| `elements` | `DismissibleElements` | — | Lie ces éléments (`root`, `title`, `description`, `action`, `close`, `progress`) au lieu d'utiliser des prop getters. |
| `open` | `boolean` | — | Visibilité contrôlée ; passez la nouvelle valeur via `setOptions`. |
| `defaultOpen` | `boolean` | `true` | Visibilité initiale en mode non contrôlé. |
| `onOpenChange` | `(open, reason) => void` | — | Appelé à chaque changement de visibilité. |
| `intent` | `NoticeIntent` | `"neutral"` | Définit `data-intent` et la politeness par défaut. |
| `politeness` | `NoticePoliteness` | selon intent | Urgence de l'annonce. |
| `duration` | `number` | — | Fermeture automatique en ms ; omettez pour garder ouvert. |
| `pauseOnHover` | `boolean` | `true` | Met en pause le minuteur de fermeture automatique au survol. |
| `pauseOnFocus` | `boolean` | `true` | Met en pause le minuteur tant que le focus est à l'intérieur. |
| `pauseWhenHidden` | `boolean` | `true` | Met en pause quand le document est masqué ou la fenêtre perd le focus. |
| `animation` | `AnimationSetting` | désactivé | Active le fade intégré pour l'entrée et la sortie. |
| `id` | `string` | id de l'élément ou généré | Id racine utilisé pour le câblage ARIA. |
| `closeLabel` | `string` | `"Dismiss"` | Nom accessible du bouton de fermeture. |
| `label` | `string` | — | Banner uniquement : nom accessible utilisé jusqu'à l'enregistrement d'un Title. |
| `announce` | `boolean` | `true` | Banner uniquement : annonce à l'ouverture après montage. |

Les deux contrôleurs renvoient le contrôleur Core plus `isOpen()` et `destroy()`. Sans `elements`, vous obtenez `getRootProps()`, `getTitleProps()`, `getDescriptionProps()`, `getActionProps()`, `getCloseProps()` et `getProgressProps()`.

## Markup

Le moteur de rendu intégré produit ce balisage, sans classes et sans styles :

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

Les attributs changent selon l'état : `data-paused` pendant la pause d'un minuteur, `data-expanded` lorsque la région est ouverte, `data-swipe` pendant un geste et `data-state="closed"` pendant une sortie. Les racines toast exposent `--notice-index`, `--notice-height` et `--notice-offset` pour l'empilement.

## Usage

`createToastRegion` renvoie le contrôleur Core plus `getToasts()` et un `destroy()` idempotent. Sans `container`, appliquez les getters de région, de liste et de parties à vos propres éléments, comme dans le deuxième exemple.

Le mode géré crée et réconcilie la région pour vous :

```ts
import { createToastRegion, toast } from "@zealakit/notice-vanilla";

const region = createToastRegion({ container: document.body });

toast.success("Saved", { description: "Your draft is safe." });
```

Le mode prop-getter gère vos propres éléments. `applyProps` compare les attributs et écouteurs, et son nettoyage restaure l'état précédent :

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

`destroy()` est idempotent. Il déconnecte le store, supprime les écouteurs du document, restaure chaque élément lié et supprime les éléments créés par le mode géré. Après `destroy()`, les getters de la région renvoient des props vides.

En mode prop-getter, conservez chaque nettoyage `applyProps` et exécutez-le avant de supprimer l'élément. Pour les alertes et bannières liées, `destroy()` restaure les attributs d'avant la liaison ; il ne les supprime jamais.

Créer une région sans `container` ne touche pas au DOM, il est donc sûr de la construire pendant le SSR. `toast()` côté serveur est ignoré pour le store de la page, avec un avertissement unique.

## Styling hooks

| Partie | Attributs |
| --- | --- |
| Region | `data-notice-region`, `data-position`, `data-expanded`, `data-paused`, `data-empty`, `--notice-count`, `--notice-front-height` |
| Toast root | `data-notice-toast`, `data-state`, `data-intent`, `data-index`, `data-front`, `data-dismissible`, `data-paused`, `data-expanded`, `data-swipe`, `--notice-index`, `--notice-height`, `--notice-offset`, `--notice-swipe-x`, `--notice-swipe-y` |
| Alert / Banner root | `data-notice-alert` / `data-notice-banner`, `data-state`, `data-intent`, `data-dismissible`, `data-paused` |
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

[Notice pour Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)

## License

MIT © Zealakit
