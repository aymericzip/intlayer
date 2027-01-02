---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formattery: liczby, daty i waluty według locale"
description: "Formatuj liczby, procenty, waluty, daty, czas względny i jednostki według locale za pomocą cache'owanych helperów Intl w Intlayer."
keywords:
  - Formatery
  - Intl
  - Liczba
  - Waluta
  - Procent
  - Data
  - Czas względny
  - Jednostki
  - Skrócony
  - Lista
  - Internacjonalizacja
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Dodano getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importuj formattery z `intlayer/format`, ich eksporty z `intlayer` są przestarzałe"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Formatery używają lokalizacji żądania, a następnie zapisanej lokalizacji, gdy nie przekazano lokalizacji"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Aktualizacja do architektury Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Dodano useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Usunięto getIntlayerAsync z formatterów"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Dodano formatery vue. Dodano dokumentację formatterów. Dodano dokumentację formattera listy. Dodano dodatkowe narzędzia Intl (DisplayNames, Collator, PluralRules). Dodano narzędzia lokalizacyjne (getLocaleName, getLocaleLang, getLocaleFromPath, itd.). Dodano narzędzia do obsługi treści (getContent, getTranslation, getIntlayer, itd.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formatery Intlayer

<iframe title="Wszystko o i18n: kompletny przewodnik po internacjonalizacji stron" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Spis treści

<TOC/>

## Przegląd

Intlayer formatuje liczby, waluty, daty i listy dla bieżącej lokalizacji, na bazie natywnych API `Intl`. Nie musisz przekazywać locale.

**We frameworku** zaimportuj hooki lub composables związane z lokalizacją Twojej aplikacji:

| Framework                | Import                            |
| ------------------------ | --------------------------------- |
| **React** (klient)       | `react-intlayer/format`           |
| **React** (serwer)       | `react-intlayer/server/format`    |
| **Next.js** (klient)     | `next-intlayer/format`            |
| **Next.js** (serwer)     | `next-intlayer/server/format`     |
| **React Native**         | `react-native-intlayer/format`    |
| **Vue**                  | `vue-intlayer/format`             |
| **Preact**               | `preact-intlayer/format`          |
| **Solid**                | `solid-intlayer/format`           |
| **Svelte**               | `svelte-intlayer/format`          |
| **Angular**              | `angular-intlayer/format`         |
| **Lit**                  | `lit-intlayer/format`             |
| **Astro**                | `astro-intlayer/format`           |
| **Remix**                | `remix-intlayer/format`           |
| **Vanilla JS** (klient)  | `vanilla-intlayer/format`         |
| **Vanilla JS / Node.js** | `intlayer/format` (bez providera) |

To, co zwraca hook, zależy od frameworka: funkcję (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) lub kontroler z `.value` (Lit, przekaż host: `useNumber(this)`). `useIntl` zwraca accessor w Solid, a `{ intl, subscribe }` w Astro, Remix i Vanilla JS.

## Która lokalizacja jest używana?

Opcja `locale` zawsze ma pierwszeństwo. W przeciwnym razie formattery, ich hooki (`useNumber`, `useDate`, `useList`…) i `useIntl` ustalają ją w tej kolejności:

