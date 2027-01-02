---
createdAt: 2025-09-07
updatedAt: 2027-01-01
priority: 8
title: "Biçimlendiriciler: locale'e göre sayı, tarih ve para birimi"
description: "Intlayer'ın önbellekli Intl yardımcılarıyla sayıları, yüzdeleri, para birimlerini, tarihleri, göreli zamanı ve birimleri locale'e göre biçimlendirin."
keywords:
  - Biçimlendiriciler
  - Intl
  - Sayı
  - Para Birimi
  - Yüzde
  - Tarih
  - Göreceli Zaman
  - Birimler
  - Kompakt
  - Liste
  - Uluslararasılaştırma
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "getOgLocale eklendi"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Formatter'ları `intlayer/format` içinden içe aktarın, `intlayer` üzerindeki export'ları kullanımdan kaldırıldı"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Yerel ayar verilmediğinde biçimlendiriciler isteğin yerel ayarını, ardından saklanan yerel ayarı kullanır"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Next.js >= 9.4.0 mimarisine güncelleme"
  - version: 8.0.0
    date: 2026-01-20
    changes: "useIntl eklendi"
  - version: 6.2.0
    date: 2025-10-14
    changes: "getIntlayerAsync formatter'lardan kaldırıldı"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Vue biçimlendiricileri eklendi. Biçimlendiriciler dokümantasyonu eklendi. Liste biçimlendirici dokümantasyonu eklendi. Ek Intl yardımcıları eklendi (DisplayNames, Collator, PluralRules). Yerel ayar yardımcıları eklendi (getLocaleName, getLocaleLang, getLocaleFromPath, vb.). İçerik işleme yardımcıları eklendi (getContent, getTranslation, getIntlayer, vb.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Intlayer Biçimlendiricileri

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## İçindekiler

<TOC/>

## Genel Bakış

Intlayer sayıları, para birimlerini, tarihleri ve listeleri yerel `Intl` API'leri üzerinde geçerli locale'e göre biçimlendirir. Locale geçirmeniz gerekmez.

**Bir framework'te**, uygulamanızın locale'ine bağlı hook'ları veya composable'ları içe aktarın:

| Framework                | Import                                |
| ------------------------ | ------------------------------------- |
| **React** (istemci)      | `react-intlayer/format`               |
| **React** (sunucu)       | `react-intlayer/server/format`        |
| **Next.js** (istemci)    | `next-intlayer/format`                |
| **Next.js** (sunucu)     | `next-intlayer/server/format`         |
| **React Native**         | `react-native-intlayer/format`        |
| **Vue**                  | `vue-intlayer/format`                 |
| **Preact**               | `preact-intlayer/format`              |
| **Solid**                | `solid-intlayer/format`               |
| **Svelte**               | `svelte-intlayer/format`              |
| **Angular**              | `angular-intlayer/format`             |
| **Lit**                  | `lit-intlayer/format`                 |
| **Astro**                | `astro-intlayer/format`               |
| **Remix**                | `remix-intlayer/format`               |
| **Vanilla JS** (istemci) | `vanilla-intlayer/format`             |
| **Vanilla JS / Node.js** | `intlayer/format` (provider gerekmez) |

Bir hook'un ne döndürdüğü framework'e bağlıdır: fonksiyon (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), computed ref (Vue), store (Svelte), signal (Angular) veya `.value` sunan bir controller (Lit, host'u geçirin: `useNumber(this)`). `useIntl` Solid'de accessor, Astro, Remix ve Vanilla JS'te `{ intl, subscribe }` döndürür.

## Hangi locale kullanılır?

`locale` seçeneği her zaman önceliklidir. Aksi halde formatter'lar, hook'ları (`useNumber`, `useDate`, `useList`…) ve `useIntl` locale'i şu sırayla belirler:

1. **Provider'ın locale'i** (`IntlayerProvider`), hook ve composable'lar için.
2. **Geçerli isteğin locale'i**, sunucuda, bir Intlayer entegrasyonu isteği işlediğinde (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **Tarayıcıda saklanan locale** (cookie, `localStorage`, `sessionStorage`), dil seçicinizin kaydettiği değer.
4. Yapılandırmanızdaki **`defaultLocale`**.

```ts
import { number, list } from "intlayer/format";

// Saklanan locale: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Provider veya sunucu entegrasyonu dışında sunucu `defaultLocale` ile, tarayıcı ise saklanan locale ile biçimlendirir; bu da hydration uyuşmazlığına yol açabilir. Sunucuda render edilen sayfalar için provider kullanın veya `locale` değerini açıkça geçirin.

- [Intlayer'ı global bir provider olmadan kullanabilir miyim?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/tr/use_without_provider.md)

## React Formatter'ları

### Hızlı Başlangıç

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
// Next.js istemci: "next-intlayer/format"
// Next.js sunucu: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Fiyat: {currency(1234.5, { currency: "EUR" })}</p>
      <p>İndirim: {percentage(0.25)}</p>
    </div>
  );
};
```

### Kullanılabilir Hook'lar

Tüm hook'lar `IntlayerProvider` (veya `IntlayerClientProvider` / `IntlayerServerProvider`) locale'ini kullanır.

| Hook                | Açıklama                                    | Örnek Çıktı                   |
| ------------------- | ------------------------------------------- | ----------------------------- |
| `useNumber()`       | Sayıları basamak ayırıcılarla biçimlendirir | `"123,456.789"`               |
| `useCurrency()`     | Para değerlerini biçimlendirir              | `"€1,234.50"`                 |
| `usePercentage()`   | Yüzdeleri biçimlendirir                     | `"25%"`                       |
| `useDate()`         | Tarih ve saatleri biçimlendirir             | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Göreli zamanı biçimlendirir                 | `"in 3 days"`                 |
| `useUnit()`         | Birimli değerleri biçimlendirir             | `"5 km"`                      |
| `useCompact()`      | Sayıları kompakt gösterimle biçimlendirir   | `"1.2K"`                      |
| `useList()`         | Dizileri liste olarak biçimlendirir         | `"apple, banana, and orange"` |
| `useIntl()`         | Locale'e bağlı `Intl` nesnesini verir       | `Intl` API'sine tam erişim    |

### Tam Örnek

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

### `useIntl` Hook'u

`useIntl`, `DisplayNames`, `Collator` veya `PluralRules` gibi API'ler için locale'e bağlı bir `Intl` nesnesi döndürür. React server components içinde `react-intlayer/server` veya `next-intlayer/server/format` üzerinden içe aktarın.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // context locale'ini kullanır

  // Standart Intl API'si, locale undefined ise otomatik eklenir
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // İsterseniz locale'i yine değiştirebilirsiniz
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Diğer Intl özelliklerine erişin
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (veya çevirisi)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Vue Formatter'ları

### Hızlı Başlangıç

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
    <p>Fiyat: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>İndirim: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Kullanılabilir Composable'lar

Tüm composable'lar, inject edilen `IntlayerProvider` locale'ini izleyen computed ref döndürür. `<script>` içinde `.value` okuyun; template bunları kendisi açar.

| Composable          | Açıklama                                    | Örnek Çıktı                   |
| ------------------- | ------------------------------------------- | ----------------------------- |
| `useNumber()`       | Sayıları basamak ayırıcılarla biçimlendirir | `"123,456.789"`               |
| `useCurrency()`     | Para değerlerini biçimlendirir              | `"€1,234.50"`                 |
| `usePercentage()`   | Yüzdeleri biçimlendirir                     | `"25%"`                       |
| `useDate()`         | Tarih ve saatleri biçimlendirir             | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Göreli zamanı biçimlendirir                 | `"in 3 days"`                 |
| `useUnit()`         | Birimli değerleri biçimlendirir             | `"5 km"`                      |
| `useCompact()`      | Sayıları kompakt gösterimle biçimlendirir   | `"1.2K"`                      |
| `useList()`         | Dizileri liste olarak biçimlendirir         | `"apple, banana, and orange"` |
| `useIntl()`         | Locale'e bağlı `Intl` nesnesini verir       | `Intl` API'sine tam erişim    |

### Tam Örnek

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

### `useIntl` Composable'ı

`useIntl`, tüm `Intl` API'sine ihtiyaç duyduğunuzda locale'e bağlı bir `Intl` nesnesinin computed ref'ini döndürür.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // context locale'ini kullanır

// Standart Intl API'si, locale undefined ise otomatik eklenir
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// İsterseniz locale'i yine değiştirebilirsiniz
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Diğer Intl özelliklerine erişin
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

## Vanilla JS / Node.js Formatter'ları

Framework kullanmadan formatter'ları `intlayer/format` içinden içe aktarın. `locale` seçeneği isteğe bağlıdır: bkz. [hangi locale kullanılır](#hangi-locale-kullanılır?).

### İçe Aktarma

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

### Biçimlendirme Fonksiyonları

#### `number(value, options?)`

Bir sayıyı locale'in ayırıcıları ve ondalıklarıyla biçimlendirir.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Bir sayıyı yüzde olarak biçimlendirir. 1'den büyük değerler zaten yüzde sayılır (`25` ve `0.25`, ikisi de `25%` verir).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Bir değeri para birimi olarak biçimlendirir. Varsayılan `USD`, iki ondalık basamaklıdır.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Sık kullanılanlar: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Bir tarih veya saati biçimlendirir.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` veya bir preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // örn. "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

İki an arasındaki süreyi biçimlendirir. İlk olarak şu anı, ikinci olarak hedefi geçirin.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (varsayılan `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` varsayılan olarak `"second"` değeridir.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Bir sayıyı birimiyle biçimlendirir.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Yalnızca `unit` (varsayılan `"day"`, örn. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, varsayılan `"short"`) ve `useGrouping` (varsayılan `false`) uygulanır.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Bir sayıyı kompakt gösterimle biçimlendirir.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Bir diziyi yerelleştirilmiş liste olarak biçimlendirir.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Sık kullanılanlar: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Cache'li Intl

`intlayer/format` içindeki `Intl`, global `Intl` nesnesini sarar ve formatter instance'larını (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`) cache'ler; böylece her çağrıda yeniden oluşturulmazlar.

> Engine'de `Intl.DisplayNames`, `ListFormat` veya `Segmenter` yoksa (örneğin React Native'in Hermes'i), basit bir fallback kullanılır ve geliştirme sırasında bir kez uyarı verilir. Bir polyfill yükleyin.

```ts
import { Intl } from "intlayer/format";

// Sayı biçimlendirme
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Dil, bölge vb. görünen adları
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Sıralama için karşılaştırma
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (eşit)

// Çoğul kuralları
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Diğer Intl Özellikleri

#### `Intl.DisplayNames`

Dillerin, bölgelerin, para birimlerinin ve yazı sistemlerinin yerelleştirilmiş adları:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Locale'e duyarlı string karşılaştırma ve sıralama:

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

Her locale'deki çoğul biçimleri:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Locale Yardımcıları

### `getLocaleName(displayLocale, targetLocale?)`

Bir locale'in yerelleştirilmiş adını verir:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Bir locale'den dil kodunu çıkarır:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Bir locale'i `og:locale` biçimine, yani `language_TERRITORY` biçimine dönüştürür:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Bir URL veya pathname'den locale'i çıkarır. Önek yoksa sonuç routing moduna bağlıdır: `prefix-no-default` modunda varsayılan locale, `prefix-all` modunda `undefined`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (varsayılan locale)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Bir URL veya pathname'den locale segmentini kaldırır:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Yerelleştirilmiş bir URL üretir. `options`; `locales`, `defaultLocale`, `mode` ve diğer routing ayarlarını alır; her biri varsayılan olarak yapılandırmanızdan gelir.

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

Bir locale'in metin yönünü verir:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## İçerik İşleme Yardımcıları

### `getContent(node, nodeProps, plugins?)`

Bir içerik düğümünü geçirdiğiniz plugin'lerle dönüştürür. `intlayer` değil, `@intlayer/core/interpreter` tarafından export edilir.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Tek bir locale'in içeriğini çıkarır. `fallback`, `locale` için içerik olmadığında kullanılan locale'dir.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Bir sözlüğün içeriğini alır ve dönüştürür:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Notlar

- Sayı ve tarih yardımcıları string de kabul eder; bunlar içeride sayıya veya tarihe dönüştürülür.
- `locale` seçeneği verilmezse [belirleme sırası](#hangi-locale-kullanılır?) uygulanır; `defaultLocale` en son gelir.
- Bu araçlar ince wrapper'lardır: gelişmiş biçimlendirme için standart `Intl` seçeneklerini geçirin.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer ile bir tarih belirli bir saat diliminde nasıl biçimlendirilir?">

`timeZone`'u diğer `Intl.DateTimeFormat` seçenekleriyle birlikte verin. `"short"` gibi bir preset string'i ek seçenek almaz, bu yüzden nesne kullanın:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Saat dilimini açıkça ayarlamak sunucu ve tarayıcı çıktısının aynı saati göstermesini de sağlar.

</Question>

<Question title="Kullanıcının dilinde 'dün' veya '3 gün önce' nasıl gösterilir?">

`relativeTime`'ı ilk argüman şimdiki zaman, ikinci argüman hedef tarih ve istediğiniz birim ile çağırın. "1 gün önce" yerine "dün" gibi sözcükler için `numeric: "auto"` ekleyin. Birim otomatik seçilmez ve varsayılanı saniyedir.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="percentage(1.5) neden %150 yerine %1,5 döndürüyor?">

`percentage`, 1'den büyük her değeri zaten yüzde olarak ifade edilmiş kabul eder, yani `1.5` %1,5 demektir. %150 göstermek için `150` verin. 1 ve altındaki değerler oran olarak okunur: `0.25` %25, `1` %100 verir.

</Question>

<Question title="Intlayer currency formatter'ı para birimleri arasında dönüştürme yapar mı?">

Hayır. `currency` yalnızca verdiğiniz tutarı locale'in sembolü, ayraçları ve konumlandırmasıyla biçimlendirir. `currency` seçeneği (varsayılan `USD`) tutarı etiketler, değerini değiştirmez. Fiyatı önce kendi döviz kurlarınızla dönüştürün, sonra sonucu ve eşleşen para birimi kodunu verin.

</Question>

</FAQ>
