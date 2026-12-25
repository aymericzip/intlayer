---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrar do Lingui para Intlayer"
description: "Aprenda como migrar sua aplicação do Lingui para Intlayer usando o adaptador de compatibilidade."
keywords:
  - lingui
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrar do Lingui para Intlayer

Ao passar do Lingui para o Intlayer, você mantém seu fluxo de trabalho com macros: as macros continuam e a compilação JSON do Intlayer fornece as mensagens.

## O que fazer

Para começar, inicialize o Intlayer no seu projeto:

```bash
npx intlayer init --interactive
```

Isso cria seu `intlayer.config.ts`. Mantenha `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` no seu build, executando _antes_ do compilador Intlayer. Em seguida, adicione `lingui()` de `@intlayer/lingui/plugin` à sua configuração do Vite: ele cria os aliases de `@lingui/core` e `@lingui/react` para `@intlayer/lingui`.

## O que acontece nos bastidores

Lingui utiliza macros (como `` t`Hello ${name}` `` e `<Trans>`) que são compiladas em chamadas de tempo de execução como `i18n._(id, values)`.

Nos bastidores:

- **Macros:** Elas compilam como antes, então seu código-fonte não muda.
- **Tradução em tempo de execução:** O `i18n._()` com alias lê os dicionários do Intlayer, gerados a partir dos seus catálogos por uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md). Use ids de mensagem explícitos: ids gerados a partir do texto de origem não são resolvidos nos catálogos.
- **Capacidades ICU:** O parser ICU do Intlayer trata plural, select e as demais variantes ICU, com o mesmo resultado renderizado.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_lingui_to_intlayer.md).