1. **Locale providera** (`IntlayerProvider`), dla hooków i composables.
2. **Locale bieżącego żądania**, na serwerze, gdy obsługuje je integracja Intlayer (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Locale zapisane w przeglądarce** (cookie, `localStorage`, `sessionStorage`), to, które zapisuje Twój przełącznik języka.
4. **`defaultLocale`** z Twojej konfiguracji.

```ts
import { number, list } from "intlayer/format";

// Zapisane locale: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Poza providerem lub integracją serwerową serwer formatuje z `defaultLocale`, a przeglądarka używa zapisanego locale, co może powodować błąd hydratacji. Dla stron renderowanych na serwerze użyj providera lub przekaż `locale` jawnie.

- [Czy mogę używać Intlayer bez globalnego providera?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/pl/use_without_provider.md)

## Formattery React

### Szybki start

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
// Next.js klient: "next-intlayer/format"
// Next.js serwer: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Cena: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Rabat: {percentage(0.25)}</p>
    </div>
  );
};
```

### Dostępne hooki

Wszystkie hooki używają locale z `IntlayerProvider` (lub `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Opis                            | Przykładowy wynik             |
| ------------------- | ------------------------------- | ----------------------------- |
| `useNumber()`       | Liczby z separatorami           | `"123,456.789"`               |
| `useCurrency()`     | Kwoty w walucie                 | `"€1,234.50"`                 |
| `usePercentage()`   | Procenty                        | `"25%"`                       |
| `useDate()`         | Daty i godziny                  | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Czas względny                   | `"in 3 days"`                 |
| `useUnit()`         | Wartości z jednostkami          | `"5 km"`                      |
| `useCompact()`      | Liczby w notacji skróconej      | `"1.2K"`                      |
| `useList()`         | Tablice jako listy              | `"apple, banana, and orange"` |
| `useIntl()`         | Obiekt `Intl` związany z locale | Pełny dostęp do API `Intl`    |

### Pełny przykład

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

`useIntl` zwraca obiekt `Intl` związany z locale, dla API takich jak `DisplayNames`, `Collator` czy `PluralRules`. W React server components importuj go z `react-intlayer/server` lub `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // używa locale z kontekstu

  // Standardowe API Intl, locale jest wstawiane, gdy jest undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Nadal możesz nadpisać locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Inne funkcje Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (lub przetłumaczone)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formattery Vue

### Szybki start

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
    <p>Cena: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Rabat: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Dostępne composables

Wszystkie composables zwracają computed refs, które podążają za locale wstrzykniętego `IntlayerProvider`. W `<script>` czytaj `.value`; szablon rozpakowuje je sam.

| Composable          | Opis                            | Przykładowy wynik             |
| ------------------- | ------------------------------- | ----------------------------- |
| `useNumber()`       | Liczby z separatorami           | `"123,456.789"`               |
| `useCurrency()`     | Kwoty w walucie                 | `"€1,234.50"`                 |
| `usePercentage()`   | Procenty                        | `"25%"`                       |
| `useDate()`         | Daty i godziny                  | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Czas względny                   | `"in 3 days"`                 |
| `useUnit()`         | Wartości z jednostkami          | `"5 km"`                      |
| `useCompact()`      | Liczby w notacji skróconej      | `"1.2K"`                      |
| `useList()`         | Tablice jako listy              | `"apple, banana, and orange"` |
| `useIntl()`         | Obiekt `Intl` związany z locale | Pełny dostęp do API `Intl`    |

### Pełny przykład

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

`useIntl` zwraca computed ref obiektu `Intl` związanego z locale, gdy potrzebujesz całego API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // używa locale z kontekstu

// Standardowe API Intl, locale jest wstawiane, gdy jest undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Nadal możesz nadpisać locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Inne funkcje Intl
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

## Formattery Vanilla JS / Node.js

Bez frameworka importuj formattery z `intlayer/format`. Opcja `locale` jest opcjonalna: zobacz [która lokalizacja jest używana](#ktora-lokalizacja-jest-uzywana?).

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

### Funkcje formatujące

#### `number(value, options?)`

Formatuje liczbę z separatorami i miejscami dziesiętnymi danej lokalizacji.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formatuje liczbę jako procent. Wartości większe niż 1 są traktowane już jako procenty (`25` i `0.25` dają `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formatuje wartość jako kwotę w walucie. Domyślnie `USD`, z dwoma miejscami po przecinku.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Częste opcje: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formatuje datę lub godzinę.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` lub preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // np. "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formatuje czas między dwoma momentami. Jako pierwszy przekaż moment bieżący, jako drugi docelowy.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (domyślnie `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` to domyślnie `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formatuje liczbę z jednostką.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Stosowane są tylko `unit` (domyślnie `"day"`, np. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, domyślnie `"short"`) i `useGrouping` (domyślnie `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formatuje liczbę w notacji skróconej.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formatuje tablicę jako zlokalizowaną listę.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Częste opcje: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl z cache

`Intl` z `intlayer/format` opakowuje globalny `Intl` i trzyma w cache instancje formatterów (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), więc nie są tworzone przy każdym wywołaniu.

> Jeśli silnik nie ma `Intl.DisplayNames`, `ListFormat` lub `Segmenter` (np. Hermes w React Native), używany jest prosty fallback, a w trybie deweloperskim raz pojawia się ostrzeżenie. Załaduj polyfill.

```ts
import { Intl } from "intlayer/format";

// Formatowanie liczb
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Nazwy języków, regionów itd.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Porównywanie do sortowania
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (równe)

// Reguły liczby mnogiej
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Inne funkcje Intl

#### `Intl.DisplayNames`

Zlokalizowane nazwy języków, regionów, walut i pism:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Porównywanie i sortowanie stringów zgodnie z locale:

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

Formy liczby mnogiej w każdym locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Narzędzia locale

### `getLocaleName(displayLocale, targetLocale?)`

Zwraca zlokalizowaną nazwę locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Wyodrębnia kod języka z locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Przekształca locale w format `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Wyodrębnia locale z URL lub pathname. Bez prefiksu wynik zależy od trybu routingu: domyślne locale w `prefix-no-default`, `undefined` w `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (domyślne locale)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Usuwa segment locale z URL lub pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Generuje zlokalizowany URL. `options` przyjmuje `locales`, `defaultLocale`, `mode` i pozostałe ustawienia routingu; domyślnie każde pochodzi z Twojej konfiguracji.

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

Zwraca kierunek tekstu dla locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Narzędzia do obsługi treści

### `getContent(node, nodeProps, plugins?)`

Przekształca węzeł treści za pomocą przekazanych pluginów. Jest eksportowany z `@intlayer/core/interpreter`, nie z `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Wyodrębnia treść jednego locale. `fallback` to locale używane, gdy `locale` nie ma treści.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Pobiera i przekształca treść słownika:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Uwagi

- Funkcje liczbowe i dat przyjmują też stringi, konwertowane wewnętrznie na liczby lub daty.
- Bez opcji `locale` obowiązuje [kolejność ustalania](#ktora-lokalizacja-jest-uzywana?); `defaultLocale` jest ostatnie.
- Te narzędzia to cienkie wrappery: do zaawansowanego formatowania przekaż standardowe opcje `Intl`.

## Często Zadawane Pytania

<FAQ>

<Question title="Jak sformatować datę w określonej strefie czasowej w Intlayer?">

Przekaż `timeZone` razem z innymi opcjami `Intl.DateTimeFormat`. String presetu, taki jak `"short"`, nie przyjmuje dodatkowych opcji, więc użyj obiektu:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Jawne ustawienie strefy sprawia też, że serwer i przeglądarka pokazują tę samą godzinę.

</Question>

<Question title="Jak pokazać „wczoraj” lub „3 dni temu” w języku użytkownika?">

Wywołaj `relativeTime` z teraźniejszością jako pierwszym argumentem, datą docelową jako drugim i wybraną jednostką. Dodaj `numeric: "auto"`, aby uzyskać słowa takie jak „wczoraj” zamiast „1 dzień temu”. Jednostka nie jest dobierana automatycznie i domyślnie to sekundy.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Dlaczego percentage(1.5) zwraca 1,5% zamiast 150%?">

`percentage` traktuje każdą wartość większą od 1 jako już wyrażoną w procentach, więc `1.5` oznacza 1,5%. Przekaż `150`, aby wyświetlić 150%. Wartości równe 1 lub mniejsze są czytane jako ułamki: `0.25` daje 25%, a `1` daje 100%.

</Question>

<Question title="Czy formatter walut Intlayer przelicza między walutami?">

Nie. `currency` tylko formatuje podaną kwotę, z symbolem, separatorami i ich położeniem właściwymi dla locale. Opcja `currency` (domyślnie `USD`) opisuje kwotę, nie zmienia jej wartości. Najpierw przelicz cenę po własnych kursach, a potem przekaż wynik i odpowiedni kod waluty.

</Question>

</FAQ>
