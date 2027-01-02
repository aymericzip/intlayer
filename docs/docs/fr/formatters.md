---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatters : nombres, dates et devises par locale"
description: "Formatez nombres, pourcentages, devises, dates, temps relatif et unités selon la locale avec les helpers Intl mis en cache d'Intlayer."
keywords:
  - Formatteurs
  - Intl
  - Nombre
  - Devise
  - Pourcentage
  - Date
  - Temps relatif
  - Unités
  - Compact
  - Liste
  - Internationalisation
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Ajout de getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importez les formatters depuis `intlayer/format`, leurs exports depuis `intlayer` sont dépréciés"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Les formatteurs utilisent la locale de la requête, puis la locale stockée, lorsqu'aucune locale n'est passée"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Mise à jour vers l'architecture Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Ajout de useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Suppression de getIntlayerAsync des formatters"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Ajout des formateurs vue. Ajout de la documentation des formateurs. Ajout de la documentation du formateur de liste. Ajout d'utilitaires Intl supplémentaires (DisplayNames, Collator, PluralRules). Ajout d'utilitaires de locale (getLocaleName, getLocaleLang, getLocaleFromPath, etc.). Ajout d'utilitaires de gestion de contenu (getContent, getTranslation, getIntlayer, etc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formatteurs Intlayer

<iframe title="Tout sur l'i18n : le guide complet de l'internationalisation web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table des matières

<TOC/>

## Vue d'ensemble

Intlayer formate les nombres, devises, dates et listes selon la locale courante, à partir des API natives `Intl`. Vous n'avez pas à passer la locale.

**Avec un framework**, importez les hooks ou composables liés à la locale de votre application :

| Framework                | Import                                    |
| ------------------------ | ----------------------------------------- |
| **React** (client)       | `react-intlayer/format`                   |
| **React** (serveur)      | `react-intlayer/server/format`            |
| **Next.js** (client)     | `next-intlayer/format`                    |
| **Next.js** (serveur)    | `next-intlayer/server/format`             |
| **React Native**         | `react-native-intlayer/format`            |
| **Vue**                  | `vue-intlayer/format`                     |
| **Preact**               | `preact-intlayer/format`                  |
| **Solid**                | `solid-intlayer/format`                   |
| **Svelte**               | `svelte-intlayer/format`                  |
| **Angular**              | `angular-intlayer/format`                 |
| **Lit**                  | `lit-intlayer/format`                     |
| **Astro**                | `astro-intlayer/format`                   |
| **Remix**                | `remix-intlayer/format`                   |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`                 |
| **Vanilla JS / Node.js** | `intlayer/format` (aucun provider requis) |

Ce que renvoie un hook dépend du framework : une fonction (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), une computed ref (Vue), un store (Svelte), un signal (Angular) ou un controller exposant `.value` (Lit, passez le host : `useNumber(this)`). `useIntl` renvoie un accessor en Solid, et `{ intl, subscribe }` en Astro, Remix et Vanilla JS.

## Quelle locale est utilisée ?

Une option `locale` est toujours prioritaire. Sinon, les formatters, leurs hooks (`useNumber`, `useDate`, `useList`…) et `useIntl` la résolvent dans cet ordre :

1. **La locale du provider** (`IntlayerProvider`), pour les hooks et composables.
2. **La locale de la requête en cours**, côté serveur, lorsqu'une intégration Intlayer la gère (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **La locale stockée dans le navigateur** (cookie, `localStorage`, `sessionStorage`), celle que votre sélecteur de langue enregistre.
4. **La `defaultLocale`** de votre configuration.

```ts
import { number, list } from "intlayer/format";

// Locale stockée : fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

En dehors d'un provider ou d'une intégration serveur, le serveur formate avec la `defaultLocale` tandis que le navigateur utilise la locale stockée, ce qui peut provoquer une erreur d'hydratation. Pour les pages rendues côté serveur, utilisez un provider ou passez la `locale` explicitement.

- [Puis-je utiliser Intlayer sans provider global ?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/fr/use_without_provider.md)

## Formatters React

### Démarrage rapide

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "react-intlayer/format";
// Next.js client: "next-intlayer/format"
// Next.js serveur: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Prix: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Remise: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hooks disponibles

Tous les hooks utilisent la locale de `IntlayerProvider` (ou `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Description                               | Exemple de sortie             |
| ------------------- | ----------------------------------------- | ----------------------------- |
| `useNumber()`       | Formater des nombres avec séparateurs     | `"123,456.789"`               |
| `useCurrency()`     | Formater des montants en devise           | `"€1,234.50"`                 |
| `usePercentage()`   | Formater des pourcentages                 | `"25%"`                       |
| `useDate()`         | Formater des dates et heures              | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Formater le temps relatif                 | `"in 3 days"`                 |
| `useUnit()`         | Formater des valeurs avec unités          | `"5 km"`                      |
| `useCompact()`      | Formater des nombres en notation compacte | `"1.2K"`                      |
| `useList()`         | Formater des tableaux en listes           | `"apple, banana, and orange"` |
| `useIntl()`         | Obtenir l'objet `Intl` lié à la locale    | Accès à toute l'API `Intl`    |

### Exemple complet

```tsx
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "react-intlayer/format";

const MyComponent = () => {
  const number = useNumber();
  const currency = useCurrency();
  const date = useDate();
  const percentage = usePercentage();
  const compact = useCompact();
  const list = useList();
  const relativeTime = useRelativeTime();
  const unit = useUnit();

  return (
    <div>
      <p>{number(123456.789)}</p>
      <p>{currency(1234.5, { currency: "EUR" })}</p>
      <p>{date(new Date(), "short")}</p>
      <p>{percentage(0.25)}</p>
      <p>{compact(1200)}</p>
      <p>{list(["apple", "banana", "orange"])}</p>
      <p>{relativeTime(new Date(), new Date(Date.now() + 86400000))}</p>
      <p>{unit(5, { unit: "kilometer" })}</p>
    </div>
  );
};
```

### Hook `useIntl`

`useIntl` renvoie un objet `Intl` lié à la locale, pour des API comme `DisplayNames`, `Collator` ou `PluralRules`. Dans les React server components, importez-le depuis `react-intlayer/server` ou `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // utilise la locale du contexte

  // API Intl standard, la locale est injectée quand elle est undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Vous pouvez toujours imposer une locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Accéder aux autres fonctionnalités d'Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (ou traduit)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatters Vue

### Démarrage rapide

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
  useIntl,
} from "vue-intlayer/format";

const currency = useCurrency();
const percentage = usePercentage();
</script>

<template>
  <div>
    <p>Prix: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Remise: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composables disponibles

Tous les composables renvoient des computed refs qui suivent la locale de l'`IntlayerProvider` injecté. Lisez `.value` dans `<script>` ; le template les déballe.

| Composable          | Description                               | Exemple de sortie             |
| ------------------- | ----------------------------------------- | ----------------------------- |
| `useNumber()`       | Formater des nombres avec séparateurs     | `"123,456.789"`               |
| `useCurrency()`     | Formater des montants en devise           | `"€1,234.50"`                 |
| `usePercentage()`   | Formater des pourcentages                 | `"25%"`                       |
| `useDate()`         | Formater des dates et heures              | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Formater le temps relatif                 | `"in 3 days"`                 |
| `useUnit()`         | Formater des valeurs avec unités          | `"5 km"`                      |
| `useCompact()`      | Formater des nombres en notation compacte | `"1.2K"`                      |
| `useList()`         | Formater des tableaux en listes           | `"apple, banana, and orange"` |
| `useIntl()`         | Obtenir l'objet `Intl` lié à la locale    | Accès à toute l'API `Intl`    |

### Exemple complet

```vue
<script setup>
import {
  useNumber,
  useCurrency,
  useDate,
  usePercentage,
  useCompact,
  useList,
  useRelativeTime,
  useUnit,
} from "vue-intlayer/format";

const number = useNumber();
const currency = useCurrency();
const date = useDate();
const percentage = usePercentage();
const compact = useCompact();
const list = useList();
const relativeTime = useRelativeTime();
const unit = useUnit();
</script>

<template>
  <div>
    <p>{{ number(123456.789) }}</p>
    <p>{{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>{{ date(new Date(), "short") }}</p>
    <p>{{ percentage(0.25) }}</p>
    <p>{{ compact(1200) }}</p>
    <p>{{ list(["apple", "banana", "orange"]) }}</p>
    <p>{{ relativeTime(new Date(), new Date(Date.now() + 86400000)) }}</p>
    <p>{{ unit(5, { unit: "kilometer" }) }}</p>
  </div>
</template>
```

### Composable `useIntl`

`useIntl` renvoie une computed ref d'un objet `Intl` lié à la locale, lorsque vous avez besoin de toute l'API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // utilise la locale du contexte

// API Intl standard, la locale est injectée quand elle est undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Vous pouvez toujours imposer une locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Accéder aux autres fonctionnalités d'Intl
const displayNames = new intl.value.DisplayNames(undefined, {
  type: "language",
});
const languageName = displayNames.of("fr");
</script>

<template>
  <div>
    <p>{{ formatted }}</p>
    <p>{{ date }}</p>
    <p>{{ languageName }}</p>
  </div>
</template>
```

## Formatters Vanilla JS / Node.js

Sans framework, importez les formatters depuis `intlayer/format`. L'option `locale` est facultative : voir [quelle locale est utilisée](#quelle-locale-est-utilisee-?).

### Import

```ts
import {
  number,
  percentage,
  currency,
  date,
  relativeTime,
  units,
  compact,
  list,
  Intl,
} from "intlayer/format";
```

### Fonctions de formatage

#### `number(value, options?)`

Formate un nombre avec les séparateurs et décimales de la locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formate un nombre en pourcentage. Les valeurs supérieures à 1 sont lues comme des pourcentages (`25` et `0.25` donnent tous deux `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formate une valeur en devise. Par défaut `USD`, avec deux décimales.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Options courantes: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formate une date ou une heure.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` ou un preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // ex. : "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formate le temps entre deux instants. Passez maintenant en premier et la cible en second.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (par défaut `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` vaut `"second"` par défaut.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formate un nombre avec une unité.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Seuls `unit` (par défaut `"day"`, ex. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, par défaut `"short"`) et `useGrouping` (par défaut `false`) sont appliqués.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formate un nombre en notation compacte.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formate un tableau en liste localisée.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Options courantes: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl en cache

L'`Intl` de `intlayer/format` enveloppe l'`Intl` global et met en cache les instances de formatters (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), qui ne sont donc pas reconstruites à chaque appel.

> Si le moteur n'a pas `Intl.DisplayNames`, `ListFormat` ou `Segmenter` (Hermes de React Native, par exemple), un fallback minimal est utilisé et un avertissement est affiché une fois en développement. Chargez un polyfill.

```ts
import { Intl } from "intlayer/format";

// Formatage de nombres
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Noms affichables de langues, régions, etc.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation pour le tri
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (égal)

// Règles de pluriel
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Autres fonctionnalités Intl

#### `Intl.DisplayNames`

Noms localisés de langues, régions, devises et écritures :

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Comparaison et tri de strings selon la locale :

```ts
import { Intl } from "intlayer/format";

const collator = new Intl.Collator("de", {
  sensitivity: "base",
  numeric: true,
});

const words = ["äpfel", "zebra", "100", "20"];
words.sort(collator.compare); // ["20", "100", "äpfel", "zebra"]
```

#### `Intl.PluralRules`

Formes plurielles de chaque locale :

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Utilitaires de locale

### `getLocaleName(displayLocale, targetLocale?)`

Renvoie le nom localisé d'une locale :

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Extrait le code de langue d'une locale :

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Convertit une locale au format `og:locale`, `language_TERRITORY` :

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Extrait la locale d'une URL ou d'un pathname. Sans préfixe, le résultat dépend du mode de routing : la locale par défaut en `prefix-no-default`, `undefined` en `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale par défaut)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Supprime le segment de locale d'une URL ou d'un pathname :

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Génère une URL localisée. `options` accepte `locales`, `defaultLocale`, `mode` et les autres réglages de routing ; chacun vient par défaut de votre configuration.

```ts
import { getLocalizedUrl } from "intlayer";

const options = {
  locales: ["en", "fr"],
  defaultLocale: "en",
  mode: "prefix-no-default",
};

getLocalizedUrl("/about", "fr", options); // "/fr/about"
getLocalizedUrl("/about", "en", options); // "/about"
getLocalizedUrl("https://example.com/about", "fr", options); // "https://example.com/fr/about"
```

### `getHTMLTextDir(locale?)`

Renvoie la direction du texte d'une locale :

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Utilitaires de contenu

### `getContent(node, nodeProps, plugins?)`

Transforme un nœud de contenu avec les plugins que vous passez. Il est exporté par `@intlayer/core/interpreter`, pas par `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Extrait le contenu d'une locale. `fallback` est la locale utilisée quand `locale` n'a pas de contenu.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Récupère et transforme le contenu d'un dictionnaire :

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Notes

- Les helpers numériques et de date acceptent aussi des strings, converties en interne en nombres ou en dates.
- Sans option `locale`, l'[ordre de résolution](#quelle-locale-est-utilisee-?) s'applique ; `defaultLocale` vient en dernier.
- Ces utilitaires sont de fins wrappers : pour un formatage avancé, passez les options `Intl` standard.

## Questions fréquentes

<FAQ>

<Question title="Comment formater une date dans un fuseau horaire précis avec Intlayer ?">

Passez `timeZone` avec les autres options d'`Intl.DateTimeFormat`. Une string de preset comme `"short"` ne prend pas d'options supplémentaires, utilisez donc un objet :

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Définir explicitement le fuseau garantit aussi que le serveur et le navigateur affichent la même heure.

</Question>

<Question title="Comment afficher « hier » ou « il y a 3 jours » dans la langue de l'utilisateur ?">

Appelez `relativeTime` avec la date actuelle en premier, la date cible en second, et l'unité voulue. Ajoutez `numeric: "auto"` pour obtenir des mots comme « hier » au lieu de « il y a 1 jour ». L'unité n'est pas choisie automatiquement et vaut les secondes par défaut.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Pourquoi percentage(1.5) renvoie-t-il 1,5 % au lieu de 150 % ?">

`percentage` considère toute valeur supérieure à 1 comme déjà exprimée en pourcentage, `1.5` signifie donc 1,5 %. Passez `150` pour afficher 150 %. Les valeurs inférieures ou égales à 1 sont lues comme des ratios : `0.25` donne 25 % et `1` donne 100 %.

</Question>

<Question title="Le formatter de devises d'Intlayer convertit-il d'une devise à l'autre ?">

Non. `currency` ne fait que formater le montant que vous lui donnez, avec le symbole, les séparateurs et la position propres à la locale. L'option `currency` (`USD` par défaut) étiquette le montant, elle ne change pas sa valeur. Convertissez d'abord le prix avec vos propres taux de change, puis passez le résultat et le code de devise correspondant.

</Question>

</FAQ>
