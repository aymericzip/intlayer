---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Contenu selon le genre dans Intlayer"
description: "Adaptez vos messages au genre du lecteur avec le nœud gender() d'Intlayer : variantes masculin, féminin et par défaut déclarées au même endroit."
keywords:
  - Contenu basé sur le genre
  - Rendu dynamique
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - gender
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$gender`, qui remplace `nodeType`"
  - version: 5.7.2
    date: 2025-07-27
    changes: "Introduction du contenu basé sur le genre"
author: aymericzip
---

# Contenu basé sur le genre / Genre dans Intlayer

## Comment fonctionne le genre

La fonction `gender()` associe des valeurs de genre (`male`, `female`) à du contenu. Avec React Intlayer ou Next Intlayer, le genre passé à l'exécution sélectionne le contenu correspondant.

## Configuration du contenu basé sur le genre

Déclarez les variantes de genre dans un fichier de contenu :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { gender, type Dictionary } from "intlayer";

const myGenderContent = {
  key: "my-key",
  content: {
    myGender: gender({
      male: "mon contenu pour les utilisateurs masculins",
      female: "mon contenu pour les utilisatrices féminines",
      fallback: "mon contenu lorsque le genre n'est pas spécifié", // Optionnel
    }),
  },
} satisfies Dictionary;

export default myGenderContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myGender": {
      "$gender": {
        "male": "mon contenu pour les utilisateurs masculins",
        "female": "mon contenu pour les utilisatrices féminines",
        "fallback": "mon contenu lorsque le genre n'est pas spécifié", // Optionnel
      },
    },
  },
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$gender` déclare un nœud de genre, comme le fait `gender()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

> Sans `fallback`, la dernière clé déclarée est utilisée quand le genre est absent ou inconnu.

## Utilisation du contenu basé sur le genre avec React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Appelez le nœud renvoyé par `useIntlayer` (de `react-intlayer`) avec un genre :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content for male users */
          myGender("male")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("female")
        }
      </p>
      <p>
        {
          /* Output: my content for male users */
          myGender("m")
        }
      </p>
      <p>
        {
          /* Output: my content for female users */
          myGender("f")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender("")
        }
      </p>
      <p>
        {
          /* Output: my content when gender is not specified */
          myGender(undefined)
        }
      </p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Dans un Client Component, lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lisez-le avec `useIntlayer` :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myGender } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myGender("male") }}</p>
    <p>{{ myGender("female") }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lisez-le avec `useIntlayer` et accédez au store avec `$` :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("my-key");
</script>

<div>
  <p>{$content.myGender("male")}</p>
  <p>{$content.myGender("female")}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const GenderComponent: FC = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const GenderComponent: Component = () => {
  const { myGender } = useIntlayer("my-key");

  return (
    <div>
      <p>{myGender("male")}</p>
      <p>{myGender("female")}</p>
    </div>
  );
};

export default GenderComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lisez-le avec `useIntlayer` :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-gender",
  template: `
    <div>
      <p>{{ content().myGender("male") }}</p>
      <p>{{ content().myGender("female") }}</p>
    </div>
  `,
})
export class GenderComponent {
  content = useIntlayer("my-key");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Avec `vanilla-intlayer`, lisez-le avec `useIntlayer` :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("my-key").onChange((newContent) => {
  document.getElementById("gender-male")!.textContent =
    newContent.myGender("male");
  document.getElementById("gender-female")!.textContent =
    newContent.myGender("female");
});

// Initial render
document.getElementById("gender-male")!.textContent = content.myGender("male");
document.getElementById("gender-female")!.textContent =
  content.myGender("female");
```

  </Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Comment gérer un genre non binaire ou inconnu dans Intlayer ?">

Le nœud `gender()` connaît `male`, `female` et `fallback`. Écrivez une phrase neutre dans `fallback`, elle est utilisée quand le genre est absent ou inconnu. Si votre produit stocke plus de valeurs et que chacune a besoin de son propre texte, utilisez un [nœud `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md), qui accepte n'importe quel cas sous forme de string.

</Question>

<Question title="Comment traduire des messages genrés en français, en espagnol et dans d'autres langues ?">

Placez `t()` dans chaque cas de genre. Les langues qui n'accordent pas la phrase répètent le même texte :

```ts
welcome: gender({
  male: t({ en: "Welcome", fr: "Bienvenu" }),
  female: t({ en: "Welcome", fr: "Bienvenue" }),
  fallback: t({ en: "Welcome", fr: "Bienvenue à vous" }),
});
```

</Question>

<Question title="Puis-je combiner le genre et une variable comme le nom de l'utilisateur ?">

Oui. Déclarez chaque cas avec [`insert()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/insertion.md), par exemple `female: insert("{{name}} updated her profile")`. Dans votre composant, sélectionnez d'abord le genre, puis passez les valeurs : `profileUpdate("female")({ name: "Alice" })`. Vous pouvez aussi placer `t()` dans `insert()` pour traduire chaque cas.

</Question>

</FAQ>

## Ressources supplémentaires

- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
