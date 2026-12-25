---
createdAt: 2026-11-25
updatedAt: 2026-12-25
priority: 8
title: "Validar dicionários com schemas (Zod)"
description: "Declare schemas Zod no intlayer.config.ts e associe-os aos seus dicionários para validar cada locale no build e tipar o conteúdo no seu editor."
keywords:
  - Schema
  - Zod
  - Validação
  - Dicionário
  - Declaração de conteúdo
  - Segurança de tipos
  - Intlayer
slugs:
  - doc
  - concept
  - content
  - schema
history:
  - version: 9.9.0
    date: 2026-11-25
    changes: "Inicialização da doc"
author: aymericzip
---

# Validar dicionários com schemas

Um schema descreve a forma esperada do conteúdo de um dicionário. Você o declara uma única vez em `intlayer.config.ts`, dá um nome a ele e depois associa esse nome a qualquer dicionário com o campo `schema`.

O Intlayer então:

- **Valida** o dicionário para cada locale quando constrói os dicionários, e reporta cada erro com o seu locale e o caminho do campo.
- **Tipa** o conteúdo do dicionário no seu editor, para que um campo ausente ou com tipo errado seja detectado antes do build.

Use um esquema quando vários dicionários partilham uma estrutura (metadados SEO, fichas de produto, entradas tipo Studio), ou para impor limites que o TypeScript não consegue expressar, como um comprimento máximo em cada tradução.

<AccordionGroup>
<Accordion header="Metadados Markdown">

Verifique campos do frontmatter como `title`, `description`, `date` e `tags` antes de renderizar Markdown. Metadados malformados são reportados no build com o locale e o caminho do campo.

</Accordion>
<Accordion header="Metadados SEO da página">

Valide títulos de página, descrições, URLs canônicos, imagens sociais e diretivas de indexação. Por exemplo, exija um título de 1 a 60 caracteres, limite descrições a 160 e verifique os URLs. Conteúdo de locale inválido é rejeitado antes de quebrar a renderização.

</Accordion>
<Accordion header="Conteúdo estruturado compartilhado">

Associe um mesmo esquema a fichas de produto, itens de navegação ou modelos de e-mail. Um campo em falta ou de tipo errado invalida o dicionário no build, mantendo conteúdo inconsistente fora da aplicação.

</Accordion>
</AccordionGroup>

<Steps>
<Step number={1} title="Declarar os schemas na configuração">

Instale o [Zod](https://zod.dev):

```bash packageManager="npm"
npm install zod --save-dev
```

```bash packageManager="pnpm"
pnpm add zod --save-dev
```

```bash packageManager="yarn"
yarn add zod --dev
```

```bash packageManager="bun"
bun add zod --dev
```

Depois declare seus schemas na chave `schemas`. Cada chave é o nome que você vai referenciar nos seus dicionários.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";
import { z } from "zod";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(10).max(60),
      description: z.string().min(50).max(160),
    }),
    "product-card": z.object({
      name: z.string(),
      price: z.number().positive(),
      tags: z.array(z.string()),
    }),
  },
};

export default config;
```

</Step>
<Step number={2} title="Associar um schema a um dicionário">

Defina o campo `schema` de um dicionário com um dos nomes declarados na configuração.

```typescript fileName="src/about/aboutMetadata.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const aboutMetadataContent = {
  key: "about-metadata",
  schema: "seo-metadata",
  content: {
    title: t({
      en: "About us | Our story",
      fr: "À propos | Notre histoire",
      es: "Sobre nosotros | Nuestra historia",
    }),
    description: t({
      en: "Discover the team, the mission and the values behind our product.",
      fr: "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
      es: "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
    }),
  },
} satisfies Dictionary<undefined, "seo-metadata">;

