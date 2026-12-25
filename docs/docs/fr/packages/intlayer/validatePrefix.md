---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction validatePrefix | intlayer
description: "Utilisez validatePrefix pour vérifier qu'un segment d'URL est un préfixe de locale valide selon votre configuration Intlayer."
keywords:
  - validatePrefix
  - traduction
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Initialisation de la documentation"
author: aymericzip
---

# Documentation de la fonction validatePrefix

La fonction `validatePrefix` vérifie qu'un segment d'URL est un préfixe de locale valide selon la configuration.

## Utilisation

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Résultat: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Résultat: { isValid: false, localePrefix: undefined }
```

## Paramètres

| Paramètre | Type     | Description                                                                                                                       |
| --------- | -------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | Le segment à vérifier, sans barres obliques (`'fr'`). Un second argument optionnel remplace `locales`, `defaultLocale` et `mode`. |

## Renvoie

Un objet `{ isValid, localePrefix }`. `isValid` vaut toujours `true` en modes `no-prefix` et `search-params`, et pour les segments qui ne ressemblent pas à un code de locale.
