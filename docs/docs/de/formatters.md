---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatter: Zahlen, Datum und Währung nach Locale"
description: "Formatieren Sie Zahlen, Prozente, Währungen, Datumsangaben, relative Zeit und Einheiten nach Locale mit den gecachten Intl-Helfern von Intlayer."
keywords:
  - Formatierer
  - Intl
  - Zahl
  - Währung
  - Prozentsatz
  - Datum
  - Relative Zeit
  - Einheiten
  - Kompakt
  - Liste
  - Internationalisierung
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "getOgLocale hinzugefügt"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importieren Sie die Formatter aus `intlayer/format`, ihre Exporte aus `intlayer` sind veraltet"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Formatter verwenden die Locale der Anfrage, dann die gespeicherte Locale, wenn keine Locale übergeben wird"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Aktualisierung auf die Architektur von Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "useIntl hinzugefügt"
  - version: 6.2.0
    date: 2025-10-14
    changes: "getIntlayerAsync aus den Formattern entfernt"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Vue-Formatter hinzugefügt. Dokumentation der Formatter hinzugefügt. Hinzufügen von Vue-Formatierern. Hinzufügen der Dokumentation zu Formatierern. Hinzufügen der Dokumentation zum Listen-Formatter. Hinzufügen zusätzlicher Intl-Dienstprogramme (DisplayNames, Collator, PluralRules). Hinzufügen von Locale-Dienstprogrammen (getLocaleName, getLocaleLang, getLocaleFromPath, etc.). Hinzufügen von Dienstprogrammen zur Inhaltsverwaltung (getContent, getTranslation, getIntlayer, etc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer Formatierer

<iframe title="Alles über i18n: Der komplette Leitfaden zur Web-Internationalisierung" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Inhaltsverzeichnis

<TOC/>

## Überblick

Intlayer formatiert Zahlen, Währungen, Datumsangaben und Listen für die aktuelle Locale, auf Basis der nativen `Intl`-APIs. Sie müssen die Locale nicht übergeben.

**In einem Framework** importieren Sie die Hooks oder Composables, die an die Locale Ihrer App gebunden sind:

| Framework                | Import                                  |
| ------------------------ | --------------------------------------- |
| **React** (Client)       | `react-intlayer/format`                 |
| **React** (Server)       | `react-intlayer/server/format`          |
| **Next.js** (Client)     | `next-intlayer/format`                  |
| **Next.js** (Server)     | `next-intlayer/server/format`           |
| **React Native**         | `react-native-intlayer/format`          |
| **Vue**                  | `vue-intlayer/format`                   |
| **Preact**               | `preact-intlayer/format`                |
| **Solid**                | `solid-intlayer/format`                 |
| **Svelte**               | `svelte-intlayer/format`                |
| **Angular**              | `angular-intlayer/format`               |
| **Lit**                  | `lit-intlayer/format`                   |
| **Astro**                | `astro-intlayer/format`                 |
| **Remix**                | `remix-intlayer/format`                 |
| **Vanilla JS** (Client)  | `vanilla-intlayer/format`               |
| **Vanilla JS / Node.js** | `intlayer/format` (kein Provider nötig) |

Was ein Hook zurückgibt, hängt vom Framework ab: eine Funktion (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), eine computed ref (Vue), einen Store (Svelte), ein Signal (Angular) oder einen Controller mit `.value` (Lit, übergeben Sie den Host: `useNumber(this)`). `useIntl` gibt in Solid einen Accessor zurück und in Astro, Remix und Vanilla JS `{ intl, subscribe }`.

## Welche Locale wird verwendet?

Eine Option `locale` hat immer Vorrang. Andernfalls ermitteln die Formatter, ihre Hooks (`useNumber`, `useDate`, `useList`…) und `useIntl` sie in dieser Reihenfolge:

1. **Die Locale des Providers** (`IntlayerProvider`), für Hooks und Composables.
2. **Die Locale der aktuellen Anfrage**, auf dem Server, wenn eine Intlayer-Integration sie verarbeitet (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Die im Browser gespeicherte Locale** (Cookie, `localStorage`, `sessionStorage`), die Ihr Sprachumschalter speichert.
4. **Die `defaultLocale`** Ihrer Konfiguration.

```ts
import { number, list } from "intlayer/format";

// Gespeicherte Locale: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Außerhalb eines Providers oder einer Server-Integration formatiert der Server mit der `defaultLocale`, während der Browser die gespeicherte Locale verwendet, was zu einem Hydration-Mismatch führen kann. Verwenden Sie für serverseitig gerenderte Seiten einen Provider oder übergeben Sie `locale` explizit.

- [Kann ich Intlayer ohne globalen Provider verwenden?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/de/use_without_provider.md)

## React-Formatter

### Schnellstart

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
// Next.js Client: "next-intlayer/format"
// Next.js Server: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Preis: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Rabatt: {percentage(0.25)}</p>
    </div>
  );
};
```

### Verfügbare Hooks

Alle Hooks verwenden die Locale von `IntlayerProvider` (bzw. `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Beschreibung                          | Beispielausgabe                   |
| ------------------- | ------------------------------------- | --------------------------------- |
| `useNumber()`       | Zahlen mit Gruppierung formatieren    | `"123,456.789"`                   |
| `useCurrency()`     | Währungswerte formatieren             | `"€1,234.50"`                     |
| `usePercentage()`   | Prozentwerte formatieren              | `"25%"`                           |
| `useDate()`         | Datum und Uhrzeit formatieren         | `"Aug 2, 2025"`                   |
| `useRelativeTime()` | Relative Zeit formatieren             | `"in 3 days"`                     |
| `useUnit()`         | Werte mit Einheiten formatieren       | `"5 km"`                          |
| `useCompact()`      | Zahlen kompakt formatieren            | `"1.2K"`                          |
| `useList()`         | Arrays als Listen formatieren         | `"apple, banana, and orange"`     |
| `useIntl()`         | Locale-gebundenes `Intl`-Objekt holen | Voller Zugriff auf die `Intl`-API |

### Vollständiges Beispiel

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

`useIntl` gibt ein Locale-gebundenes `Intl`-Objekt zurück, für APIs wie `DisplayNames`, `Collator` oder `PluralRules`. In React Server Components importieren Sie es aus `react-intlayer/server` oder `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // verwendet die Locale des Kontexts

  // Standard-Intl-API, die Locale wird bei undefined eingesetzt
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Sie können die Locale weiterhin überschreiben
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Weitere Intl-Funktionen nutzen
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (oder übersetzt)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue-Formatter

### Schnellstart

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
    <p>Preis: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Rabatt: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Verfügbare Composables

Alle Composables geben computed refs zurück, die der Locale des injizierten `IntlayerProvider` folgen. Lesen Sie in `<script>` `.value`; das Template entpackt sie.

| Composable          | Beschreibung                          | Beispielausgabe                   |
| ------------------- | ------------------------------------- | --------------------------------- |
| `useNumber()`       | Zahlen mit Gruppierung formatieren    | `"123,456.789"`                   |
| `useCurrency()`     | Währungswerte formatieren             | `"€1,234.50"`                     |
| `usePercentage()`   | Prozentwerte formatieren              | `"25%"`                           |
| `useDate()`         | Datum und Uhrzeit formatieren         | `"Aug 2, 2025"`                   |
| `useRelativeTime()` | Relative Zeit formatieren             | `"in 3 days"`                     |
| `useUnit()`         | Werte mit Einheiten formatieren       | `"5 km"`                          |
| `useCompact()`      | Zahlen kompakt formatieren            | `"1.2K"`                          |
| `useList()`         | Arrays als Listen formatieren         | `"apple, banana, and orange"`     |
| `useIntl()`         | Locale-gebundenes `Intl`-Objekt holen | Voller Zugriff auf die `Intl`-API |

### Vollständiges Beispiel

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

`useIntl` gibt eine computed ref eines Locale-gebundenen `Intl`-Objekts zurück, wenn Sie die ganze `Intl`-API brauchen.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // verwendet die Locale des Kontexts

// Standard-Intl-API, die Locale wird bei undefined eingesetzt
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Sie können die Locale weiterhin überschreiben
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Weitere Intl-Funktionen nutzen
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

## Vanilla-JS- / Node.js-Formatter

Ohne Framework importieren Sie die Formatter aus `intlayer/format`. Die Option `locale` ist optional: siehe [welche Locale verwendet wird](#welche-locale-wird-verwendet?).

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

### Formatter-Funktionen

#### `number(value, options?)`

Formatiert eine Zahl mit Gruppierung und Dezimalstellen der Locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formatiert eine Zahl als Prozentwert. Werte größer als 1 gelten bereits als Prozent (`25` und `0.25` ergeben beide `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formatiert einen Wert als Währung. Standard ist `USD` mit zwei Nachkommastellen.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Häufig: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formatiert ein Datum oder eine Uhrzeit.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` oder ein Preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // z. B. "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formatiert die Zeit zwischen zwei Zeitpunkten. Übergeben Sie zuerst jetzt und dann das Ziel.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (Standard: `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` ist standardmäßig `"second"`.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formatiert eine Zahl mit einer Einheit.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Nur `unit` (Standard `"day"`, z. B. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, Standard `"short"`) und `useGrouping` (Standard `false`) werden angewendet.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formatiert eine Zahl in Kompaktschreibweise.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formatiert ein Array als lokalisierte Liste.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Häufig: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Gecachtes Intl

`Intl` aus `intlayer/format` umschließt das globale `Intl` und cacht Formatter-Instanzen (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), sodass sie nicht bei jedem Aufruf neu erstellt werden.

> Fehlt der Engine `Intl.DisplayNames`, `ListFormat` oder `Segmenter` (zum Beispiel Hermes in React Native), wird ein einfacher Fallback verwendet und in der Entwicklung einmal gewarnt. Laden Sie ein Polyfill.

```ts
import { Intl } from "intlayer/format";

// Zahlenformatierung
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Anzeigenamen für Sprachen, Regionen usw.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation zum Sortieren
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (gleich)

// Pluralregeln
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Weitere Intl-Funktionen

#### `Intl.DisplayNames`

Lokalisierte Namen von Sprachen, Regionen, Währungen und Schriften:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Locale-abhängiges Vergleichen und Sortieren von Strings:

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

Pluralformen je Locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Locale-Utilities

### `getLocaleName(displayLocale, targetLocale?)`

Liefert den lokalisierten Namen einer Locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Extrahiert den Sprachcode aus einer Locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Wandelt ein Locale in das `og:locale`-Format `language_TERRITORY` um:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Extrahiert die Locale aus einer URL oder einem Pfad. Ohne Präfix hängt das Ergebnis vom Routing-Modus ab: die Standard-Locale bei `prefix-no-default`, `undefined` bei `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (Standard-Locale)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Entfernt das Locale-Segment aus einer URL oder einem Pfad:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Erzeugt eine lokalisierte URL. `options` nimmt `locales`, `defaultLocale`, `mode` und die übrigen Routing-Einstellungen; ohne Angabe gilt jeweils Ihre Konfiguration.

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

Liefert die Textrichtung einer Locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Content-Utilities

### `getContent(node, nodeProps, plugins?)`

Transformiert einen Content-Knoten mit den übergebenen Plugins. Exportiert wird es von `@intlayer/core/interpreter`, nicht von `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Extrahiert den Inhalt einer Locale. `fallback` ist die Locale, die genutzt wird, wenn `locale` keinen Inhalt hat.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Lädt und transformiert den Inhalt eines Dictionarys:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Hinweise

- Die Zahlen- und Datums-Helfer akzeptieren auch Strings, die intern in Zahlen oder Datumswerte umgewandelt werden.
- Ohne die Option `locale` gilt die [Auflösungsreihenfolge](#welche-locale-wird-verwendet?); `defaultLocale` kommt zuletzt.
- Diese Utilities sind schlanke Wrapper: Für erweiterte Formatierung übergeben Sie die Standardoptionen von `Intl`.

## Häufig gestellte Fragen

<FAQ>

<Question title="Wie formatiere ich mit Intlayer ein Datum in einer bestimmten Zeitzone?">

Übergeben Sie `timeZone` zusammen mit den anderen Optionen von `Intl.DateTimeFormat`. Ein Preset-String wie `"short"` nimmt keine zusätzlichen Optionen an, verwenden Sie also ein Objekt:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Die Zeitzone explizit zu setzen, sorgt auch dafür, dass Server- und Browser-Ausgabe dieselbe Uhrzeit zeigen.

</Question>

<Question title="Wie zeige ich 'gestern' oder 'vor 3 Tagen' in der Sprache des Nutzers an?">

Rufen Sie `relativeTime` mit dem jetzigen Zeitpunkt als erstem und dem Zieldatum als zweitem Argument sowie der gewünschten Einheit auf. Ergänzen Sie `numeric: "auto"` für Wörter wie "yesterday" statt "1 day ago". Die Einheit wird nicht automatisch gewählt und ist standardmäßig Sekunden.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Warum gibt percentage(1.5) 1,5 % statt 150 % zurück?">

`percentage` behandelt jeden Wert größer als 1 als bereits in Prozent angegeben, `1.5` bedeutet also 1,5 %. Übergeben Sie `150`, um 150 % anzuzeigen. Werte bis einschließlich 1 werden als Verhältnis gelesen: `0.25` ergibt 25 % und `1` ergibt 100 %.

</Question>

<Question title="Rechnet der Währungs-Formatter von Intlayer zwischen Währungen um?">

Nein. `currency` formatiert nur den übergebenen Betrag, mit Symbol, Trennzeichen und Platzierung der Locale. Die Option `currency` (standardmäßig `USD`) benennt den Betrag, sie ändert seinen Wert nicht. Rechnen Sie den Preis zuerst mit Ihren eigenen Wechselkursen um und übergeben Sie dann das Ergebnis mit dem passenden Währungscode.

</Question>

</FAQ>
