---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: Documentação do Hook useIntlayer | react-intlayer
description: "Use useIntlayer no React para ler o conteúdo localizado de um dicionário pela chave, tipado a partir dos seus arquivos de declaração de conteúdo."
keywords:
  - useIntlayer
  - dicionário
  - chave
  - Intlayer
  - Internacionalização
  - Documentação
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação do hook useIntlayer

O hook `useIntlayer` permite obter conteúdo localizado de um dicionário pela sua chave. Ele se baseia no `useDictionary`, mas injeta automaticamente uma versão otimizada do dicionário a partir das declarações geradas.

## Uso

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## Descrição

O hook executa as seguintes tarefas:

1. **Detecção de locale**: Usa o locale atual do contexto `IntlayerProvider`.
2. **Injeção do dicionário**: Injeta automaticamente o conteúdo do dicionário correspondente à chave, usando as declarações otimizadas geradas pelo compilador do Intlayer.
3. **Processamento de traduções**: Resolve o conteúdo com base no locale detectado, processando as definições `t()`, `enu()` etc. do dicionário.
