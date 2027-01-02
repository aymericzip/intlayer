---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "מעצבים (Formatters): מספרים, תאריכים ומטבעות לפי שפה"
description: "עצבו מספרים, אחוזים, מטבעות, תאריכים, זמן יחסי ויחידות מידה לפי שפה באמצעות עזרי ה-Intl השמורים במטמון של Intlayer."
keywords:
  - מעצבים
  - Formatters
  - Intl
  - מספר
  - מטבע
  - אחוז
  - תאריך
  - זמן יחסי
  - יחידות
  - קומפקטי
  - רשימה
  - בינאום
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "הוספת getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "ייבאו את ה-formatters מ-`intlayer/format`, ה-exports שלהם מ-`intlayer` הוצאו משימוש"
  - version: 9.6.0
    date: 2026-10-02
    changes: "מעצבים נסוגים לשפת הבקשה, ולאחר מכן לשפה השמורה, כאשר לא מועברת שפה"
  - version: 9.4.0
    date: 2026-08-22
    changes: "עדכון לארכיטקטורת Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "נוסף useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "getIntlayerAsync הוסר מה-formatters"
  - version: 5.8.0
    date: 2025-08-20
    changes: "הוספת מעצבי vue. הוספת תיעוד מעצבים. הוספת תיעוד מעצב רשימות. הוספת כלי שירות נוספים של Intl (DisplayNames, Collator, PluralRules). הוספת כלי שירות לשפות (getLocaleName, getLocaleLang, getLocaleFromPath וכו'). הוספת כלי עזר לטיפול בתוכן (getContent, getTranslation, getIntlayer וכו')"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# מעצבי Intlayer (Formatters)

<iframe title="הכול על i18n: המדריך המלא לבינאום ווב" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## תוכן העניינים

<TOC/>

## סקירה כללית

Intlayer מעצב מספרים, מטבעות, תאריכים ורשימות לפי ה-locale הנוכחי, מעל ממשקי `Intl` המובנים. אין צורך להעביר locale.

**בתוך framework**, ייבאו את ה-hooks או ה-composables הקשורים ל-locale של האפליקציה:

| Framework                | Import                           |
| ------------------------ | -------------------------------- |
| **React** (לקוח)         | `react-intlayer/format`          |
| **React** (שרת)          | `react-intlayer/server/format`   |
| **Next.js** (לקוח)       | `next-intlayer/format`           |
| **Next.js** (שרת)        | `next-intlayer/server/format`    |
| **React Native**         | `react-native-intlayer/format`   |
| **Vue**                  | `vue-intlayer/format`            |
| **Preact**               | `preact-intlayer/format`         |
| **Solid**                | `solid-intlayer/format`          |
| **Svelte**               | `svelte-intlayer/format`         |
| **Angular**              | `angular-intlayer/format`        |
| **Lit**                  | `lit-intlayer/format`            |
| **Astro**                | `astro-intlayer/format`          |
| **Remix**                | `remix-intlayer/format`          |
| **Vanilla JS** (לקוח)    | `vanilla-intlayer/format`        |
| **Vanilla JS / Node.js** | `intlayer/format` (ללא provider) |

מה ש-hook מחזיר תלוי ב-framework: פונקציה (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) או controller שחושף `.value` (Lit, העבירו את ה-host: `useNumber(this)`). `useIntl` מחזיר accessor ב-Solid, ו-`{ intl, subscribe }` ב-Astro, Remix ו-Vanilla JS.

## באיזה locale משתמשים?

אפשרות `locale` תמיד גוברת. אחרת, ה-formatters, ה-hooks שלהם (`useNumber`, `useDate`, `useList`…) ו-`useIntl` קובעים אותו לפי הסדר הבא:

