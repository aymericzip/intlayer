---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Imbrication : réutiliser du contenu entre dictionnaires"
description: "Référencez un dictionnaire depuis un autre avec le nœud nest() d'Intlayer pour réutiliser du contenu partagé sans dupliquer les traductions."
keywords:
  - Nesting
  - Réutilisation de contenu
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - nesting
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$nest`, qui remplace `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Imbrication / Référencement de Sous-Contenu

## Comment fonctionne l'imbrication

La fonction `nest()` référence le contenu d'un autre dictionnaire par sa clé, sans le dupliquer.

## Configuration de l'imbrication

Définissez le contenu à réutiliser, puis importez-le dans un autre fichier de contenu avec `nest()`.

### Dictionnaire de base

Le dictionnaire à réutiliser :

```typescript fileName="firstDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary } from "intlayer";

const firstDictionary = {
  key: "key-of-my-first-dictionary",
  content: {
    content: "content",
    subContent: {
      contentNumber: 0,
      contentString: "string",
    },
  },
} satisfies Dictionary;

export default firstDictionary;
```

```json fileName="firstDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-first-dictionary",
  "content": {
    "content": "content",
    "subContent": {
      "contentNumber": 0,
      "contentString": "string"
    }
  }
}
```

### Référencement avec Nest

Référencez-le depuis un autre fichier de contenu, en entier ou pour une seule valeur :

```typescript fileName="secondDictionary.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { nest, type Dictionary } from "intlayer";

const myNestingContent = {
  key: "key-of-my-second-dictionary",
  content: {
    // Référence l'intégralité du dictionnaire :
    fullNestedContent: nest("key-of-my-first-dictionary"),
    // Référence une valeur imbriquée spécifique :
    partialNestedContent: nest(
      "key-of-my-first-dictionary",
      "subContent.contentNumber"
    ),
  },
} satisfies Dictionary;

export default myNestingContent;
```

```json fileName="secondDictionary.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "key-of-my-second-dictionary",
  "content": {
    "fullNestedContent": {
      "$nest": "key-of-my-first-dictionary"
    },
    "partialNestedContent": {
      "$nest": "key-of-my-first-dictionary",
      "$path": "subContent.contentNumber"
    }
  }
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, `$nest` contient la clé du dictionnaire référencé et l'attribut optionnel `$path` le chemin de la valeur. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

Le second argument est un chemin optionnel vers une valeur du contenu référencé. Sans lui, vous obtenez tout le contenu du dictionnaire.

## Utilisation de l'imbrication avec React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Lisez-le avec `useIntlayer` de `react-intlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Dans un Client Component, lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lisez-le avec `useIntlayer` :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { fullNestedContent, partialNestedContent } = useIntlayer(
  "key-of-my-second-dictionary"
);
</script>

<template>
  <div>
    <p>Full Nested Content: {{ JSON.stringify(fullNestedContent) }}</p>
    <p>Partial Nested Value: {{ partialNestedContent }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Lisez-le avec `useIntlayer` et accédez au store avec `$` :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("key-of-my-second-dictionary");
</script>

<div>
  <p>Full Nested Content: {JSON.stringify($content.fullNestedContent)}</p>
  <p>Partial Nested Value: {$content.partialNestedContent}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const NestComponent: FC = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const NestComponent: Component = () => {
  const { fullNestedContent, partialNestedContent } = useIntlayer(
    "key-of-my-second-dictionary"
  );

  return (
    <div>
      <p>Full Nested Content: {JSON.stringify(fullNestedContent)}</p>
      <p>Partial Nested Value: {partialNestedContent}</p>
    </div>
  );
};

export default NestComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lisez-le avec `useIntlayer` :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-nest",
  template: `
    <div>
      <p>
        Full Nested Content: {{ JSON.stringify(content().fullNestedContent) }}
      </p>
      <p>Partial Nested Value: {{ content().partialNestedContent }}</p>
    </div>
  `,
})
export class NestComponent {
  content = useIntlayer("key-of-my-second-dictionary");
  JSON = JSON;
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Avec `vanilla-intlayer`, lisez-le avec `useIntlayer` :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("key-of-my-second-dictionary").onChange(
  (newContent) => {
    document.getElementById("nested")!.textContent =
      newContent.partialNestedContent;
  }
);

// Initial render
document.getElementById("nested")!.textContent = content.partialNestedContent;
```

  </Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Comment réutiliser la même traduction dans plusieurs dictionnaires ?">

Déclarez-la une fois dans un dictionnaire partagé, comme `common`, puis référencez-la avec `nest("common", "buttons.save")` partout où vous en avez besoin. Vous modifiez une seule string et tous les dictionnaires qui l'imbriquent suivent. La référence fonctionne aussi dans les fichiers JSON et YAML via `$nest`, elle ne dépend donc pas d'un import TypeScript.

</Question>

<Question title="Une traduction imbriquée suit-elle la locale courante ?">

Oui. Une référence `nest()` est résolue quand le dictionnaire parent est lu, avec la même locale. Si `common.buttons.save` est déclaré avec `t()`, lire le parent en français renvoie la string française, vous n'avez donc pas à envelopper l'appel `nest()` dans un autre `t()`.

</Question>

<Question title="Que se passe-t-il si le chemin passé à `nest()` n'existe pas ?">

Intlayer renvoie tout le contenu du dictionnaire référencé à la place de la valeur manquante, un chemin obsolète ne lève donc pas d'erreur. Si vous voyez un objet, ou `[object Object]`, là où vous attendiez une string, vérifiez le second argument par rapport aux clés du dictionnaire cible, avec des points entre les niveaux comme `subContent.contentNumber`.

</Question>

</FAQ>

## Ressources supplémentaires

- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
