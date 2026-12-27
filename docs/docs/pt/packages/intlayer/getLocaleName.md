---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentação da Função getLocaleName | intlayer
description: "Use getLocaleName para obter o nome de um locale em outro idioma, por exemplo «French» ou «Français», para um seletor de idioma."
keywords:
  - getLocaleName
  - tradução
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "O nome sempre começa com letra maiúscula para que o servidor e o navegador exibam o mesmo texto"
  - version: 7.5.0
    date: 2025-12-18
    changes: "Adicionar polyfills para React Native e ambientes mais antigos"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação: Função `getLocaleName` em `intlayer`

## Descrição

A função `getLocaleName` retorna o nome de um locale (`displayLocale`) escrito no idioma de `targetLocale`. Sem `targetLocale`, o nome é escrito no idioma do próprio `displayLocale`.

## Parâmetros

- `displayLocale: Locales`
  - **Descrição**: O locale cujo nome você quer.
  - **Tipo**: Enum ou string representando locales válidos.

- `targetLocale?: Locales`
  - **Descrição**: O locale em cujo idioma o nome é escrito.
  - **Tipo**: Opcional. Enum ou string representando locales válidos.

## Retorno

- **Tipo**: `string`
- **Descrição**: O nome de `displayLocale` escrito no idioma de `targetLocale`, ou no próprio idioma se `targetLocale` não for fornecido. Retorna `"Unknown locale"` apenas se o motor não retornar nenhum nome.

## Exemplo de Uso

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Saída: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Saída: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // Saída: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Saída: "English"

getLocaleName(Locales.FRENCH); // Saída: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Saída: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // Saída: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Saída: "French"

getLocaleName(Locales.CHINESE); // Saída: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Saída: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // Saída: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Saída: "Chinese"

getLocaleName("unknown-locale"); // Saída: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## Casos Especiais

- **Nenhum `targetLocale` fornecido:**
  - A função retorna por padrão o próprio nome do `displayLocale`.
- **Maiúsculas:**
  - O nome sempre começa com letra maiúscula (`"Русский"`, `"Español"`), seguindo as regras de capitalização do locale em que está escrito. Os motores JavaScript divergem aqui: o V8 (Node.js, Chrome) retorna `"русский"`, enquanto o JavaScriptCore (Bun, Safari) retorna `"Русский"`. Um servidor e um navegador com motores diferentes exibiriam textos diferentes e causariam um erro de hidratação.
- **Traduções ausentes:**
  - Os nomes vêm dos dados `Intl.DisplayNames` do motor. Quando ele não tem nome para um código, devolve o próprio código.

## Polyfills para React Native e ambientes mais antigos

A função `getLocaleName` depende da API `Intl.DisplayNames`, que não está disponível no React Native ou em ambientes JavaScript mais antigos. Se você estiver usando `getLocaleName` nesses ambientes, precisa adicionar polyfills.

Importe os polyfills no início da sua aplicação, idealmente no seu arquivo de entrada (por exemplo, `index.js`, `App.tsx` ou `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Para mais detalhes, consulte a [documentação de polyfills do FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
