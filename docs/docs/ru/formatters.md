---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Форматтеры: числа, даты и валюты по локали"
description: "Форматируйте числа, проценты, валюты, даты, относительное время и единицы измерения по локали с кэшированными помощниками Intl в Intlayer."
keywords:
  - Форматтеры
  - Intl
  - Число
  - Валюта
  - Процент
  - Дата
  - Относительное время
  - Единицы измерения
  - Компактный формат
  - Список
  - Интернационализация
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Добавлена функция getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Импортируйте форматтеры из `intlayer/format`, их экспорты из `intlayer` объявлены устаревшими"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Форматтеры используют локаль запроса, затем сохранённую локаль, если локаль не передана"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Обновление до архитектуры Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Добавлен useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "getIntlayerAsync удалён из форматтеров"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Добавлены форматтеры для Vue. Добавлены форматтеры списка. Добавлены дополнительные утилиты Intl (DisplayNames, Collator, PluralRules). Добавлены утилиты локали (getLocaleName, getLocaleLang, getLocaleFromPath и др.). Добавлены утилиты для работы с контентом (getContent, getTranslation, getIntlayer и др.). Добавлена документация по форматтерам"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Форматтеры Intlayer

<iframe title="Всё об i18n: полное руководство по интернационализации веба" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Содержание

<TOC/>

## Обзор

Intlayer форматирует числа, валюты, даты и списки под текущую локаль на основе нативных API `Intl`. Передавать локаль не нужно.

**Во фреймворке** импортируйте hooks или composables, привязанные к локали вашего приложения:

| Framework                | Import                                 |
| ------------------------ | -------------------------------------- |
| **React** (клиент)       | `react-intlayer/format`                |
| **React** (сервер)       | `react-intlayer/server/format`         |
| **Next.js** (клиент)     | `next-intlayer/format`                 |
| **Next.js** (сервер)     | `next-intlayer/server/format`          |
| **React Native**         | `react-native-intlayer/format`         |
| **Vue**                  | `vue-intlayer/format`                  |
| **Preact**               | `preact-intlayer/format`               |
| **Solid**                | `solid-intlayer/format`                |
| **Svelte**               | `svelte-intlayer/format`               |
| **Angular**              | `angular-intlayer/format`              |
| **Lit**                  | `lit-intlayer/format`                  |
| **Astro**                | `astro-intlayer/format`                |
| **Remix**                | `remix-intlayer/format`                |
| **Vanilla JS** (клиент)  | `vanilla-intlayer/format`              |
| **Vanilla JS / Node.js** | `intlayer/format` (провайдер не нужен) |

Что возвращает hook, зависит от фреймворка: функцию (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) или контроллер с `.value` (Lit, передайте host: `useNumber(this)`). `useIntl` возвращает accessor в Solid и `{ intl, subscribe }` в Astro, Remix и Vanilla JS.

## Какая локаль используется?

Опция `locale` всегда имеет приоритет. Иначе форматтеры, их хуки (`useNumber`, `useDate`, `useList`…) и `useIntl` определяют локаль в таком порядке:

