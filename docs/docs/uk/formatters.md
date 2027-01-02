---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Форматери: числа, дати й валюти за локаллю"
description: "Форматуйте числа, відсотки, валюти, дати, відносний час і одиниці вимірювання за локаллю за допомогою кешованих помічників Intl в Intlayer."
keywords:
  - Форматери
  - Intl
  - Числа
  - Валюта
  - Відсотки
  - Дати
  - Відносний час
  - Одиниці
  - Компактне представлення
  - Список
  - Інтернаціоналізація
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Додано функцію getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Імпортуйте форматери з `intlayer/format`, їхні експорти з `intlayer` застаріли"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Форматери використовують локаль запиту, потім збережену локаль, якщо локаль не передано"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Оновлення до архітектури Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Додано useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "getIntlayerAsync видалено з форматерів"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Додано форматери для Vue. Додано документацію щодо форматерів. Додано документацію для форматера списків. Додано додаткові утиліти Intl (DisplayNames, Collator, PluralRules). Додано утиліти для локалі (getLocaleName, getLocaleLang, getLocaleFromPath тощо). Додано утиліти обробки контенту (getContent, getTranslation, getIntlayer тощо)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Форматери Intlayer

<iframe title="Усе про i18n: повний посібник з інтернаціоналізації вебу" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Зміст

<TOC/>

## Огляд

Intlayer форматує числа, валюти, дати та списки під поточну локаль на основі нативних API `Intl`. Передавати локаль не потрібно.

**У фреймворку** імпортуйте hooks або composables, прив’язані до локалі вашого застосунку:

| Framework                | Import                                    |
| ------------------------ | ----------------------------------------- |
| **React** (клієнт)       | `react-intlayer/format`                   |
| **React** (сервер)       | `react-intlayer/server/format`            |
| **Next.js** (клієнт)     | `next-intlayer/format`                    |
| **Next.js** (сервер)     | `next-intlayer/server/format`             |
| **React Native**         | `react-native-intlayer/format`            |
| **Vue**                  | `vue-intlayer/format`                     |
| **Preact**               | `preact-intlayer/format`                  |
| **Solid**                | `solid-intlayer/format`                   |
| **Svelte**               | `svelte-intlayer/format`                  |
| **Angular**              | `angular-intlayer/format`                 |
| **Lit**                  | `lit-intlayer/format`                     |
| **Astro**                | `astro-intlayer/format`                   |
| **Remix**                | `remix-intlayer/format`                   |
| **Vanilla JS** (клієнт)  | `vanilla-intlayer/format`                 |
| **Vanilla JS / Node.js** | `intlayer/format` (провайдер не потрібен) |

Що повертає hook, залежить від фреймворку: функцію (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) або контролер із `.value` (Lit, передайте host: `useNumber(this)`). `useIntl` повертає accessor у Solid і `{ intl, subscribe }` в Astro, Remix та Vanilla JS.

## Яка локаль використовується?

Опція `locale` завжди має пріоритет. Інакше форматери, їхні хуки (`useNumber`, `useDate`, `useList`…) і `useIntl` визначають локаль у такому порядку:

