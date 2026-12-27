---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "@intlayer/i18next: adaptador de compatibilidade para i18next"
description: "Mantenha seu código i18next e sirva-o com o Intlayer: instale @intlayer/i18next, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - i18next
  - vanilla
  - javascript
  - typescript
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Adicionada a configuração do Astro"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/i18next: adaptador de compatibilidade para i18next

Para um tutorial passo a passo detalhado, consulte nosso [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md) completo.

- [i18next Migration Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_i18next_to_intlayer.md)

O `@intlayer/i18next` reproduz o comportamento principal de runtime do `i18next`: as suas aplicações vanilla e módulos internos mantêm a mesma sintaxe.

## O que fazer

Para começar, inicialize o Intlayer no seu projeto:

```bash
npx intlayer init --interactive
```

Se você está usando Vite, inclua o plugin do Intlayer para rotear importações para `@intlayer/i18next`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { i18nextVitePlugin } from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

### Astro

O `astro-intlayer` já adiciona o plugin Vite do Intlayer e detecta o `@intlayer/i18next` depois de instalado: não adicione `i18nextVitePlugin()`. O alias mantém os imports de `i18next` do seu código:

```ts fileName="astro.config.mjs"
import { defineConfig } from "astro/config";
import { intlayer } from "astro-intlayer";

export default defineConfig({
  integrations: [intlayer()],
  vite: {
    resolve: { alias: { i18next: "@intlayer/i18next" } },
  },
});
```

## O que funciona nos bastidores

O `i18nextVitePlugin` cria aliases para importações de `i18next` para `@intlayer/i18next`, evitando inchamento de bundle por inclusões de arquivos JSON.

- **Configuração de instância:** `createInstance` analisa e aplica corretamente fallbacks de namespace enquanto aproveita o pipeline de compilação do Intlayer para recuperação de dicionários.
- **Interpolação:** Suporte nativo para substituições `{{name}}` e aninhamento `$t(key)` recursivamente.
- **Contexto e plurais:** Identifica e resolve formatos de sufixo como `key_male` e `key_one`/`key_other` avaliando contra `Intl.PluralRules` padrão.
- **Retorno de objetos:** O modo `returnObjects: true` extrai com segurança árvores de dicionários do Intlayer.
- **Tipagem:** as chaves e os tipos de retorno do `getFixedT` vêm dos seus dicionários Intlayer. As chaves dos namespaces declarados em `CustomTypeOptions['fallbackNS']` do i18next também passam na verificação de tipos.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Perguntas Frequentes

<FAQ>

<Question title="Por que `t()` retorna a chave depois de trocar para `@intlayer/i18next`?">

O adaptador não encontrou uma entrada correspondente nos seus dicionários compilados. Cada namespace do i18next é uma chave de dicionário, então verifique se existe um dicionário com esse nome e se ele contém a chave. Para o namespace padrão `translation`, o adaptador recorre ao dicionário `index`, gerado a partir de um único arquivo por locale. A opção `resources` é ignorada, então mensagens passadas para `init()` nunca são lidas.

</Question>

<Question title="Os plugins de backend e de detecção de idioma do i18next funcionam com o Intlayer?">

O adaptador não os usa para carregar nem detectar nada. As mensagens vêm de dicionários compilados no tempo de build, então `i18next-http-backend` não tem o que buscar e pode ser removido. O `detect()` de um detector de idioma nunca é chamado: defina o idioma com a opção `lng` ou com `i18next.changeLanguage()`. Plugins de logger registrados com `use()` continuam valendo.

</Question>

<Question title="Posso manter meus arquivos de tradução JSON do i18next com o Intlayer?">

Sim. Aponte uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) para eles com `format: "i18next"`, para que os placeholders `{{name}}` sejam analisados. O Intlayer lê os arquivos no tempo de build e os observa em desenvolvimento.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale, key }) => `./locales/${locale}/${key}.json`,
  },
],
```

</Question>

</FAQ>
