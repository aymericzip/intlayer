---
createdAt: 2024-08-13
updatedAt: 2027-01-01
priority: 8
title: "Formatters: números, datas e moedas por locale"
description: "Formate números, porcentagens, moedas, datas, tempo relativo e unidades conforme o locale com os helpers Intl em cache do Intlayer."
keywords:
  - Formatadores
  - Intl
  - Número
  - Moeda
  - Percentagem
  - Data
  - Tempo Relativo
  - Unidades
  - Compacto
  - Lista
  - Internacionalização
slugs:
  - doc
  - formatters
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Adição de getOgLocale"
  - version: 10.0.0
    date: 2026-12-21
    changes: "Importe os formatters de `intlayer/format`, seus exports de `intlayer` estão obsoletos"
  - version: 9.6.0
    date: 2026-10-02
    changes: "Os formatadores usam a locale da requisição, depois a locale armazenada, quando nenhuma locale é passada"
  - version: 9.4.0
    date: 2026-08-22
    changes: "Atualização para a arquitetura do Next.js >= 9.4.0"
  - version: 8.0.0
    date: 2026-01-20
    changes: "Adicionado useIntl"
  - version: 6.2.0
    date: 2025-10-14
    changes: "Removido getIntlayerAsync dos formatters"
  - version: 5.8.0
    date: 2025-08-20
    changes: "Adicionados formatadores para Vue. Adicionada documentação dos formatadores. Adicionar documentação do formatador de listas. Adicionar utilitários adicionais do Intl (DisplayNames, Collator, PluralRules). Adicionar utilitários de locale (getLocaleName, getLocaleLang, getLocaleFromPath, etc.). Adicionar utilitários para manipulação de conteúdo (getContent, getTranslation, getIntlayer, etc.)"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=864s
---

# Formatadores Intlayer

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Índice

<TOC/>

## Visão geral

O Intlayer formata números, moedas, datas e listas de acordo com a locale atual, sobre as APIs nativas `Intl`. Você não precisa passar a locale.

**Em um framework**, importe os hooks ou composables ligados à locale da sua aplicação:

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
| **Vanilla JS / Node.js** | `intlayer/format` (sem provider) |

O que um hook retorna depende do framework: uma função (React, Next.js, Preact, Solid, Astro, Remix, Vanilla JS), uma computed ref (Vue), um store (Svelte), um signal (Angular) ou um controller que expõe `.value` (Lit, passe o host: `useNumber(this)`). `useIntl` retorna um accessor no Solid, e `{ intl, subscribe }` no Astro, no Remix e em Vanilla JS.

## Qual locale é usada?

Uma opção `locale` sempre prevalece. Caso contrário, os formatters, seus hooks (`useNumber`, `useDate`, `useList`…) e `useIntl` a resolvem nesta ordem:

1. **A locale do provider** (`IntlayerProvider`), para hooks e composables.
2. **A locale da requisição atual**, no servidor, quando uma integração do Intlayer a trata (`express-intlayer`, `fastify-intlayer`, `hono-intlayer`, `remix-intlayer`, `astro-intlayer`…).
3. **A locale armazenada no navegador** (cookie, `localStorage`, `sessionStorage`), a que o seu seletor de idioma salva.
4. **A `defaultLocale`** da sua configuração.

```ts
import { number, list } from "intlayer/format";

// Locale armazenada: fr
number(1234.5); // "1 234,5"
list(["pomme", "banane"]); // "pomme et banane"
```

Fora de um provider ou de uma integração de servidor, o servidor formata com a `defaultLocale` enquanto o navegador usa a locale armazenada, o que pode causar um erro de hidratação. Em páginas renderizadas no servidor, use um provider ou passe `locale` explicitamente.

- [Posso usar o Intlayer sem um provider global?](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/pt/use_without_provider.md)

## Formatters do React

