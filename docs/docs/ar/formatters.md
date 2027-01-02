---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "المنسّقات: الأرقام والتواريخ والعملات حسب اللغة"
description: "نسّق الأرقام والنسب والعملات والتواريخ والوقت النسبي والوحدات حسب اللغة باستخدام أدوات Intl المساعدة المخزّنة مؤقتًا في Intlayer."
keywords:
  - أدوات التنسيق
  - Intl
  - الرقم
  - العملة
  - النسبة المئوية
  - التاريخ
  - الوقت النسبي
  - الوحدات
  - مضغوط
  - القائمة
  - التدويل
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "إضافة getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "استورد دوال التنسيق من `intlayer/format`، أما تصديرها من `intlayer` فقد أصبح مهملاً"
  - version: 9.6.0
    date: 2026-10-02
    changes: "تستخدم المنسقات لغة الطلب ثم اللغة المخزنة عند عدم تمرير أي لغة"
  - version: 9.4.0
    date: 2026-08-22
    changes: "التحديث إلى بنية Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "إضافة useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "إزالة getIntlayerAsync من دوال التنسيق"
  - version: 5.8.0
    date: 2025-08-20
    changes: "إضافة منسقات vue. إضافة توثيق المنسقات. إضافة توثيق منسق القوائم. إضافة أدوات Intl إضافية (DisplayNames، Collator، PluralRules). إضافة أدوات التعامل مع اللغة (getLocaleName، getLocaleLang، getLocaleFromPath، إلخ). إضافة أدوات التعامل مع المحتوى (getContent، getTranslation، getIntlayer، إلخ)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# أدوات تنسيق Intlayer

<iframe title="كل شيء عن i18n: الدليل الكامل لتدويل الويب" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## جدول المحتويات

<TOC/>

## نظرة عامة

ينسّق Intlayer الأرقام والعملات والتواريخ والقوائم حسب اللغة الحالية (locale) فوق واجهات `Intl` الأصلية. لا حاجة إلى تمرير locale.

**مع إطار عمل**، استورد الـ hooks أو الـ composables المرتبطة بلغة تطبيقك:

| Framework                | Import                                  |
| ------------------------ | --------------------------------------- |
| **React** (العميل)       | `react-intlayer/format`                 |
| **React** (الخادم)       | `react-intlayer/server/format`          |
| **Next.js** (العميل)     | `next-intlayer/format`                  |
| **Next.js** (الخادم)     | `next-intlayer/server/format`           |
| **React Native**         | `react-native-intlayer/format`          |
| **Vue**                  | `vue-intlayer/format`                   |
| **Preact**               | `preact-intlayer/format`                |
| **Solid**                | `solid-intlayer/format`                 |
| **Svelte**               | `svelte-intlayer/format`                |
| **Angular**              | `angular-intlayer/format`               |
| **Lit**                  | `lit-intlayer/format`                   |
| **Astro**                | `astro-intlayer/format`                 |
| **Remix**                | `remix-intlayer/format`                 |
| **Vanilla JS** (العميل)  | `vanilla-intlayer/format`               |
| **Vanilla JS / Node.js** | `intlayer/format` (لا حاجة إلى provider) |

تختلف القيمة التي يعيدها الـ hook حسب إطار العمل: دالة (React وNext.js وPreact وSolid وAstro وRemix وVanilla JS)، أو computed ref (Vue)، أو store (Svelte)، أو signal (Angular)، أو controller يوفّر `.value` (Lit، مرّر الـ host: `useNumber(this)`). يعيد `useIntl` في Solid دالة accessor، وفي Astro وRemix وVanilla JS يعيد `{ intl, subscribe }`.

## أي locale يُستخدم؟

خيار `locale` له الأولوية دائماً. وإلا فإن دوال التنسيق والـ hooks الخاصة بها (`useNumber` و`useDate` و`useList`…) و`useIntl` تحدده بهذا الترتيب:

1. **locale الخاص بالـ provider** (`IntlayerProvider`)، للـ hooks والـ composables.
2. **locale الطلب الحالي** على الخادم، عندما يعالجه تكامل Intlayer (`express-intlayer` و`fastify-intlayer` و`hono-intlayer` و`remix-intlayer` و`astro-intlayer`…).
3. **locale المخزّن في المتصفح** (cookie و`localStorage` و`sessionStorage`)، وهو ما يحفظه مبدّل اللغة لديك.
4. **`defaultLocale`** في إعداداتك.

```ts
import { number, list } from "intlayer/format";

// locale المخزّن: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

خارج الـ provider أو تكامل الخادم، ينسّق الخادم باستخدام `defaultLocale` بينما يستخدم المتصفح الـ locale المخزّن، ما قد يسبب عدم تطابق في الـ hydration. في الصفحات المعروضة على الخادم، استخدم provider أو مرّر `locale` صراحة.

- [هل يمكنني استخدام Intlayer دون provider عام؟](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ar/use_without_provider.md)

## دوال التنسيق في React

### البدء السريع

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
// Next.js العميل: "next-intlayer/format"
// Next.js الخادم: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>السعر: {currency(1234.5, { currency: "EUR" })}</p>
      <p>الخصم: {percentage(0.25)}</p>
    </div>
  );
};
```

