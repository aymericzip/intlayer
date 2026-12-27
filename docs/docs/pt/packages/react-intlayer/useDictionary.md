---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: Hook useDictionary - Documentação React Intlayer
description: "Use useDictionary no React para interpretar um objeto de dicionário que você mesmo declara, com traduções, enumerações e mais resolvidos."
keywords:
  - useDictionary
  - React
  - hook
  - intlayer
  - localização
  - i18n
  - dicionário
  - tradução
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Histórico inicial"
author: aymericzip
---

# Documentação do hook useDictionary

O hook `useDictionary` permite processar um objeto semelhante a um dicionário (com chave e conteúdo) e lidar com as traduções, enumerações etc. contidas nele. Diferente do `useIntlayer`, feito para as declarações de dicionários geradas, o `useDictionary` é mais flexível e funciona com qualquer objeto que siga a estrutura de um dicionário.

## Uso

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## Descrição

O hook executa as seguintes tarefas:

1. **Detecção de locale**: Usa o locale atual do contexto `IntlayerProvider`.
2. **Processamento de traduções**: Resolve o conteúdo com base no locale detectado, processando as definições `t()`, `enu()` etc. do objeto.
3. **Conteúdo flexível**: Trabalha diretamente com o objeto recebido, ideal para objetos que não fazem parte dos dicionários pré-compilados. O resultado é memoizado pela `key` do dicionário e pelo locale, então mudar apenas o `content` não o recalcula.
