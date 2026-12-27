---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/vue-i18n: adaptador de compatibilidade para vue-i18n"
description: "Mantenha seu código vue-i18n e sirva-o com o Intlayer: instale @intlayer/vue-i18n, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - vue-i18n
  - vue
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `vueI18n()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/vue-i18n: adaptador de compatibilidade para vue-i18n

Se a sua aplicação usa `vue-i18n`, o adaptador de compatibilidade replica a sua API, para que possa passar para a Intlayer sem reescrever componentes nem hooks de tradução.

## O que fazer

Para começar, basta executar o comando de inicialização no seu projeto:

```bash
npx intlayer init --interactive
```

Isto cria o `intlayer.config.ts`. Depois, adicione o plugin Intlayer à configuração do Vite para redirecionar as importações de `vue-i18n`, e mantenha `createI18n()` e `app.use(i18n)`: registam `$t`, `<i18n-t>` e `v-t`.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import vue from "@vitejs/plugin-vue";
+ import vueI18n from "@intlayer/vue-i18n/plugin";

  export default defineConfig({
-   plugins: [vue()],
+   plugins: [vue(), vueI18n()],
  });
```

### Astro

Com Astro, use a integração de `astro-intlayer/compat`. Ela substitui o `intlayer()` e o plugin Vite, e os seus imports de `vue-i18n` continuam iguais:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import vue from "@astrojs/vue";
+ import { vueI18n } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [vue()],
+   integrations: [vue(), vueI18n()],
  });
```

## O que faz por baixo

O `vueI18n()` injeta um alias de módulo no seu bundler. Qualquer import de `vue-i18n` no seu codebase será redirecionado transparentemente para `@intlayer/vue-i18n`.

**Por baixo, o adapter manipula a sintaxe complexa do `vue-i18n` nativamente:**

- **Interpolação & Plurais:** Resolve interpolações `{name}` e de lista `{0}`. Plurais com pipe (`"car | cars"`) são convertidos em nós de enumeração/plural do Intlayer baseados em semântica posicional.
- **Formatos:** Funções como `d()` e `n()` envolvem `Intl` por baixo, honrando os `datetimeFormats` e `numberFormats` definidos nas suas opções.
- **Estado Global & Local:** `global.locale` é mapeado para um `WritableComputedRef` apoiado pelo cliente Intlayer, então a reatividade funciona exatamente como esperado (ex: `locale.value = 'fr'`).
- **Diretivas:** A diretiva `v-t` é registrada e funciona normalmente.

A sua aplicação é renderizada como antes, com o conteúdo dos seus dicionários Intlayer, melhor otimização do bundle e integração com o Studio. As chaves são verificadas por tipos quando importa `useI18n` de `@intlayer/vue-i18n` e passa um `namespace`.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter meus arquivos JSON de locale do vue-i18n com o Intlayer?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "vue-i18n"`, que analisa os placeholders `{name}` e os plurais com pipe. O Intlayer lê os arquivos no tempo de build e os observa em desenvolvimento.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "vue-i18n",
    content: ({ locale }) => `./src/locales/${locale}.json`,
  },
],
```

</Question>

<Question title="O que acontece com a opção `messages` do `createI18n()`?">

O adaptador ainda a lê como fallback de busca, então um app parcialmente migrado continua renderizando. Esses imports de JSON permanecem no seu bundle, então remova-os quando seus dicionários cobrirem as mesmas chaves. Setters em tempo de execução como `setLocaleMessage()` e `mergeLocaleMessage()` apenas registram um aviso, porque os dicionários são compilados no tempo de build.

</Question>

<Question title="A Legacy API (`$t`, `this.$i18n`) funciona com `@intlayer/vue-i18n`?">

Sim. `app.use(i18n)` registra `$t`, `$tc`, `$te`, `$tm`, `$rt`, `$d`, `$n` e `$i18n` no app, além dos componentes `<i18n-t>`, `<i18n-n>` e `<i18n-d>` e da diretiva `v-t`. Definir `this.$i18n.locale` muda o locale pelo cliente do Intlayer, então as duas APIs compartilham um único idioma ativo.

</Question>

</FAQ>
