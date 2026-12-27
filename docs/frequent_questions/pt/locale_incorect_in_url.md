---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Locale Incorreto Recuperado da URL
description: "Corrija um locale errado lido da URL no Next.js, como «about» em vez de «en», usando a estrutura de pastas [locale] que o Intlayer espera."
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuração
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# Locale Incorreto Recuperado da URL

## Descrição do Problema

Ao tentar acessar o parâmetro locale da URL, você pode encontrar um problema onde o valor do locale está incorreto:

```js
const { locale } = await params;
console.log(locale); // retorna "about" ao invés do locale esperado
```

## Solução

### 1. Verifique a Estrutura dos Arquivos

Certifique-se de que o caminho do roteador da sua aplicação Next.js segue esta estrutura:

```bash
src/app/[locale]/about/page.tsx
```

### 2. Verifique a Configuração do Middleware

O problema geralmente ocorre quando o middleware não está presente ou não é acionado. O arquivo do middleware deve estar localizado em:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

No modo padrão `prefix-no-default`, este middleware reescreve as rotas sem prefixo. Por exemplo, ele reescreve internamente `/about` para `/en/about`.

### 3. Padrões de URL Baseados na Configuração

#### Configuração Padrão (`routing.mode: 'prefix-no-default'`)

- Inglês: `/about`
- Francês: `/fr/about`
- Espanhol: `/es/about`

#### Com `routing.mode: 'prefix-all'`

- Inglês: `/en/about`
- Francês: `/fr/about`
- Espanhol: `/es/about`

#### Com `routing.mode: 'no-prefix'`

- Inglês: `/about`
- Francês: `/about`
- Espanhol: `/about`

Para mais detalhes sobre essas opções de configuração, consulte a [Documentação de Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md).
