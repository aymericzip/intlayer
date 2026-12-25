---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## O que faz nos bastidores

O wrapper do bundler redireciona `next-intl`, `/server`, `/routing`, `/navigation` e `/middleware` para `@intlayer/next-intl`, então `Link`, `redirect` e `usePathname` também vêm do adaptador. As importações deixadas como `next-intl` mantêm os tipos dele: renomeie-as para `@intlayer/next-intl` para tipar as chaves a partir dos seus dicionários.

- **ICU runtime:** Plurais (`=0`, `one`, `other`), select/selectordinal, `#` e argumentos formatados (`{ts, date, long}`) funcionam: a regra de conteúdo converte-os no build e o adaptador avalia-os.
- **`useTranslations()` & `getTranslations()`:** Sem namespace, o primeiro segmento da chave indica o dicionário. Um namespace aninhado (`about.counter`) divide-se num dicionário e num prefixo de chave.
- **Rich formatting:** `t.rich()` devolve nós React e `t.markup()` uma string, ambos a partir de marcação `<tag>chunks</tag>`.
- **`useFormatter`:** `relativeTime`, `list`, `dateTimeRange` e os outros formatters usam o `Intl` nativo. Os formatos nomeados são lidos dos `formats` passados ao `createFormatter`, não da sua configuração next-intl.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
