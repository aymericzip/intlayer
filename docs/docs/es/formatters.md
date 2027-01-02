---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatters: números, fechas y monedas por locale"
description: "Formatea números, porcentajes, monedas, fechas, tiempo relativo y unidades según la locale con los helpers Intl en caché de Intlayer."
keywords:
  - Formateadores
  - Intl
  - Número
  - Moneda
  - Porcentaje
  - Fecha
  - Tiempo Relativo
  - Unidades
  - Compacto
  - Lista
  - Internacionalización
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Añadido getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importa los formatters desde `intlayer/format`, sus exports desde `intlayer` están obsoletos"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Los formateadores usan la locale de la petición, luego la locale almacenada, cuando no se pasa ninguna locale"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Actualización a la arquitectura de Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Añadido useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Eliminado getIntlayerAsync de los formatters"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Añadidos formateadores para Vue. Añadida documentación de formateadores. Añadido formateadores de vue. Añadida documentación del formateador de listas. Añadidas utilidades Intl adicionales (DisplayNames, Collator, PluralRules). Añadidas utilidades de configuración regional (getLocaleName, getLocaleLang, getLocaleFromPath, etc.). Añadidas utilidades para manejo de contenido (getContent, getTranslation, getIntlayer, etc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formateadores de Intlayer

<iframe title="Todo sobre i18n: la guía completa de la internacionalización web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Tabla de contenidos

<TOC/>

## Resumen

Intlayer formatea números, monedas, fechas y listas según la locale actual, sobre las APIs nativas `Intl`. No necesitas pasar la locale.

**Con un framework**, importa los hooks o composables ligados a la locale de tu aplicación:

| Framework                | Import                           |
| ------------------------ | -------------------------------- |
| **React** (cliente)      | `react-intlayer/format`          |
| **React** (servidor)     | `react-intlayer/server/format`   |
| **Next.js** (cliente)    | `next-intlayer/format`           |
| **Next.js** (servidor)   | `next-intlayer/server/format`    |
| **React Native**         | `react-native-intlayer/format`   |
| **Vue**                  | `vue-intlayer/format`            |
| **Preact**               | `preact-intlayer/format`         |
| **Solid**                | `solid-intlayer/format`          |
| **Svelte**               | `svelte-intlayer/format`         |
| **Angular**              | `angular-intlayer/format`        |
| **Lit**                  | `lit-intlayer/format`            |
| **Astro**                | `astro-intlayer/format`          |
| **Remix**                | `remix-intlayer/format`          |
| **Vanilla JS** (cliente) | `vanilla-intlayer/format`        |
| **Vanilla JS / Node.js** | `intlayer/format` (sin provider) |

Lo que devuelve un hook depende del framework: una función (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), una computed ref (Vue), un store (Svelte), un signal (Angular) o un controller que expone `.value` (Lit, pasa el host: `useNumber(this)`). `useIntl` devuelve un accessor en Solid, y `{ intl, subscribe }` en Astro, Remix y Vanilla JS.

## ¿Qué locale se utiliza?

Una opción `locale` siempre tiene prioridad. Si no, los formatters, sus hooks (`useNumber`, `useDate`, `useList`…) y `useIntl` la resuelven en este orden:

