---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Contenu pluriel : règles de pluriel CLDR"
description: "Déclarez des pluriels adaptés à chaque locale dans Intlayer avec les catégories CLDR (zero, one, two, few, many, other), résolues à partir d'un nombre."
keywords:
  - Pluriel
  - Pluralisation
  - CLDR
  - Internationalisation
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$plural`, qui remplace `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Contenu au Pluriel / Le pluriel dans Intlayer

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Comment fonctionne le pluriel

La fonction `plural` associe les catégories CLDR (`zero`, `one`, `two`, `few`, `many`, `other`) à du contenu. Intlayer choisit la catégorie selon la locale active et un nombre, via [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

Contrairement à [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md), qui sélectionne le contenu en fonction de plages numériques que vous définissez vous-même, `plural` délègue la sélection aux règles CLDR. C'est ce qui le rend évolutif pour les langues ayant des règles de pluralisation complexes, telles que le russe, le polonais, l'arabe ou le gallois, sans avoir à écrire manuellement de logique de modulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md)

## Quand utiliser `plural` vs `enu`

| Cas d'usage                                                               | Helper   |
| ------------------------------------------------------------------------- | -------- |
| Formes plurielles grammaticales selon la locale (une pomme / deux pommes) | `plural` |
| Plages numériques personnalisées (`<5`, `>=10`) ou catégories hors CLDR   | `enu`    |

Si vous ne ciblez que l'anglais (qui n'a que `one` / `other`), les deux conviennent. Pour toute langue ayant des distinctions `few` / `many` / `two`, préférez `plural`.

## Configuration du contenu au pluriel

Déclarez les catégories avec `plural`. `other` est obligatoire : c’est le repli pour toute catégorie omise.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} poste ouvert",
        other: "{{count}} postes ouverts",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "fr": {
          "$plural": {
            "one": "{{count}} poste ouvert",
            "other": "{{count}} postes ouverts"
          }
        }
      }
    }
  }
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$plural` déclare un nœud de pluriel, comme le fait `plural()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

> Les catégories prises en charge sont `zero`, `one`, `two`, `few`, `many`, `other`. Vous n'avez qu'à déclarer les catégories utilisées par votre langue cible, Intlayer revient à `other` lorsqu'aucune catégorie spécifique ne correspond.
>
> L'espace réservé `{{count}}` est automatiquement remplacé par le nombre que vous passez au moment de l'exécution. Vous pouvez également inclure d'autres espaces réservés (voir [Espaces réservés personnalisés](#custom-placeholders) ci-dessous).

## Utilisation du contenu au pluriel avec React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* En anglais :                                  */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

On accède au store avec `$`. Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Vous pouvez appeler la fonction retournée de deux manières équivalentes :

```tsx
totalOpenings(21); // raccourci : nombre uniquement
totalOpenings({ count: 21 }); // forme explicite
```

  </Tab>
</Tabs>

## Espaces réservés personnalisés

Les chaînes au pluriel peuvent inclure des espaces réservés autres que `{{count}}`. Passez-les sous forme d'objet aux côtés de `count` :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, vous avez {{count}} nouveau message",
      other: "{{name}}, vous avez {{count}} nouveaux messages",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, vous avez 1 nouveau message"

summary({ count: 7, name: "Alice" });
// → "Alice, vous avez 7 nouveaux messages"
```

## Les catégories CLDR en un coup d'œil

Différentes langues utilisent différents sous-ensembles des catégories CLDR. Quelques cas courants :

| Langue             | Catégories utilisées                         |
| ------------------ | -------------------------------------------- |
| Anglais (`en`)     | `one`, `other`                               |
| Français (`fr`)    | `one`, `many`, `other`                       |
| Russe (`ru`)       | `one`, `few`, `many`, `other`                |
| Polonais (`pl`)    | `one`, `few`, `many`, `other`                |
| Arabe (`ar`)       | `zero`, `one`, `two`, `few`, `many`, `other` |
| Japonais / Chinois | `other` uniquement                           |

Vous n'avez pas besoin de mémoriser cela, déclarez les catégories pour lesquelles vous avez des traductions, et Intlayer reviendra à `other` si nécessaire.

## Limitation

`plural` ne peut pas encore envelopper d’autres nœuds : placez `t()` autour de `plural()`, pas à l’intérieur.

Valide :

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Invalide :

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Questions fréquentes

<FAQ>

<Question title="Comment afficher un message « No items » quand le compte vaut zéro avec `plural()` ?">

Ajoutez une clé de compte exact, `'=0'`. Intlayer vérifie les comptes exacts avant la catégorie CLDR, cela fonctionne donc dans toutes les langues :

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

La catégorie `zero` est différente : elle ne s'applique que dans les langues dont les règles CLDR la définissent, comme l'arabe. En anglais, 0 tombe dans `other`.

</Question>

<Question title="Le `plural()` d'Intlayer gère-t-il les ordinaux comme 1st, 2nd et 3rd ?">

Non. `plural()` utilise les règles cardinales, qui répondent à la question « combien ». Pour les ordinaux, obtenez la catégorie avec `new Intl.PluralRules(locale, { type: "ordinal" })` en JavaScript et passez-la à un [nœud `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md) avec les cas `one`, `two`, `few` et `other`. En anglais, cela traite aussi correctement 11th, 12th et 13th.

</Question>

<Question title="Faut-il déclarer toutes les catégories de pluriel CLDR pour chaque langue ?">

Non. Seul `other` est requis par le type de `plural()`. Ajoutez les catégories utilisées par la grammaire de chaque locale, par exemple `one` et `other` en anglais, ou `one`, `few`, `many` et `other` en polonais. Une catégorie manquante se rabat sur `other`, vérifiez donc les langues à plusieurs formes : le texte de fallback peut y être grammaticalement faux.

</Question>

</FAQ>

## Ressources supplémentaires

- [Documentation sur l'énumération](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md)
- [Documentation sur l'insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md)
- [Documentation de l'CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