### Início rápido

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
      <p>Preço: {currency(1234.5, { currency: "EUR" })}</p>
      <p>Desconto: {percentage(0.25)}</p>
    </div>
  );
};
```

### Hooks disponíveis

Todos os hooks usam a locale do `IntlayerProvider` (ou `IntlayerClientProvider` / `IntlayerServerProvider`).

| Hook                | Descrição                             | Exemplo de saída              |
| ------------------- | ------------------------------------- | ----------------------------- |
| `useNumber()`       | Formatar números com separadores      | `"123,456.789"`               |
| `useCurrency()`     | Formatar valores monetários           | `"€1,234.50"`                 |
| `usePercentage()`   | Formatar porcentagens                 | `"25%"`                       |
| `useDate()`         | Formatar datas e horas                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Formatar tempo relativo               | `"in 3 days"`                 |
| `useUnit()`         | Formatar valores com unidades         | `"5 km"`                      |
| `useCompact()`      | Formatar números em notação compacta  | `"1.2K"`                      |
| `useList()`         | Formatar arrays como listas           | `"apple, banana, and orange"` |
| `useIntl()`         | Obter o objeto `Intl` ligado à locale | Acesso completo à API `Intl`  |

### Exemplo completo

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

`useIntl` retorna um objeto `Intl` ligado à locale, para APIs como `DisplayNames`, `Collator` ou `PluralRules`. Em React server components, importe-o de `react-intlayer/server` ou `next-intlayer/server/format`.

```tsx
import { useIntl } from "react-intlayer/format";

const MyComponent = () => {
  const intl = useIntl(); // usa a locale do contexto

  // API Intl padrão, a locale é injetada quando é undefined
  const formatted = new intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(123.45);

  // Você ainda pode forçar uma locale
  const date = new intl.DateTimeFormat("fr-FR").format(new Date());

  // Acessar outros recursos do Intl
  const displayNames = new intl.DisplayNames(undefined, { type: "language" });
  const languageName = displayNames.of("fr"); // "French" (ou traduzido)

  return (
    <div>
      <p>{formatted}</p>
      <p>{date}</p>
      <p>{languageName}</p>
    </div>
  );
};
```

## Formatters do Vue

### Início rápido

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
    <p>Preço: {{ currency(1234.5, { currency: "EUR" }) }}</p>
    <p>Desconto: {{ percentage(0.25) }}</p>
  </div>
</template>
```

### Composables disponíveis

Todos os composables retornam computed refs que seguem a locale do `IntlayerProvider` injetado. Leia `.value` no `<script>`; o template faz o unwrap.

| Composable          | Descrição                             | Exemplo de saída              |
| ------------------- | ------------------------------------- | ----------------------------- |
| `useNumber()`       | Formatar números com separadores      | `"123,456.789"`               |
| `useCurrency()`     | Formatar valores monetários           | `"€1,234.50"`                 |
| `usePercentage()`   | Formatar porcentagens                 | `"25%"`                       |
| `useDate()`         | Formatar datas e horas                | `"Aug 2, 2025"`               |
| `useRelativeTime()` | Formatar tempo relativo               | `"in 3 days"`                 |
| `useUnit()`         | Formatar valores com unidades         | `"5 km"`                      |
| `useCompact()`      | Formatar números em notação compacta  | `"1.2K"`                      |
| `useList()`         | Formatar arrays como listas           | `"apple, banana, and orange"` |
| `useIntl()`         | Obter o objeto `Intl` ligado à locale | Acesso completo à API `Intl`  |

### Exemplo completo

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

`useIntl` retorna uma computed ref de um objeto `Intl` ligado à locale, quando você precisa de toda a API `Intl`.

