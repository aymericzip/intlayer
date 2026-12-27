---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Énumération : messages selon une quantité"
description: "Utilisez les énumérations Intlayer pour afficher un contenu différent selon un nombre ou un intervalle, avec le nœud enu() et des conditions comme '<-1' ou '>5'."
keywords:
  - Énumération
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
  - enumeration
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$enu`, qui remplace `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Énumération / Plurielisation

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Comment fonctionne l'énumération

La fonction `enu` associe des clés (nombres, intervalles ou identifiants personnalisés) à du contenu. Intlayer sélectionne l’entrée selon la valeur passée.

## Configuration de l'énumération

Déclarez les cas dans un fichier de contenu, ici pour un nombre de voitures :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, type Dictionary } from "intlayer";

const carEnumeration = {
  key: "car-count",
  content: {
    numberOfCar: enu({
      "<-1": "Moins d'une voiture en dessous de moins un",
      "-1": "Moins une voiture",
      "0": "Aucune voiture",
      "1": "Une voiture",
      ">19": "Beaucoup de voitures",
      ">5": "Quelques voitures",
      "fallback": "Valeur de secours", // Optionnel
    }),
  },
} satisfies Dictionary;

export default carEnumeration;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "car-count",
  "content": {
    "numberOfCar": {
      "$enu": {
        "<-1": "Moins d'une voiture en dessous de moins un",
        "-1": "Moins une voiture",
        "0": "Aucune voiture",
        "1": "Une voiture",
        ">19": "Beaucoup de voitures",
        ">5": "Quelques voitures",
        "fallback": "Valeur de secours" // Optionnel
      }
    }
  }
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$enu` déclare une énumération, comme le fait `enu()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

> L'ordre de déclaration est important dans les énumérations Intlayer. La première déclaration valide est celle qui sera prise en compte. Si plusieurs conditions s'appliquent, assurez-vous qu'elles sont ordonnées correctement pour éviter un comportement inattendu.

> Si aucun fallback n'est déclaré, la fonction retournera `undefined` si aucune clé ne correspond.

