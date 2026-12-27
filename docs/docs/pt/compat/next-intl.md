---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-intl: adaptador de compatibilidade para next-intl"
description: "Mantenha seu código next-intl e sirva-o com o Intlayer: instale @intlayer/next-intl, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - next-intl
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin renomeado para `createNextIntl()`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-intl: adaptador de compatibilidade para next-intl

Para um tutorial completo e detalhado passo a passo, consulte nosso [Guia de Migração next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md).

- [Guia de Migração next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-intl_to_intlayer.md)

Passar de `next-intl` para a Intlayer mantém o roteamento e a sintaxe da sua aplicação.

## O que fazer

Execute o seguinte comando no seu repositório:

```bash
npx intlayer init --interactive
```

Isso criará um `intlayer.config.ts`. No seu `next.config.ts`, use o wrapper do plugin para injetar perfeitamente os aliases `next-intl` em direção a `@intlayer/next-intl`.

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
- import createNextIntlPlugin from "next-intl/plugin";
+ import { createNextIntl } from "@intlayer/next-intl/plugin";

- const withNextIntl = createNextIntlPlugin();
+ const withIntlayer = createNextIntl();

  const nextConfig: NextConfig = {};

- export default withNextIntl(nextConfig);
+ export default withIntlayer(nextConfig);
```

## O que faz nos bastidores

O wrapper do bundler redireciona `next-intl`, `/server`, `/routing`, `/navigation` e `/middleware` para `@intlayer/next-intl`, então `Link`, `redirect` e `usePathname` também vêm do adaptador. As importações deixadas como `next-intl` mantêm os tipos dele: renomeie-as para `@intlayer/next-intl` para tipar as chaves a partir dos seus dicionários.

- **ICU runtime:** Plurais (`=0`, `one`, `other`), select/selectordinal, `#` e argumentos formatados (`{ts, date, long}`) funcionam: a regra de conteúdo converte-os no build e o adaptador avalia-os.
- **`useTranslations()` & `getTranslations()`:** Sem namespace, o primeiro segmento da chave indica o dicionário. Um namespace aninhado (`about.counter`) divide-se num dicionário e num prefixo de chave.
- **Rich formatting:** `t.rich()` devolve nós React e `t.markup()` uma string, ambos a partir de marcação `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` e os outros formatters usam o `Intl` nativo. Os formatos nomeados são lidos dos `formats` passados ao `createFormatter`, não da sua configuração next-intl.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Perguntas Frequentes

<FAQ>

<Question title="O middleware do next-intl continua funcionando com o Intlayer?">

Sim. O `createMiddleware` do adaptador executa o proxy do Intlayer e também grava o cookie `NEXT_LOCALE`. O argumento `routing` é aceito, mas ignorado: locales, locale padrão e modo de URL vêm de `intlayer.config.ts`, então declare-os lá. Se você definir seu próprio `routing.storage`, ele substitui o padrão `NEXT_LOCALE` do plugin.

</Question>

<Question title="Posso manter meus arquivos `messages/en.json` do next-intl?">

Sim. Declare uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) com `format: "next-intl"`, que analisa placeholders ICU como `{count, plural, one {# item} other {# items}}`. Com um arquivo por locale, cada chave de nível superior é um namespace.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "next-intl",
    content: ({ locale }) => `./messages/${locale}.json`,
  },
],
```

</Question>

<Question title="Por que minhas chaves do `useTranslations` não têm verificação de tipos depois de migrar do next-intl?">

O plugin cria o alias de `next-intl` para `@intlayer/next-intl` apenas no tempo de build, e o TypeScript não segue aliases do bundler. Um arquivo que ainda importa de `next-intl` mantém os tipos originais. Mude o import para `@intlayer/next-intl` (ou `@intlayer/next-intl/server`) para verificar namespaces e chaves contra os seus dicionários do Intlayer.

</Question>

</FAQ>
