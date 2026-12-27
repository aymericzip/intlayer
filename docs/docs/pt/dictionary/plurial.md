---
createdAt: 2026-05-04
updatedAt: 2026-12-26
priority: 8
title: "Conteúdo plural: regras de plural CLDR"
description: "Declare plurais adequados a cada locale no Intlayer com as categorias CLDR (zero, one, two, few, many, other), resolvidas a partir de um número."
keywords:
  - Plural
  - Pluralização
  - CLDR
  - Internacionalização
  - Documentação
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - content
  - plural
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Os exemplos JSON usam a chave `$plural`, que substitui `nodeType`"
  - version: 8.8.0
    date: 2026-05-04
    changes: "Init history"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2357s
---

# Conteúdo Plural / Plural no Intlayer

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2357&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Como o Plural Funciona

A função `plural` associa conteúdo às categorias CLDR (`zero`, `one`, `two`, `few`, `many`, `other`). O Intlayer escolhe a categoria com base no locale ativo e numa contagem, através de [`Intl.PluralRules`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules).

Ao contrário de [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md), que seleciona o conteúdo com base em intervalos numéricos que você mesmo define, `plural` delega a seleção às regras do CLDR. É isso que o torna escalável para idiomas com regras de pluralização complexas, como russo, polonês, árabe ou galês, sem precisar escrever manualmente lógica de módulo.

- [`enu`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md)

## Quando usar `plural` vs `enu`

| Caso de uso                                                               | Helper   |
| ------------------------------------------------------------------------- | -------- |
| Formas plurais gramaticais sensíveis ao locale (uma maçã / duas maçãs)    | `plural` |
| Intervalos numéricos personalizados (`<5`, `>=10`) ou categorias não-CLDR | `enu`    |

Se você visa apenas o inglês (que tem apenas `one` / `other`), ambos funcionam. Para qualquer idioma com distinções `few` / `many` / `two`, prefira `plural`.

## Configurando Conteúdo Plural

Declare as categorias com `plural`. `other` é obrigatória: é o fallback para qualquer categoria omitida.

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, t, type Dictionary } from "intlayer";

const openingsContent = {
  key: "total-openings",
  content: {
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      pt: plural({
        one: "{{count}} vaga",
        other: "{{count}} vagas",
      }),
    }),
  },
} satisfies Dictionary;

export default openingsContent;
```

```json fileName="**/*.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "total-openings",
  "content": {
    "totalOpenings": {
      "$t": {
        "en": {
          "$plural": {
            "one": "{{count}} opening",
            "other": "{{count}} openings"
          }
        },
        "pt": {
          "$plural": {
            "one": "{{count}} vaga",
            "other": "{{count}} vagas"
          }
        }
      }
    }
  }
}
```

> Nos arquivos `.content.json` e `.content.yaml`, a chave `$plural` declara um nó plural, como `plural()` faz em TypeScript. Veja [Nós de conteúdo em JSON e YAML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md#nos-de-conteudo-em-json-e-yaml).

> As categorias suportadas são `zero`, `one`, `two`, `few`, `many`, `other`. Você só precisa declarar as categorias que seu idioma de destino usa, o Intlayer volta para `other` quando nenhuma categoria específica corresponde.
>
> O marcador `{{count}}` é substituído automaticamente pela contagem que você passa em tempo de execução. Você também pode incluir outros marcadores (veja [Marcadores personalizados](#custom-placeholders) abaixo).

## Usando Conteúdo Plural com React Intlayer

<Tabs group="framework">
  <Tab label="React" value="react">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      {/* Em inglês:                                  */}
      {/*  count=0  → "0 openings"   (other)           */}
      {/*  count=1  → "1 opening"    (one)             */}
      {/*  count=2  → "2 openings"   (other)           */}
      {/*  count=21 → "21 openings"  (other)           */}
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
"use client";

import type { FC } from "react";
import { useIntlayer } from "next-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Vue" value="vue">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```vue fileName="**/*.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

defineProps<{ count: number }>();

const { totalOpenings } = useIntlayer("total-openings");
</script>

<template>
  <div>
    <p>{{ totalOpenings(count) }}</p>
  </div>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

O store é acedido com `$`. Chame o nó devolvido por `useIntlayer` com uma contagem:

```svelte fileName="**/*.svelte"
<script lang="ts">
import { useIntlayer } from "svelte-intlayer";

export let count: number;

const content = useIntlayer("total-openings");
</script>

<div>
  <p>{$content.totalOpenings(count)}</p>
</div>
```

  </Tab>
  <Tab label="Preact" value="preact">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "preact";
import { useIntlayer } from "preact-intlayer";

const OpeningsComponent: FC<{ count: number }> = ({ count }) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Solid" value="solid">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
import type { Component } from "solid-js";
import { useIntlayer } from "solid-intlayer";

const OpeningsComponent: Component<{ count: number }> = (props) => {
  const { totalOpenings } = useIntlayer("total-openings");

  return (
    <div>
      <p>{totalOpenings(props.count)}</p>
    </div>
  );
};

export default OpeningsComponent;
```

  </Tab>
  <Tab label="Angular" value="angular">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```typescript fileName="app.component.ts" codeFormat="typescript"
