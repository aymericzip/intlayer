---
createdAt: 2025-02-07
updatedAt: 2026-12-26
priority: 8
title: "Contenu conditionnel dans Intlayer"
description: "Affichez un contenu différent selon une condition booléenne avec le nœud cond() d'Intlayer, déclaré une fois et résolu au rendu."
keywords:
  - Contenu conditionnel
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
  - condition
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Les exemples JSON utilisent la clé `$cond`, qui remplace `nodeType`"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Contenu Conditionnel / Condition dans Intlayer

## Comment Fonctionne la Condition

La fonction `cond()` associe une condition (généralement un booléen) à du contenu. Avec React Intlayer ou Next Intlayer, la valeur passée à l'exécution sélectionne le contenu correspondant.

## Configuration du Contenu Conditionnel

Déclarez les conditions dans un fichier de contenu :

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { cond, type Dictionary } from "intlayer";

const myConditionalContent = {
  key: "my-key",
  content: {
    myCondition: cond({
      true: "mon contenu lorsque c'est vrai",
      false: "mon contenu lorsque c'est faux",
      fallback: "mon contenu lorsque la condition échoue", // Optionnel
    }),
  },
} satisfies Dictionary;

export default myConditionalContent;
```

```json5 fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "my-key",
  "content": {
    "myCondition": {
      "$cond": {
        "true": "mon contenu lorsque c'est vrai",
        "false": "mon contenu lorsque c'est faux",
        "fallback": "mon contenu lorsque la condition échoue", // Optionnel
      },
    },
  },
}
```

> Dans les fichiers `.content.json` et `.content.yaml`, la clé `$cond` déclare une condition, comme le fait `cond()` en TypeScript. Voir [Nœuds de contenu en JSON et YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/content_file.md#nœuds-de-contenu-en-json-et-yaml).

> Sans `fallback`, la dernière clé déclarée est utilisée quand la condition ne correspond pas.

## Utilisation du Contenu Conditionnel avec React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Appelez le nœud renvoyé par `useIntlayer` (de `react-intlayer`) avec une condition :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>
        {
          /* Output: my content when it's true */
          myCondition(true)
        }
      </p>
      <p>
        {
          /* Output: my content when it's false */
          myCondition(false)
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition("")
        }
      </p>
      <p>
        {
          /* Output: my content when the condition fails */
          myCondition(undefined)
        }
      </p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Dans un Client Component, lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Lisez-le avec `useIntlayer` :

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { myCondition } = useIntlayer("my-key");
</script>

<template>
  <div>
    <p>{{ myCondition(true) }}</p>
    <p>{{ myCondition(false) }}</p>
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
  <p>{$content.myCondition(true)}</p>
  <p>{$content.myCondition(false)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const ConditionalComponent: FC = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Lisez-le avec `useIntlayer` :

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const ConditionalComponent: Component = () => {
  const { myCondition } = useIntlayer("my-key");

  return (
    <div>
      <p>{myCondition(true)}</p>
      <p>{myCondition(false)}</p>
    </div>
  );
};

export default ConditionalComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Lisez-le avec `useIntlayer` :

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-conditional",
  template: `
    <div>
      <p>{{ content().myCondition(true) }}</p>
      <p>{{ content().myCondition(false) }}</p>
    </div>
  `,
})
export class ConditionalComponent {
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
  document.getElementById("true-content")!.textContent =
    newContent.myCondition(true);
  document.getElementById("false-content")!.textContent =
    newContent.myCondition(false);
});

// Initial render
document.getElementById("true-content")!.textContent =
  content.myCondition(true);
document.getElementById("false-content")!.textContent =
  content.myCondition(false);
```

  </Tab>
</Tabs>

## Questions fréquentes

<FAQ>

<Question title="Comment traduire un message conditionnel, comme connecté ou déconnecté, en React ?">

Utilisez `t()` dans chaque branche de `cond()`, puis passez le booléen depuis votre composant :

```ts
status: cond({
  true: t({ en: "Signed in", fr: "Connecté" }),
  false: t({ en: "Signed out", fr: "Déconnecté" }),
});
```

`status(isLoggedIn)` renvoie le texte correspondant dans la locale courante.

</Question>

<Question title="Quelle est la différence entre `cond()`, `enu()` et `select()` dans Intlayer ?">

La différence tient à la valeur que vous passez. `cond()` prend un booléen, `enu()` prend un nombre et fait correspondre des valeurs exactes ou des intervalles, et `select()` prend une string comme un statut ou un rôle. Pour les variantes masculin et féminin, il y a aussi `gender()`. Consultez l'[énumération](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/enumeration.md) et [select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/select.md).

</Question>

<Question title="Puis-je passer un objet ou une variable utilisateur à `cond()` ?">

`cond()` attend un booléen, convertissez donc d'abord la valeur : `myCondition(Boolean(user))` ou `myCondition(items.length > 0)`. Le test reste ainsi dans votre code applicatif et les deux textes dans le fichier de contenu. Quand il y a plus de deux états, comme chargement, vide et prêt, `select()` convient mieux que des conditions imbriquées.

</Question>

</FAQ>

## Ressources Supplémentaires

- [Documentation CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/cli/index.md)
- [Documentation React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_create_react_app.md)
- [Documentation Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_15.md)
