---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "फ़ॉर्मैटर: लोकेल के अनुसार संख्या, तारीख और मुद्रा"
description: "Intlayer के कैश किए गए Intl हेल्पर से संख्या, प्रतिशत, मुद्रा, तारीख, सापेक्ष समय और इकाइयों को लोकेल के अनुसार फ़ॉर्मैट करें।"
keywords:
  - फॉर्मेटर्स
  - Intl
  - नंबर
  - मुद्रा
  - प्रतिशत
  - तिथि
  - सापेक्ष समय
  - इकाइयाँ
  - कॉम्पैक्ट
  - सूची
  - अंतरराष्ट्रीयकरण
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "getOgLocale जोड़ा गया"
  - version: 10.0.0
    date: 2026-12-21
    changes: "formatters को `intlayer/format` से import करें, `intlayer` से उनके exports deprecated हैं"
  - version: 9.6.0
    date: 2026-10-02
    changes: "कोई locale पास न होने पर formatters request का locale, फिर stored locale उपयोग करते हैं"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Next.js >= 9.4.0 architecture में अपडेट"
  - version: 8.0.0
    date: 2026-01-20
    changes: "useIntl जोड़ा गया"
  - version: 6.2.0
    date: 2025-10-14
    changes: "formatters से getIntlayerAsync हटाया गया"
  - version: 5.8.0
    date: 2025-08-20
    changes: "vue फॉर्मैटर्स जोड़े। फॉर्मैटर्स दस्तावेज़ जोड़े। सूची स्वरूपक प्रलेखन जोड़ें। अतिरिक्त Intl उपयोगिताएँ जोड़ें (DisplayNames, Collator, PluralRules)। लोकल उपयोगिताएँ जोड़ें (getLocaleName, getLocaleLang, getLocaleFromPath, आदि)। सामग्री प्रबंधन उपयोगिताएँ जोड़ें (getContent, getTranslation, getIntlayer, आदि)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer Formatters

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## विषय सूची

<TOC/>

## अवलोकन

Intlayer native `Intl` APIs के ऊपर संख्याओं, मुद्राओं, तारीखों और सूचियों को मौजूदा locale के अनुसार format करता है। आपको locale pass करने की ज़रूरत नहीं है।

**किसी framework में**, अपने app के locale से जुड़े hooks या composables import करें:

| Framework                | Import                                   |
| ------------------------ | ---------------------------------------- |
| **React** (client)       | `react-intlayer/format`                  |
| **React** (server)       | `react-intlayer/server/format`           |
| **Next.js** (client)     | `next-intlayer/format`                   |
| **Next.js** (server)     | `next-intlayer/server/format`            |
| **React Native**         | `react-native-intlayer/format`           |
| **Vue**                  | `vue-intlayer/format`                    |
| **Preact**               | `preact-intlayer/format`                 |
| **Solid**                | `solid-intlayer/format`                  |
| **Svelte**               | `svelte-intlayer/format`                 |
| **Angular**              | `angular-intlayer/format`                |
| **Lit**                  | `lit-intlayer/format`                    |
| **Astro**                | `astro-intlayer/format`                  |
| **Remix**                | `remix-intlayer/format`                  |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`                |
| **Vanilla JS / Node.js** | `intlayer/format` (provider की ज़रूरत नहीं) |

hook क्या return करता है, यह framework पर निर्भर है: function (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) या `.value` देने वाला controller (Lit, host pass करें: `useNumber(this)`)। `useIntl` Solid में accessor और Astro, Remix तथा Vanilla JS में `{ intl, subscribe }` return करता है।

## कौन सा locale इस्तेमाल होता है?

`locale` option को हमेशा प्राथमिकता मिलती है। वरना formatters, उनके hooks (`useNumber`, `useDate`, `useList`…) और `useIntl` इसे इस क्रम में तय करते हैं:

1. **provider का locale** (`IntlayerProvider`), hooks और composables के लिए।
2. **मौजूदा request का locale**, server पर, जब कोई Intlayer integration उसे handle करता है (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…)।
3. **browser में stored locale** (cookie, `localStorage`, `sessionStorage`), जिसे आपका language switcher सहेजता है।
4. आपकी configuration का **`defaultLocale`**।

```ts
import { number, list } from "intlayer/format";

// Stored locale: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

provider या server integration के बाहर, server `defaultLocale` से format करता है जबकि browser stored locale इस्तेमाल करता है, जिससे hydration mismatch हो सकता है। server-rendered pages के लिए provider इस्तेमाल करें या `locale` साफ़ तौर पर pass करें।

