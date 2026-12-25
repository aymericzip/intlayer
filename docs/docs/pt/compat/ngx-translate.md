---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrar do NGX-Translate para Intlayer"
description: "Aprenda como migrar sua aplicação Angular do ngx-translate para Intlayer usando o adaptador de compatibilidade."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrar de NGX-Translate para Intlayer

O adaptador de compatibilidade leva sua aplicação Angular do `ngx-translate` para o Intlayer sem reescrever seus templates.

## O que fazer

Comece executando:

```bash
npx intlayer init --interactive
```

Isso cria o `intlayer.config.ts`. Em seguida, crie o alias de `@ngx-translate/core` para `@intlayer/ngx-translate` com `ngxTranslateVitePlugin` de `@intlayer/ngx-translate/plugin` (Vite, Analog) ou com `@intlayer/ngx-translate/esbuild` (Angular CLI). Substitua `TranslateModule.forRoot()` por `provideTranslateService()`: o adaptador não tem `TranslateModule`.

## O que faz por trás dos bastidores

`ngx-translate` uses `TranslateService` (`instant`, `get`, `stream`) alongside the `{{ 'KEY' | translate:params }}` pipe and the `[translate]` directive.

Por trás dos bastidores:

- **Services:** `TranslateService` encapsula `getIntlayer` e um observable de locale, com os mesmos métodos.
- **Pipes & Directives:** Reescritos para ler os dicionários do Intlayer.
- **Loaders:** O Intlayer compila seus dicionários no momento do build (ou os carrega com imports dinâmicos), então você não precisa de nenhum loader HTTP: remova a opção `loader` e o `TranslateHttpLoader`. Um loader que você mantiver continua sendo executado, e suas traduções têm precedência sobre os dicionários.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_ngx-translate_to_intlayer.md).
