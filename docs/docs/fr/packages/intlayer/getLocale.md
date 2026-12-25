---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction getLocale | intlayer
description: "Utilisez getLocale pour détecter la locale d'une requête à partir de son cookie ou de ses en-têtes, avec repli sur votre locale par défaut."
keywords:
  - getLocale
  - traduction
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Initialisation de la documentation"
author: aymericzip
---

# Documentation de la fonction getLocale

La fonction `getLocale` détecte la locale d'une requête. Elle lit la locale stockée (cookie ou en-tête), puis `Accept-Language`, puis se replie sur la locale par défaut. Pour lire la locale depuis une URL ou un chemin, utilisez [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/packages/intlayer/exports.md).

## Utilisation

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Sortie: 'fr'
```

## Paramètres

| Paramètre   | Type                                            | Description                                          |
| ----------- | ----------------------------------------------- | ---------------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Lit un en-tête de la requête par son nom. Optionnel. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Lit un cookie de la requête par son nom. Optionnel.  |

## Valeur de retour

Une `Promise` qui résout la locale détectée, ou la locale par défaut.
