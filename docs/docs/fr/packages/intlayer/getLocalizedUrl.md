---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction getLocalizedUrl | intlayer
description: "Utilisez getLocalizedUrl pour préfixer une URL relative ou absolue avec une locale, selon votre mode de routage et votre locale par défaut."
keywords:
  - getLocalizedUrl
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
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `getLocalizedUrl` dans `intlayer`

## Description

La fonction `getLocalizedUrl` génère une URL localisée en préfixant l'URL donnée avec la locale spécifiée. Elle gère à la fois les URLs absolues et relatives, en s'assurant que le bon préfixe de locale est appliqué en fonction de la configuration.

**Caractéristiques principales :**

- Seul `url` est requis ; `currentLocale` vaut par défaut la locale par défaut configurée
- Objet `options` optionnel avec `locales`, `defaultLocale`, et `mode`
- Utilise la configuration d'internationalisation de votre projet comme valeurs par défaut
- Peut être utilisé avec des paramètres minimaux pour les cas simples ou entièrement personnalisé pour les scénarios complexes
- Supporte plusieurs modes de routage : `prefix-no-default`, `prefix-all`, `no-prefix`, et `search-params`

## Signature de fonction

```typescript
getLocalizedUrl(
  url: string,                   // Requis
  currentLocale?: Locales,        // Optional, defaults to defaultLocale
  options?: {                    // Optionnel
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## Paramètres

### Paramètres obligatoires

- `url: string`
  - **Description**: La chaîne d'URL originale à préfixer avec une locale.
  - **Type**: `string`
  - **Required**: Yes

- `currentLocale: Locales`
  - **Description**: La locale actuelle pour laquelle l'URL est localisée.
  - **Type**: `Locales`
  - **Required**: Non

### Paramètres Optionnels

- `options?: object`
  - **Description**: Objet de configuration pour le comportement de localisation des URL.
  - **Type**: `object`
  - **Required**: Non (Optionnel)

  - `options.locales?: Locales[]`
    - **Description**: Tableau des locales supportées. Si non fourni, utilise les locales configurées dans la configuration de votre projet.
    - **Type**: `Locales[]`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: La locale par défaut pour l'application. Si non fournie, utilise la locale par défaut configurée dans la configuration de votre projet.
    - **Type**: `Locales`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Le mode de routage des URL pour la gestion des locales. Si non fourni, utilise le mode configuré dans la configuration de votre projet.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Aucun préfixe pour la locale par défaut, préfixe pour toutes les autres
      - `prefix-all`: Préfixe pour toutes les locales, y compris la locale par défaut
      - `no-prefix`: Aucun préfixe de locale dans l'URL
      - `search-params`: Utiliser les paramètres de requête pour la locale (par ex., `?locale=fr`)

### Retour

- **Type** : `string`
- **Description** : L'URL localisée pour la locale spécifiée.

## Exemple d'utilisation

### Utilisation basique (Paramètres obligatoires uniquement)

Lorsque vous avez configuré votre projet avec les paramètres d'internationalisation, vous pouvez utiliser la fonction avec juste les paramètres obligatoires :

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Utilise la configuration de votre projet pour les locales, defaultLocale et mode
getLocalizedUrl("/about", Locales.FRENCH);
// Output: "/fr/about" (en supposant que le français est supporté et que le mode est 'prefix-no-default')

getLocalizedUrl("/about", Locales.ENGLISH);
// Output: "/about" ou "/en/about" (en fonction de votre paramètre de mode)
```

### Utilisation avancée (avec paramètres optionnels)

Vous pouvez remplacer la configuration par défaut en fournissant le paramètre optionnel `options` :

### URLs relatives

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Tous les paramètres optionnels sont fournis explicitement
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: "/fr/about" pour la locale française

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: "/about" pour la locale par défaut (anglais)
```

### Remplacement Partiel de la Configuration

Vous pouvez également fournir uniquement certains paramètres optionnels. La fonction utilisera la configuration de votre projet pour tous les paramètres que vous ne spécifiez pas :

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// Remplacer uniquement les locales, utiliser la config du projet pour defaultLocale et mode
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// Remplacer uniquement le mode, utiliser la config du projet pour locales et defaultLocale
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // Forcer le préfixe pour toutes les locales y compris la locale par défaut
});

// Remplacer plusieurs options
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // Utiliser les paramètres de requête : /about?locale=fr
});
```

### URLs absolues

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: "https://example.com/fr/about" pour le français

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: "https://example.com/about" pour l'anglais (pas de préfixe pour la locale par défaut)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Résultat: "https://example.com/en/about" pour l'anglais (préfixe pour toutes)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Résultat: "https://example.com/about?locale=fr" (avec des paramètres de requête)
```

### Locale non prise en charge

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: "/about" (aucun préfixe pour une locale non prise en charge)
```

## Cas particuliers

- **Pas de segment de locale :**
  - Si l'URL ne contient aucun segment de locale, la fonction préfixe en toute sécurité la locale appropriée.

- **Locale par défaut :**
  - Quand `mode` vaut `'prefix-no-default'`, la fonction ne préfixe pas l'URL pour la locale par défaut.
  - Quand `mode` vaut `'prefix-all'`, la fonction préfixe toutes les locales, y compris celle par défaut.

- **Locales non supportées :**
  - Pour les locales non listées dans `locales`, la fonction n'applique aucun préfixe.

- **Modes de routage :**
  - `'prefix-no-default'` : La locale par défaut n'a pas de préfixe, les autres en ont (par ex., `/about`, `/fr/about`)
  - `'prefix-all'` : Toutes les locales ont des préfixes (par ex., `/en/about`, `/fr/about`)
  - `'no-prefix'` : Pas de préfixes de locale dans les URLs (locale gérée ailleurs)
  - `'search-params'` : Locale spécifiée via paramètre de requête (par ex., `/about?locale=fr`)

## Utilisation dans les applications

Dans une application multilingue, configurer les paramètres d'internationalisation avec `locales` et `defaultLocale` est essentiel pour garantir que la langue correcte soit affichée. Voici un exemple de la manière dont `getLocalizedUrl` peut être utilisé dans la configuration d'une application :

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Configuration des locales supportées et de la locale par défaut
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

La configuration ci-dessus garantit que l'application reconnaît `ENGLISH`, `FRENCH` et `SPANISH` comme langues supportées et utilise `ENGLISH` comme langue de repli.

En utilisant cette configuration, la fonction `getLocalizedUrl` peut générer dynamiquement des URLs localisées en fonction de la préférence linguistique de l'utilisateur :

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // Résultat : "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // Résultat : "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // Résultat : "/about"
```

En intégrant `getLocalizedUrl`, les développeurs peuvent maintenir des structures d'URL cohérentes à travers plusieurs langues, améliorant ainsi l'expérience utilisateur et le référencement SEO.
