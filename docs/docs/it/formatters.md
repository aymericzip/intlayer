---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatter: numeri, date e valute per locale"
description: "Formatta numeri, percentuali, valute, date, tempo relativo e unità in base alla locale con gli helper Intl in cache di Intlayer."
keywords:
  - Formattatori
  - Intl
  - Numero
  - Valuta
  - Percentuale
  - Data
  - Tempo Relativo
  - Unità
  - Compatto
  - Lista
  - Internazionalizzazione
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Aggiunta di getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importa i formatter da `intlayer/format`, i loro export da `intlayer` sono deprecati"
  - version: 9.6.0
    date: 2026-10-02
    changes: "I formatter usano la locale della richiesta, poi la locale salvata, quando non viene passata alcuna locale"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Aggiornamento all'architettura Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Aggiunto useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Rimosso getIntlayerAsync dai formatter"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Aggiunti formatter per Vue. Aggiunta documentazione dei formatter. Aggiunta documentazione del formatter per le liste. Aggiunte ulteriori utility Intl (DisplayNames, Collator, PluralRules). Aggiunte utility per la gestione delle locale (getLocaleName, getLocaleLang, getLocaleFromPath, ecc.). Aggiunte utility per la gestione dei contenuti (getContent, getTranslation, getIntlayer, ecc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formattatori Intlayer

<iframe title="Tutto sull'i18n: la guida completa all'internazionalizzazione web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Indice dei contenuti

<TOC/>

## Panoramica

Intlayer formatta numeri, valute, date e liste in base alla locale corrente, sopra le API native `Intl`. Non devi passare la locale.

**Con un framework**, importa gli hook o i composable legati alla locale della tua app:

| Framework                | Import                                         |
| ------------------------ | ---------------------------------------------- |
| **React** (client)       | `react-intlayer/format`                        |
| **React** (server)       | `react-intlayer/server/format`                 |
| **Next.js** (client)     | `next-intlayer/format`                         |
| **Next.js** (server)     | `next-intlayer/server/format`                  |
| **React Native**         | `react-native-intlayer/format`                 |
| **Vue**                  | `vue-intlayer/format`                          |
| **Preact**               | `preact-intlayer/format`                       |
| **Solid**                | `solid-intlayer/format`                        |
| **Svelte**               | `svelte-intlayer/format`                       |
| **Angular**              | `angular-intlayer/format`                      |
| **Lit**                  | `lit-intlayer/format`                          |
| **Astro**                | `astro-intlayer/format`                        |
| **Remix**                | `remix-intlayer/format`                        |
| **Vanilla JS** (client)  | `vanilla-intlayer/format`                      |
| **Vanilla JS / Node.js** | `intlayer/format` (nessun provider necessario) |

