---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: Documentação do pacote remix-intlayer
description: Integração do Remix 3 para o Intlayer, fornecendo middleware, contexto, hooks e formatadores para roteamento baseado em locale e gerenciamento de conteúdo.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - internacionalização
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "Adicionados `setVariant`, `serializeLocaleCookies`, os subcaminhos `remix-intlayer/flags` e `remix-intlayer/analytics`, e documentado o valor retornado por `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Adicionados os subpaths `remix-intlayer/navigation` e `remix-intlayer/jsx-runtime`"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Documentação unificada para todas as exportações"
author: aymericzip
---

# Pacote remix-intlayer

O pacote `remix-intlayer` fornece as ferramentas necessárias para integrar o Intlayer em aplicações Remix 3. Desenvolvido inteiramente sobre padrões web (`Request`, `Response`, `Headers` e `URL`), oferece middleware de roteador para roteamento por locale e reescritas internas, armazenamento de contexto, hooks e utilitários de formatação para gerenciamento simples de conteúdo multilíngue.

## Instalação

```bash
npm install remix-intlayer
```

## Exportações

### Middleware

Importação:

```tsx
import { intlayer } from "remix-intlayer";
```

| Função     | Descrição                                                                                                                                                                                                                               | Doc relacionada                                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Middleware de roteador Remix 3 que gerencia o roteamento baseado em locale (redirecionamentos e reescritas internas), resolve a locale da requisição, persiste-a em cookies/cabeçalhos e estabelece o escopo de contexto da requisição. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/remix-intlayer/intlayerMiddleware.md) |

### Contexto

Importação:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Exportação                  | Tipo         | Descrição                                                                                                                                       | Doc relacionada                                                                                               |
| --------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | Chave de RequestContext contendo o `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) para a requisição atual.                     | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | Nome de propriedade (`'intlayer'`) instalado diretamente no contexto da requisição, acessível via `context.intlayer` e `context.get(Intlayer)`. | -                                                                                                             |

### Hooks

Importação:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Hook            | Descrição                                                                                                                                     | Doc relacionada                                                                                                         |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Seleciona um dicionário por sua chave e retorna seu conteúdo para a locale da requisição atual. Lê automaticamente do contexto da requisição. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Transforma um objeto de dicionário importado e retorna seu conteúdo para a locale da requisição atual. Suporta seletores.                     | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Retorna a locale resolvida da requisição atual, juntamente com `defaultLocale` e `availableLocales` configuradas.                             | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/remix-intlayer/useLocale.md)         |

### Utilitários

Importação:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Função                   | Descrição                                                                                                                                                              | Doc relacionada |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| `createLocaleRouting`    | Função pura que calcula decisões de roteamento (`redirect`, `rewrite` ou `pass`) com base em requisição, configuração e opções.                                        | -               |
| `getIntlayerState`       | Lê o `IntlayerState` atual (`locale`, `defaultLocale`, `availableLocales`) do escopo `AsyncLocalStorage`.                                                              | -               |
| `setVariant`             | Define a variante ambiente do pedido em curso: cada `useIntlayer` / `useDictionary` posterior desse pedido a lê, como a prop `variant` do `IntlayerProvider` do React. | -               |
| `serializeLocaleCookies` | Retorna as strings `document.cookie` que armazenam uma locale. Passe-as para uma client entry de um seletor de idioma, que as escreve antes de navegar.                | -               |
| `getAnalyticsProps`      | Props da client entry `IntlayerAnalytics` para o pedido em curso: configurações de cliente de `intlayer.config.ts`, locale, visitante e experimentos.                  | -               |

### Formatadores (remix-intlayer/format)

Importação:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Descrição                                                                                                        |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Retorna `{ intl, subscribe }`: `intl` é o Intl em cache vinculado à locale do pedido. Veja a nota abaixo.        |
| `useDate`         | Retorna uma função de formatação de data vinculada à locale da requisição (`Intl.DateTimeFormat`).               |
| `useNumber`       | Retorna uma função de formatação de número vinculada à locale da requisição (`Intl.NumberFormat`).               |
| `useCurrency`     | Retorna uma função de formatação de moeda vinculada à locale da requisição.                                      |
| `usePercentage`   | Retorna uma função de formatação de porcentagem vinculada à locale da requisição.                                |
| `useRelativeTime` | Retorna uma função de formatação de tempo relativo vinculada à locale da requisição (`Intl.RelativeTimeFormat`). |
| `useList`         | Retorna uma função de formatação de lista vinculada à locale da requisição (`Intl.ListFormat`).                  |
| `useUnit`         | Retorna uma função de formatação de unidade vinculada à locale da requisição.                                    |
| `useCompact`      | Retorna uma função de formatação de número compacto vinculada à locale da requisição (ex.: `1.5K`).              |

`useIntl()` retorna `{ intl, subscribe }`, enquanto `react-intlayer` retorna o próprio objeto Intl. Desestruture-o: `const { intl } = useIntl();`. `subscribe` chama de volta com um novo `intl` quando a locale muda no navegador. Um componente de servidor é renderizado uma vez por pedido: leia `intl` diretamente.

### Utilitários HTML (remix-intlayer/html)

Importação:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Exportação        | Tipo       | Descrição                                                                |
| ----------------- | ---------- | ------------------------------------------------------------------------ |
| `renderHTML`      | `Function` | Função utilitária para renderizar nós HTML fora da interface do usuário. |
| `useHTML`         | `Hook`     | Hook para obter o contexto e a configuração do provedor HTML.            |
| `useHTMLRenderer` | `Hook`     | Hook para obter uma função de renderização HTML pré-configurada.         |

### Utilitários Markdown (remix-intlayer/markdown)

Importação:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Exportação            | Tipo       | Descrição                                                            |
| --------------------- | ---------- | -------------------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Compila strings markdown em representação estruturada.               |
| `renderMarkdown`      | `Function` | Renderiza conteúdo markdown em nós de saída.                         |
| `parseMarkdown`       | `Function` | Analisa conteúdo markdown bruto em uma AST.                          |
| `useMarkdown`         | `Hook`     | Hook para acessar o contexto do provedor markdown.                   |
| `useMarkdownRenderer` | `Hook`     | Hook para obter uma função de renderização Markdown pré-configurada. |

### Navegação localizada

Localiza links e redirects para o idioma da requisição: `/about` leva a `/fr/about`. Veja [Links Internacionalizados](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_remix_3.md).

| Exportação (`remix-intlayer/navigation`) | Descrição                                                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `localize`                               | Envolve uma função, como `redirect` (`remix/response/redirect`), para que seus destinos sigam o idioma da requisição. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Defina `"jsxImportSource": "remix-intlayer"` no `tsconfig.json` (`remix-intlayer/jsx-runtime`) para localizar o `href` dos seus elementos `<a>` na renderização.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Descrição                                                                                                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useFlag` / `getFlag`   | Valor de uma flag de `intlayer.config.ts` para o visitante do pedido: o seu cookie `INTLAYER_VISITOR`, locale, caminho, país, dispositivo e os valores forçados com `?intlayer_force=`. |
| `useFlags` / `getFlags` | Valores de todas as flags, por chave, para o visitante do pedido.                                                                                                                       |

