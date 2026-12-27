---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: Documentação do Componente MarkdownRenderer | react-intlayer
description: Veja como usar o componente MarkdownRenderer do pacote react-intlayer
keywords:
  - MarkdownRenderer
  - react
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
slugs:
  - doc
  - packages
  - react-intlayer
  - MarkdownRenderer
history:
  - version: 7.5.14
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# Documentação do Componente MarkdownRenderer

O componente `MarkdownRenderer` renderiza conteúdo markdown com componentes personalizados.

## Uso

```tsx
import { MarkdownRenderer } from "react-intlayer/markdown";

const MyComponent = () => (
  <MarkdownRenderer># Meu Título Meu conteúdo</MarkdownRenderer>
);
```

## Props

| Prop                                                            | Tipo             | Descrição                                                                             |
| --------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `children`                                                      | `string`         | O conteúdo Markdown a ser renderizado.                                                |
| `components`                                                    | `HTMLComponents` | Um mapa de componentes personalizados para usar em elementos específicos do Markdown. |
| `forceBlock`, `forceInline`, `tagfilter`, `preserveFrontmatter` | `boolean`        | Opções adicionais para o renderizador de Markdown.                                    |
