---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B testing : testez votre contenu avec les feature flags"
description: "Lancez des tests A/B sur votre contenu avec Intlayer : déclarez une expérience dans intlayer.config.ts et servez une variante de dictionnaire par bras dans React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit ou vanilla JS, sans flash ni erreur d'hydratation."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` d'une règle prend par défaut la clé de son expérience ; les résultats comptent chaque visiteur une fois"
author: aymericzip
---

# A/B testing avec Intlayer

Avec Intlayer, une expérience est une règle d'un [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md) : le flag répartit vos visiteurs entre des bras, et chaque bras peut servir sa propre variante d'un dictionnaire. Vos composants continuent de lire leur contenu comme d'habitude.

> Les tests A/B sont en preview : leur API peut encore changer.

## Table des matières

<TOC />

## Comment ça marche

<AccordionGroup>
<Accordion header="Attribué dans le navigateur, sans requête">

Chaque visiteur reçoit un id anonyme, stocké dans le cookie `INTLAYER_VISITOR`. Le bras est calculé à partir de cet id et du nom de l'expérience : aucun appel serveur, aucun stockage par expérience, et le même bras à chaque visite. Analytics envoie cet id avec les expositions et les objectifs, pour que chaque visiteur compte une seule fois. Le backend n'en stocke que le hash SHA-256.

</Accordion>
<Accordion header="Typé et traduit">

Les bras sont les valeurs d'un flag typé : une faute de frappe dans un bras échoue à la vérification des types dans votre code, et la validation de la configuration signale une valeur de règle absente de `values`. Chaque bras peut être une variante de dictionnaire, traduite dans toutes les locales comme le reste de votre contenu.

</Accordion>
<Accordion header="Gratuit si vous ne l'utilisez pas">

Un projet sans expérience n'embarque rien de ce code. Une expérience ajoute environ 2 Ko gzip.

</Accordion>
</AccordionGroup>

## Configuration

<Steps>
<Step number={1} title="Déclarer l'expérience">

Déclarez un flag string dont les valeurs sont vos bras, puis une expérience sur ce flag. `dictionaries` et `database` listent les dictionnaires et les tables dont la variante suit le flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... autres options de configuration
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // dictionnaires qui suivent le flag
      database: ["blog"], // tables de la base qui suivent le flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

Le premier bras est le contrôle. Sans `weight`, les bras se partagent les visiteurs à parts égales.

Les résultats sont rapportés sous la clé de l'expérience (`cta-copy`). Renseignez `experiment` sur la règle pour utiliser un autre nom, par exemple pour partager une même répartition entre plusieurs flags.

</Step>
<Step number={2} title="Écrire une variante par bras">

L'entrée par défaut sert le bras `"default"`. Chaque autre bras lit la variante qui porte le nom de sa valeur.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      fr: "Commencez votre essai gratuit",
      en: "Start your free trial",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      fr: "Plus que 3 places, commencez",
      en: "Only 3 spots left, start now",
    }),
  },
} satisfies Dictionary;
```

Voir [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dynamic_dictionaries/index.md) pour la déclaration des variantes.

Les tables listées dans `database` fonctionnent de la même façon : `db.<table>.get()` et `list()` renvoient la variante de l'enregistrement qui porte le nom du bras, ou l'enregistrement de base pour `"default"`. Une `variant` passée à l'appel l'emporte toujours.

</Step>
<Step number={3} title="Lire le contenu">

Rien ne change dans vos composants : chaque visiteur reçoit la variante de son bras.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

Il en va de même pour tous les packages de framework, y compris Next.js, Solid, Preact, Angular, Lit et vanilla JS.

</Step>
</Steps>

## Tester du code plutôt que du contenu

Quand les bras changent un comportement plutôt qu'un texte, omettez `dictionaries` et lisez le flag :

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

