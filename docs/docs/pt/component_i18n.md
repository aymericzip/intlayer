---
createdAt: 2024-03-07
updatedAt: 2026-12-26
priority: 8
title: "Tornar multilíngue um componente React ou Next.js"
description: Aprenda como declarar e recuperar conteúdo localizado para construir um componente multilíngue em React ou Next.js com Intlayer.
keywords:
  - i18n
  - componente
  - react
  - multilíngue
  - next.js
  - intlayer
slugs:
  - doc
  - component
  - i18n
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
author: aymericzip
---

# Como tornar um componente multilíngue (i18n) com Intlayer

Este guia mostra os passos mínimos para tornar um componente de interface multilíngue em duas configurações comuns:

- React (Vite/SPA)
- Next.js (App Router)

## 1) Declare seu conteúdo (compartilhado para React e Next.js)

Crie um arquivo de declaração de conteúdo próximo ao seu componente. Isso mantém as traduções próximas de onde são usadas e permite segurança de tipos.

```ts fileName="component.content.ts"
import { t, type Dictionary } from "intlayer";

const componentContent = {
  key: "component-example",
  content: {
    title: t({
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    description: t({
      en: "A multilingual React component",
      fr: "Un composant React multilingue",
      es: "Un componente React multilingüe",
    }),
  },
} satisfies Dictionary;

export default componentContent;
```

JSON também é suportado se você preferir arquivos de configuração.

```json fileName="component.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "component-example",
  "content": {
    "title": {
      "$t": { "en": "Hello", "fr": "Bonjour", "es": "Hola" }
    },
    "description": {
      "$t": {
        "en": "A multilingual React component",
        "fr": "Un composant React multilingue",
        "es": "Un componente React multilingüe"
      }
    }
  }
}
```

## 2) Recupere seu conteúdo

### Caso A. Aplicação React (Vite/SPA)

Abordagem padrão: use `useIntlayer` para recuperar pelo key.

```tsx fileName="ComponentExample.tsx"
import { useIntlayer } from "react-intlayer";

export function ComponentExample() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Renderização do lado servidor ou fora do provider: use `react-intlayer/server` e passe um `locale` explícito quando necessário.

```tsx fileName="ServerRenderedExample.tsx"
import { useIntlayer } from "react-intlayer/server";

export function ServerRenderedExample({ locale }: { locale: string }) {
  const content = useIntlayer("component-example", locale);
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

Alternativa: `useDictionary` pode ler um objeto declarado inteiro se você preferir colocar a estrutura no local da chamada.

```tsx fileName="ComponentWithDictionary.tsx"
import { useDictionary } from "react.intlayer";
import componentContent from "./component.content";

export function ComponentWithDictionary() {
  const { title, description } = useDictionary(componentContent);
  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
```

### Caso B. Next.js (App Router)

Prefira componentes de servidor para segurança dos dados e desempenho. Use `useIntlayer` de `next-intlayer/server` em arquivos de servidor, e `useIntlayer` de `next-intlayer` em componentes cliente.

```tsx fileName="app/[locale]/example/ServerComponent.tsx"
import { useIntlayer } from "next-intlayer/server";

export default function ServerComponent() {
  const content = useIntlayer("component-example");
  return (
    <>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </>
  );
}
```

```tsx fileName="app/[locale]/example/ClientComponent.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function ClientComponent() {
  const content = useIntlayer("component-example");
  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
}
```

Dica: Para metadados de página e SEO, você também pode buscar conteúdo usando `getIntlayer` e gerar URLs multilíngues via `getMultilingualUrls`.

## Por que a abordagem de componentes do Intlayer é a melhor

- **Colocação**: Declarações de conteúdo ficam próximas aos componentes, reduzindo desvios e melhorando o reuso em sistemas de design.
- **Segurança de tipos**: Chaves e estruturas são fortemente tipadas; traduções ausentes aparecem em tempo de build, e não em tempo de execução.
- **Server-first**: Funciona nativamente em componentes de servidor para melhor segurança e desempenho.
- **Tree-shaking**: Apenas o conteúdo usado pelo componente é incluído no pacote, mantendo os tamanhos pequenos em grandes aplicações.
- **DX & ferramentas**: Middleware embutido, auxiliares de SEO e traduções opcionais via Editor Visual/IA agilizam o trabalho diário.

Veja as comparações e padrões no resumo focado em Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md

## Perguntas Frequentes

<FAQ>

<Question title="Como traduzir os atributos alt, placeholder ou aria-label no React?">

Leia o `.value` do campo de conteúdo, que é a string simples que os atributos HTML esperam:

```tsx
const content = useIntlayer("component-example");

return (
  <input
    placeholder={content.title.value}
    aria-label={content.description.value}
  />
);
```

Use o campo sem `.value` quando renderizá-lo como filho, para que o editor visual ainda possa selecioná-lo.

</Question>

<Question title="Como adicionar uma variável a uma string traduzida no React?">

Escreva um placeholder `{{name}}` em cada tradução e envolva-as com `insert`, por exemplo `insert(t({ en: "Hello {{name}}", fr: "Bonjour {{name}}" }))`. O campo passa a ser uma função: chame `content.greeting({ name: "Alice" })` no seu componente. Cada idioma pode posicionar a variável onde sua gramática exigir. Consulte [inserção](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md).

</Question>

<Question title="Como lidar com plurais em um componente React ou Next.js multilíngue?">

Declare um nó `plural` dentro de cada idioma de `t`, com as categorias que aquele idioma usa (`one`, `few`, `many`, `other`). No componente, chame o campo com uma contagem, como `content.openings({ count: 3 })`. O Intlayer escolhe a categoria com as regras do locale atual e substitui `{{count}}`. Consulte [plurais](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/plurial.md).

</Question>

</FAQ>

## Guias e referências relacionadas

- Configuração React (Vite): https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_vite+react.md
- React Router v7: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_react_router_v7.md
- Início TanStack: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_tanstack.md
- Configuração do Next.js: https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_16.md
- Por que Intlayer vs. next-intl vs. next-i18next - https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/next-i18next_vs_next-intl_vs_intlayer.md

Estas páginas incluem configuração completa, provedores, roteamento e auxiliares de SEO.
