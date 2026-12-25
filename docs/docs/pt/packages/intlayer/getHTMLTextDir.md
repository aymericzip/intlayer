---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentação da Função getHTMLTextDir | intlayer
description: "Use getHTMLTextDir para obter a direção do texto de um locale (ltr, rtl ou auto) e definir o atributo dir do seu HTML."
keywords:
  - getHTMLTextDir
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
  - getHTMLTextDir
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação: Função `getHTMLTextDir` em `intlayer`

## Descrição

A função `getHTMLTextDir` determina a direção do texto (`ltr`, `rtl` ou `auto`) com base na localidade fornecida. Ela foi projetada para ajudar desenvolvedores a definir o atributo `dir` no HTML para uma renderização correta do texto.

## Parâmetros

- `locale?: Locales`
  - **Descrição**: A string da localidade (ex.: `Locales.ENGLISH`, `Locales.ARABIC`) usada para determinar a direção do texto.
  - **Tipo**: `Locales` (opcional)

## Retorno

- **Tipo**: `Dir` (`'ltr' | 'rtl' | 'auto'`)
- **Descrição**: A direção do texto correspondente à localidade:
  - `'ltr'` para idiomas da esquerda para a direita.
  - `'rtl'` para idiomas da direita para a esquerda.
  - `'auto'` se a localidade não for reconhecida.

## Exemplo de Uso

### Determinando a Direção do Texto

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getHTMLTextDir, Locales } from "intlayer";

getHTMLTextDir(Locales.ENGLISH); // Saída: "ltr"
getHTMLTextDir(Locales.FRENCH); // Saída: "ltr"
getHTMLTextDir(Locales.ARABIC); // Saída: "rtl"
```

## Casos Especiais

- **Nenhuma Localidade Fornecida:**
  - A função retorna `'auto'` quando `locale` é `undefined`.

- **Localidade Não Reconhecida:**
  - Para localidades não reconhecidas, a função retorna `'auto'`.

## Uso em Componentes:

A função `getHTMLTextDir` pode ser usada para definir dinamicamente o atributo `dir` em um documento HTML para a renderização correta do texto com base na localidade.

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import type { FC, PropsWithChildren } from "react";
import { getHTMLTextDir, type Locales } from "intlayer";

export const HTMLLayout: FC<PropsWithChildren<{ locale: Locales }>> = ({
  children,
  locale,
}) => (
  <html dir={getHTMLTextDir(locale)} lang={locale}>
    <body>{children}</body>
  </html>
);
```

No exemplo acima, o atributo `dir` é definido dinamicamente com base na localidade.