1. **Локаль провайдера** (`IntlayerProvider`), для хуков и composables.
2. **Локаль текущего запроса**, на сервере, когда его обрабатывает интеграция Intlayer (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Локаль, сохранённая в браузере** (cookie, `localStorage`, `sessionStorage`), которую сохраняет ваш переключатель языка.
4. **`defaultLocale`** из вашей конфигурации.

```ts
import { number, list } from "intlayer/format";

// Сохранённая локаль: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Вне провайдера или серверной интеграции сервер форматирует с `defaultLocale`, а браузер использует сохранённую локаль, что может вызвать ошибку гидратации. Для страниц с серверным рендерингом используйте провайдер или передавайте `locale` явно.

- [Можно ли использовать Intlayer без глобального провайдера?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/ru/use_without_provider.md)

## Форматтеры React

### Быстрый старт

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
// Next.js клиент: "next-intlayer/format"
// Next.js сервер: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Цена: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Скидка: {percentage(0.25)}</p>
    </div>
  );
};
```

### Доступные hooks

Все hooks используют локаль из `IntlayerProvider` (или `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Описание                            | Пример вывода                 |
| ------------------- | ----------------------------------- | ----------------------------- |
| `useNumber()`       | Числа с разделителями               | `"123,456.789"`               |
| `useCurrency()`     | Денежные суммы                      | `"€1,234.50"`                 |
| `usePercentage()`   | Проценты                            | `"25%"`                       |
| `useDate()`         | Даты и время                        | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Относительное время                 | `"in 3 days"`                 |
| `useUnit()`         | Значения с единицами измерения      | `"5 km"`                      |
| `useCompact()`      | Числа в компактной записи           | `"1.2K"`                      |
| `useList()`         | Массивы в виде списков              | `"apple, banana, and orange"` |
| `useIntl()`         | Объект `Intl`, привязанный к локали | Полный доступ к API `Intl`    |

### Полный пример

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

`useIntl` возвращает объект `Intl`, привязанный к локали, для таких API, как `DisplayNames`, `Collator` или `PluralRules`. В React server components импортируйте его из `react-intlayer/server` или `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // использует локаль из контекста

  // Стандартный API Intl, локаль подставляется, если она undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Локаль по-прежнему можно задать явно
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Другие возможности Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (или перевод)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Форматтеры Vue

### Быстрый старт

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
    <p>Цена: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Скидка: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Доступные composables

Все composables возвращают computed refs, которые следуют локали внедрённого `IntlayerProvider`. В `<script>` читайте `.value`; шаблон разворачивает их сам.

| Composable          | Описание                            | Пример вывода                 |
| ------------------- | ----------------------------------- | ----------------------------- |
| `useNumber()`       | Числа с разделителями               | `"123,456.789"`               |
| `useCurrency()`     | Денежные суммы                      | `"€1,234.50"`                 |
| `usePercentage()`   | Проценты                            | `"25%"`                       |
| `useDate()`         | Даты и время                        | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Относительное время                 | `"in 3 days"`                 |
| `useUnit()`         | Значения с единицами измерения      | `"5 km"`                      |
| `useCompact()`      | Числа в компактной записи           | `"1.2K"`                      |
| `useList()`         | Массивы в виде списков              | `"apple, banana, and orange"` |
| `useIntl()`         | Объект `Intl`, привязанный к локали | Полный доступ к API `Intl`    |

### Полный пример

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

`useIntl` возвращает computed ref объекта `Intl`, привязанного к локали, когда нужен весь API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // использует локаль из контекста

// Стандартный API Intl, локаль подставляется, если она undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Локаль по-прежнему можно задать явно
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Другие возможности Intl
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

## Форматтеры Vanilla JS / Node.js

Без фреймворка импортируйте форматтеры из `intlayer/format`. Опция `locale` необязательна: см. [какая локаль используется](#какая-локаль-используется?).

### Импорт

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

### Функции форматирования

#### `number(value, options?)`

Форматирует число с разделителями и десятичными знаками локали.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Форматирует число как процент. Значения больше 1 уже считаются процентами (`25` и `0.25` дают `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Форматирует значение как сумму в валюте. По умолчанию `USD` с двумя знаками после запятой.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Частые опции: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Форматирует дату или время.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` или preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // например, "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Форматирует время между двумя моментами. Первым передайте текущий момент, вторым целевой.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (по умолчанию `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` по умолчанию `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Форматирует число с единицей измерения.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Применяются только `unit` (по умолчанию `"day"`, например `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, по умолчанию `"short"`) и `useGrouping` (по умолчанию `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Форматирует число в компактной записи.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Форматирует массив как локализованный список.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Частые опции: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Кешированный Intl

`Intl` из `intlayer/format` оборачивает глобальный `Intl` и кеширует экземпляры форматтеров (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), поэтому они не создаются заново при каждом вызове.

> Если в движке нет `Intl.DisplayNames`, `ListFormat` или `Segmenter` (например, в Hermes из React Native), используется простой fallback и один раз в режиме разработки выводится предупреждение. Подключите polyfill.

```ts
import { Intl } from "intlayer/format";

// Форматирование чисел
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Названия языков, регионов и т. д.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Сравнение для сортировки
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (равны)

// Правила множественного числа
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Другие возможности Intl

#### `Intl.DisplayNames`

Локализованные названия языков, регионов, валют и письменностей:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Сравнение и сортировка строк с учётом локали:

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

Формы множественного числа для каждой локали:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Утилиты локалей

### `getLocaleName(displayLocale, targetLocale?)`

Возвращает локализованное название локали:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Извлекает код языка из локали:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Преобразует локаль в формат `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Извлекает локаль из URL или pathname. Без префикса результат зависит от режима routing: локаль по умолчанию в `prefix-no-default`, `undefined` в `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (локаль по умолчанию)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Удаляет сегмент локали из URL или pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Формирует локализованный URL. `options` принимает `locales`, `defaultLocale`, `mode` и другие настройки routing; каждая по умолчанию берётся из вашей конфигурации.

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

Возвращает направление текста локали:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Утилиты для работы с контентом

### `getContent(node, nodeProps, plugins?)`

Преобразует узел контента с переданными plugins. Экспортируется из `@intlayer/core/interpreter`, а не из `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Извлекает контент одной локали. `fallback` это локаль, которая используется, когда для `locale` нет контента.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Получает и преобразует контент словаря:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Примечания

- Числовые функции и функции дат принимают также строки, которые внутри преобразуются в числа или даты.
- Без опции `locale` действует [порядок определения](#какая-локаль-используется?); `defaultLocale` идёт последней.
- Эти утилиты являются тонкими обёртками: для сложного форматирования передавайте стандартные опции `Intl`.

## Часто задаваемые вопросы

<FAQ>

<Question title="Как отформатировать дату в конкретном часовом поясе с Intlayer?">

Передайте `timeZone` вместе с другими опциями `Intl.DateTimeFormat`. Строка-пресет вроде `"short"` не принимает дополнительные опции, поэтому используйте объект:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Явно заданный пояс к тому же гарантирует, что сервер и браузер покажут один и тот же час.

</Question>

<Question title="Как показать «вчера» или «3 дня назад» на языке пользователя?">

Вызовите `relativeTime`, передав сначала текущую дату, затем целевую, и нужную единицу. Добавьте `numeric: "auto"`, чтобы получать слова вроде «вчера» вместо «1 день назад». Единица не выбирается автоматически, по умолчанию это секунды.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Почему percentage(1.5) возвращает 1.5% вместо 150%?">

`percentage` считает любое значение больше 1 уже выраженным в процентах, поэтому `1.5` означает 1,5%. Чтобы показать 150%, передайте `150`. Значения 1 и меньше читаются как доли: `0.25` даёт 25%, а `1` даёт 100%.

</Question>

<Question title="Конвертирует ли форматтер валют Intlayer одну валюту в другую?">

Нет. `currency` только форматирует переданную сумму с символом, разделителями и расположением, принятыми в локали. Опция `currency` (по умолчанию `USD`) лишь помечает сумму, но не меняет значение. Сначала пересчитайте цену по своим курсам обмена, затем передайте результат и соответствующий код валюты.

</Question>

</FAQ>