1. **La locale del provider** (`IntlayerProvider`), para hooks y composables.
2. **La locale de la petición actual**, en el servidor, cuando una integración de Intlayer la gestiona (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **La locale almacenada en el navegador** (cookie, `localStorage`, `sessionStorage`), la que guarda tu selector de idioma.
4. **La `defaultLocale`** de tu configuración.

```ts
import { number, list } from "intlayer/format";

// Locale almacenada: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Fuera de un provider o de una integración de servidor, el servidor formatea con la `defaultLocale` mientras que el navegador usa la locale almacenada, lo que puede provocar un error de hidratación. En páginas renderizadas en el servidor, usa un provider o pasa la `locale` explícitamente.

- [¿Puedo usar Intlayer sin un provider global?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/es/use_without_provider.md)

## Formatters de React

### Inicio rápido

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
// Next.js cliente: "next-intlayer/format"
// Next.js servidor: "next-intlayer/server/format"
// Preact: "preact-intlayer/format"

const PriceDisplay = () => {
  const currency = useCurrency();
  const percentage = usePercentage();

  return (
    <div>
      <p>Precio: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Descuento: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hooks disponibles

Todos los hooks usan la locale de `IntlayerProvider` (o `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Descripción                                 | Ejemplo de salida               |
| ------------------- | ------------------------------------------- | ------------------------------- |
| `useNumber()`       | Formatear números con separadores           | `"123,456.789"`                 |
| `useCurrency()`     | Formatear valores monetarios                | `"€1,234.50"`                   |
| `usePercentage()`   | Formatear porcentajes                       | `"25%"`                         |
| `useDate()`         | Formatear fechas y horas                    | `"Aug 2, 2025"`                 |
| `useRelativeTime()` | Formatear tiempo relativo                   | `"in 3 days"`                   |
| `useUnit()`         | Formatear valores con unidades              | `"5 km"`                        |
| `useCompact()`      | Formatear números en notación compacta      | `"1.2K"`                        |
| `useList()`         | Formatear arrays como listas                | `"apple, banana, and orange"`   |
| `useIntl()`         | Obtener el objeto `Intl` ligado a la locale | Acceso completo a la API `Intl` |

### Ejemplo completo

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

`useIntl` devuelve un objeto `Intl` ligado a la locale, para APIs como `DisplayNames`, `Collator` o `PluralRules`. En React server components, impórtalo desde `react-intlayer/server` o `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // usa la locale del contexto

  // API Intl estándar, la locale se inyecta cuando es undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Aún puedes forzar una locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Acceder a otras funciones de Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (o traducido)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatters de Vue

### Inicio rápido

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
    <p>Precio: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Descuento: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composables disponibles

Todos los composables devuelven computed refs que siguen la locale del `IntlayerProvider` inyectado. Lee `.value` en `<script>`; el template las desenvuelve.

| Composable          | Descripción                                 | Ejemplo de salida               |
| ------------------- | ------------------------------------------- | ------------------------------- |
| `useNumber()`       | Formatear números con separadores           | `"123,456.789"`                 |
| `useCurrency()`     | Formatear valores monetarios                | `"€1,234.50"`                   |
| `usePercentage()`   | Formatear porcentajes                       | `"25%"`                         |
| `useDate()`         | Formatear fechas y horas                    | `"Aug 2, 2025"`                 |
| `useRelativeTime()` | Formatear tiempo relativo                   | `"in 3 days"`                   |
| `useUnit()`         | Formatear valores con unidades              | `"5 km"`                        |
| `useCompact()`      | Formatear números en notación compacta      | `"1.2K"`                        |
| `useList()`         | Formatear arrays como listas                | `"apple, banana, and orange"`   |
| `useIntl()`         | Obtener el objeto `Intl` ligado a la locale | Acceso completo a la API `Intl` |

### Ejemplo completo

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

`useIntl` devuelve una computed ref de un objeto `Intl` ligado a la locale, cuando necesitas toda la API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // usa la locale del contexto

// API Intl estándar, la locale se inyecta cuando es undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Aún puedes forzar una locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Acceder a otras funciones de Intl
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

## Formatters Vanilla JS / Node.js

Sin framework, importa los formatters desde `intlayer/format`. La opción `locale` es opcional: consulta [qué locale se utiliza](#¿que-locale-se-utiliza?).

### Importación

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

### Funciones de formato

#### `number(value, options?)`

Formatea un número con los separadores y decimales de la locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formatea un número como porcentaje. Los valores mayores que 1 se leen ya como porcentajes (`25` y `0.25` dan `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formatea un valor como moneda. Por defecto `USD`, con dos decimales.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Opciones comunes: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formatea una fecha u hora.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` o un preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // p. ej., "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formatea el tiempo entre dos instantes. Pasa primero el momento actual y después el objetivo.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (por defecto `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` es `"second"` por defecto.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formatea un número con una unidad.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Solo se aplican `unit` (por defecto `"day"`, p. ej. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, por defecto `"short"`) y `useGrouping` (por defecto `false`).

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formatea un número en notación compacta.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formatea un array como lista localizada.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Opciones comunes: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl en caché

El `Intl` de `intlayer/format` envuelve el `Intl` global y guarda en caché las instancias de formatters (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), que así no se reconstruyen en cada llamada.

> Si el motor no tiene `Intl.DisplayNames`, `ListFormat` o `Segmenter` (Hermes de React Native, por ejemplo), se usa un fallback básico y se muestra una advertencia una vez en desarrollo. Carga un polyfill.

```ts
import { Intl } from "intlayer/format";

// Formato de números
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Nombres de idiomas, regiones, etc.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation para ordenar
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (igual)

// Reglas de plural
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Otras funciones de Intl

#### `Intl.DisplayNames`

Nombres localizados de idiomas, regiones, monedas y escrituras:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Comparación y ordenación de strings según la locale:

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

Formas plurales de cada locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Utilidades de locale

### `getLocaleName(displayLocale, targetLocale?)`

Obtiene el nombre localizado de una locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Extrae el código de idioma de una locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Convierte un locale al formato `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Extrae la locale de una URL o pathname. Sin prefijo, el resultado depende del modo de routing: la locale por defecto en `prefix-no-default`, `undefined` en `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale por defecto)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Elimina el segmento de locale de una URL o pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Genera una URL localizada. `options` admite `locales`, `defaultLocale`, `mode` y los demás ajustes de routing; cada uno toma por defecto tu configuración.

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

