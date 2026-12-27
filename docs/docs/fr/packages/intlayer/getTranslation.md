---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction getTranslation | intlayer
description: "Utilisez getTranslation pour choisir le contenu d'une locale dans un objet de traductions, avec une locale de repli facultative."
keywords:
  - getTranslation
  - traduction
  - Intlayer
  - intlayer
  - Internationalisation
  - Documentation
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Suppression des exports dépréciés"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `getTranslation` dans `intlayer`

## Description

La fonction `getTranslation` (l'équivalent à l'exécution de `t`) récupère le contenu d'une locale dans un ensemble de contenus linguistiques personnalisables. Si cette locale est introuvable, elle retourne le contenu de la locale `fallback`, ou `undefined` si aucune n'est passée.

Pour plus de détails sur la façon de déclarer les traductions, consultez la [documentation Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md).

- [documentation Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/dictionary/translation.md)

## Paramètres

- `languageContent: CustomizableLanguageContent<Content>`
  - **Description** : Un objet contenant les traductions pour différentes locales. Chaque clé représente une locale, et sa valeur est le contenu correspondant.
  - **Type** : `CustomizableLanguageContent<Content>`
    - `Content` peut être de n'importe quel type, avec `string` comme valeur par défaut.

- `locale: Locales`
  - **Description** : La locale pour laquelle le contenu doit être récupéré.
  - **Type** : `Locales`

- `fallback?: Locales`
  - **Description** : La locale à utiliser quand `locale` n'a pas de contenu.
  - **Type** : `Locales`

## Retour

- **Type** : `Content`
- **Description** : Le contenu de la locale spécifiée, sinon celui de la locale `fallback`.

## Exemple d'utilisation

### Utilisation de base

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Sortie : "Bonjour"
```

### Locale manquante :

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Sortie : "Hello" (contenu de la locale de repli)
```

### Utilisation de types de contenu personnalisés :

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Sortie : "Bonjour"
```

## Cas particuliers

- **Locale non trouvée :**
  - Lorsque la `locale` est absente de `languageContent` (ainsi que sa langue de base, `fr` pour `fr-CA`), la fonction retourne le contenu de la locale `fallback`.
- **Contenu linguistique incomplet :**
  - Les objets partiels sont fusionnés en profondeur avec la langue de base et la locale `fallback`.
- **Application de TypeScript :**
  - Si les locales dans `languageContent` ne correspondent pas à la configuration du projet, TypeScript exigera que toutes les locales requises soient définies, garantissant ainsi que le contenu est complet et sûr au niveau du typage.