- [क्या मैं global provider के बिना Intlayer इस्तेमाल कर सकता हूँ?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/hi/use_without_provider.md)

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
      <p>कीमत: {currency(1234.5, { currency: "EUR" })}</p>
      <p>छूट: {percentage(0.25)}</p>
    </div>
  );
};
```

### उपलब्ध Hooks

सभी hooks `IntlayerProvider` (या `IntlayerClientProvider` / `IntlayerServerProvider`) का locale इस्तेमाल करते हैं।

| Hook                | विवरण                                 | Output का उदाहरण              |
| ------------------- | ------------------------------------- | ----------------------------- |
| `useNumber()`       | संख्याओं को grouping के साथ format करें     | `"123,456.789"`               |
| `useCurrency()`     | मुद्रा मान format करें                    | `"€1,234.50"`                 |
| `usePercentage()`   | प्रतिशत format करें                      | `"25%"`                       |
| `useDate()`         | तारीख और समय format करें                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | relative time format करें               | `"in 3 days"`                 |
| `useUnit()`         | इकाई वाले मान format करें                | `"5 km"`                      |
| `useCompact()`      | संख्याओं को compact notation में format करें | `"1.2K"`                      |
| `useList()`         | arrays को सूची के रूप में format करें        | `"apple, banana, and orange"` |
| `useIntl()`         | locale से जुड़ा `Intl` object पाएँ        | पूरी `Intl` API तक पहुँच         |

### पूरा उदाहरण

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

`useIntl` locale से जुड़ा `Intl` object return करता है, `DisplayNames`, `Collator` या `PluralRules` जैसी APIs के लिए। React server components में इसे `react-intlayer/server` या `next-intlayer/server/format` से import करें।

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // context का locale इस्तेमाल करता है

  // Standard Intl API, undefined होने पर locale अपने आप जुड़ता है
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // ज़रूरत हो तो locale बदल सकते हैं
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Intl की अन्य सुविधाएँ
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (या अनुवादित नाम)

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
    <p>कीमत: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>छूट: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### उपलब्ध Composables

सभी composables ऐसे computed refs return करते हैं जो injected `IntlayerProvider` के locale के साथ चलते हैं। `<script>` में `.value` पढ़ें; template इन्हें खुद unwrap करता है।

| Composable          | विवरण                                 | Output का उदाहरण              |
| ------------------- | ------------------------------------- | ----------------------------- |
| `useNumber()`       | संख्याओं को grouping के साथ format करें     | `"123,456.789"`               |
| `useCurrency()`     | मुद्रा मान format करें                    | `"€1,234.50"`                 |
| `usePercentage()`   | प्रतिशत format करें                      | `"25%"`                       |
| `useDate()`         | तारीख और समय format करें                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | relative time format करें               | `"in 3 days"`                 |
| `useUnit()`         | इकाई वाले मान format करें                | `"5 km"`                      |
| `useCompact()`      | संख्याओं को compact notation में format करें | `"1.2K"`                      |
| `useList()`         | arrays को सूची के रूप में format करें        | `"apple, banana, and orange"` |
| `useIntl()`         | locale से जुड़ा `Intl` object पाएँ        | पूरी `Intl` API तक पहुँच         |

### पूरा उदाहरण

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

जब आपको पूरी `Intl` API चाहिए, तो `useIntl` locale से जुड़े `Intl` object का computed ref return करता है।

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // context का locale इस्तेमाल करता है

// Standard Intl API, undefined होने पर locale अपने आप जुड़ता है
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// ज़रूरत हो तो locale बदल सकते हैं
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Intl की अन्य सुविधाएँ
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

framework के बिना, formatters को `intlayer/format` से import करें। `locale` option वैकल्पिक है: देखें [कौन सा locale इस्तेमाल होता है](#कौन-सा-locale-इस्तेमाल-होता-है?)।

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

संख्या को locale की grouping और decimals के साथ format करता है।

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

संख्या को प्रतिशत के रूप में format करता है। 1 से बड़े मान पहले से प्रतिशत माने जाते हैं (`25` और `0.25` दोनों `25%` देते हैं)।

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

मान को मुद्रा के रूप में format करता है। Default `USD` है, दो दशमलव अंकों के साथ।

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - आम options: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

तारीख या समय format करता है।

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` या कोई preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // जैसे "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

दो क्षणों के बीच का समय format करता है। पहले अभी का समय और फिर लक्ष्य pass करें।

