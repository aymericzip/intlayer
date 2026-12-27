---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Comment personnaliser la liste des langues ?
description: "Personnalisez la liste des locales prises en charge par Intlayer dans intlayer.config.ts, y compris les variantes régionales et la locale par défaut."
keywords:
  - langues
  - liste
  - intlayer
  - configuration
  - availableLocales
  - defaultLocale
  - useLocale
  - hook
  - langue
  - liste
slugs:
  - frequent-questions
  - customized-locale-list
author: aymericzip
---

# Est-il possible de bloquer un type de langue, comme l'anglais ? J'ajoute l'anglais dans mes dictionnaires mais je ne veux pas que l'anglais soit encore disponible sur le site web

Oui. Retirez l'anglais de `internationalization.locales` : seules les locales listées sont disponibles sur le site. Avec le `strictMode` par défaut (`inclusive`), vous pouvez garder les traductions `en` dans vos fichiers de contenu.

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

ou

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const allLocales = [Locales.FRENCH, Locales.SPANISH, Locales.ENGLISH];

const config: IntlayerConfig = {
  internationalization: {
    locales: allLocales.filter((locale) => locale !== Locales.ENGLISH),
    defaultLocale: Locales.FRENCH,
  },
};

export default config;
```

Quand l'anglais est prêt, rajoutez `Locales.ENGLISH` dans `locales`.

Le hook `useLocale` renvoie ces locales configurées sous `availableLocales` :

```ts
import { useLocale } from "react-intlayer";

const { availableLocales } = useLocale();

console.log(availableLocales); // [Locales.FRENCH, Locales.SPANISH]
```