```vue
<script setup>
import { useIntl } from "vue-intlayer/format";

const intl = useIntl(); // usa a locale do contexto

// API Intl padrão, a locale é injetada quando é undefined
const formatted = new intl.value.NumberFormat(undefined, {
  style: "currency",
  currency: "USD",
}).format(123.45);

// Você ainda pode forçar uma locale
const date = new intl.value.DateTimeFormat("fr-FR").format(new Date());

// Acessar outros recursos do Intl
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

Sem framework, importe os formatters de `intlayer/format`. A opção `locale` é opcional: veja [qual locale é usada](#qual-locale-e-usada?).

### Importação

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

### Funções de formatação

#### `number(value, options?)`

Formata um número com os separadores e decimais da locale.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
number(123456.789); // "123,456.789" (en-US)
number("1000000", { locale: "fr" }); // "1 000 000"
number(1234.5, { minimumFractionDigits: 2 }); // "1,234.50"
```

#### `percentage(value, options?)`

Formata um número como porcentagem. Valores maiores que 1 já são lidos como porcentagens (`25` e `0.25` resultam em `25%`).

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
percentage(0.25); // "25%"
percentage(25); // "25%"
percentage(0.237, { minimumFractionDigits: 1 }); // "23.7%"
```

#### `currency(value, options?)`

Formata um valor como moeda. O padrão é `USD`, com duas casas decimais.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Opções comuns: `currency`, `currencyDisplay` (`"symbol" | "code" | "name"`)

```ts
currency(1234.5, { currency: "EUR" }); // "€1,234.50"
currency("5000", { locale: "fr", currency: "CAD", currencyDisplay: "code" }); // "5 000,00 CAD"
```

#### `date(date, optionsOrPreset?)`

Formata uma data ou hora.

- **date**: `Date | string | number`
- **optionsOrPreset**: `Intl.DateTimeFormatOptions & { locale?: LocalesValues }` ou um preset: `"short" | "long" | "dateOnly" | "timeOnly" | "full"`

```ts
date(new Date(), "short"); // ex.: "08/02/25, 02:30 PM"
date("2025-08-02T14:30:00Z", { locale: "fr", month: "long", day: "numeric" }); // "2 août"
```

#### `relativeTime(from, to?, options?)`

Formata o tempo entre dois instantes. Passe primeiro o momento atual e depois o alvo.

- **from**: `Date | string | number`
- **to**: `Date | string | number` (padrão: `new Date()`)
- **options**: `{ locale?, unit?, numeric?, style? }`
  - `unit` é `"second"` por padrão.

```ts
const now = new Date();
const in3Days = new Date(now.getTime() + 3 * 864e5);
relativeTime(now, in3Days, { unit: "day" }); // "in 3 days"

const twoHoursAgo = new Date(now.getTime() - 2 * 3600e3);
relativeTime(now, twoHoursAgo, { unit: "hour", numeric: "auto" }); // "2 hours ago"
```

#### `units(value, options?)`

Formata um número com uma unidade.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`
  - Apenas `unit` (padrão `"day"`, ex. `"kilometer"`, `"byte"`), `unitDisplay` (`"short" | "narrow" | "long"`, padrão `"short"`) e `useGrouping` (padrão `false`) são aplicados.

```ts
units(5, { unit: "kilometer", unitDisplay: "long", locale: "en-US" }); // "5 kilometers"
units(1024, { unit: "byte", unitDisplay: "narrow" }); // "1024B"
```

#### `compact(value, options?)`

Formata um número em notação compacta.

- **value**: `number | string`
- **options**: `Intl.NumberFormatOptions & { locale?: LocalesValues }`

```ts
compact(1200); // "1.2K"
compact("1000000", { locale: "fr", compactDisplay: "long" }); // "1 million"
```

#### `list(values, options?)`

Formata um array como lista localizada.

- **values**: `(string | number)[]`
- **options**: `Intl.ListFormatOptions & { locale?: LocalesValues }`
  - Opções comuns: `type` (`"conjunction" | "disjunction" | "unit"`), `style` (`"long" | "short" | "narrow"`)

```ts
list(["apple", "banana", "orange"]); // "apple, banana, and orange"
list(["rouge", "vert", "bleu"], { locale: "fr", type: "disjunction" }); // "rouge, vert ou bleu"
list([1, 2, 3], { type: "unit" }); // "1, 2, 3"
```

