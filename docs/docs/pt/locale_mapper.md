---
createdAt: 2025-07-27
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "Transforme dados de locale com localeMap, localeFlatMap e localeRecord para gerar rotas, parâmetros estáticos e objetos por locale."
keywords:
  - Mapeador de Locale
  - Começar
  - Intlayer
  - Aplicação
  - Pacotes
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Adiciona documentação do locale mapper"
author: aymericzip
---

# Mapeador de Locale

O Mapeador de Locale gera dados para cada um dos seus locales com três funções: `localeMap`, `localeFlatMap` e `localeRecord`.

## Como o Mapeador de Locale Funciona

O Mapeador de Locale opera sobre um objeto `LocaleData` que contém todas as informações necessárias sobre um locale:

```typescript
type LocaleData = {
  locale: LocalesValues; // Código do locale atual (ex.: 'en', 'fr')
  defaultLocale: LocalesValues; // Código do locale padrão
  isDefault: boolean; // Indica se este é o locale padrão
  locales: LocalesValues[]; // Array de todos os locales disponíveis
  urlPrefix: string; // Prefixo de URL para este locale (ex.: '/fr' ou '')
};
```

As funções do mapeador geram automaticamente esses dados para cada locale na sua configuração, levando em consideração:

- Sua lista de locales configurados
- A configuração do locale padrão
- Se o locale padrão deve ser prefixado nas URLs

## Funções Principais

### `localeMap`

Transforma cada locale em um único objeto usando uma função mapeadora.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Exemplo: Criando objetos de rotas**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Resultado:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

Similar to `localeMap`, but the mapper function returns an array of objects that gets flattened into a single array.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Exemplo: Criando múltiplas rotas por localidade**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Resultado:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Cria um objeto record onde cada localidade é uma chave que mapeia para um valor transformado pela função mapper.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Exemplo: Carregando arquivos de tradução**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Resultado:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Configurando o Locale Mapper

O Locale Mapper usa automaticamente a configuração do seu Intlayer, mas você pode sobrescrever os padrões passando parâmetros:

### Usando Configuração Padrão

```typescript
import { localeMap } from "intlayer";

// Usa a configuração do intlayer.config.ts
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Sobrescrevendo a Configuração

```typescript
import { localeMap } from "intlayer";

// Sobrescreve os locais e o local padrão
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  //  ["en", "fr", "de"], // Locais personalizados
  "en", // Local padrão personalizado
  "prefix-all" // Modo de roteamento: prefixar todos os locales, incluindo o padrão
);
```

## Exemplos Avançados de Uso

### Criando Menus de Navegação

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Gerando Dados para Sitemap

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Carregamento Dinâmico de Traduções

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Integração com Configuração

O Locale Mapper lê a sua configuração Intlayer:

- **Locales**: Usa automaticamente `configuration.internationalization.locales`
- **Local Padrão**: Usa `configuration.internationalization.defaultLocale`
- **Prefixo de URL**: Respeita `configuration.routing.mode`

## Perguntas Frequentes

<FAQ>

<Question title="Como gerar static params para todos os locales no Next.js App Router?">

Reexporte a função pronta de `next-intlayer` no seu layout ou página `[locale]`:

```ts
export { generateStaticParams } from "next-intlayer";
```

Ela retorna um objeto `{ locale }` por locale configurado. Use `localeMap(({ locale }) => ({ locale }))` de `intlayer` quando precisar filtrar a lista ou combiná-la com outros parâmetros de rota.

</Question>

<Question title="Como listar todos os idiomas do meu app com seus nomes nativos?">

Combine `localeMap` com `getLocaleName`, que retorna o nome de um locale escrito no próprio idioma quando você passa um único argumento:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Devo usar localeFlatMap ou generateSitemap para um sitemap multilíngue?">

Use `generateSitemap` de `intlayer` para um sitemap XML. Ele recebe seus caminhos canônicos e um `siteUrl` e grava as alternativas `hreflang` e a entrada `x-default`, seguindo seu modo de roteamento, reescritas e domínios. `localeFlatMap` serve para estruturas personalizadas, como uma tabela de rotas ou um objeto de sitemap no formato do seu framework. Consulte o [guia do Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md).

</Question>

<Question title="Por que o urlPrefix está vazio no meu locale padrão?">

O modo de roteamento padrão, `prefix-no-default`, serve o locale padrão sem prefixo, então o `urlPrefix` dele é `''`. Defina `routing.mode` como `prefix-all`, ou passe-o como quarto argumento da função mapeadora, para obter `/en`. Nos modos `no-prefix` e `search-params`, o `urlPrefix` é vazio para todos os locales.

</Question>

</FAQ>
