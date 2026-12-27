---
createdAt: 2024-08-11
updatedAt: 2026-12-26
priority: 8
title: "Contenu traduit : la fonction t()"
description: "Déclarez vos traductions par locale avec la fonction t() d'Intlayer, avec un typage qui signale les locales manquantes au build."
keywords:
  - Traduction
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
  - translation
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$t`, qui remplace `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Traduction

## Définir les traductions

`t` déclare du contenu en plusieurs langues. TypeScript signale une erreur si une traduction manque.

Exemple :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

interface Content {
  welcomeMessage: string;
}

export default {
  key: "multi-lang",
  content: {
    welcomeMessage: t({
      en: "Welcome to our application",
      fr: "Bienvenue dans notre application",
      es: "Bienvenido a nuestra aplicación",
    }),
  },
} satisfies Dictionary<Content>;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "multi-lang",
  "content": {
    "welcomeMessage": {
      "$t": {
        "en": "Welcome to our application",
        "fr": "Bienvenue dans notre application",
        "es": "Bienvenido a nuestra aplicación"
      }
    }
  }
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$t` déclare une traduction, comme le fait `t()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

## Configuration des locales

Définissez les langues supportées dans `intlayer.config.ts` :

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

## Utilisation des traductions dans les composants React

<Tabs group="framework">
  <Tab label="React" value="react">

Dans les composants React, avec `react-intlayer` :

```jsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

Le composant affiche la traduction de la locale courante.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Avec `next-intlayer`, dans les React Server Components ou les Client Components. Exemple en Client Component :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Dans les composants Vue, avec `vue-intlayer` :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const content = useIntlayer("multi-lang");
</script>

<template>
  <div>
    <p>{{ content.welcomeMessage }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

Le hook renvoie un store Svelte. Dans les composants Svelte, avec `svelte-intlayer` :

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

const content = useIntlayer("multi-lang");
</script>

<div>
  <p>{$content.welcomeMessage}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Dans les composants Preact, avec `preact-intlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const MyComponent: FC = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Dans les composants SolidJS, avec `solid-intlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const MyComponent: Component = () => {
  const content = useIntlayer("multi-lang");

  return (
    <div>
      <p>{content.welcomeMessage}</p>
    </div>
  );
};

export default MyComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Dans les composants Angular, avec `angular-intlayer` :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-my-component",
  template: `
    <div>
      <p>{{ content().welcomeMessage }}</p>
    </div>
  `,
})
export class MyComponent {
  content = useIntlayer("multi-lang");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Avec `vanilla-intlayer`, abonnez-vous aux changements de contenu :

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("multi-lang").onChange((newContent) => {
  document.getElementById("welcome-message")!.textContent = String(
    newContent.welcomeMessage
  );
});

// Initial render
document.getElementById("welcome-message")!.textContent = String(
  content.welcomeMessage
);
```

  </Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Que se passe-t-il si une traduction manque pour une locale dans Intlayer ?">

TypeScript signale une erreur pour toute locale requise manquante. Par défaut, chaque locale de `locales` est requise, et vous pouvez restreindre la liste avec `requiredLocales` ou assouplir la vérification avec `strictMode`. Au runtime, Intlayer se rabat sur la locale par défaut, l'utilisateur voit donc toujours du contenu. Consultez la [référence de configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md).

</Question>

<Question title="La fonction `t()` d'Intlayer peut-elle traduire des objets et des tableaux, pas seulement des strings ?">

Oui. Chaque locale d'un nœud `t()` peut contenir une string, un objet, un tableau ou un autre nœud de contenu comme `plural()` ou `gender()`. Gardez la même structure dans chaque locale pour que la valeur lue dans votre composant reste typée. Pour les objets partiellement traduits, Intlayer complète les clés manquantes à partir de la locale de fallback.

</Question>

<Question title="Comment gérer les variantes régionales comme `en-GB` ou `fr-CA` dans Intlayer ?">

Déclarez la locale régionale dans `locales`, puis ajoutez sa clé à `t()`. Intlayer cherche d'abord la locale exacte (`en-GB`), puis la langue de base (`en`), puis la locale par défaut. Avec du contenu objet, une entrée régionale peut ne lister que les clés qui diffèrent, les autres venant de `en`. Si la variante est une locale requise, TypeScript attend toujours sa clé.

</Question>

</FAQ>
