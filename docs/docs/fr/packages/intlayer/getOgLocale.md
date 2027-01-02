---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Documentation de la fonction getOgLocale | intlayer
description: "Utilisez getOgLocale pour convertir une locale comme en-GB ou fr au format og:locale exigé par Open Graph : en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `getOgLocale` dans `intlayer`

## Description

La fonction `getOgLocale` convertit une locale en valeur pour la balise meta `og:locale`. Open Graph exige le format `language_TERRITORY` : `en_GB` est valide, `en-GB` et `en` ne le sont pas.

Quand la locale n'a pas de pays, la fonction ajoute le pays le plus probable de la langue.

## Paramètres

- `locale?: LocalesValues`
  - **Description** : La locale à convertir (par exemple, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Type** : `LocalesValues` (optionnel)

## Retour

- **Type** : `string`
- **Description** : La locale Open Graph. Si la locale est absente ou invalide, la fonction retourne `en_US`, la valeur par défaut d'Open Graph.

## Exemple d'utilisation

### Convertir des locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Ajouter les locales alternatives

`og:locale:alternate` liste les autres langues de la page, dans le même format :

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Metadata Next.js

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Cas particuliers

- **Langues parlées dans plusieurs pays :**
  - Une langue seule reçoit un seul pays : `pt` retourne `pt_BR` et `zh` retourne `zh_CN`. Pour cibler un autre pays, passez la locale complète, comme `pt-PT`.

- **Codes propres à Open Graph :**
  - `ar` retourne `ar_AR` et `es-419` retourne `es_LA`.

- **Locales avec un script :**
  - Le script est retiré du résultat : `zh-Hant` retourne `zh_TW`.
