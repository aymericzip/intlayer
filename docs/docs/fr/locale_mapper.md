---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper : localeMap, localeFlatMap, localeRecord"
description: "Transformez les données de locale avec localeMap, localeFlatMap et localeRecord pour générer routes, paramètres statiques et objets par locale."
keywords:
  - Locale Mapper
  - Démarrer
  - Intlayer
  - Application
  - Packages
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Ajout de la documentation du mappage des locales"
author: aymericzip
---

# Locale Mapper

Locale Mapper construit des données pour chacune de vos locales avec trois fonctions : `localeMap`, `localeFlatMap` et `localeRecord`.

## Comment fonctionne Locale Mapper

Locale Mapper opère sur un objet `LocaleData` qui contient toutes les informations nécessaires sur une locale :

```typescript
type LocaleData = {
  locale: LocalesValues; // Code de la locale actuelle (ex. : 'en', 'fr')
  defaultLocale: LocalesValues; // Code de la locale par défaut
  isDefault: boolean; // Indique si c'est la locale par défaut
  locales: LocalesValues[]; // Tableau de toutes les locales disponibles
  urlPrefix: string; // Préfixe URL pour cette locale (ex. : '/fr' ou '')
};
```

Les fonctions du mapper génèrent automatiquement ces données pour chaque locale dans votre configuration, en tenant compte de :

- Votre liste de locales configurées
- La locale par défaut définie
- Si la locale par défaut doit être préfixée dans les URLs

## Fonctions principales

### `localeMap`

Transforme chaque locale en un objet unique en utilisant une fonction de mapping.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Exemple : Création d'objets de routes**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Résultat :
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Semblable à `localeMap`, mais la fonction de mappage retourne un tableau d'objets qui est aplati en un seul tableau.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Exemple : Création de plusieurs routes par locale**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Résultat :
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Crée un objet record où chaque locale est une clé mappée à une valeur transformée par la fonction de mappage.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Exemple : Chargement des fichiers de traduction**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Résultat :
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Configuration du Locale Mapper

Le Locale Mapper utilise automatiquement votre configuration Intlayer, mais vous pouvez remplacer les valeurs par défaut en passant des paramètres :

### Utilisation de la configuration par défaut

```typescript
import { localeMap } from "intlayer";

// Utilise la configuration de intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Surcharge de la configuration

```typescript
import { localeMap } from "intlayer";

// Remplace les locales et la locale par défaut
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Langues personnalisées
  "en", // Langue par défaut personnalisée
  "prefix-all" // Mode de routage : préfixer toutes les locales, y compris celle par défaut
);
```

## Exemples d'utilisation avancée

### Création de menus de navigation

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Génération des données du sitemap

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "mensuel",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Chargement dynamique des traductions

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Intégration à la configuration

Locale Mapper lit votre configuration Intlayer :

- **Locales** : Utilise automatiquement `configuration.internationalization.locales`
- **Langue par défaut** : Utilise `configuration.internationalization.defaultLocale`
- **Préfixage des URLs** : Respecte `configuration.routing.mode`

## Questions fréquentes

<FAQ>

<Question title="Comment générer les static params pour chaque locale dans le App Router de Next.js ?">

Réexportez la fonction toute faite de `next-intlayer` dans votre layout ou page `[locale]` :

```ts
export { generateStaticParams } from "next-intlayer";
```

Elle renvoie un objet `{ locale }` par locale configurée. Utilisez `localeMap(({ locale }) => ({ locale }))` de `intlayer` quand vous devez filtrer la liste ou la combiner avec d'autres paramètres de route.

</Question>

<Question title="Comment lister toutes les langues de mon application avec leur nom natif ?">

Combinez `localeMap` avec `getLocaleName`, qui renvoie le nom d'une locale écrit dans cette même langue quand vous passez un seul argument :

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Faut-il utiliser localeFlatMap ou generateSitemap pour un sitemap multilingue ?">

Utilisez `generateSitemap` de `intlayer` pour un sitemap XML. La fonction prend vos chemins canoniques et un `siteUrl`, puis écrit les alternates `hreflang` et l'entrée `x-default`, en suivant votre mode de routage, vos réécritures et vos domaines. `localeFlatMap` convient aux structures personnalisées, comme une table de routes ou un objet sitemap au format propre à votre framework. Consultez le [guide Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/fr/intlayer_with_nextjs_16.md).

</Question>

<Question title="Pourquoi urlPrefix est-il vide pour ma locale par défaut ?">

Le mode de routage par défaut, `prefix-no-default`, sert la locale par défaut sans préfixe, son `urlPrefix` vaut donc `''`. Définissez `routing.mode` sur `prefix-all`, ou passez-le en quatrième argument de la fonction mapper, pour obtenir `/en`. Dans les modes `no-prefix` et `search-params`, `urlPrefix` est vide pour toutes les locales.

</Question>

</FAQ>