- **from**: `Date | string | number`
- **to**: `Date | string | number` (default `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` का default `"second"` है।

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

संख्या को इकाई के साथ format करता है।

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - केवल `unit` (default `"day"`, जैसे `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, default `"short"`) और `useGrouping` (default `false`) लागू होते हैं।

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

संख्या को compact notation में format करता है।

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

array को localized सूची के रूप में format करता है।

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - आम options: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Cached Intl

`intlayer/format` का `Intl` global `Intl` को wrap करता है और formatter instances (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`) को cache करता है, इसलिए वे हर call पर दोबारा नहीं बनते।

> अगर engine में `Intl.DisplayNames`, `ListFormat` या `Segmenter` नहीं है (जैसे React Native का Hermes), तो एक साधारण fallback इस्तेमाल होता है और development में एक बार warning आती है। polyfill load करें।

```ts
import { Intl } from "intlayer/format";

// संख्या formatting
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// भाषाओं, क्षेत्रों आदि के नाम
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// sorting के लिए collation
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (बराबर)

// बहुवचन नियम
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Intl की अन्य सुविधाएँ

#### `Intl.DisplayNames`

भाषाओं, क्षेत्रों, मुद्राओं और लिपियों के localized नाम:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

locale के अनुसार strings की तुलना और sorting:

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

हर locale के बहुवचन रूप:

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

किसी locale का localized नाम देता है:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

locale से language code निकालता है:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

किसी locale को `og:locale` के फ़ॉर्मेट `language_TERRITORY` में बदलता है:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

URL या pathname से locale निकालता है। prefix न होने पर परिणाम routing mode पर निर्भर है: `prefix-no-default` में default locale, `prefix-all` में `undefined`।

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (default locale)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

URL या pathname से locale segment हटाता है:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

localized URL बनाता है। `options` में `locales`, `defaultLocale`, `mode` और अन्य routing settings दी जा सकती हैं; हर एक का default आपकी configuration से आता है।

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

किसी locale की text direction return करता है:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Content Handling Utilities

### `getContent(node, nodeProps, plugins?)`

आपके pass किए plugins से content node को transform करता है। इसे `intlayer` नहीं, बल्कि `@intlayer/core/interpreter` export करता है।

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

एक locale का content निकालता है। जब `locale` में content न हो, तो `fallback` locale इस्तेमाल होता है।

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

किसी dictionary का content लाकर transform करता है:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## नोट्स

- संख्या और तारीख वाले helpers strings भी लेते हैं, जिन्हें अंदर ही संख्या या तारीख में बदला जाता है।
- `locale` option के बिना [तय करने का क्रम](#कौन-सा-locale-इस्तेमाल-होता-है?) लागू होता है; `defaultLocale` सबसे आखिर में आता है।
- ये utilities पतले wrappers हैं: advanced formatting के लिए standard `Intl` options pass करें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer से किसी specific time zone में date कैसे format करें?">

बाकी `Intl.DateTimeFormat` options के साथ `timeZone` pass करें। `"short"` जैसी preset string अतिरिक्त options नहीं लेती, इसलिए object इस्तेमाल करें:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

zone को explicitly set करने से server और browser का output भी एक ही hour पर रहता है।

</Question>

<Question title="user की भाषा में 'yesterday' या '3 days ago' कैसे दिखाएँ?">

`relativeTime` को पहले now, दूसरे स्थान पर target date और फिर मनचाही unit के साथ call करें। "1 day ago" की जगह "yesterday" जैसे शब्दों के लिए `numeric: "auto"` जोड़ें। unit अपने-आप नहीं चुनी जाती और default seconds होती है।

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="percentage(1.5) 150% की जगह 1.5% क्यों return करता है?">

`percentage` 1 से बड़ी किसी भी value को पहले से percent में लिखी हुई मानता है, इसलिए `1.5` का मतलब 1.5% है। 150% दिखाने के लिए `150` pass करें। 1 या उससे कम values को ratio की तरह पढ़ा जाता है: `0.25` से 25% और `1` से 100% मिलता है।

</Question>

<Question title="क्या Intlayer का currency formatter currencies के बीच convert करता है?">

नहीं। `currency` सिर्फ़ आपकी दी हुई amount को locale के symbol, separators और placement के साथ format करता है। `currency` option (default `USD`) amount को label करता है, उसकी value नहीं बदलता। पहले अपने exchange rates से price convert करें, फिर result और मेल खाता currency code pass करें।

</Question>

</FAQ>
