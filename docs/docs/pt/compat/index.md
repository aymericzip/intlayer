---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Adaptadores de compatibilidade do Intlayer para bibliotecas i18n"
description: "Migre sua solução i18n existente para Intlayer sem atrito usando adaptadores de compatibilidade."
keywords:
  - compat
  - migration
  - internationalization
  - i18n
  - Intlayer
slugs:
  - doc
  - compatibility
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration overview"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Adaptadores de Compatibilidade Intlayer

A Intlayer oferece **adaptadores de compatibilidade** para as bibliotecas i18n mais populares, para que possa migrar uma aplicação grande sem a reescrever.

Esses pacotes de adaptadores expõem a **mesma API pública exata** das suas bibliotecas i18n existentes, mas delegam todo o trabalho de tradução para Intlayer em tempo de execução.

## Como funciona

Quando você usa um compat adapter, não precisa reescrever as importações da sua aplicação ou mudar como você usa seus hooks e componentes de tradução. Em vez disso, os plugins bundler do Intlayer fazem automaticamente um alias das suas importações existentes para os pacotes compat do Intlayer.

Por exemplo, um desenvolvedor substitui `import { useTranslation } from 'react-i18next'` por `import { useTranslation } from '@intlayer/react-i18next'` (feito automaticamente via plugin bundler), e a aplicação continua funcionando com traduções agora servidas a partir dos dicionários do Intlayer. As chaves também são tipadas a partir dos seus dicionários Intlayer quando importa do pacote `@intlayer/*`: o TypeScript não segue o alias do bundler.

> Para entender de onde vêm essas bibliotecas, leia a história do i18n em JavaScript.

- [A história do i18n em JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/history_of_i18n.md)

## Adaptadores Compat Disponíveis

Escolha sua biblioteca existente abaixo para ver como migrar perfeitamente:

- [Vue I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/vue-i18n.md)
- [React Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-intl.md)
- [Svelte I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/svelte-i18n.md)
- [React i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/react-i18next.md)
- [NuxtJS I18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/nuxtjs-i18n.md)
- [NGX Translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/ngx-translate.md)
- [Next Intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-intl.md)
- [Next i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/next-i18next.md)
- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/i18next.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/lingui.md)

Os guias passo a passo estão listados na [visão geral da migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration.md).

## Perguntas Frequentes

<FAQ>

<Question title="Os adaptadores de compatibilidade do Intlayer só funcionam com Vite?">

Não. `next-intl` e `next-i18next` têm um plugin para Next.js, `@nuxtjs/i18n` é substituído por um módulo Nuxt, e `ngx-translate` tem um plugin esbuild para o Angular CLI além do plugin Vite. Nos demais casos, você pode renomear os imports para o pacote `@intlayer/*` e adicionar o plugin Intlayer do seu bundler, como descrito nos [guias de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration.md). Com Astro, `astro-intlayer/compat` exporta uma integração por adaptador.

</Question>

<Question title="Qual é a diferença entre um adaptador de compatibilidade e uma migração completa para o Intlayer?">

Um adaptador de compatibilidade mantém suas chamadas atuais, como `t()` ou `<FormattedMessage>`, e as atende a partir dos dicionários do Intlayer. Uma migração completa substitui essas chamadas por `useIntlayer` e move o conteúdo para arquivos `.content.ts` ao lado dos componentes. Você pode começar com o adaptador e converter um componente por vez.

</Question>

<Question title="Preciso converter meus arquivos de tradução JSON para usar um adaptador de compatibilidade?">

Não. Uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) aponta o Intlayer para seus arquivos de mensagens existentes e declara o `format` deles: `i18next`, `icu`, `vue-i18n`, `next-intl`, `react-intl`, `lingui` ou `po`. O Intlayer os compila em dicionários no tempo de build, então seus tradutores podem continuar trabalhando nos mesmos arquivos.

</Question>

</FAQ>