import { Component, Input } from "@angular/core";
import { useIntlayer } from "angular-intlayer";

@Component({
  selector: "app-openings",
  template: `
    <div>
      <p>{{ content().totalOpenings(count) }}</p>
    </div>
  `,
})
export class OpeningsComponent {
  @Input() count!: number;

  content = useIntlayer("total-openings");
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Chame o nó devolvido por `useIntlayer` com uma contagem:

```typescript fileName="**/*.ts" codeFormat={["typescript", "esm"]}
import { installIntlayer, useIntlayer } from "vanilla-intlayer";

installIntlayer();

const content = useIntlayer("total-openings").onChange((newContent) => {
  document.getElementById("openings")!.textContent =
    newContent.totalOpenings(5);
});

// Initial render
document.getElementById("openings")!.textContent = content.totalOpenings(5);
```

Você pode chamar a função retornada de duas maneiras equivalentes:

```tsx
totalOpenings(21); // atalho: apenas contagem
totalOpenings({ count: 21 }); // forma explícita
```

  </Tab>
</Tabs>

## Marcadores personalizados

Strings plurais podem incluir marcadores diferentes de `{{count}}`. Passe-os na forma de objeto junto com `count`:

```typescript fileName="**/*.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { plural, type Dictionary } from "intlayer";

const inboxContent = {
  key: "inbox-summary",
  content: {
    summary: plural({
      one: "{{name}}, você tem {{count}} nova mensagem",
      other: "{{name}}, você tem {{count}} novas mensagens",
    }),
  },
} satisfies Dictionary;

export default inboxContent;
```

```tsx fileName="**/*.tsx" codeFormat={["typescript", "esm"]}
const { summary } = useIntlayer("inbox-summary");

summary({ count: 1, name: "Alice" });
// → "Alice, você tem 1 nova mensagem"

summary({ count: 7, name: "Alice" });
// → "Alice, você tem 7 novas mensagens"
```

## Categorias CLDR em um relance

Diferentes idiomas usam diferentes subconjuntos das categorias CLDR. Alguns casos comuns:

| Idioma           | Categorias usadas                            |
| ---------------- | -------------------------------------------- |
| Inglês (`en`)    | `one`, `other`                               |
| Francês (`fr`)   | `one`, `many`, `other`                       |
| Russo (`ru`)     | `one`, `few`, `many`, `other`                |
| Polonês (`pl`)   | `one`, `few`, `many`, `other`                |
| Árabe (`ar`)     | `zero`, `one`, `two`, `few`, `many`, `other` |
| Japonês / Chinês | apenas `other`                               |

Você não precisa memorizar isso, declare as categorias para as quais você tem traduções, e o Intlayer voltará para `other` quando necessário.

## Limitação

`plural` ainda não pode envolver outros nós: coloque `t()` à volta de `plural()`, não dentro.

Válido:

```ts
    totalOpenings: t({
      en: plural({
        one: "{{count}} opening",
        other: "{{count}} openings",
      }),
      fr: plural({
        one: "{{count}} offre",
        other: "{{count}} offres",
      }),
    }),
```

Inválido:

```ts
totalOpenings: plural({
  one: t({
    en: "{{count}} opening",
    fr: "{{count}} offre",
  }),
  other: t({
    en: "{{count}} openings",
    fr: "{{count}} offres",
  }),
}),
```

## Perguntas Frequentes

<FAQ>

<Question title="Como mostrar a mensagem 'Nenhum item' quando a contagem é zero com `plural()`?">

Adicione uma chave de contagem exata, `'=0'`. O Intlayer verifica as contagens exatas antes da categoria CLDR, então funciona em todos os idiomas:

```ts
plural({
  "=0": "No items",
  one: "{{count}} item",
  other: "{{count}} items",
});
```

A categoria `zero` é diferente: ela só se aplica a idiomas cujas regras CLDR a definem, como o árabe. Em inglês, 0 cai em `other`.

</Question>

<Question title="O `plural()` do Intlayer lida com ordinais como 1st, 2nd e 3rd?">

Não. `plural()` usa regras cardinais, que respondem "quantos". Para ordinais, obtenha a categoria com `new Intl.PluralRules(locale, { type: "ordinal" })` do JavaScript e passe-a para um [nó `select()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/select.md) com os casos `one`, `two`, `few` e `other`. Em inglês, isso também acerta 11th, 12th e 13th.

</Question>

<Question title="Preciso declarar todas as categorias de plural CLDR para todos os idiomas?">

Não. Apenas `other` é exigido pelo tipo de `plural()`. Adicione as categorias que a gramática de cada locale usa, por exemplo `one` e `other` em inglês, ou `one`, `few`, `many` e `other` em polonês. Uma categoria ausente recorre a `other`, então confira os idiomas com várias formas: o texto de fallback pode estar gramaticalmente errado neles.

</Question>

</FAQ>

## Recursos Adicionais

- [Documentação de Enumeração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/enumeration.md)
- [Documentação de Inserção](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/insertion.md)
- [Documentação da CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
- [Documentação do React Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_create_react_app.md)
- [Documentação do Next Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_with_nextjs_15.md)