1. **ה-locale של ה-provider** (`IntlayerProvider`), עבור hooks ו-composables.
2. **ה-locale של הבקשה הנוכחית**, בשרת, כאשר אינטגרציה של Intlayer מטפלת בה (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **ה-locale השמור בדפדפן** (cookie, `localStorage`, `sessionStorage`), זה שבורר השפה שלכם שומר.
4. **ה-`defaultLocale`** מהקונפיגורציה שלכם.

```ts
import { number, list } from "intlayer/format";

// Locale שמור: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

מחוץ ל-provider או לאינטגרציית שרת, השרת מעצב עם `defaultLocale` בעוד הדפדפן משתמש ב-locale השמור, מה שעלול לגרום לאי-התאמה ב-hydration. בדפים שמרונדרים בשרת, השתמשו ב-provider או העבירו `locale` במפורש.

- [האם אפשר להשתמש ב-Intlayer ללא provider גלובלי?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/he-IL/use_without_provider.md)

## Formatters ל-React

### התחלה מהירה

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
// Next.js לקוח: "next-intlayer/format"
// Next.js שרת: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>מחיר: {currency(1234.5, { currency: "EUR" })}</p>
      <p>הנחה: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hooks זמינים

כל ה-hooks משתמשים ב-locale של `IntlayerProvider` (או `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | תיאור                              | פלט לדוגמה                    |
| ------------------- | ---------------------------------- | ----------------------------- |
| `useNumber()`       | עיצוב מספרים עם מפרידי אלפים       | `"123,456.789"`               |
| `useCurrency()`     | עיצוב ערכי מטבע                    | `"€1,234.50"`                 |
| `usePercentage()`   | עיצוב אחוזים                       | `"25%"`                       |
| `useDate()`         | עיצוב תאריכים ושעות                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | עיצוב זמן יחסי                     | `"in 3 days"`                 |
| `useUnit()`         | עיצוב ערכים עם יחידות              | `"5 km"`                      |
| `useCompact()`      | עיצוב מספרים בכתיב מקוצר           | `"1.2K"`                      |
| `useList()`         | עיצוב מערכים כרשימות               | `"apple, banana, and orange"` |
| `useIntl()`         | קבלת אובייקט `Intl` הקשור ל-locale | גישה מלאה ל-API של `Intl`     |

### דוגמה מלאה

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

### ה-Hook `useIntl`

`useIntl` מחזיר אובייקט `Intl` הקשור ל-locale, עבור ממשקים כמו `DisplayNames`, `Collator` או `PluralRules`. ב-React server components ייבאו אותו מ-`react-intlayer/server` או מ-`next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // משתמש ב-locale מהקונטקסט

  // API רגיל של Intl, ה-locale מוזרק כשהוא undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // עדיין אפשר לדרוס את ה-locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // גישה ליכולות נוספות של Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (או בתרגום)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatters ל-Vue

### התחלה מהירה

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
    <p>מחיר: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>הנחה: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composables זמינים

כל ה-composables מחזירים computed refs שעוקבים אחרי ה-locale של ה-`IntlayerProvider` המוזרק. ב-`<script>` קראו `.value`; ה-template פורק אותם לבד.

| Composable          | תיאור                              | פלט לדוגמה                    |
| ------------------- | ---------------------------------- | ----------------------------- |
| `useNumber()`       | עיצוב מספרים עם מפרידי אלפים       | `"123,456.789"`               |
| `useCurrency()`     | עיצוב ערכי מטבע                    | `"€1,234.50"`                 |
| `usePercentage()`   | עיצוב אחוזים                       | `"25%"`                       |
| `useDate()`         | עיצוב תאריכים ושעות                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | עיצוב זמן יחסי                     | `"in 3 days"`                 |
| `useUnit()`         | עיצוב ערכים עם יחידות              | `"5 km"`                      |
| `useCompact()`      | עיצוב מספרים בכתיב מקוצר           | `"1.2K"`                      |
| `useList()`         | עיצוב מערכים כרשימות               | `"apple, banana, and orange"` |
| `useIntl()`         | קבלת אובייקט `Intl` הקשור ל-locale | גישה מלאה ל-API של `Intl`     |

### דוגמה מלאה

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

### ה-Composable `useIntl`

`useIntl` מחזיר computed ref של אובייקט `Intl` הקשור ל-locale, כשצריך את כל ה-API של `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // משתמש ב-locale מהקונטקסט

// API רגיל של Intl, ה-locale מוזרק כשהוא undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// עדיין אפשר לדרוס את ה-locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// גישה ליכולות נוספות של Intl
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

## Formatters ל-Vanilla JS / Node.js

ללא framework, ייבאו את ה-formatters מ-`intlayer/format`. האפשרות `locale` אינה חובה: ראו [באיזה locale משתמשים](#באיזה-locale-משתמשים?).

### ייבוא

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

### פונקציות עיצוב

#### `number(value, options?)`

מעצבת מספר עם מפרידים ושברים עשרוניים לפי ה-locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

מעצבת מספר כאחוז. ערכים גדולים מ-1 נקראים כבר כאחוזים (`25` ו-`0.25` נותנים `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

מעצבת ערך כמטבע. ברירת המחדל היא `USD`, עם שתי ספרות אחרי הנקודה.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - אפשרויות נפוצות: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

מעצבת תאריך או שעה.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` או preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // למשל "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

מעצבת את הזמן בין שני רגעים. העבירו קודם את הרגע הנוכחי ואחריו את היעד.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (ברירת מחדל `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - ברירת המחדל של `unit` היא `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

מעצבת מספר עם יחידה.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - מוחלים רק `unit` (ברירת מחדל `"day"`, למשל `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, ברירת מחדל `"short"`) ו-`useGrouping` (ברירת מחדל `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

מעצבת מספר בכתיב מקוצר.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

מעצבת מערך כרשימה מותאמת לשפה.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - אפשרויות נפוצות: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl עם cache

`Intl` מתוך `intlayer/format` עוטף את `Intl` הגלובלי ושומר ב-cache מופעי formatters (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), כך שהם לא נבנים מחדש בכל קריאה.

> אם במנוע אין `Intl.DisplayNames`, `ListFormat` או `Segmenter` (למשל Hermes של React Native), נעשה שימוש ב-fallback בסיסי ונרשמת אזהרה פעם אחת בפיתוח. טענו polyfill.

```ts
import { Intl } from "intlayer/format";

// עיצוב מספרים
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// שמות תצוגה של שפות, אזורים ועוד
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// השוואה למיון
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (שווים)

// כללי רבים
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### יכולות Intl נוספות

#### `Intl.DisplayNames`

שמות מתורגמים של שפות, אזורים, מטבעות ומערכות כתב:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

השוואה ומיון של סטרינגים לפי locale:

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

צורות הרבים בכל locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## כלי עזר ל-locale

### `getLocaleName(displayLocale, targetLocale?)`

מחזירה את השם המתורגם של locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

מחלצת את קוד השפה מ-locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

ממירה locale לפורמט `og:locale`, כלומר `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

מחלצת את ה-locale מ-URL או pathname. ללא קידומת, התוצאה תלויה במצב ה-routing: ה-locale שברירת המחדל ב-`prefix-no-default`, ו-`undefined` ב-`prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale ברירת מחדל)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

מסירה את מקטע ה-locale מ-URL או pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

יוצרת URL מותאם לשפה. `options` מקבל `locales`, `defaultLocale`, `mode` ושאר הגדרות ה-routing; ברירת המחדל של כל אחת מגיעה מהקונפיגורציה שלכם.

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

מחזירה את כיוון הטקסט של locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## כלי עזר לטיפול בתוכן

### `getContent(node, nodeProps, plugins?)`

ממירה צומת תוכן באמצעות ה-plugins שאתם מעבירים. היא מיוצאת מ-`@intlayer/core/interpreter`, לא מ-`intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

מחלצת את התוכן של locale אחד. `fallback` הוא ה-locale שבו משתמשים כשאין תוכן ל-`locale`.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

שולפת וממירה את התוכן של מילון:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## הערות

- פונקציות המספרים והתאריכים מקבלות גם סטרינגים, שמומרים פנימית למספרים או לתאריכים.
- ללא האפשרות `locale` חל [סדר הקביעה](#באיזה-locale-משתמשים?); `defaultLocale` אחרון.
- כלי העזר האלה הם wrappers דקים: לעיצוב מתקדם העבירו את אפשרויות `Intl` הרגילות.

## שאלות נפוצות

<FAQ>

<Question title="איך מעצבים תאריך באזור זמן מסוים עם Intlayer?">

העבירו `timeZone` יחד עם שאר האפשרויות של `Intl.DateTimeFormat`. מחרוזת preset כמו `"short"` לא מקבלת אפשרויות נוספות, לכן השתמשו באובייקט:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

הגדרה מפורשת של האזור גם שומרת על אותה שעה בפלט של השרת ושל הדפדפן.

</Question>

<Question title="איך מציגים 'אתמול' או 'לפני 3 ימים' בשפה של המשתמש?">

קראו ל-`relativeTime` עם now ראשון, תאריך היעד שני, והיחידה הרצויה. הוסיפו `numeric: "auto"` למילים כמו "yesterday" במקום "1 day ago". היחידה לא נבחרת אוטומטית וברירת המחדל שלה היא שניות.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="למה percentage(1.5) מחזיר 1.5% ולא 150%?">

`percentage` מתייחס לכל ערך גדול מ-1 כאילו כבר מבוטא באחוזים, ולכן `1.5` פירושו 1.5%. העבירו `150` כדי להציג 150%. ערכים של 1 או פחות נקראים כיחסים: `0.25` נותן 25% ו-`1` נותן 100%.

</Question>

<Question title="האם formatter המטבע של Intlayer ממיר בין מטבעות?">

לא. `currency` רק מעצב את הסכום שאתם נותנים לו, עם הסמל, המפרידים והמיקום של ה-locale. האפשרות `currency` (ברירת מחדל `USD`) מסמנת את הסכום, היא לא משנה את ערכו. המירו קודם את המחיר לפי שערי החליפין שלכם, ואז העבירו את התוצאה ואת קוד המטבע המתאים.

</Question>

</FAQ>