Voir [Lire les flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md#lire-les-flags) pour chaque framework.

## Choisir qui participe

| Champ        | Effet                                                                                                                   |
| ------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `allocation` | Pourcentage des visiteurs qui participent (100 par défaut). Les autres reçoivent la valeur de l'environnement.          |
| `arms`       | Les valeurs à comparer, avec un `weight` optionnel pour chacune. `[{ weight: 1 }, { weight: 3 }]` répartit 25 % / 75 %. |
| `when`       | Limite l'expérience à certains `locales`, `countries`, `urlPatterns` ou `devices`.                                      |

Ces champs appartiennent à une règle de type `experiment`, dans les `rules` de l'expérience :

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % des visiteurs mobiles en France
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Les règles s'appliquent dans l'ordre : une règle `target` ou `rollout` placée avant retire ses visiteurs du test. Voir [Ciblage et expériences](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md#ciblage-et-experiences) pour toutes les règles.

## Vérifier chaque bras

Forcez un bras avec l'URL. Il reste forcé jusqu'à la fin de la visite :

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Séparez plusieurs flags par une virgule : `?intlayer_force=cta-copy:urgent,new-checkout:true`.

L'[extension de navigateur Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/chrome_extension.md#tests-a/b) liste les bras de vos expériences et en force un en un clic.

## Mesurer les résultats

Avec [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md), chaque page vue enregistre le bras servi au visiteur. Appelez `track()` là où le visiteur atteint l'objectif :

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Les résultats comptent des visiteurs, pas des pages vues : un visiteur qui voit cinq pages ou clique deux fois compte une seule fois. Un objectif compte pour chaque expérience dans laquelle le visiteur est entré avant de l'atteindre, sur n'importe quelle page. Les bras forcés et les visiteurs hors de l'expérience sont exclus. Les résultats apparaissent sur la page de l'expérience dans le dashboard.

<StudioView page="experiments" />

Pour utiliser un autre outil d'analytics, lisez le bras avec `getFlagDecision` et envoyez-le avec vos événements :

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

Un visiteur hors de l'expérience n'a pas de champ `experiment`, un bras forcé a `isForced: true` : excluez les deux de vos résultats.

## Modifier une expérience en cours

Un visiteur garde son bras tant que l'expérience garde son nom, ses bras et leurs poids.

- **Augmenter `allocation`** garde les visiteurs déjà dans l'expérience et en ajoute de nouveaux.
- **Changer les poids** déplace certains visiteurs vers un autre bras.
- **Renommer `experiment`** réattribue tous les bras : ne le faites que pour repartir de zéro.
- **Deux flags avec le même nom d'`experiment`** et les mêmes bras placent un visiteur dans le même bras pour les deux. Utilisez-le pour tester un changement qui touche plusieurs flags.

Les expériences déclarées dans `intlayer.config.ts` changent avec un rebuild. Celles lancées depuis le dashboard arrivent dans votre application via [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) sans rebuild, et le prochain `intlayer build` avec une clé d'accès les inclut.

Pour repartir de zéro, un admin du projet peut cliquer sur **Supprimer les données** en bas de l'onglet **Configuration**. Les participants et les conversions sont supprimés dans tous les environnements où la clé de l'expérience est utilisée. Cette action est irréversible.

## Terminer une expérience

1. Définissez le `default` du flag sur la valeur gagnante (une valeur définie dans Studio ou dans `flags.json` la remplace : mettez-la aussi à jour). Tous les visiteurs hors du test la reçoivent.
2. Retirez l'expérience de `experiments`. Tous les visiteurs reçoivent maintenant la gagnante.
3. Une fois déployé, déplacez le contenu gagnant dans l'entrée par défaut du dictionnaire, supprimez les autres variantes, puis retirez le flag.

## Rendu côté serveur

Le serveur ne connaît pas encore le visiteur. Il rend la valeur de l'environnement, le navigateur s'hydrate avec le même rendu, et le bras du visiteur s'applique juste après l'hydratation. Une single-page app affiche le bon bras dès le premier rendu.

Pour lire le bras du visiteur côté serveur (`getFlag`, server components), indiquez à Intlayer qui a envoyé la requête. Les client components rendent toujours la valeur de l'environnement jusqu'à l'hydratation. Voir [Rendu côté serveur](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/feature_flags.md#rendu-cote-serveur).

## FAQ

<FAQ>

<Question title="Un visiteur voit-il le contrôle avant son bras ?">

Dans une single-page app, non : le bras est connu avant le premier rendu. Avec le rendu côté serveur, les client components rendent la valeur de l'environnement jusqu'à l'hydratation. Les lectures côté serveur obtiennent le bras du visiteur dès que vous fournissez celui-ci avec `setFlagContextResolver`.

</Question>
<Question title="Que se passe-t-il quand les cookies sont effacés ?">

Le visiteur reçoit un nouvel id, il peut donc tomber dans un autre bras. Il en va de même d'un navigateur ou d'un appareil à l'autre.

</Question>
<Question title="Puis-je lancer plusieurs expériences en même temps ?">

Oui. Chaque expérience répartit les visiteurs de son côté : être dans un bras d'une expérience ne dit rien du bras d'une autre.

</Question>
<Question title="Puis-je démarrer ou arrêter une expérience depuis Studio ?">

Oui, depuis la page **Tests A/B** du dashboard. Votre application reçoit le changement via [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/live-sync.md) (`intlayer live`), sans rebuild. Une expérience du dashboard s'applique avant les règles de `intlayer.config.ts`. Sans `intlayer live`, le prochain `intlayer build` avec une clé d'accès l'applique.

</Question>
<Question title="Un objectif peut-il être une page plutôt qu'un clic ?">

Oui. Dans le dashboard, choisissez un objectif **page** et donnez son chemin, comme `/thank-you` ou `/checkout/*`. Chaque vue d'une page correspondante compte pour le bras du visiteur, sans appel à `track()`.

</Question>
<Question title="Comment mesurer un objectif ?">

Appelez `track("goal")` depuis `useTracker()`. Intlayer le compte pour le bras de chaque expérience en cours à laquelle le visiteur participe. Voir [Suivre des objectifs](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/analytics.md#suivre-les-objectifs).

</Question>

</FAQ>
