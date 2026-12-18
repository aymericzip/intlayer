---
createdAt: 2026-12-16
updatedAt: 2026-12-17
priority: 8
title: "Feature flags : des flags typés que vous activez depuis le CMS, sans rebuild"
description: "Déclarez des feature flags booléens et string typés dans intlayer.config.ts, lisez-les avec useFlag dans React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ou vanilla JS, et activez-les depuis le CMS Intlayer sans rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - Live Sync
  - CMS
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-17
    changes: "Ajout de useFlag pour Next.js, Vue, Svelte, Solid, Preact, Angular, Lit et vanilla JS ; valeurs écrites dans un module JS ; flags.json ne contient que les valeurs que vous définissez"
  - version: 10.0.0
    date: 2026-12-16
    changes: "Historique initial"
author: aymericzip
---

# Feature flags Intlayer

Les feature flags vous permettent d'activer ou de désactiver une fonctionnalité, ou de choisir une variante, sans modifier votre code. Vous déclarez chaque flag dans `intlayer.config.ts`, vous le lisez avec `useFlag` et vous le modifiez depuis le [CMS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_CMS.md). Les applications en cours d'exécution reçoivent la nouvelle valeur en quelques secondes grâce à [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md).

> Les feature flags sont en préversion : leur API peut encore changer.

## Table des matières

<TOC />

## Pourquoi utiliser les feature flags d'Intlayer ?

<AccordionGroup>
<Accordion header="Typés depuis votre configuration">

Un flag booléen retourne un `boolean`. Un flag string retourne l'union de ses valeurs déclarées, donc `useFlag("pricing-layout")` est typé `"grid" | "list"`. Une clé ou une valeur mal orthographiée échoue à la compilation.

</Accordion>
<Accordion header="Modifiés sans rebuild">

Changez une valeur dans le CMS et chaque application lancée avec `intlayer live` l'applique en quelques secondes. Utilisez-le pour déployer progressivement une fonctionnalité, ou pour désactiver en production une fonctionnalité défectueuse.

</Accordion>
<Accordion header="Fonctionnent sans le CMS">

Les valeurs vivent dans un fichier JSON de votre projet. Sans clé d'accès, modifiez ce fichier et votre application le lit. Le CMS ajoute seulement l'édition à distance et les mises à jour en direct.

</Accordion>
</AccordionGroup>

## Configuration

<Steps>
<Step number={1} title="Déclarez vos flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Redémarrez votre serveur de développement, ou exécutez `npx intlayer build`. Intlayer génère les types des flags et crée un `.intlayer/flag/flags.json` vide, où vous pouvez surcharger une valeur localement.

</Step>
<Step number={2} title="Lisez un flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Appelez `useFlag` dans un contexte d'injection : un initialiseur de champ ou le constructeur.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

Dans un îlot, utilisez le `useFlag` de son framework.

  </Tab>
</Tabs>

Les composants qui utilisent `useFlag` se rendent à nouveau lorsque la valeur change.

</Step>
<Step number={3} title="Envoyez les flags au CMS">

Créez une clé d'accès dans le [CMS Intlayer](https://app.intlayer.org/projects#access-keys) (les nouvelles clés peuvent lire et écrire les flags par défaut), ajoutez-la à votre `.env`, puis envoyez la configuration :

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

Les flags apparaissent sur la page **Feature flags** du CMS, avec leur valeur par défaut. Chaque environnement du CMS a ses propres valeurs.

</Step>
<Step number={4} title="Appliquez les changements en direct">

Activez Live Sync, puis démarrez votre application à côté de `intlayer live` :

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  editor: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
    liveSync: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Changez un flag dans le CMS : la page se met à jour sans rechargement.

`intlayer live 3000:4143` sert votre application sur le port `3000` et les routes live sous `/_intlayer`. Voir [Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) pour Next.js et les autres serveurs.

</Step>
</Steps>

## Déclarer des flags

Chaque clé de `flags` est un flag. Les clés utilisent des lettres, des chiffres, `.`, `_` et `-`, jusqu'à 100 caractères.

| Champ         | Type                    | Description                                                                                     |
| ------------- | ----------------------- | ----------------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Obligatoire.                                                                                    |
| `values`      | `string[]`              | Obligatoire pour un flag `string` : les valeurs qu'il peut prendre, au moins une, sans doublon. |
| `default`     | `boolean \| string`     | Valeur utilisée tant que personne ne la change. Par défaut `false`, ou la première de `values`. |
| `description` | `string`                | Affichée dans le CMS.                                                                           |

Un flag string n'accepte que ses valeurs déclarées : le texte libre n'est pas pris en charge, donc chaque valeur que votre code gère est connue à l'avance.

## Lire les flags

En dehors d'un composant (server components, loaders, middleware, routes d'API, pages Astro, scripts Node), lisez la valeur courante avec `getFlag` :

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Chaque package de framework réexporte `getFlag`, `getFlags` et `subscribeFlags`. `subscribeFlags` vous rappelle à chaque changement.

