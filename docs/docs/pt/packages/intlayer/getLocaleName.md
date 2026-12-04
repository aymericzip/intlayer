---
createdAt: 2024-08-11
updatedAt: 2026-12-01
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

A função `getLocaleName` retorna o nome localizado de um determinado locale (`targetLocale`) no locale de exibição (`displayLocale`). Se nenhum `targetLocale` for fornecido, ela retorna o nome do `displayLocale` em seu próprio idioma.

## Parâmetros

- `displayLocale: Locales`
  - **Descrição**: O locale no qual o nome do locale alvo será exibido.
  - **Tipo**: Enum ou string representando locales válidos.

- `targetLocale?: Locales`
  - **Descrição**: O locale cujo nome deve ser localizado.
  - **Tipo**: Opcional. Enum ou string representando locales válidos.

## Retorno

- **Tipo**: `string`
- **Descrição**: O nome localizado do `targetLocale` no `displayLocale`, ou o próprio nome do `displayLocale` se `targetLocale` não for fornecido. Se nenhuma tradução for encontrada, retorna `"Unknown locale"`.

## Exemplo de Uso

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Saída: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Saída: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Saída: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Saída: "English"

getLocaleName(Locales.FRENCH); // Saída: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Saída: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Saída: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Saída: "French"

getLocaleName(Locales.CHINESE); // Saída: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Saída: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Saída: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Saída: "Chinese"

getLocaleName("unknown-locale"); // Saída: "Unknown locale"
```

## Casos Especiais

- **Nenhum `targetLocale` fornecido:**
  - A função retorna por padrão o próprio nome do `displayLocale`.
- **Maiúsculas:**
  - O nome sempre começa com letra maiúscula (`"Русский"`, `"Español"`), seguindo as regras de capitalização do locale em que está escrito. Os motores JavaScript divergem aqui: o V8 (Node.js, Chrome) retorna `"русский"`, enquanto o JavaScriptCore (Bun, Safari) retorna `"Русский"`. Um servidor e um navegador com motores diferentes exibiriam textos diferentes e causariam um erro de hidratação.
- **Traduções ausentes:**
  - Se `localeNameTranslations` não contiver uma entrada para o `targetLocale` ou para o `displayLocale` específico, a função recorre ao `ownLocalesName` ou retorna `"Unknown locale"`.

## Polyfills para React Native e ambientes mais antigos

A função `getLocaleName` depende da API `Intl.DisplayNames`, que não está disponível no React Native ou em ambientes JavaScript mais antigos. Se você estiver usando `getLocaleName` nesses ambientes, precisa adicionar polyfills.

Importe os polyfills no início da sua aplicação, idealmente no seu arquivo de entrada (por exemplo, `index.js`, `App.tsx` ou `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Para mais detalhes, consulte a [documentação de polyfills do FormatJS](https://formatjs.io/docs/polyfills/intl-displaynames/).
