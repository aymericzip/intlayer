---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentation de la fonction getMultilingualUrls | intlayer
description: "Utilisez getMultilingualUrls pour générer la version localisée d'une URL pour chaque locale supportée, pour les balises hreflang et les sitemaps."
keywords:
  - getMultilingualUrls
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
  - getMultilingualUrls
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Historique initial"
author: aymericzip
---

# Documentation : Fonction `getMultilingualUrls` dans `intlayer`

## Description

La fonction `getMultilingualUrls` génère un mapping d'URLs multilingues en préfixant l'URL donnée avec chaque locale supportée. Elle peut gérer à la fois les URLs absolues et relatives, en appliquant le préfixe de locale approprié en fonction de la configuration fournie ou des valeurs par défaut.

**Caractéristiques principales :**

- Un seul paramètre est requis : `url`
- Objet `options` optionnel avec `locales`, `defaultLocale` et `mode`
- Utilise la configuration d'internationalisation de votre projet comme valeurs par défaut
- Supporte plusieurs modes de routage : `prefix-no-default`, `prefix-all`, `no-prefix` et `search-params`
- Retourne un objet de mapping avec toutes les locales comme clés et leurs URLs correspondantes comme valeurs

## Signature de la fonction

```typescript
getMultilingualUrls(
  url: string,                   // Requis
  options?: {                    // Optionnel
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): StrictModeLocaleMap<string>
```

## Paramètres

### Paramètres obligatoires

- `url: string`
  - **Description**: La chaîne d'URL originale à préfixer avec les locales.
  - **Type**: `string`
  - **Required**: Yes

### Paramètres Optionnels

- `options?: object`
  - **Description**: Objet de configuration pour le comportement de localisation des URL.
  - **Type**: `object`
  - **Required**: Non (Optionnel)

  - `options.locales?: Locales[]`
    - **Description**: Tableau des locales supportées. Si non fourni, utilise les locales configurées dans la configuration de votre projet.
    - **Type**: `Locales[]`
    - **Default**: [`Configuration du Projet`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: La locale par défaut pour l'application. Si non fournie, utilise la locale par défaut configurée dans la configuration de votre projet.
    - **Type**: `Locales`
    - **Default**: [`Configuration du Projet`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Le mode de routage des URL pour la gestion des locales. Si non fourni, utilise le mode configuré dans la configuration de votre projet.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Configuration du Projet`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Pas de préfixe pour la locale par défaut, préfixe pour toutes les autres
      - `prefix-all`: Préfixe pour toutes les locales y compris la locale par défaut
      - `no-prefix`: Pas de préfixe de locale dans l'URL
      - `search-params`: Utiliser les paramètres de requête pour la locale (par ex. `?locale=fr`)

### Retour

- **Type** : `StrictModeLocaleMap<string>`
- **Description** : Un objet associant chaque locale à son URL multilingue correspondante.

## Exemple d'utilisation

### Utilisation basique (Utilise la configuration du projet)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls, Locales } from "intlayer";

// Utilise la configuration de votre projet pour les locales, defaultLocale et mode
getMultilingualUrls("/dashboard");
// Sortie (en supposant que la configuration du projet a en, fr avec le mode 'prefix-no-default'):
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard"
// }
```

### URLs relatives

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getMultilingualUrls, Locales } from "intlayer";

getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Résultat: {
//   en: "/dashboard",
//   fr: "/fr/dashboard"
// }
```

### URLs absolues

```typescript
getMultilingualUrls("https://example.com/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Résultat: {
//   en: "https://example.com/en/dashboard",
//   fr: "https://example.com/fr/dashboard"
// }
```

### Différents Modes de Routage

```typescript
// prefix-no-default: Pas de préfixe pour la locale par défaut
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output: {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// prefix-all: Préfixe pour toutes les locales
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Output: {
//   en: "/en/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// no-prefix: Pas de préfixe de locale dans les URLs
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "no-prefix",
});
// Output: {
//   en: "/dashboard",
//   fr: "/dashboard",
//   es: "/dashboard"
// }

// search-params: Locale comme paramètre de requête
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Output: {
//   en: "/dashboard?locale=en",
//   fr: "/dashboard?locale=fr",
//   es: "/dashboard?locale=es"
// }
```

## Cas particuliers

- **Pas de segment de locale :**
  - La fonction supprime tout segment de langue existant dans l'URL avant de générer les correspondances multilingues.

- **Langue par défaut :**
  - Quand `mode` vaut `'prefix-no-default'`, la fonction ne préfixe pas l'URL pour la locale par défaut.
  - Quand `mode` vaut `'prefix-all'`, la fonction préfixe toutes les locales, y compris celle par défaut.

- **Langues non prises en charge :**
  - Seules les langues fournies dans le tableau `locales` sont prises en compte pour générer les URLs.

- **Modes de routage :**
  - `'prefix-no-default'`: La locale par défaut n'a pas de préfixe, les autres en ont (ex. : `/dashboard`, `/fr/dashboard`)
  - `'prefix-all'`: Toutes les locales ont des préfixes (ex. : `/en/dashboard`, `/fr/dashboard`)
  - `'no-prefix'`: Aucun préfixe de locale dans les URLs (toutes les locales retournent la même URL)
  - `'search-params'`: Locale spécifiée via un paramètre de requête (ex. : `/dashboard?locale=fr`)

## Utilisation dans les applications

Dans une application multilingue, configurer les paramètres d'internationalisation avec `locales` et `defaultLocale` est essentiel pour garantir l'affichage de la langue correcte. Voici un exemple de la façon dont `getMultilingualUrls` peut être utilisé dans la configuration d'une application :

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Configuration des langues supportées et de la langue par défaut
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

La configuration ci-dessus garantit que l'application reconnaît `ENGLISH`, `FRENCH` et `SPANISH` comme langues prises en charge et utilise `ENGLISH` comme langue de secours.

En utilisant cette configuration, la fonction `getMultilingualUrls` peut générer dynamiquement des correspondances d'URL multilingues basées sur les locales prises en charge par l'application :

```typescript
// Avec la configuration du projet (aucune option requise)
getMultilingualUrls("/dashboard");
// Output:
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// Avec des options explicites
getMultilingualUrls("/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Output:
// {
//   en: "/dashboard",
//   fr: "/fr/dashboard",
//   es: "/es/dashboard"
// }

// URL absolues avec le mode prefix-all
getMultilingualUrls("https://example.com/dashboard", {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Output:
// {
//   en: "https://example.com/en/dashboard",
//   fr: "https://example.com/fr/dashboard",
//   es: "https://example.com/es/dashboard"
// }
```

En intégrant `getMultilingualUrls`, les développeurs peuvent maintenir des structures d'URL cohérentes à travers plusieurs langues, améliorant ainsi l'expérience utilisateur et le référencement SEO.
