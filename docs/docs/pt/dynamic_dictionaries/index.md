---
createdAt: 2026-06-12
updatedAt: 2026-12-26
priority: 8
title: "Dicionários dinâmicos: coleções e variantes"
description: Visão geral dos recursos de dicionários dinâmicos do Intlayer, coleções e variantes, para criar conteúdo i18n flexível e orientado em tempo de execução.
keywords:
  - Dicionários dinâmicos
  - Coleções
  - Variantes
  - Intlayer
  - Internacionalização
slugs:
  - doc
  - concept
  - dynamic-dictionaries
history:
  - version: 9.10.0
    date: 2026-12-07
    changes: "Adicionar a otimização do build e o comportamento de carregamento"
  - version: 9.1.0
    date: 2026-06-26
    changes: "Fusão dos registros dinâmicos nas variantes, `variant` agora aceita uma string ou um objeto"
  - version: 9.0.0
    date: 2026-06-12
    changes: "Lançamento do recurso de dicionários dinâmicos"
author: aymericzip
---

# Dicionários dinâmicos

Dois campos de metadados de nível superior permitem que uma chave tenha mais de um dicionário estático. Declare-os no ficheiro de conteúdo, sem função wrapper.

| Recurso                                                                                                       | Campo de metadados                      | Seletor em `useIntlayer`                        |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| [Coleções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/collections.md) | `item: N`                               | `{ item: N }`                                   |
| [Variantes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/variants.md)   | `variant: "name"` _ou_ `variant: { … }` | `{ variant: "name" }` _ou_ `{ variant: { … } }` |

Ambos combinam com o argumento de locale e suportam lazy loading através de `importMode`.

## Quando usar cada um

- **Coleções**: lista ordenada de itens gerenciados em arquivos separados (entradas de FAQ, posts de blog, produtos).
- **Variantes**: alternativas de conteúdo nomeadas ou estruturadas:
  - uma variante de **string** para testes A/B, banners sazonais ou feature flags;
  - uma variante de **objeto** para registros de Studio, conteúdo específico do usuário ou qualquer conteúdo endereçado por um conjunto de campos (os antigos «registros dinâmicos»).

> O antigo campo `meta` para conteúdo indexado por registo faz agora parte de `variant`: passe um **objeto** a `variant`.

## Desambiguação do seletor

Uma chave pode declarar ambos (ex.: uma coleção em que cada item tem uma variante). Ordem de resolução:

```
variant → item
```

Assim, `{ variant: "promo" }` em uma chave variante × item retorna todos os itens promo como um array, e adicionar `{ item: 2 }` o restringe a uma única entrada.

## Perguntas Frequentes

<FAQ>

<Question title="Vários arquivos de conteúdo podem compartilhar a mesma chave de dicionário?">

Sim. Arquivos simples com a mesma `key` são mesclados em um único dicionário, e `priority` decide qual valor vence em um conflito. Adicionar `item` ou `variant` mantém os arquivos separados: `item` monta uma lista que você lê inteira ou uma entrada por vez, e `variant` fornece alternativas das quais uma é selecionada.

</Question>

<Question title="Como carregar conteúdo traduzido por ID de banco de dados no React ou Next.js?">

Os dois campos funcionam. Use `item: "<record id>"` quando os registros formam uma lista, como produtos ou posts, e leia um deles com `useIntlayer("products", { item: id })`. Use um `variant` em objeto quando vários campos identificam uma entrada, como `{ id, userId }`. Um ID desconhecido retorna `null`. Consulte [coleções](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/dynamic_dictionaries/collections.md).

</Question>

</FAQ>
