---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatters: Numbers, Dates and Currency by Locale"
description: "Format numbers, percentages, currency, dates, relative time and units by locale with Intlayer's cached Intl helpers."
keywords:
  - Formatters
  - Intl
  - Number
  - Currency
  - Percentage
  - Date
  - Relative Time
  - Units
  - Compact
  - List
  - Internationalisation
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Add getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Import the formatters from `intlayer/format`, their exports from `intlayer` are deprecated"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Formatters fall back to the request locale, then the stored locale, when no locale is passed"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Update to Next.js >= 9.4.0 architecture"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Add useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Remove getIntlayerAsync from formatters"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Add Vue formatters. Add formatters documentation. Add list formatter documentation. Add additional Intl utilities (DisplayNames, Collator, PluralRules). Add locale utilities (getLocaleName, getLocaleLang, getLocaleFromPath, etc.). Add content handling utilities (getContent, getTranslation, getIntlayer, etc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer Formatters

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## Overview

Intlayer formats numbers, currencies, dates and lists for the current locale, on top of the native `Intl` APIs. You do not have to pass the locale.

**In a framework**, import the hooks or composables bound to your app's locale:

| Framework                | Import                                 |
| ------------------------ | -------------------------------------- |
| **React** (client)       | `react-intlayer/format`                |
| **React** (server)       | `react-intlayer/server/format`         |
| **Next.js** (client)     | `next-intlayer/format`                 |
| **Next.js** (server)     | `next-intlayer/server/format`          |
| **React Native**         | `react-native-intlayer/format`         |
| **Vue**                  | `vue-intlayer/format`                  |
| **Preact**               | `preact-intlayer/format`               |
| **Solid**                | `solid-intlayer/format`                |
| **Svelte**               | `svelte-intlayer/format`               |
| **Angular**              | `angular-intlayer/format`              |
| **Lit**                  | `lit-intlayer/format`                  |
| **Astro**                | `astro-intlayer/format`                |
| **Remix**                | `remix-intlayer/format`                |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`              |
| **Vanilla JS / Node.js** | `intlayer/format` (no provider needed) |

What a hook returns depends on the framework: a function (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), a computed ref (Vue), a store (Svelte), a signal (Angular) or a controller exposing `.value` (Lit, pass the host: `useNumber(this)`). `useIntl` returns an accessor in Solid, and `{ intl, subscribe }` in Astro, Remix and Vanilla JS.

## Which locale is used?

A `locale` option always wins. Otherwise the formatters, their hooks (`useNumber`, `useDate`, `useList`…) and `useIntl` resolve it in this order:

1. **The locale of the provider** (`IntlayerProvider`), for hooks and composables.
2. **The locale of the current request**, on the server, when an Intlayer integration handles it (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **The locale stored in the browser** (cookie, `localStorage`, `sessionStorage`), the one your locale switcher persists.
4. **The `defaultLocale`** of your configuration.

```ts
import { number, list } from "intlayer/format";

// Stored locale: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Outside a provider or a server integration, the server formats with the `defaultLocale` while the browser uses the stored locale, which can cause a hydration mismatch. For server-rendered pages, use a provider or pass `locale` explicitly.

- [Can I use Intlayer without a global provider?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/en-GB/use_without_provider.md)

## React Formatters

### Quick Start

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
// Next.js server: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Price: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Discount: {percentage(0.25)}</p>
    </div>
  );
};
```

### Available Hooks

All hooks use the locale of `IntlayerProvider` (or `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Description                        | Example Output                |
| ------------------- | ---------------------------------- | ----------------------------- |
| `useNumber()`       | Format numbers with grouping       | `"123,456.789"`               |
| `useCurrency()`     | Format currency values             | `"€1,234.50"`                 |
| `usePercentage()`   | Format percentages                 | `"25%"`                       |
| `useDate()`         | Format dates and times             | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Format relative time               | `"in 3 days"`                 |
| `useUnit()`         | Format values with units           | `"5 km"`                      |
| `useCompact()`      | Format numbers in compact notation | `"1.2K"`                      |
| `useList()`         | Format arrays as lists             | `"apple, banana, and orange"` |
| `useIntl()`         | Get locale-bound `Intl` object     | Full `Intl` API access        |

### Complete Example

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

### `useIntl` Hook