O middleware `intlayer()` define o visitante de cada pedido. O cookie `INTLAYER_VISITOR` só é escrito quando uma flag ou um experimento lê o id do visitante.

### Analytics (remix-intlayer/analytics)

Instale `@intlayer/analytics` e renderize a client entry no documento com as props lidas no servidor:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Descrição                                                                                                                                                                        |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry que inicia o cliente de analytics no navegador: visualizações de página, mudanças de locale e exposições de conteúdo.                                               |
| `useTracker`        | Retorna `{ track }`, para registrar um objetivo a partir de uma client entry: `track('signup', { value: 49 })`. Não faz nada no servidor nem quando o analytics está desativado. |

As configurações vêm do servidor como props, portanto o navegador nunca lê a configuração. Sirva `remix-intlayer` com o servidor de assets (`allowPackages`).

### Editor visual (remix-intlayer/editor)

Instale `@intlayer/editor` e renderize a client entry no documento com as props lidas no servidor:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Descrição                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry que conecta a página ao editor visual e ao Intlayer Studio. Não carrega nada quando a página não está num frame. |

`getEditorProps` vem de `remix-intlayer`. Sirva `remix-intlayer` com o servidor de assets (`allowPackages`).

### Tipos

Importação:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Tipo                        | Descrição                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `IntlayerState`             | Objeto de estado contendo `locale`, `defaultLocale` e `availableLocales` armazenado no contexto Remix. |
| `IntlayerMiddlewareOptions` | Opções de configuração passadas para o middleware `intlayer()`.                                        |
| `LocaleRoutingOptions`      | Opções que personalizam prefixos de locale, detecção e redirecionamentos.                              |
| `LocaleRoutingAction`       | União discriminada representando a decisão de roteamento: `redirect`, `rewrite` ou `pass`.             |
| `LocaleRoutingRequest`      | Representação mínima de requisição exigida por `createLocaleRouting`.                                  |
| `UseLocaleResult`           | Tipo de retorno de `useLocale()`, contendo `locale`, `defaultLocale` e `availableLocales`.             |
