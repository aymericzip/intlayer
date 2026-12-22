---
createdAt: 2026-01-21
updatedAt: 2026-12-22
priority: 5
title: Documentação do Hook useIntlayer | solid-intlayer
description: "Use useIntlayer no Solid para ler o conteúdo localizado de um dicionário pela chave, como valores reativos que acompanham o locale."
keywords:
  - useIntlayer
  - dicionário
  - Intlayer
  - intlayer
  - Internacionalização
  - Documentação
  - Solid
  - Solid.js
slugs:
  - doc
  - packages
  - solid-intlayer
  - useIntlayer
history:
  - version: 9.13.0
    date: 2026-12-22
    changes: "O segundo argumento de cada hook de leitura pode ser uma função que retorna a locale ou o seletor"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Atualizar o uso da API useIntlayer do Solid para acesso direto a propriedades"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Unified documentation for all exports"
author: aymericzip
---

# Documentação do Hook useIntlayer

O hook `useIntlayer` permite recuperar conteúdo localizado de um dicionário usando a sua chave. No Solid, este hook retorna uma função reativa **accessor** que é atualizada sempre que o locale muda.

## Uso

```tsx
import { useIntlayer } from "solid-intlayer";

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

1. **Detecção de locale**: Utiliza o locale atual do contexto `IntlayerProvider`.
2. **Injeção de dicionário**: Injeta automaticamente o conteúdo do dicionário correspondente à chave fornecida, usando as declarações otimizadas geradas pelo compilador Intlayer.
3. **Reatividade**: Retorna um accessor do Solid (`Accessor<T>`) que reavalia automaticamente quando o estado global de locale muda.
4. **Processamento de Tradução**: resolve o conteúdo com base na locale detectada, processando quaisquer definições `t()`, `enu()`, etc., encontradas no dicionário.

## Parâmetros

- **key**: A chave única do dicionário (conforme definida nos seus arquivos de declaração de conteúdo).
- **localeOrSelector** (opcional): Uma locale, um seletor (`{ variant }`, `{ item }`, opcionalmente com `locale`) ou uma função que retorna um deles.

## Seletor reativo

O corpo de um componente Solid é executado uma única vez. Para acompanhar um signal, passe uma função: o hook a chama no seu escopo reativo, então o conteúdo é atualizado quando o signal muda.

```tsx
import { createSignal } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const Hero = () => {
  const [variant, setVariant] = createSignal("default");
  const hero = useIntlayer("hero-banner", () => ({ variant: variant() }));

  return <h1>{hero.headline}</h1>;
};
```

## Retorna

Uma função accessor (`() => Content`) que retorna o conteúdo localizado.