## Intl em cache

O `Intl` de `intlayer/format` envolve o `Intl` global e guarda em cache as instâncias de formatters (`NumberFormat`, `DateTimeFormat`, `RelativeTimeFormat`, `ListFormat`, `DisplayNames`, `Collator`, `PluralRules`, `Segmenter`), que assim não são recriadas a cada chamada.

> Se o engine não tiver `Intl.DisplayNames`, `ListFormat` ou `Segmenter` (o Hermes do React Native, por exemplo), um fallback básico é usado e um aviso é exibido uma vez em desenvolvimento. Carregue um polyfill.

```ts
import { Intl } from "intlayer/format";

// Formatação de números
const numberFormat = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
});
numberFormat.format(1234.5); // "£1,234.50"

// Nomes de idiomas, regiões etc.
const displayNames = new Intl.DisplayNames("fr", { type: "language" });
displayNames.of("en"); // "anglais"

// Collation para ordenação
const collator = new Intl.Collator("fr", { sensitivity: "base" });
collator.compare("é", "e"); // 0 (igual)

// Regras de plural
const pluralRules = new Intl.PluralRules("fr");
pluralRules.select(1); // "one"
pluralRules.select(2); // "other"
```

### Outros recursos do Intl

#### `Intl.DisplayNames`

Nomes localizados de idiomas, regiões, moedas e escritas:

```ts
import { Intl } from "intlayer/format";

const languageNames = new Intl.DisplayNames("en", { type: "language" });
languageNames.of("fr"); // "French"

const regionNames = new Intl.DisplayNames("fr", { type: "region" });
regionNames.of("US"); // "États-Unis"
```

#### `Intl.Collator`

Comparação e ordenação de strings conforme a locale:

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

Formas plurais de cada locale:

```ts
import { Intl } from "intlayer/format";

const pluralRules = new Intl.PluralRules("ar");
pluralRules.select(0); // "zero"
pluralRules.select(1); // "one"
pluralRules.select(2); // "two"
pluralRules.select(3); // "few"
pluralRules.select(11); // "many"
```

## Utilitários de locale

### `getLocaleName(displayLocale, targetLocale?)`

Obtém o nome localizado de uma locale:

```ts
import { getLocaleName } from "intlayer";

getLocaleName("fr", "en"); // "French"
getLocaleName("en", "fr"); // "Anglais"
getLocaleName("de", "es"); // "Alemán"
```

### `getLocaleLang(locale?)`

Extrai o código de idioma de uma locale:

```ts
import { getLocaleLang } from "intlayer";

getLocaleLang("en-US"); // "en"
getLocaleLang("fr-CA"); // "fr"
getLocaleLang("de"); // "de"
```

### `getOgLocale(locale?)`

Converte um locale para o formato `og:locale`, `language_TERRITORY`:

```ts
import { getOgLocale } from "intlayer";

getOgLocale("en-GB"); // "en_GB"
getOgLocale("fr"); // "fr_FR"
```

### `getLocaleFromPath(inputUrl)`

Extrai a locale de uma URL ou pathname. Sem prefixo, o resultado depende do modo de routing: a locale padrão em `prefix-no-default`, `undefined` em `prefix-all`.

```ts
import { getLocaleFromPath } from "intlayer";

getLocaleFromPath("/en/dashboard"); // "en"
getLocaleFromPath("/fr/dashboard"); // "fr"
getLocaleFromPath("/dashboard"); // "en" (locale padrão)
getLocaleFromPath("https://example.com/fr/dashboard"); // "fr"
```

### `getPathWithoutLocale(inputUrl, locales?)`

Remove o segmento de locale de uma URL ou pathname:

```ts
import { getPathWithoutLocale } from "intlayer";

getPathWithoutLocale("/en/dashboard"); // "/dashboard"
getPathWithoutLocale("/fr/dashboard"); // "/dashboard"
getPathWithoutLocale("https://example.com/fr/dashboard"); // "https://example.com/dashboard"
```