1. **Локаль провайдера** (`IntlayerProvider`), для хуків і composables.
2. **Локаль поточного запиту**, на сервері, коли його обробляє інтеграція Intlayer (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Локаль, збережена в браузері** (cookie, `localStorage`, `sessionStorage`), яку зберігає ваш перемикач мови.
4. **`defaultLocale`** вашої конфігурації.

```ts
import { number, list } from "intlayer/format";

// Збережена локаль: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Поза провайдером або серверною інтеграцією сервер форматує з `defaultLocale`, а браузер використовує збережену локаль, що може спричинити помилку гідратації. Для сторінок із серверним рендерингом використовуйте провайдер або передавайте `locale` явно.

- [Чи можна використовувати Intlayer без глобального провайдера?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/uk/use_without_provider.md)

## Форматери React

### Швидкий старт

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
// Next.js клієнт: "next-intlayer/format"
// Next.js сервер: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Ціна: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Знижка: {percentage(0.25)}</p>
    </div>
  );
};
```

### Доступні hooks

Усі hooks використовують локаль з `IntlayerProvider` (або `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Опис                                 | Приклад виводу                |
| ------------------- | ------------------------------------ | ----------------------------- |
| `useNumber()`       | Числа з роздільниками                | `"123,456.789"`               |
| `useCurrency()`     | Грошові суми                         | `"€1,234.50"`                 |
| `usePercentage()`   | Відсотки                             | `"25%"`                       |
| `useDate()`         | Дати й час                           | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Відносний час                        | `"in 3 days"`                 |
| `useUnit()`         | Значення з одиницями виміру          | `"5 km"`                      |
| `useCompact()`      | Числа в компактному записі           | `"1.2K"`                      |
| `useList()`         | Масиви у вигляді списків             | `"apple, banana, and orange"` |
| `useIntl()`         | Об’єкт `Intl`, прив’язаний до локалі | Повний доступ до API `Intl`   |

### Повний приклад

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

`useIntl` повертає об’єкт `Intl`, прив’язаний до локалі, для таких API, як `DisplayNames`, `Collator` або `PluralRules`. У React server components імпортуйте його з `react-intlayer/server` або `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // використовує локаль із контексту

  // Стандартний API Intl, локаль підставляється, якщо вона undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Локаль усе ще можна задати явно
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Інші можливості Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (або переклад)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Форматери Vue

### Швидкий старт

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
    <p>Ціна: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Знижка: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Доступні composables

Усі composables повертають computed refs, які слідують локалі впровадженого `IntlayerProvider`. У `<script>` читайте `.value`; шаблон розгортає їх сам.

| Composable          | Опис                                 | Приклад виводу                |
| ------------------- | ------------------------------------ | ----------------------------- |
| `useNumber()`       | Числа з роздільниками                | `"123,456.789"`               |
| `useCurrency()`     | Грошові суми                         | `"€1,234.50"`                 |
| `usePercentage()`   | Відсотки                             | `"25%"`                       |
| `useDate()`         | Дати й час                           | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Відносний час                        | `"in 3 days"`                 |
| `useUnit()`         | Значення з одиницями виміру          | `"5 km"`                      |
| `useCompact()`      | Числа в компактному записі           | `"1.2K"`                      |
| `useList()`         | Масиви у вигляді списків             | `"apple, banana, and orange"` |
| `useIntl()`         | Об’єкт `Intl`, прив’язаний до локалі | Повний доступ до API `Intl`   |

### Повний приклад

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

`useIntl` повертає computed ref об’єкта `Intl`, прив’язаного до локалі, коли потрібен увесь API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // використовує локаль із контексту

// Стандартний API Intl, локаль підставляється, якщо вона undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Локаль усе ще можна задати явно
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Інші можливості Intl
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

## Форматери Vanilla JS / Node.js

Без фреймворку імпортуйте форматери з `intlayer/format`. Опція `locale` необов’язкова: див. [яка локаль використовується](#яка-локаль-використовується?).

### Імпорт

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

### Функції форматування

#### `number(value, options?)`

Форматує число з роздільниками та десятковими знаками локалі.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Форматує число як відсоток. Значення більше 1 уже вважаються відсотками (`25` і `0.25` дають `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Форматує значення як суму у валюті. За замовчуванням `USD` із двома знаками після коми.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Типові опції: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Форматує дату або час.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` або preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // наприклад, "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Форматує час між двома моментами. Першим передайте поточний момент, другим цільовий.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (за замовчуванням `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` за замовчуванням `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Форматує число з одиницею виміру.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Застосовуються лише `unit` (за замовчуванням `"day"`, наприклад `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, за замовчуванням `"short"`) та `useGrouping` (за замовчуванням `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Форматує число в компактному записі.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Форматує масив як локалізований список.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Типові опції: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Кешований Intl

`Intl` з `intlayer/format` обгортає глобальний `Intl` і кешує екземпляри форматерів (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), тому вони не створюються заново під час кожного виклику.

> Якщо в рушії немає `Intl.DisplayNames`, `ListFormat` або `Segmenter` (наприклад, у Hermes з React Native), використовується простий fallback і один раз під час розробки виводиться попередження. Підключіть polyfill.

```ts
import { Intl } from "intlayer/format";

// Форматування чисел
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Назви мов, регіонів тощо
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Порівняння для сортування
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (рівні)

// Правила множини
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Інші можливості Intl

#### `Intl.DisplayNames`

Локалізовані назви мов, регіонів, валют і писемностей:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Порівняння та сортування рядків з урахуванням локалі:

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

Форми множини для кожної локалі:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Утиліти локалей

### `getLocaleName(displayLocale, targetLocale?)`

Повертає локалізовану назву локалі:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Витягує код мови з локалі:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Перетворює локаль у формат `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Витягує локаль з URL або pathname. Без префікса результат залежить від режиму routing: локаль за замовчуванням у `prefix-no-default`, `undefined` у `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (локаль за замовчуванням)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Видаляє сегмент локалі з URL або pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Генерує локалізований URL. `options` приймає `locales`, `defaultLocale`, `mode` та інші налаштування routing; кожне за замовчуванням береться з вашої конфігурації.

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

Повертає напрямок тексту локалі:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Утиліти обробки вмісту

### `getContent(node, nodeProps, plugins?)`

Перетворює вузол вмісту з переданими plugins. Експортується з `@intlayer/core/interpreter`, а не з `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Витягує вміст однієї локалі. `fallback` це локаль, яка використовується, коли для `locale` немає вмісту.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Отримує та перетворює вміст словника:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Примітки

- Числові функції та функції дат приймають також рядки, які всередині перетворюються на числа або дати.
- Без опції `locale` діє [порядок визначення](#яка-локаль-використовується?); `defaultLocale` іде останньою.
- Ці утиліти є тонкими обгортками: для складного форматування передавайте стандартні опції `Intl`.

## Поширені запитання

<FAQ>

<Question title="Як відформатувати дату в певному часовому поясі з Intlayer?">

Передайте `timeZone` разом з іншими опціями `Intl.DateTimeFormat`. Preset-рядок на кшталт `"short"` не приймає додаткових опцій, тому використовуйте об'єкт:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Явне задання поясу також гарантує однакову годину у виводі сервера та браузера.

</Question>

<Question title="Як показати «вчора» або «3 дні тому» мовою користувача?">

Викличте `relativeTime`, передавши спершу поточний момент, потім цільову дату та потрібну одиницю. Додайте `numeric: "auto"`, щоб отримати слова на кшталт «вчора» замість «1 день тому». Одиниця не обирається автоматично і за замовчуванням це секунди.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Чому percentage(1.5) повертає 1.5% замість 150%?">

`percentage` вважає будь-яке значення більше за 1 уже вираженим у відсотках, тому `1.5` означає 1,5%. Щоб вивести 150%, передайте `150`. Значення 1 і менше читаються як частки: `0.25` дає 25%, а `1` дає 100%.

</Question>

<Question title="Чи конвертує форматер валют Intlayer одну валюту в іншу?">

Ні. `currency` лише форматує суму, яку ви передали, із символом, роздільниками та розміщенням відповідно до локалі. Опція `currency` (за замовчуванням `USD`) позначає суму, але не змінює її значення. Спершу конвертуйте ціну за власним курсом, а потім передайте результат і відповідний код валюти.

</Question>

</FAQ>