## Utilisation des énumérations avec React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>
        {
          numberOfCar(0) // Output: No cars
        }
      </p>
      <p>
        {
          numberOfCar(6) // Output: Some cars
        }
      </p>
      <p>
        {
          numberOfCar(20) // Output: Many cars
        }
      </p>
      <p>
        {
          numberOfCar(0.01) // Output: Fallback value
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { numberOfCar } = useIntlayer("car-count");
</script>

<template>
  <div>
    <p>{{ numberOfCar(6) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

On accède au store avec `$`. Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("car-count");
</script>

<div>
  <p>{$content.numberOfCar(6)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const CarComponent: FC = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const CarComponent: Component = () => {
  const { numberOfCar } = useIntlayer("car-count");

  return (
    <div>
      <p>{numberOfCar(6)}</p>
    </div>
  );
};

export default CarComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-car",
  template: `
    <div>
      <p>{{ content().numberOfCar(6) }}</p>
    </div>
  `,
})
export class CarComponent {
  content = useIntlayer("car-count");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Appelez le nœud renvoyé par `useIntlayer` avec un nombre :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("car-count").onChange((newContent) => {
  document.getElementById("cars")!.textContent = newContent.numberOfCar(6);
});

// Initial render
document.getElementById("cars")!.textContent = content.numberOfCar(6);
```

  </Tab>
</Tabs>

## Combiner l’énumération et Insert pour les nombres ordinaux

Un cas courant est l’affichage de nombres ordinaux (1st, 2nd, 3rd, etc.). Combinez `enu` et `insert` pour créer un contenu ordinal dynamique :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { enu, insert, type Dictionary } from "intlayer";

const rankingContent = {
  key: "ranking-component",
  content: {
    ordinal: enu({
      1: insert("{{count}}st place"),
      2: insert("{{count}}nd place"),
      3: insert("{{count}}rd place"),
      fallback: insert("{{count}}th place"),
    }),
  },
} satisfies Dictionary;

export default rankingContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "ranking-component",
  "content": {
    "ordinal": {
      "$enu": {
        "1": { "$insert": "{{count}}st place" },
        "2": { "$insert": "{{count}}nd place" },
        "3": { "$insert": "{{count}}rd place" },
        "fallback": { "$insert": "{{count}}th place" }
      }
    }
  }
}
```

### Utiliser l’énumération ordinale

<Tabs group="framework">
  <Tab label="React" value="react">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");

  // Get the last digit to determine the correct suffix
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>
        {
          ordinal(lastDigit)({ count }) // e.g., "5th place" for count=5
        }
      </p>
    </div>
  );
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { ordinal } = useIntlayer("ranking-component");
</script>

<template>
  <div>
    <p>{{ ordinal(Math.abs(count) % 10)({ count }) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("ranking-component");
$: lastDigit = Math.abs(count) % 10;
</script>

<div>
  <p>{$content.ordinal(lastDigit)({ count })}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const RankingComponent: FC<{ count: number }> = ({ count }) => {
  const { ordinal } = useIntlayer("ranking-component");
  const lastDigit = Math.abs(count) % 10;

  return (
    <div>
      <p>{ordinal(lastDigit)({ count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const RankingComponent: Component<{ count: number }> = (props) => {
  const { ordinal } = useIntlayer("ranking-component");

  return (
    <div>
      <p>{ordinal(Math.abs(props.count) % 10)({ count: props.count })}</p>
    </div>
  );
};

export default RankingComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-ranking",
  template: `
    <div>
      <p>{{ content().ordinal(lastDigit())({ count }) }}</p>
    </div>
  `,
})
export class RankingComponent {
  @Input() count!: number;

  content = useIntlayer("ranking-component");

  lastDigit() {
    return Math.abs(this.count) % 10;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Appelez l’énumération avec le dernier chiffre pour obtenir le suffixe, puis passez le nombre complet comme valeur d’insertion :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("ranking-component");
const lastDigit = Math.abs(5) % 10;

document.getElementById("ranking")!.textContent = content.ordinal(lastDigit)({
  count: 5,
});
```

  </Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Quelle est la différence entre `enu()` et `plural()` dans Intlayer ?">

`enu()` choisit le contenu à partir de nombres et d'intervalles que vous écrivez vous-même, comme `0` ou `>5`, et applique les mêmes règles dans toutes les locales. `plural()` choisit une catégorie CLDR (`one`, `few`, `many`, ...) à partir de la locale active. Utilisez `plural()` pour les formes grammaticales et `enu()` pour les seuils métier. Consultez le [contenu au pluriel](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/plurial.md).

</Question>

<Question title="Pourquoi mon énumération Intlayer renvoie-t-elle la mauvaise entrée ?">

Les entrées sont testées dans l'ordre des clés de l'objet, et la première correspondance l'emporte. Placez les intervalles étroits avant les larges, comme `>19` avant `>5`. JavaScript place aussi les clés entières non négatives comme `"0"` ou `"2"` avant toutes les autres, quel que soit l'ordre dans lequel vous les avez écrites. Ainsi, dans `{ "<4": ..., "2": ... }`, la valeur 2 correspond à `"2"`.

</Question>

<Question title="Comment afficher le nombre dans un message d'énumération ?">

Écrivez un placeholder `{{count}}` dans les cas, enveloppé avec `insert()`, et appelez le nœud avec un objet :

```ts
// content: enu({ "1": insert("{{count}} car"), ">1": insert("{{count}} cars") })
numberOfCar({ count: 6 }); // "6 cars"
```

La valeur `count` sélectionne le cas et remplit le placeholder.

</Question>

<Question title="Comment traduire une énumération en plusieurs langues ?">

Enveloppez un `enu()` par langue dans `t()`, pour que chaque locale définisse ses propres intervalles et formulations :

```ts
numberOfCar: t({
  en: enu({ "0": "No cars", ">0": "Some cars" }),
  fr: enu({ "0": "Aucune voiture", ">0": "Des voitures" }),
});
```

Votre composant continue d'appeler `numberOfCar(count)`, et Intlayer renvoie le texte de la locale courante.

</Question>

</FAQ>

## Ressources supplémentaires

- [Intlayer CLI Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [React Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Next Intlayer Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
