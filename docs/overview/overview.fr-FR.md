# Zealakit Notice

[English](https://github.com/zealakit/notice/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/notice/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/notice/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/notice/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/notice/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/notice/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/notice/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/notice/blob/main/docs/overview/overview.de-DE.md)

![Zealakit Notice cover](https://github.com/zealakit/notice/blob/main/assets/images/notice-cover.jpg?raw=true)

Primitives headless et accessibles de Toast, Alert et Banner pour Vanilla TypeScript, React, Vue et Svelte. Notice gère l'état, les minuteurs, le focus et les annonces ; vous maîtrisez chaque pixel.

- **Core (`@zealakit/notice`)** — noyau public et indépendant du framework avec store, minuteurs, announcer et prop getters partagés entre les adaptateurs.
- **Adaptateurs** — contrôleurs Vanilla, composants composés React, composants à fonction de rendu Vue et parties Svelte 5.
- **Sûr pour les lecteurs d'écran** — un seul announcer au niveau de la page ; warning et error sont annoncés en mode assertive.
- **Compatible SSR** — l'import d'un paquet ne touche jamais aux globaux du navigateur et le snapshot serveur est toujours vide.

> **Note**
> Notice est un ensemble ciblé et headless de primitives de notification : Toast, Alert et Banner. Il ne fournit aucun CSS et ne rend aucun balisage stylé ; chaque partie expose des attributs `data-*` et des variables CSS pour que vous les stylisiez vous-même. Les snackbars avec files entre onglets, les notifications push/OS et les centres de notifications ne sont pas implémentés.

## Packages

| Paquet | Framework/Runtime | Documentation |
| --- | --- | --- |
| `@zealakit/notice` | Noyau headless (agnostique de framework) | [Aperçu](https://github.com/zealakit/notice/blob/main/docs/packages/core/overview.fr-FR.md) |
| `@zealakit/notice-vanilla` | Vanilla JS / TS | [Aperçu](https://github.com/zealakit/notice/blob/main/docs/packages/vanilla/overview.fr-FR.md) |
| `@zealakit/notice-react` | React 18 / 19 | [Aperçu](https://github.com/zealakit/notice/blob/main/docs/packages/react/overview.fr-FR.md) |
| `@zealakit/notice-vue` | Vue 3.5+ | [Aperçu](https://github.com/zealakit/notice/blob/main/docs/packages/vue/overview.fr-FR.md) |
| `@zealakit/notice-svelte` | Svelte 5 | [Aperçu](https://github.com/zealakit/notice/blob/main/docs/packages/svelte/overview.fr-FR.md) |

Installez `@zealakit/notice`, `@zealakit/ui-engine` et un adaptateur pour votre framework (par exemple `pnpm add @zealakit/notice @zealakit/notice-react @zealakit/ui-engine`), ou installez `@zealakit/notice` et `@zealakit/ui-engine` directement pour un usage headless (`pnpm add @zealakit/notice @zealakit/ui-engine`).

## Features

- **`toast()` sans provider** — appelez `toast.success("Saved")` depuis un gestionnaire d'événement, un module ou un intercepteur d'API. Le `toast` de chaque adaptateur écrit dans un store unique à l'échelle de la page.
- **Un `ToastRegion` par store** — landmark nommé avec raccourci F8, gestion du focus et pause au survol ou au focus.
- **Files isolées au besoin** — `createToastStore({ limit, overflow, duration, maxQueue })` plus une seconde région pour les toasts d'un widget ou d'une modale.
- **Parties composées** — `Toast.*`, `Alert.*` et `Banner.*`, avec visibilité contrôlée et non contrôlée.
- **Contrat de style, pas de styles** — hooks d'état `data-*` et variables `--notice-*` ; ni classes ni CSS.
- **Accessible par défaut** — annonces polite et assertive, Escape pour fermer, gestes de balayage et prise en charge de reduced motion.
- **Compatible SSR** — snapshots serveur stables et aucun accès aux globaux du navigateur à l'import.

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

Notice ne fournit aucun CSS. Stylisez les parties avec les attributs et variables ci-dessous. `data-state="closed"` est présent pendant la sortie, placez donc les transitions de sortie dans des CSS keyframes ou activez l'animation intégrée.

### Attributes

| Attribut | Valeurs | Appliqué sur | Rôle |
| --- | --- | --- | --- |
| `data-notice-region` | `""` | Conteneur de région | Marque le landmark de toasts. |
| `data-notice-list` | `""` | Liste de région | Le `<ol>` qui empile les toasts. |
| `data-notice-toast` | `""` | Racine de toast | Marque un toast. |
| `data-notice-alert` | `""` | Racine d'alert | Marque une alerte. |
| `data-notice-banner` | `""` | Racine de banner | Marque une bannière. |
| `data-notice-part` | `title`, `description`, `action`, `close`, `progress` | Sous-parties | Identifie la partie rendue par un élément. |
| `data-state` | `open`, `closed` | Racines et parties | `closed` pendant la sortie. |
| `data-intent` | `neutral`, `info`, `success`, `warning`, `error`, `loading` | Racines et parties | Intention sémantique. |
| `data-paused` | présent / absent | Région, racine de toast, progress, racine minutée | Une source de pause est active. |
| `data-timer` | `running`, `paused`, `none` | Progress | État du minuteur de fermeture automatique. |
| `data-swipe` | `start`, `move`, `cancel`, `end` | Racine de toast | Phase du geste ; absent au repos. |
| `data-swipe-direction` | `right`, `left`, `up`, `down`, `none` | Racine de toast, région | Direction de balayage configurée. |
| `data-index` | `0` … `n` | Racine de toast | Ordre d'empilement ; `0` est le plus récent. |
| `data-front` | présent / absent | Racine de toast | Le toast visible le plus récent. |
| `data-expanded` | présent / absent | Région, racine de toast | La région est survolée, focalisée ou forcée ouverte. |
| `data-position` | `top-left` … `bottom-right` | Région | Position configurée, pour votre CSS. |
| `data-empty` | présent / absent | Région | Aucun toast ouvert ou en fermeture. |
| `data-dismissible` | présent / absent | Racine de toast, racine dismissible | Une partie Close est enregistrée. |

### CSS variables

| Variable | Appliquée sur | Valeur |
| --- | --- | --- |
| `--notice-index` | Racine de toast | Même valeur que `data-index`. |
| `--notice-count` | Région, racine de toast | Nombre de toasts visibles. |
| `--notice-height` | Racine de toast | Hauteur mesurée en px. |
| `--notice-offset` | Racine de toast | Somme des hauteurs et espaces des toasts plus récents en px. |
| `--notice-front-height` | Région | Hauteur du toast le plus récent en px. |
| `--notice-swipe-x` | Racine de toast | Décalage horizontal en direct du glissement en px. |
| `--notice-swipe-y` | Racine de toast | Décalage vertical en direct du glissement en px. |
| `--notice-duration` | Progress, racines minutées | Durée totale de fermeture automatique en ms. |
| `--notice-remaining` | Progress, racines minutées | Temps restant au dernier changement d'état en ms. |
| `--notice-progress` | Progress | `remaining / duration` au dernier changement d'état, 0–1. |

```css
[data-notice-toast] {
  translate: var(--notice-swipe-x, 0) 0;
}

[data-expanded] [data-notice-toast] {
  transform: translateY(calc(var(--notice-offset, 0px) * -1));
}
```

## Accessibility

- **Landmark et raccourci.** La région est une `section` nommée ; F8 déplace le focus vers la liste de toasts. Utilisez l'option `hotkey` pour le modifier, ou passez `[]` pour le supprimer.
- **Annonces.** Le contenu des toasts est lu via les deux régions live globales de `@zealakit/ui-engine` (créées à la demande) : `polite` pour neutral, info, success et loading ; `assertive` pour warning et error. Les toasts n'utilisent jamais `aria-live` eux-mêmes, car l'insertion dynamique dans une région live n'est pas fiable selon les lecteurs d'écran.
- **Focus.** Les racines de toast sont dans l'ordre de tabulation. Escape ferme le toast focalisé et déplace le focus vers le toast suivant, puis le précédent, puis la liste. Le focus n'est jamais volé à l'apparition d'un toast.
- **Pause.** Le survol, le focus, un document masqué ou une fenêtre inactive mettent en pause tous les minuteurs du store. Le balayage met en pause jusqu'au relâchement.
- **Mouvement.** Définissez `animation` pour activer le fade-and-slide intégré, ou stylisez `data-state="closed"` vous-même. Avec `prefers-reduced-motion: reduce`, l'animation intégrée est ignorée. L'attente de sortie est plafonnée à 10 secondes.

### Toasts and modal dialogs

Une boîte de dialogue modale de `@zealakit/overlay-*` rend le reste de la page inert, et la région de toasts fait partie de cette page. Deux règles en découlent, toutes deux testées contre la release candidate d'overlay :

- **Un toast déclenché pendant qu'une modale est ouverte reste annoncé.** La passe inert d'overlay ignore volontairement les éléments `aria-live`, de sorte que la région live du moteur reste hors du sous-arbre inert et le message est lu (X21).
- **La région de toasts est inaccessible tant que la modale est ouverte.** Elle est inert, donc Tab et F8 ne peuvent pas y placer le focus ; après fermeture de la modale, F8 fonctionne à nouveau (X22, engine E17). Les toasts apparus pendant la modale restent présents ensuite, selon leurs propres minuteurs.

Si vous avez besoin que les toasts restent accessibles pendant une modale, rendez la région **à l'intérieur** de l'arbre de contenu de la modale (engine E17) plutôt qu'à côté.

## Agent Skills

- [Notice pour Vanilla](https://github.com/zealakit/notice/blob/main/skills/notice-vanilla.md)
- [Notice pour React](https://github.com/zealakit/notice/blob/main/skills/notice-react.md)
- [Notice pour Vue](https://github.com/zealakit/notice/blob/main/skills/notice-vue.md)
- [Notice pour Svelte](https://github.com/zealakit/notice/blob/main/skills/notice-svelte.md)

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
