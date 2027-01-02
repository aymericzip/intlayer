---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: Documentação da Função getOgLocale | intlayer
description: "Use getOgLocale para converter um locale como en-GB ou fr no formato og:locale exigido pelo Open Graph: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação: Função `getOgLocale` em `intlayer`

## Descrição

A função `getOgLocale` converte um locale no valor da meta tag `og:locale`. O Open Graph exige o formato `language_TERRITORY`: `en_GB` é válido, `en-GB` e `en` não são.

Quando o locale não tem país, a função adiciona o país mais provável do idioma.

## Parâmetros

- `locale?: LocalesValues`
  - **Descrição**: O locale a converter (por exemplo, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Tipo**: `LocalesValues` (opcional)

## Retorno

- **Tipo**: `string`
- **Descrição**: O locale Open Graph. Se o locale estiver ausente ou for inválido, retorna `en_US`, o valor padrão do Open Graph.

## Exemplo de Uso

### Converter locales

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Adicionar os locales alternativos

`og:locale:alternate` lista os outros idiomas da página, no mesmo formato:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Metadata do Next.js

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Casos Especiais

- **Idiomas falados em vários países:**
  - Um idioma sem país recebe um único país: `pt` retorna `pt_BR` e `zh` retorna `zh_CN`. Para indicar outro país, passe o locale completo, como `pt-PT`.

- **Códigos específicos do Open Graph:**
  - `ar` retorna `ar_AR` e `es-419` retorna `es_LA`.

- **Locales com um sistema de escrita:**
  - O sistema de escrita é removido do resultado: `zh-Hant` retorna `zh_TW`.