`useIntl` returns a locale-bound `Intl` object, for APIs such as `DisplayNames`, `Collator` or `PluralRules`. In React server components, import it from `react-intlayer/server` or `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // uses context locale

  // Standard Intl API, but locale is auto-injected when undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // You can still override the locale if needed
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Access other Intl features
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (or localized)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue Formatters

### Quick Start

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
    <p>Price: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Discount: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Available Composables

All composables return computed refs that follow the locale of the injected `IntlayerProvider`. Read `.value` in `<script>`; the template unwraps them.

| Composable          | Description                        | Example Output                |
| ------------------- | ---------------------------------- | ----------------------------- |
| `useNumber()`       | Format numbers with grouping       | `"123,456.789"`               |
| `useCurrency()`     | Format currency values             | `"€1,234.50"`                 |
| `usePercentage()`   | Format percentages                 | `"25%"`                       |
| `useDate()`         | Format dates and times             | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Format relative time               | `"in 3 days"`                 |
| `useUnit()`         | Format values with units           | `"5 km"`                      |
| `useCompact()`      | Format numbers in compact notation | `"1.2K"`                      |
| `useList()`         | Format arrays as lists             | `"apple, banana, and orange"` |
| `useIntl()`         | Get locale-bound `Intl` object     | Full `Intl` API access        |

### Complete Example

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

### `useIntl` Composable

`useIntl` returns a computed ref of a locale-bound `Intl` object, when you need the full `Intl` API.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // uses context locale

// Standard Intl API, but locale is auto-injected when undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// You can still override the locale if needed
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Access other Intl features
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

## Vanilla JS / Node.js Formatters

Without a framework, import the formatters from `intlayer/format`. The `locale` option is optional: see [which locale is used](#which-locale-is-used?).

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

### Formatter Functions

#### `number(value, options?)`

Formats a number with locale-aware grouping and decimals.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formats a number as a percentage. Values greater than 1 are read as percentages already (`25` and `0.25` both give `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formats a value as currency. Defaults to `USD`, with two fraction digits.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Common: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formats a date or time.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` or a preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // e.g., "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formats the time between two instants. Pass now first and the target second.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (defaults to `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` defaults to `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formats a number with a unit.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Only `unit` (default `"day"`, e.g. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, default `"short"`) and `useGrouping` (default `false`) are applied.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formats a number in compact notation.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formats an array as a localised list.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Common: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Cached Intl

`Intl` from `intlayer/format` wraps the global `Intl` and caches formatter instances (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), so they are not rebuilt on each call.

> If the engine lacks `Intl.DisplayNames`, `ListFormat` or `Segmenter` (React Native's Hermes, for example), a basic fallback is used and a warning is logged once in development. Load a polyfill.

```ts
import { Intl } from "intlayer/format";

// Number formatting
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Display names for languages, regions, etc.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation for sorting
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (equal)

// Plural rules
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Additional Intl Features

#### `Intl.DisplayNames`

Localised names of languages, regions, currencies and scripts:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Locale-aware string comparison and sorting:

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

Plural forms in each locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Locale Utilities

### `getLocaleName(displayLocale, targetLocale?)`

Gets the localised name of a locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Extracts the language code from a locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Converts a locale to the `og:locale` format, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Extracts the locale from a URL or pathname. Without a prefix, the result depends on the routing mode: the default locale in `prefix-no-default`, `undefined` in `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (default locale)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Removes the locale segment from a URL or pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Generates a localised URL. `options` takes `locales`, `defaultLocale`, `mode` and the other routing settings; each defaults to your configuration.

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

Returns the text direction of a locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Content Handling Utilities

### `getContent(node, nodeProps, plugins?)`

Transforms a content node with the plugins you pass. It is exported by `@intlayer/core/interpreter`, not by `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Extracts the content of one locale. `fallback` is the locale used when `locale` has no content.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Retrieves and transforms the content of a dictionary:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Notes

- The numeric and date helpers also accept strings, converted internally to numbers or dates.
- Without a `locale` option, the [resolution order](#which-locale-is-used?) applies; `defaultLocale` comes last.
- These utilities are thin wrappers: for advanced formatting, pass the standard `Intl` options.

## Frequently Asked Questions

<FAQ>

<Question title="How do I format a date in a specific time zone with Intlayer?">

Pass `timeZone` with the other `Intl.DateTimeFormat` options. A preset string such as `"short"` takes no extra options, so use an object:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Setting the zone explicitly also keeps server and browser output on the same hour.

</Question>

<Question title="How do I show 'yesterday' or '3 days ago' in the user's language?">

Call `relativeTime` with now first, the target date second, and the unit you want. Add `numeric: "auto"` for words such as "yesterday" instead of "1 day ago". The unit is not chosen automatically and defaults to seconds.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Why does percentage(1.5) return 1.5% instead of 150%?">

`percentage` treats any value greater than 1 as already expressed in percent, so `1.5` means 1.5%. Pass `150` to display 150%. Values of 1 or less are read as ratios: `0.25` gives 25% and `1` gives 100%.

</Question>

<Question title="Does the Intlayer currency formatter convert between currencies?">

No. `currency` only formats the amount you give it, with the symbol, separators and placement of the locale. The `currency` option (`USD` by default) labels the amount, it does not change its value. Convert the price with your own exchange rates first, then pass the result and the matching currency code.

</Question>

</FAQ>
