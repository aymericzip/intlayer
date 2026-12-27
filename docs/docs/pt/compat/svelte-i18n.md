---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `svelteI18n()`"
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

Isso gera o `intlayer.config.ts`. Em seguida, adicione `svelteI18n()` de `@intlayer/svelte-i18n/plugin` aos seus plugins do SvelteKit / Vite: ele cria o alias de `svelte-i18n` para `@intlayer/svelte-i18n`. Na regra de conteúdo, defina `format: "icu"`: o `init` atualmente escreve `i18next`, que imprime `{name}` como texto simples.

```diff fileName="vite.config.ts"
  import { sveltekit } from "@sveltejs/kit/vite";
  import { defineConfig } from "vite";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [sveltekit()],
+   plugins: [sveltekit(), svelteI18n()],
  });
```

### Astro

Com Astro, use a integração de `astro-intlayer/compat`. Ela substitui o `intlayer()` e o plugin Vite, e os seus imports de `svelte-i18n` continuam iguais:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import svelte from "@astrojs/svelte";
+ import { svelteI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [svelte()],
+   integrations: [svelte(), svelteI18n()],
  });
```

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

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter meus arquivos JSON do svelte-i18n com o Intlayer?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "icu"`, já que o svelte-i18n usa ICU MessageFormat. O Intlayer lê os arquivos no tempo de build. Com um arquivo por namespace, `$_('home.title')` lê `title` de `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="`addMessages`, `register` e `waitLocale` ainda funcionam com o Intlayer?">

Sim, para mensagens que você mantém fora do Intlayer, como catálogos buscados em tempo de execução. `addMessages()` compila a sintaxe ICU deles, `register()` os carrega de forma assíncrona e `waitLocale()` resolve quando os loaders terminam. Os dicionários do Intlayer não precisam de nenhuma dessas chamadas, e `$isLoading` é sempre `false`.

</Question>

<Question title="O que o `$_` mostra quando falta uma tradução?">

Ele segue a ordem do svelte-i18n: o locale solicitado, depois o `fallbackLocale` passado para `init()`, depois seu callback `handleMissingMessage`, depois o valor `default` da chamada e, por fim, o próprio id. Ver `home.title` na tela geralmente significa que nenhum dicionário `home` tem um campo `title`.

</Question>

</FAQ>
