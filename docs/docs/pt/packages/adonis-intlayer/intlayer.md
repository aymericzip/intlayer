---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: Documentação do Middleware intlayer para AdonisJS | adonis-intlayer
description: "O middleware intlayer para AdonisJS detecta o locale do usuário e expõe as funções de tradução pelo contexto da requisição."
keywords:
  - intlayer
  - adonisjs
  - middleware
  - Intlayer
  - Internacionalização
  - Documentação
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "Documentação inicial"
author: aymericzip
---

# Documentação do Middleware intlayer para AdonisJS

O middleware `intlayer` para AdonisJS detecta o locale do usuário e fornece funções de tradução por meio do contexto da solicitação. Ele também permite o uso de funções de tradução globais dentro do fluxo da solicitação.

## Uso

```ts fileName="start/kernel.ts"
router.use([() => import("adonis-intlayer/middleware")]);
```

```ts fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t } from "adonis-intlayer";

router.get("/", async () => {
  return t({
    en: "Hello",
    fr: "Bonjour",
  });
});
```

## Descrição

O middleware realiza as seguintes tarefas:

1. **Detecção de Locale**: Ele analisa a solicitação (cabeçalhos, cookies, etc.) para determinar o locale de preferência do usuário.
2. **Configuração de Contexto**: Ele preenche o contexto da solicitação com informações de locale.

> Nota: O middleware lê os cookies através de `ctx.request.cookie()` e `ctx.request.plainCookie()`, pelo que não é necessário nenhum pacote adicional.
