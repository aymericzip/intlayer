---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Migrar de Svelte I18n para Intlayer"
description: "Aprenda como migrar sua aplicação Svelte de svelte-i18n para Intlayer usando o adaptador de compatibilidade."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inicializar histórico"
author: aymericzip
---

# Migrar de Svelte I18n para Intlayer

Mover sua aplicação Svelte de `svelte-i18n` para Intlayer leva apenas um momento usando o adaptador de compatibilidade.

## O que fazer

Execute o comando init no seu projeto:

```bash
npx intlayer init --interactive
```

Isso gera o `intlayer.config.ts`. Em seguida, adicione `svelteI18nVitePlugin()` de `@intlayer/svelte-i18n/plugin` aos seus plugins do SvelteKit / Vite: ele cria o alias de `svelte-i18n` para `@intlayer/svelte-i18n`. Na regra de conteúdo, defina `format: "icu"`: o `init` atualmente escreve `i18next`, que imprime `{name}` como texto simples.

## O que acontece nos bastidores

O svelte-i18n é baseado em stores (`$_`, `$t`, `$format`, etc.) e em ICU MessageFormat.

Nos bastidores:

- **Stores:** O `@intlayer/svelte-i18n` os reimplementa. `$_` é um store derivado da locale atual que retorna um resolver do Intlayer.
- **Keys:** Em uma chave plana como `$_('home.title')`, o primeiro segmento nomeia o dicionário do Intlayer.
- **ICU Syntax:** O resolver ICU compartilhado a analisa, como o `intl-messageformat`.
- **Formatters:** `$date`, `$time` e `$number` usam instâncias em cache de `Intl.DateTimeFormat` / `Intl.NumberFormat` e respeitam seus formatos nomeados.
- **Babel/SWC Analysis:** O analisador do Intlayer lê as chamadas aos stores (`$_`) nos seus arquivos `.svelte` no momento do build para saber quais dicionários e campos você usa.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_svelte-i18n_to_intlayer.md).