## D'où viennent les valeurs

Intlayer choisit la première valeur valide, dans cet ordre :

1. La valeur du CMS pour l'environnement, tant que `intlayer live` tourne avec une clé d'accès. Elle reste en mémoire.
2. `.intlayer/flag/flags.json`, que vous pouvez modifier à la main.
3. Le `default` de la déclaration.

`flags.json` ne contient que les valeurs que vous définissez. Intlayer n'y écrit jamais de valeur, donc un `default` modifié dans `intlayer.config.ts` s'applique à chaque flag que le fichier ne définit pas. Supprimez une clé du fichier pour revenir à la valeur par défaut :

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

`intlayer build` ne lit que le fichier et les valeurs par défaut. Une valeur qui ne correspond pas à sa déclaration (une faute de frappe dans le JSON, une valeur string supprimée) est ignorée avec un avertissement dans le terminal, et la valeur par défaut s'applique. Le fichier lui-même reste tel que vous l'avez écrit.

Commitez `flags.json` si votre équipe doit partager les mêmes valeurs locales, ou ignorez-le pour que chaque développeur garde les siennes. `npx intlayer build --clean` le conserve.

## En production

Au moment du build, Intlayer écrit les valeurs dans `.intlayer/main/flags.mjs`, un module JavaScript simple inclus dans votre application. `flags.json` n'est jamais importé, et l'application déployée n'a pas besoin du dossier `.intlayer`.

> Gardez `.intlayer` intact jusqu'à ce que votre application soit construite : le bundler résout les flags à travers lui. Ne le supprimez pas, et ne l'excluez pas du contexte de build (`.dockerignore`, cache CI), entre `intlayer build` et le build de votre application.

Une application bundlée garde les valeurs de son build. Pour changer les flags sans rebuild, lancez-la avec `intlayer live` et Live Sync activé ([étape 4](#configuration)) :

- **Les navigateurs** écoutent `intlayer live` et mettent à jour les pages ouvertes.
- **Votre serveur** (rendu serveur, routes d'API) actualise les valeurs en arrière-plan, au plus une fois par seconde.
- **Un serveur Node simple** (sans bundler) lit les valeurs générées dans `.intlayer/main` : déployez ce dossier avec lui.

En mode proxy (`intlayer live 3000:4143`), votre application et Live Sync partagent un seul port : aucun sous-domaine ni route supplémentaire n'est nécessaire. Voir [Déployer Live Sync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md#deployer-live-sync).

## Modifier les flags depuis le CMS

La page **Feature flags** du CMS liste les flags de l'environnement sélectionné. Changez d'environnement depuis la barre du haut.

- Un interrupteur modifie un flag booléen, une liste modifie un flag string.
- Un changement en production demande d'abord une confirmation.
- **Réinitialiser à la valeur par défaut** apparaît dès qu'une valeur diffère de sa valeur par défaut.
- Un flag supprimé de `intlayer.config.ts` passe dans **Non déclarés**. Votre application l'ignore. Supprimez-le une fois qu'aucune branche ne l'utilise plus.

Les admins et les membres du projet peuvent modifier les flags. Les reviewers peuvent seulement les voir.

## FAQ

<FAQ>

<Question title="Ai-je besoin du CMS Intlayer ?">

Non. Sans clé d'accès, modifiez `.intlayer/flag/flags.json` et votre application le lit. Avec Live Sync activé et `npx intlayer live` en cours d'exécution, modifier le fichier met aussi à jour les pages ouvertes.

</Question>
<Question title="Puis-je cibler un utilisateur, une locale ou un pourcentage de visiteurs ?">

Pas encore. Un flag a une seule valeur par environnement. Les règles de ciblage et les déploiements progressifs sont prévus.

</Question>
<Question title="Un changement de flag s'applique-t-il à une application déjà déployée ?">

Oui, si l'application tourne avec `intlayer live` et que Live Sync est activé : les pages ouvertes et le rendu serveur suivent tous deux le changement. Une application démarrée sans lui garde les valeurs de son build jusqu'au prochain build. Voir [En production](#en-production).

</Question>
<Question title="Les flags alourdissent-ils mon bundle ?">

À peine. Les valeurs forment un petit objet écrit dans un module généré. La connexion live ne s'ouvre que lorsqu'un composant lit un flag et que Live Sync est activé.

</Question>
<Question title="Que se passe-t-il avec le rendu côté serveur ?">

Les composants se rendent sans erreur d'hydratation. Avec Next.js, le serveur rend les valeurs live et les envoie avec le HTML. Avec les autres frameworks, les composants rendent les valeurs du build côté serveur et pendant l'hydratation, puis affichent les valeurs live. `getFlag` en dehors des composants retourne toujours la valeur live.

</Question>

</FAQ>
