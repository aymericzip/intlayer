---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Adicionada a configuração do Astro"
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

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

### Astro

Com Astro, use a integração de `astro-intlayer/compat`. Ela substitui o `intlayer()` e o plugin Vite, e os seus imports de `@lingui/*` continuam iguais:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
  import babel from "@rolldown/plugin-babel";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), lingui()],
    vite: {
      // Compiles the Lingui macros
-     plugins: [lingui(), babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
+     plugins: [babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] })],
    },
  });
```

## O que acontece nos bastidores

Lingui utiliza macros (como `` t`Hello ${name}` `` e `<Trans>`) que são compiladas em chamadas de tempo de execução como `i18n._(id, values)`.

Nos bastidores:

- **Macros:** Elas compilam como antes, então seu código-fonte não muda.
- **Tradução em tempo de execução:** O `i18n._()` com alias lê os dicionários do Intlayer, gerados a partir dos seus catálogos por uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md). Use ids de mensagem explícitos: ids gerados a partir do texto de origem não são resolvidos nos catálogos.
- **Capacidades ICU:** O parser ICU do Intlayer trata plural, select e as demais variantes ICU, com o mesmo resultado renderizado.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_lingui_to_intlayer.md).

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter meus catálogos `.po` do Lingui com o Intlayer?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "lingui"`. Um arquivo como `locales/en/messages.po` vira o dicionário `messages`, e catálogos JSON do `@lingui/format-json` funcionam com a mesma regra.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "lingui",
    content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
  },
],
```

</Question>

<Question title="`i18n.load()` ainda funciona depois de trocar para `@intlayer/lingui`?">

Sim, como fallback. As mensagens passadas para `i18n.load()` ou `loadAndActivate()` são usadas quando um id não existe nos dicionários compilados, que têm precedência. Esses catálogos continuam no seu bundle e o adaptador registra um aviso em desenvolvimento, então remova os imports quando a sua regra de conteúdo os cobrir.

</Question>

<Question title="Por que meu app mostra a mensagem de origem em vez da tradução?">

O id não foi encontrado, então o adaptador recorre ao `message` escrito no seu código e depois ao id. A causa usual é um id gerado a partir do texto de origem. Dê a cada mensagem um id explícito que corresponda ao seu catálogo, como `t({ id: "hero.title", message: "Welcome" })` ou `<Trans id="hero.title">`.

</Question>

</FAQ>
