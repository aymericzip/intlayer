---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrar de React Intl para Intlayer"
description: "Aprenda como migrar sua aplicação React de react-intl para Intlayer usando o adaptador de compatibilidade."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `reactIntl()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migrar do React Intl para Intlayer

O adaptador de compatibilidade trata o ICU MessageFormat e todos os componentes `Formatted*` do `react-intl` (FormatJS), para que possa passar a sua aplicação React para a Intlayer.

## O que fazer

Comece executando o comando de inicialização em seu projeto:

```bash
npx intlayer init --interactive
```

Com o Vite, adicione `reactIntl()`: redireciona `react-intl` para `@intlayer/react-intl` no build. Com outro bundler, por exemplo com Next.js, renomeie você as importações e adicione o plugin Intlayer do seu bundler (`withIntlayer` de `next-intlayer/server`).

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

### Astro

Com Astro, use a integração de `astro-intlayer/compat`. Ela substitui o `intlayer()` e o plugin Vite, e os seus imports de `react-intl` continuam iguais:

```diff fileName="astro.config.mjs"
  import { defineConfig } from "astro/config";
  import react from "@astrojs/react";
+ import { reactIntl } from "astro-intlayer/compat";

  export default defineConfig({
-   integrations: [react()],
+   integrations: [react(), reactIntl()],
  });
```

## O que faz sob o capô

Mantém o seu `IntlProvider`, sem a prop `messages`: o build extrai as chaves e as mensagens vêm dos dicionários Intlayer em runtime. As importações deixadas como `react-intl` mantêm os tipos dele: importe de `@intlayer/react-intl` para tipar os ids das mensagens.

- **ICU MessageFormat:** Intlayer usa o resolver `resolveMessage(..., 'icu')` que suporta totalmente pluralização ICU, seleção, formatação de data/número e tags de rich text nativamente.
- **Method & JSX callers:** `intl.formatMessage({ id: 'a.b' })` e `<FormattedMessage id="a.b">` são identificados pelos plugins compilador Intlayer (`@intlayer/babel` / `@intlayer/swc`), convertendo chaves pontilhadas planas para que o primeiro segmento se resolva corretamente para a chave do dicionário Intlayer.
- **Formatters:** `<FormattedNumber>`, `<FormattedDate>`, etc., fazem ponte para o `core/formatters` nativo usando `Intl`.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

Para uma configuração passo a passo, leia o [guia de migração do react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_react-intl_to_intlayer.md).

## Perguntas Frequentes

<FAQ>

<Question title="Posso manter meus arquivos `lang/en.json` do react-intl?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "react-intl"`, apontando para arquivos como `./src/lang/${locale}.json`. O primeiro segmento de cada id vira um dicionário do Intlayer, então `home.title` fica no dicionário `home`. Quando o Intlayer grava as traduções de volta, o arquivo mantém seu formato plano.

</Question>

<Question title="O `createIntl` funciona fora de componentes React com o Intlayer?">

Sim. O `createIntl` de `@intlayer/react-intl` retorna um `IntlShape` baseado nos dicionários compilados, que você pode usar em uma rota de servidor ou em um utilitário. Os argumentos `messages` e `cache` são aceitos, mas não usados.

```ts
import { createIntl } from "@intlayer/react-intl";

const intl = createIntl({ locale: "fr" });
intl.formatMessage({ id: "home.title" });
```

</Question>

<Question title="`formats`, `defaultRichTextElements` e `onError` continuam valendo?">

Sim. Continue passando-os para `IntlProvider` ou `createIntl`, junto com `timeZone`: eles se aplicam a todas as mensagens e formatadores. `messages` e `onWarn` são aceitos por compatibilidade de API e não fazem nada, já que o Intlayer carrega as mensagens dos seus próprios dicionários. Remova os imports de JSON que você usava para alimentar `messages`, para que fiquem fora do bundle.

</Question>

</FAQ>
