---
createdAt: 2026-06-13
updatedAt: 2026-12-22
priority: 7
title: "@intlayer/next-i18next: adaptador de compatibilidade para next-i18next"
description: "Mantenha seu código next-i18next e sirva-o com o Intlayer: instale @intlayer/next-i18next, crie aliases para os imports e veja o que o adaptador muda internamente."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Documentada a detecção de idioma de `getT` no Next.js 14 e 15, e os callers de build de `getT`, `useT` e `<Trans>`"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: adaptador de compatibilidade para next-i18next

Para um tutorial completo e detalhado passo a passo, consulte nosso [Guia de Migração next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-i18next_to_intlayer.md).

- [Guia de Migração next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration_from_next-i18next_to_intlayer.md)

O Intlayer manipula todas as implementações do Next.js Pages Router e App Router de forma transparente. Usar o adapter permite que você migre sua implementação de `next-i18next` sem reescrever nenhum código.

## O que fazer

Para começar, execute:

```bash
npx intlayer init --interactive
```

Isso cria o arquivo de configuração necessário do Intlayer. Para integrar o Intlayer nos bastidores, atualize seu `next.config.ts`:

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

## O que faz sob o capô

O `createNextI18nPlugin` compõe o comportamento nativo do Next.js junto com o plugin central `next-intlayer`, injetando todos os aliases Webpack/Turbopack necessários para `next-i18next`, `react-i18next`, e `i18next`.

Sob o capô:

- **`serverSideTranslations` & `appWithTranslation`:** Agora funcionam como wrappers para os loaders internos do Intlayer, contornando a injeção estática de grandes JSONs.
- **Client hooks:** Delega imediatamente para `@intlayer/react-i18next` mantendo todas as funcionalidades de formatação, plurais e namespaces aninhados.
- **`getT` (App Router):** o idioma vem da opção `lng`, depois do root param `localeParamName`, do header `headerName`, do cookie `cookieName`, da locale que o `next-intlayer` resolve (header `x-intlayer-locale`, cookie de locale, `Accept-Language`) e por fim de `fallbackLng`. O plugin só ativa os root params onde o Next.js fornece `next/root-params`: Next.js 16, ou Next.js 15 com `experimental.rootParams`. No Next.js 14, e no 15 sem essa flag, `getT` nunca importa esse módulo, então o build não precisa de nenhum contorno: passe `lng`, ou deixe o proxy definir o header de locale.
- **Otimização do build:** o build conhece `getT`, `useT` e `<Trans>` de `next-i18next/server` e `next-i18next/client`, e mantém e poda os seus dicionários como faz com `useIntlayer`.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)
