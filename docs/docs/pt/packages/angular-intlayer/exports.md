---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentação do pacote angular-intlayer
description: Integração específica para Angular do Intlayer, fornecendo providers e serviços para aplicações Angular.
keywords:
  - angular-intlayer
  - angular
  - internacionalização
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. Adicionado utilitário usePathname"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Documentação unificada para todas as exportações"
author: aymericzip
---

# Pacote angular-intlayer

O pacote `angular-intlayer` fornece as ferramentas necessárias para integrar o Intlayer em aplicações Angular. Inclui providers e serviços para tratar conteúdo multilíngue.

## Instalação

```bash
npm install angular-intlayer
```

## Exportações

Importação:

```tsx
import "angular-intlayer";
```

### Configuração

| Função            | Descrição                                                       |
| ----------------- | --------------------------------------------------------------- |
| `provideIntlayer` | Função para disponibilizar o Intlayer na sua aplicação Angular. |

### Hooks

| Hook                   | Descrição                                                                                                                       | Documento Relacionado                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | Baseado em `useDictionary`, mas injeta uma versão otimizada do dicionário a partir da declaração gerada.                        | -                                                                                                                     |
| `useDictionary`        | Processa objetos que se parecem com dicionários (chave, conteúdo). Processa traduções `t()`, enumerações, etc.                  | -                                                                                                                     |
| `useDictionaryAsync`   | Mesmo que `useDictionary`, mas lida com dicionários assíncronos.                                                                | -                                                                                                                     |
| `useDictionaryDynamic` | Mesmo que `useDictionary`, mas lida com dicionários dinâmicos.                                                                  | -                                                                                                                     |
| `useLocale`            | Retorna a localidade atual e uma função para configurá-la.                                                                      | -                                                                                                                     |
| `usePathname`          | Retorna o pathname atual como um `Signal<string>` com o segmento de localidade removido. Reativo a `popstate` via `DestroyRef`. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Retorna o objeto Intl para a localidade atual (`angular-intlayer/format`).                                                      | -                                                                                                                     |
| `useLoadDynamic`       | Hook para carregar dicionários dinâmicos.                                                                                       | -                                                                                                                     |

### HTML e Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Função                              | Descrição                                                                                                             | Documento Relacionado                                                                                                       |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Retorna uma função que renderiza um nó `html()` ou `md()` para `[innerHTML]`. Qualquer outro valor volta como string. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | Registra os componentes das tags personalizadas dos nós `html()`.                                                     | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | Registra os componentes das tags personalizadas dos nós `md()`.                                                       | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/packages/angular-intlayer/useTrustedHTML.md) |

### Componentes

| Componente                                  | Descrição                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Renderiza um nó de conteúdo; os nós `html()` e `md()` são renderizados como HTML. |