Devuelve la dirección del texto de una locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Utilidades de contenido

### `getContent(node, nodeProps, plugins?)`

Transforma un nodo de contenido con los plugins que le pases. Se exporta desde `@intlayer/core/interpreter`, no desde `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Extrae el contenido de una locale. `fallback` es la locale usada cuando `locale` no tiene contenido.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Recupera y transforma el contenido de un diccionario:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Notas

- Los helpers numéricos y de fecha también aceptan strings, convertidos internamente a números o fechas.
- Sin la opción `locale`, se aplica el [orden de resolución](#¿que-locale-se-utiliza?); `defaultLocale` es el último.
- Estas utilidades son wrappers ligeros: para un formato avanzado, pasa las opciones estándar de `Intl`.

## Preguntas frecuentes

<FAQ>

<Question title="¿Cómo formateo una fecha en una zona horaria concreta con Intlayer?">

Pasa `timeZone` junto con las demás opciones de `Intl.DateTimeFormat`. Un string predefinido como `"short"` no admite opciones adicionales, así que usa un objeto:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Definir la zona explícitamente también hace que el servidor y el navegador muestren la misma hora.

</Question>

<Question title="¿Cómo muestro 'ayer' o 'hace 3 días' en el idioma del usuario?">

Llama a `relativeTime` con ahora en primer lugar, la fecha objetivo en segundo y la unidad que quieras. Añade `numeric: "auto"` para obtener palabras como "ayer" en lugar de "hace 1 día". La unidad no se elige automáticamente y por defecto son segundos.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="¿Por qué percentage(1.5) devuelve 1.5% en lugar de 150%?">

`percentage` trata cualquier valor mayor que 1 como ya expresado en porcentaje, así que `1.5` significa 1,5 %. Pasa `150` para mostrar 150 %. Los valores de 1 o menos se leen como proporciones: `0.25` da 25 % y `1` da 100 %.

</Question>

<Question title="¿El formateador de moneda de Intlayer convierte entre divisas?">

No. `currency` solo formatea la cantidad que le das, con el símbolo, los separadores y la posición del idioma. La opción `currency` (`USD` por defecto) etiqueta la cantidad, no cambia su valor. Convierte antes el precio con tus propios tipos de cambio y pasa el resultado con el código de divisa correspondiente.

</Question>

</FAQ>