### `getLocalizedUrl(url, currentLocale?, options?)`

Gera uma URL localizada. `options` aceita `locales`, `defaultLocale`, `mode` e as demais configurações de routing; cada uma usa por padrão a sua configuração.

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

Retorna a direção do texto de uma locale:

```ts
import { getHTMLTextDir } from "intlayer";

getHTMLTextDir("en-US"); // "ltr"
getHTMLTextDir("ar"); // "rtl"
getHTMLTextDir("he"); // "rtl"
```

## Utilitários de conteúdo

### `getContent(node, nodeProps, plugins?)`

Transforma um nó de conteúdo com os plugins que você passar. É exportado por `@intlayer/core/interpreter`, não por `intlayer`.

```ts
import { getContent, translationPlugin } from "@intlayer/core/interpreter";

const content = getContent(
  contentNode,
  { dictionaryKey: "common", keyPath: [] },
  [translationPlugin("fr")]
);
```

### `getTranslation(languageContent, locale, fallback?)`

Extrai o conteúdo de uma locale. `fallback` é a locale usada quando `locale` não tem conteúdo.

```ts
import { getTranslation } from "intlayer";

const content = getTranslation(
  { en: "Hello", fr: "Bonjour", de: "Hallo" },
  "fr",
  "en"
); // "Bonjour"
```

### `getIntlayer(dictionaryKey, locale?, plugins?)`

Recupera e transforma o conteúdo de um dicionário:

```ts
import { getIntlayer } from "intlayer";

const content = getIntlayer("common", "fr");
const nestedContent = getIntlayer("common", "fr", customPlugins);
```

## Notas

- Os helpers numéricos e de data também aceitam strings, convertidas internamente em números ou datas.
- Sem a opção `locale`, aplica-se a [ordem de resolução](#qual-locale-e-usada?); `defaultLocale` vem por último.
- Esses utilitários são wrappers leves: para formatação avançada, passe as opções padrão do `Intl`.

## Perguntas Frequentes

<FAQ>

<Question title="Como formatar uma data em um fuso horário específico com o Intlayer?">

Passe `timeZone` junto com as outras opções de `Intl.DateTimeFormat`. Uma string de preset como `"short"` não aceita opções extras, então use um objeto:

```ts
import { date } from "intlayer/format";

date("2025-08-02T14:30:00Z", {
  timeZone: "Asia/Tokyo",
  hour: "numeric",
  minute: "2-digit",
});
```

Definir o fuso explicitamente também mantém a saída do servidor e do navegador no mesmo horário.

</Question>

<Question title="Como mostrar 'ontem' ou 'há 3 dias' no idioma do usuário?">

Chame `relativeTime` com o momento atual primeiro, a data de destino em segundo e a unidade que quiser. Adicione `numeric: "auto"` para palavras como "ontem" em vez de "há 1 dia". A unidade não é escolhida automaticamente e o padrão é segundos.

```ts
const now = new Date();
const yesterday = new Date(now.getTime() - 864e5);

relativeTime(now, yesterday, { unit: "day", numeric: "auto" }); // "yesterday"
```

</Question>

<Question title="Por que percentage(1.5) retorna 1,5% em vez de 150%?">

`percentage` trata qualquer valor maior que 1 como já expresso em porcentagem, então `1.5` significa 1,5%. Passe `150` para exibir 150%. Valores iguais ou menores que 1 são lidos como proporções: `0.25` resulta em 25% e `1` em 100%.

</Question>

<Question title="O formatador de moeda do Intlayer converte entre moedas?">

Não. `currency` apenas formata o valor que você passa, com o símbolo, os separadores e a posição do locale. A opção `currency` (`USD` por padrão) rotula o valor, não o altera. Converta o preço com suas próprias taxas de câmbio antes e depois passe o resultado com o código de moeda correspondente.

</Question>

</FAQ>