### الـ hooks المتاحة

تستخدم جميع الـ hooks الـ locale الخاص بـ `IntlayerProvider` (أو `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | الوصف                                      | مثال على الناتج               |
| ------------------- | ------------------------------------------ | ----------------------------- |
| `useNumber()`       | تنسيق الأرقام مع فواصل المجموعات            | `"123,456.789"`               |
| `useCurrency()`     | تنسيق قيم العملات                           | `"€1,234.50"`                 |
| `usePercentage()`   | تنسيق النسب المئوية                        | `"25%"`                       |
| `useDate()`         | تنسيق التواريخ والأوقات                     | `"Aug 2, 2025"`               |
| `useRelativeTime()` | تنسيق الوقت النسبي                         | `"in 3 days"`                 |
| `useUnit()`         | تنسيق القيم ذات الوحدات                    | `"5 km"`                      |
| `useCompact()`      | تنسيق الأرقام بصيغة مختصرة                  | `"1.2K"`                      |
| `useList()`         | تنسيق المصفوفات كقوائم                     | `"apple, banana, and orange"` |
| `useIntl()`         | الحصول على كائن `Intl` المرتبط بالـ locale | وصول كامل إلى واجهة `Intl`    |

### مثال كامل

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

### الـ hook `useIntl`

يعيد `useIntl` كائن `Intl` مرتبطاً بالـ locale، لواجهات مثل `DisplayNames` و`Collator` و`PluralRules`. في React server components، استورده من `react-intlayer/server` أو `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // يستخدم locale السياق

  // واجهة Intl القياسية، ويُحقن الـ locale تلقائياً عندما يكون undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // لا يزال بإمكانك تحديد locale آخر
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // استخدام ميزات Intl الأخرى
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (أو الاسم المترجم)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## دوال التنسيق في Vue

### البدء السريع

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
    <p>السعر: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>الخصم: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### الـ composables المتاحة

تعيد جميع الـ composables قيم computed ref تتبع الـ locale الخاص بـ `IntlayerProvider` المحقون. اقرأ `.value` داخل `<script>`؛ أما الـ template فيفكّها تلقائياً.

| Composable          | الوصف                                      | مثال على الناتج               |
| ------------------- | ------------------------------------------ | ----------------------------- |
| `useNumber()`       | تنسيق الأرقام مع فواصل المجموعات            | `"123,456.789"`               |
| `useCurrency()`     | تنسيق قيم العملات                           | `"€1,234.50"`                 |
| `usePercentage()`   | تنسيق النسب المئوية                        | `"25%"`                       |
| `useDate()`         | تنسيق التواريخ والأوقات                     | `"Aug 2, 2025"`               |
| `useRelativeTime()` | تنسيق الوقت النسبي                         | `"in 3 days"`                 |
| `useUnit()`         | تنسيق القيم ذات الوحدات                    | `"5 km"`                      |
| `useCompact()`      | تنسيق الأرقام بصيغة مختصرة                  | `"1.2K"`                      |
| `useList()`         | تنسيق المصفوفات كقوائم                     | `"apple, banana, and orange"` |
| `useIntl()`         | الحصول على كائن `Intl` المرتبط بالـ locale | وصول كامل إلى واجهة `Intl`    |

### مثال كامل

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

### الـ composable `useIntl`

يعيد `useIntl` قيمة computed ref لكائن `Intl` مرتبط بالـ locale، عندما تحتاج إلى واجهة `Intl` كاملة.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // يستخدم locale السياق

// واجهة Intl القياسية، ويُحقن الـ locale تلقائياً عندما يكون undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// لا يزال بإمكانك تحديد locale آخر
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// استخدام ميزات Intl الأخرى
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

## دوال التنسيق في Vanilla JS / Node.js

دون إطار عمل، استورد دوال التنسيق من `intlayer/format`. خيار `locale` اختياري: راجع [أي locale يُستخدم](#أي-locale-يُستخدم؟).

### الاستيراد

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

### دوال التنسيق

#### `number(value, options?)`

تنسّق رقماً بفواصل المجموعات والكسور العشرية الخاصة بالـ locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

تنسّق رقماً كنسبة مئوية. تُعامل القيم الأكبر من 1 على أنها نسب مئوية أصلاً (`25` و`0.25` تعطيان `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

تنسّق قيمة كعملة. الافتراضي `USD` بمنزلتين عشريتين.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - خيارات شائعة: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

تنسّق تاريخاً أو وقتاً.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` أو preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // مثلاً "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

تنسّق المدة بين لحظتين. مرّر اللحظة الحالية أولاً ثم الهدف.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (الافتراضي `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - القيمة الافتراضية لـ `unit` هي `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

تنسّق رقماً مع وحدة.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - لا يُطبّق سوى `unit` (الافتراضي `"day"`، مثل `"kilometer"` و`"byte"`) و`unitDisplay` (`"short" | "narrow" | "long"`، الافتراضي `"short"`) و`useGrouping` (الافتراضي `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

تنسّق رقماً بصيغة مختصرة.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

تنسّق مصفوفة كقائمة مترجمة.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - خيارات شائعة: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl مع التخزين المؤقت

يغلّف `Intl` من `intlayer/format` كائن `Intl` العام ويخزّن مؤقتاً نسخ دوال التنسيق (`NumberFormat` و`DateTimeFormat` و`RelativeTimeFormat` و`ListFormat` و`DisplayNames` و`Collator` و`PluralRules` و`Segmenter`)، فلا يعاد إنشاؤها في كل استدعاء.

> إذا كان المحرك يفتقر إلى `Intl.DisplayNames` أو `ListFormat` أو `Segmenter` (مثل Hermes في React Native)، يُستخدم fallback بسيط ويظهر تحذير مرة واحدة أثناء التطوير. حمّل polyfill.

```ts
import { Intl } from "intlayer/format";

// تنسيق الأرقام
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// أسماء اللغات والمناطق وغيرها
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// المقارنة لأغراض الفرز
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (متساويان)

// قواعد الجمع
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### ميزات Intl إضافية

#### `Intl.DisplayNames`

أسماء مترجمة للغات والمناطق والعملات وأنظمة الكتابة:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

مقارنة النصوص وفرزها حسب الـ locale:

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

صيغ الجمع في كل locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## أدوات الـ locale

### `getLocaleName(displayLocale, targetLocale?)`

تعيد الاسم المترجم لـ locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

تستخرج رمز اللغة من locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

يحوّل الـ locale إلى تنسيق `og:locale`، أي `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

تستخرج الـ locale من URL أو pathname. دون بادئة، تعتمد النتيجة على وضع الـ routing: الـ locale الافتراضي في `prefix-no-default`، و`undefined` في `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (الـ locale الافتراضي)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

تزيل مقطع الـ locale من URL أو pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

تنشئ URL مترجماً. يقبل `options` القيم `locales` و`defaultLocale` و`mode` وباقي إعدادات الـ routing؛ وتؤخذ كل قيمة افتراضياً من إعداداتك.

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

تعيد اتجاه النص لـ locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## أدوات معالجة المحتوى

### `getContent(node, nodeProps, plugins?)`

تحوّل عقدة محتوى باستخدام الـ plugins التي تمررها. تُصدَّر من `@intlayer/core/interpreter` وليس من `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

تستخرج محتوى locale واحد. `fallback` هو الـ locale المستخدم عندما لا يتوفر محتوى لـ `locale`.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

تجلب محتوى قاموس وتحوّله:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## ملاحظات

- تقبل دوال الأرقام والتواريخ النصوص أيضاً، وتحوّلها داخلياً إلى أرقام أو تواريخ.
- دون خيار `locale` يُطبَّق [ترتيب التحديد](#أي-locale-يُستخدم؟)، ويأتي `defaultLocale` أخيراً.
- هذه الأدوات wrappers خفيفة: للتنسيق المتقدم، مرّر خيارات `Intl` القياسية.

## الأسئلة الشائعة

<FAQ>

<Question title="كيف أنسّق تاريخًا بمنطقة زمنية محددة مع Intlayer؟">

مرّر `timeZone` مع بقية خيارات `Intl.DateTimeFormat`. السلسلة المعدة مسبقًا مثل `"short"` لا تقبل خيارات إضافية، فاستخدم كائنًا:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

كما أن ضبط المنطقة صراحةً يبقي مخرجات الخادم والمتصفح على الساعة نفسها.

</Question>

<Question title="كيف أعرض «أمس» أو «قبل 3 أيام» بلغة المستخدم؟">

استدعِ `relativeTime` بالوقت الحالي أولًا، ثم التاريخ الهدف، ثم الوحدة المطلوبة. أضف `numeric: "auto"` للحصول على كلمات مثل "أمس" بدلًا من "قبل يوم واحد". لا تُختار الوحدة تلقائيًا، والافتراضية هي الثواني.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="لماذا تعيد percentage(1.5) القيمة 1.5% بدلًا من 150%؟">

تعامل `percentage` أي قيمة أكبر من 1 على أنها معبَّر عنها بالنسبة المئوية أصلًا، لذا تعني `1.5` النسبة 1.5%. مرّر `150` لعرض 150%. أما القيم التي تساوي 1 أو أقل فتُقرأ كنسب: `0.25` تعطي 25% و`1` تعطي 100%.

</Question>

<Question title="هل يحوّل منسّق العملة في Intlayer بين العملات؟">

لا. ينسّق `currency` المبلغ الذي تعطيه إياه فقط، برمز اللغة وفواصلها وموضع الرمز فيها. خيار `currency` (`USD` افتراضيًا) يسمّي المبلغ ولا يغير قيمته. حوّل السعر بأسعار الصرف الخاصة بك أولًا، ثم مرّر النتيجة ورمز العملة المطابق.

</Question>

</FAQ>
