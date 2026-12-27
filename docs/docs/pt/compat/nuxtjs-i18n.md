---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/nuxtjs-i18n: adaptador de compatibilidade para @nuxtjs/i18n"
description: "Mantenha seu código @nuxtjs/i18n e sirva-o com o Intlayer: instale @intlayer/nuxtjs-i18n, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - nuxtjs-i18n
  - nuxt
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - nuxtjs-i18n
history:
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/nuxtjs-i18n: adaptador de compatibilidade para @nuxtjs/i18n

`@intlayer/nuxtjs-i18n` é um módulo Nuxt que substitui o `@nuxtjs/i18n` para passar a sua aplicação para a Intlayer.

## O que fazer

Para inicializar o projeto, execute:

```bash
npx intlayer init --interactive
```

Isto cria o `intlayer.config.ts`. Depois, substitua `@nuxtjs/i18n` por `@intlayer/nuxtjs-i18n` no array `modules` do `nuxt.config.ts`.

```diff fileName="nuxt.config.ts"
  export default defineNuxtConfig({
-   modules: ["@nuxtjs/i18n"],
+   modules: ["@intlayer/nuxtjs-i18n"],
  });
```

## O que faz internamente

`@nuxtjs/i18n` envolve `vue-i18n` enquanto fornece composables de roteamento específicos do Nuxt (`useLocalePath`, `useSwitchLocalePath`, `<NuxtLinkLocale>`).

- **Translations:** O composer do `@intlayer/vue-i18n` trata delas (formatos `vue-i18n`, plurais com pipe, reatividade). O módulo auto-importa `useI18n()` e cria um alias para `#i18n`, mas não para `vue-i18n`: renomeie essas importações para `@intlayer/vue-i18n`.
- **Routing:** Espelha os composables de roteamento usando os helpers de URL localizadas do Intlayer.
- **Configuration:** Os locales, o locale padrão e o roteamento vêm do `intlayer.config.ts`; uma chave `i18n` que reste no `nuxt.config.ts` é ignorada.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Perguntas Frequentes

<FAQ>

<Question title="Como as strategies do `@nuxtjs/i18n` correspondem aos modos de roteamento do Intlayer?">

Defina `routing.mode` em `intlayer.config.ts` no lugar de `strategy`:

| `strategy`              | `routing.mode`      |
| ----------------------- | ------------------- |
| `prefix`                | `prefix-all`        |
| `prefix_except_default` | `prefix-no-default` |
| `no_prefix`             | `no-prefix`         |

O Intlayer também oferece um modo `search-params`, que o adaptador informa como `no_prefix`.

</Question>

<Question title="O `defineI18nRoute` ainda funciona para caminhos de página localizados?">

A chamada compila, mas não faz nada, então as páginas existentes não quebram. Declare os caminhos localizados na opção `routing.rewrite` de `intlayer.config.ts`, descrita em [reescritas de URL personalizadas](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/custom_url_rewrites.md). `useSetI18nParams()` também não faz nada, e catálogos de mensagens definidos em `i18n.config.ts` nunca são carregados.

</Question>

<Question title="Posso manter meus arquivos `locales/*.json` no Nuxt com o Intlayer?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "vue-i18n"` e um caminho como `./locales/${locale}.json`. O Intlayer compila os arquivos em dicionários no tempo de build e os observa em desenvolvimento. As entradas de lazy loading na chave `i18n` de `nuxt.config.ts` deixam de ser lidas, então a regra as substitui.

</Question>

</FAQ>
