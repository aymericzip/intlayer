---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueI18nVitePlugin from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

## O que faz por baixo

O `vueI18nVitePlugin` injeta um alias de módulo no seu bundler. Qualquer import de `vue-i18n` no seu codebase será redirecionado transparentemente para `@intlayer/vue-i18n`.

**Por baixo, o adapter manipula a sintaxe complexa do `vue-i18n` nativamente:**

- **Interpolação & Plurais:** Resolve interpolações `{name}` e de lista `{0}`. Plurais com pipe (`"car | cars"`) são convertidos em nós de enumeração/plural do Intlayer baseados em semântica posicional.
- **Formatos:** Funções como `d()` e `n()` envolvem `Intl` por baixo, honrando os `datetimeFormats` e `numberFormats` definidos nas suas opções.
- **Estado Global & Local:** `global.locale` é mapeado para um `WritableComputedRef` apoiado pelo cliente Intlayer, então a reatividade funciona exatamente como esperado (ex: `locale.value = 'fr'`).
- **Diretivas:** A diretiva `v-t` é registrada e funciona normalmente.

A sua aplicação é renderizada como antes, com o conteúdo dos seus dicionários Intlayer, melhor otimização do bundle e integração com o Studio. As chaves são verificadas por tipos quando importa `useI18n` de `@intlayer/vue-i18n` e passa um `namespace`.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