Cosa restituisce un hook dipende dal framework: una funzione (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), una computed ref (Vue), uno store (Svelte), un signal (Angular) o un controller che espone `.value` (Lit, passa l'host: `useNumber(this)`). `useIntl` restituisce un accessor in Solid e `{ intl, subscribe }` in Astro, Remix e Vanilla JS.

## Quale locale viene usata?

Un'opzione `locale` ha sempre la precedenza. Altrimenti i formatter, i loro hook (`useNumber`, `useDate`, `useList`…) e `useIntl` la risolvono in quest'ordine:

1. **La locale del provider** (`IntlayerProvider`), per hook e composable.
2. **La locale della richiesta corrente**, sul server, quando un'integrazione Intlayer la gestisce (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **La locale salvata nel browser** (cookie, `localStorage`, `sessionStorage`), quella memorizzata dal tuo selettore di lingua.
4. **La `defaultLocale`** della tua configurazione.

```ts
import { number, list } from "intlayer/format";

// Locale salvata: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Fuori da un provider o da un'integrazione server, il server formatta con la `defaultLocale` mentre il browser usa la locale salvata, il che può causare un errore di hydration. Per le pagine renderizzate sul server, usa un provider o passa `locale` esplicitamente.

- [Posso usare Intlayer senza un provider globale?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/it/use_without_provider.md)

## Formatter React

### Avvio rapido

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
      <p>Prezzo: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Sconto: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hook disponibili

Tutti gli hook usano la locale di `IntlayerProvider` (o `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Descrizione                                  | Esempio di output               |
| ------------------- | -------------------------------------------- | ------------------------------- |
| `useNumber()`       | Formattare numeri con separatori             | `"123,456.789"`                 |
| `useCurrency()`     | Formattare valori in valuta                  | `"€1,234.50"`                   |
| `usePercentage()`   | Formattare percentuali                       | `"25%"`                         |
| `useDate()`         | Formattare date e orari                      | `"Aug 2, 2025"`                 |
| `useRelativeTime()` | Formattare il tempo relativo                 | `"in 3 days"`                   |
| `useUnit()`         | Formattare valori con unità                  | `"5 km"`                        |
| `useCompact()`      | Formattare numeri in notazione compatta      | `"1.2K"`                        |
| `useList()`         | Formattare array come liste                  | `"apple, banana, and orange"`   |
| `useIntl()`         | Ottenere l'oggetto `Intl` legato alla locale | Accesso completo all'API `Intl` |

### Esempio completo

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

`useIntl` restituisce un oggetto `Intl` legato alla locale, per API come `DisplayNames`, `Collator` o `PluralRules`. Nei React server components, importalo da `react-intlayer/server` o `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // usa la locale del contesto

  // API Intl standard, la locale viene inserita quando è undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Puoi comunque forzare una locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Accedere ad altre funzioni di Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (o tradotto)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatter Vue

### Avvio rapido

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
    <p>Prezzo: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Sconto: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composable disponibili

Tutti i composable restituiscono computed ref che seguono la locale dell'`IntlayerProvider` iniettato. Leggi `.value` in `<script>`; il template le estrae da sé.

| Composable          | Descrizione                                  | Esempio di output               |
| ------------------- | -------------------------------------------- | ------------------------------- |
| `useNumber()`       | Formattare numeri con separatori             | `"123,456.789"`                 |
| `useCurrency()`     | Formattare valori in valuta                  | `"€1,234.50"`                   |
| `usePercentage()`   | Formattare percentuali                       | `"25%"`                         |
| `useDate()`         | Formattare date e orari                      | `"Aug 2, 2025"`                 |
| `useRelativeTime()` | Formattare il tempo relativo                 | `"in 3 days"`                   |
| `useUnit()`         | Formattare valori con unità                  | `"5 km"`                        |
| `useCompact()`      | Formattare numeri in notazione compatta      | `"1.2K"`                        |
| `useList()`         | Formattare array come liste                  | `"apple, banana, and orange"`   |
| `useIntl()`         | Ottenere l'oggetto `Intl` legato alla locale | Accesso completo all'API `Intl` |

### Esempio completo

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

`useIntl` restituisce una computed ref di un oggetto `Intl` legato alla locale, quando ti serve l'intera API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // usa la locale del contesto

// API Intl standard, la locale viene inserita quando è undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Puoi comunque forzare una locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Accedere ad altre funzioni di Intl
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

## Formatter Vanilla JS / Node.js

Senza framework, importa i formatter da `intlayer/format`. L'opzione `locale` è facoltativa: vedi [quale locale viene usata](#quale-locale-viene-usata?).

### Importazione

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

### Funzioni di formattazione

#### `number(value, options?)`

Formatta un numero con separatori e decimali della locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formatta un numero come percentuale. I valori maggiori di 1 sono letti già come percentuali (`25` e `0.25` danno entrambi `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formatta un valore come valuta. Il default è `USD`, con due decimali.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Opzioni comuni: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formatta una data o un'ora.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` o un preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // es. "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formatta il tempo tra due istanti. Passa prima il momento attuale e poi la destinazione.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (default `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` è `"second"` per default.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formatta un numero con un'unità.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Vengono applicati solo `unit` (default `"day"`, es. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, default `"short"`) e `useGrouping` (default `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formatta un numero in notazione compatta.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formatta un array come lista localizzata.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Opzioni comuni: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl in cache

L'`Intl` di `intlayer/format` avvolge l'`Intl` globale e mette in cache le istanze dei formatter (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), che così non vengono ricreate a ogni chiamata.

> Se l'engine non ha `Intl.DisplayNames`, `ListFormat` o `Segmenter` (Hermes di React Native, per esempio), viene usato un fallback essenziale e in sviluppo compare un avviso una sola volta. Carica un polyfill.

```ts
import { Intl } from "intlayer/format";

// Formattazione dei numeri
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Nomi di lingue, regioni, ecc.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation per l'ordinamento
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (uguali)

// Regole del plurale
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Altre funzioni di Intl

#### `Intl.DisplayNames`

Nomi localizzati di lingue, regioni, valute e scritture:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Confronto e ordinamento di stringhe secondo la locale:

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

Forme plurali di ogni locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Utility per le locale

### `getLocaleName(displayLocale, targetLocale?)`

Restituisce il nome localizzato di una locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Estrae il codice lingua da una locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Converte un locale nel formato `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Estrae la locale da un URL o pathname. Senza prefisso, il risultato dipende dalla modalità di routing: la locale di default in `prefix-no-default`, `undefined` in `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale di default)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Rimuove il segmento della locale da un URL o pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Genera un URL localizzato. `options` accetta `locales`, `defaultLocale`, `mode` e le altre impostazioni di routing; ognuna ha come default la tua configurazione.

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

Restituisce la direzione del testo di una locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Utility per i contenuti

### `getContent(node, nodeProps, plugins?)`

Trasforma un nodo di contenuto con i plugin che passi. È esportato da `@intlayer/core/interpreter`, non da `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Estrae il contenuto di una locale. `fallback` è la locale usata quando `locale` non ha contenuto.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Recupera e trasforma il contenuto di un dizionario:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Note

- Gli helper numerici e per le date accettano anche stringhe, convertite internamente in numeri o date.
- Senza l'opzione `locale` si applica l'[ordine di risoluzione](#quale-locale-viene-usata?); `defaultLocale` è l'ultimo.
- Queste utility sono wrapper leggeri: per formattazioni avanzate, passa le opzioni standard di `Intl`.

## Domande frequenti

<FAQ>

<Question title="Come formatto una data in un fuso orario specifico con Intlayer?">

Passa `timeZone` insieme alle altre opzioni di `Intl.DateTimeFormat`. Una stringa preset come `"short"` non accetta opzioni aggiuntive, quindi usa un oggetto:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Impostare esplicitamente il fuso mantiene anche l'output di server e browser sulla stessa ora.

</Question>

<Question title="Come mostro 'ieri' o '3 giorni fa' nella lingua dell'utente?">

Chiama `relativeTime` con l'istante attuale come primo argomento, la data di destinazione come secondo e l'unità che vuoi. Aggiungi `numeric: "auto"` per parole come "yesterday" invece di "1 day ago". L'unità non viene scelta automaticamente e il default sono i secondi.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Perché percentage(1.5) restituisce 1,5% invece di 150%?">

`percentage` considera ogni valore maggiore di 1 come già espresso in percentuale, quindi `1.5` significa 1,5%. Passa `150` per mostrare 150%. I valori pari o inferiori a 1 vengono letti come rapporti: `0.25` dà 25% e `1` dà 100%.

</Question>

<Question title="Il formatter di valuta di Intlayer converte tra valute?">

No. `currency` formatta solo l'importo che gli passi, con simbolo, separatori e posizione della locale. L'opzione `currency` (`USD` di default) etichetta l'importo, non ne cambia il valore. Converti prima il prezzo con i tuoi tassi di cambio, poi passa il risultato e il codice valuta corrispondente.

</Question>

</FAQ>