export default aboutMetadataContent;
```

```json5 fileName="src/about/aboutMetadata.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "about-metadata",
  "schema": "seo-metadata",
  "content": {
    "title": {
      "$t": {
        "en": "About us | Our story",
        "fr": "À propos | Notre histoire",
        "es": "Sobre nosotros | Nuestra historia",
      },
    },
    "description": {
      "$t": {
        "en": "Discover the team, the mission and the values behind our product.",
        "fr": "Découvrez l'équipe, la mission et les valeurs derrière notre produit.",
        "es": "Descubre el equipo, la misión y los valores detrás de nuestro producto.",
      },
    },
  },
}
```

O mesmo schema pode ser associado a quantos dicionários você precisar.

</Step>
<Step number={3} title="Fazer o build e ler o relatório">

A validação corre sempre que o Intlayer compila os dicionários: com `npx intlayer build`, ou através do plugin do bundler em modo dev e build. Uma tradução não conforme é registrada com o locale, o caminho do campo e a mensagem do Zod:

```bash
[intlayer] Local dictionary about-metadata has invalid content according to schema seo-metadata for locale French (fr) - src/about/aboutMetadata.content.ts
[intlayer] ✗ Error: about-metadata - French (fr) - title: Too big: expected string to have <=60 characters
```

Uma execução avulsa de `intlayer build` falha se o esquema for desconhecido ou se a validação falhar. No modo watch, o Intlayer exclui o dicionário inválido até que seu conteúdo seja corrigido.

</Step>
</Steps>

## Tipar o conteúdo a partir do schema

Os parâmetros genéricos de `Dictionary` controlam o nível de verificação do TypeScript sobre um dicionário:

| Declaração                                              | Campo `schema`                                 | Campo `content`                                 |
| ------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------- |
| `satisfies Dictionary`                                  | Autocompletado, um nome desconhecido é um erro | Não verificado pelo TypeScript                  |
| `satisfies Dictionary<undefined, "seo-metadata">`       | Deve ser `"seo-metadata"`                      | Tipado a partir do schema                       |
| `satisfies Dictionary<{ cta: string }, "seo-metadata">` | Deve ser `"seo-metadata"`                      | Tipado a partir do schema e do seu próprio tipo |

Com um schema tipado, cada campo aceita um valor simples ou um nó de conteúdo que produz esse valor, então `t()` continua permitido:

```typescript fileName="src/product/productCard.content.ts"
import { t, type Dictionary } from "intlayer";

const productCardContent = {
  key: "product-card",
  schema: "product-card",
  content: {
    name: t({ en: "Running shoes", fr: "Chaussures de course" }),
    price: "89", // ❌ Type 'string' is not assignable to type 'number'
    tags: ["sport", "outdoor"],
  },
} satisfies Dictionary<undefined, "product-card">;

export default productCardContent;
```

> O Intlayer gera esses tipos a partir dos seus schemas Zod em `.intlayer/types` sempre que constrói os dicionários. Apenas a forma é tipada: restrições como `.min()`, `.max()` ou `.regex()` são verificadas no build.

## O que é validado

O Intlayer resolve o conteúdo para cada locale em `internationalization.locales` e depois valida-o. O esquema descreve assim o valor final de um campo (`title: string`), não o nó `t()`.

- **Traduções ausentes**: com o `strictMode` padrão, uma tradução ausente usa o locale padrão como fallback antes da validação. Com `strictMode: "strict"`, uma tradução ausente faz um campo obrigatório falhar.
- **Outros nós de conteúdo**: `enu()`, `plural()`, `cond()`, `gender()`, `select()` e `insert()` são resolvidos em funções, e `md()` ou `html()` em nós. Declare esses campos com `z.any()` e mantenha as restrições nos campos que se resolvem em valores simples.
- **Não validado**: o conteúdo fornecido por uma função ou uma Promise ([function fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/function_fetching.md)), e os dicionários obtidos do [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md).

## Usar outra biblioteca de validação

Serve qualquer objeto com um método `safeParse(data)` compatível com Zod, se retornar `{ success: true }` ou `{ success: false, error: { issues } }`, tendo cada erro um array `path` e uma `message`. Os tipos só são gerados a partir do Zod: com outra biblioteca, o conteúdo é tipado como `any`.

## Perguntas frequentes

<FAQ>

<Question title="Um erro de schema interrompe o meu build?">

Um `intlayer build` pontual falha. Em modo watch, o Intlayer registra os erros e exclui o dicionário até você o corrigir e salvar.

</Question>
<Question title="Vários dicionários podem compartilhar o mesmo schema?">

Sim. Os esquemas são referenciados pelo nome, por isso um pode impor a mesma estrutura a todos os metadados de página, fichas de produto ou modelos de e-mail.

</Question>
<Question title="O que acontece se o nome do schema não existir?">

O TypeScript aponta o erro assim que pelo menos um schema é declarado, porque o campo `schema` aceita apenas os nomes declarados. Em arquivos JSON, o Intlayer informa o nome de esquema desconhecido durante o build e rejeita o dicionário.

</Question>
<Question title="Todos os locales são validados, ou apenas o padrão?">

Todos os locales em `internationalization.locales`. O relatório indica o que falha, por isso uma tradução demasiado longa só em alemão é fácil de detectar.

</Question>

</FAQ>

## Relacionado

- [Arquivos de declaração de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/content_file.md)
- [Configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)
- [Tradução](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dictionary/translation.md)
- [CLI do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/index.md)
