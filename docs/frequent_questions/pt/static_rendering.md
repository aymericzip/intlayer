---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Renderização Estática vs Dinâmica com i18n no Next.js
description: "Por que os helpers do next-intl deixam dinâmicas as rotas i18n do Next.js e como manter suas páginas localizadas com renderização estática."
keywords:
  - estático
  - dinâmico
  - renderização
  - i18n
  - next.js
  - next-intl
  - intlayer
  - framework
  - middleware
  - configuração
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Renderização Estática vs Dinâmica com i18n no Next.js

## O problema com o **next-intl**

- **O que acontece?**
  Quando você usa `useTranslations`, `getTranslations` ou qualquer helper do next-intl _dentro de um Componente de Servidor_ em um app com rotas i18n (`/en/…`, `/fr/…`), o Next.js marca toda a rota como **dinâmica**. ([Next Intl][1])

- **Por quê?**
  next-intl busca a localidade atual a partir de um cabeçalho disponível apenas na requisição (`x-next-intl-locale`) via `headers()`. Como `headers()` é uma **API dinâmica**, qualquer componente que a utilize perde a otimização estática. ([Next Intl][1], [Next.js][2])

- **Solução oficial (boilerplate)**
  1. Exporte `generateStaticParams` com todas as localidades suportadas.
  2. Chame `setRequestLocale(locale)` em **todos** os layouts/páginas _antes_ de chamar `useTranslations`. ([Next Intl][1])
     Isso remove a dependência do cabeçalho, mas agora você tem código extra para manter.

## Como o **intlayer** evita o problema

**Escolhas de design**

1. **Apenas parâmetro de rota** – A localidade vem do segmento de URL `[locale]` que o Next.js já passa para cada página.
2. **Pacotes em tempo de compilação** – As traduções são importadas como módulos ES regulares, portanto são otimizadas (tree-shaken) e incorporadas no momento da compilação.
3. **Sem APIs dinâmicas** – `useIntlayer()` lê do contexto React, não de `headers()` ou `cookies()`.
4. **Pouca configuração extra** – Com suas páginas em `app/[locale]/`, adicione `export { generateStaticParams } from "next-intlayer";` para que o Next.js pré-renderize um arquivo HTML por localidade.

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
