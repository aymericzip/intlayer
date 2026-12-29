---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Ferramentas de localização de software para apps JavaScript (2027)"
description: "As ferramentas de localização que um app JavaScript precisa: biblioteca i18n, extração de strings, tradução por IA ou automática, TMS ou CMS, checks na CI e auditorias de SEO."
keywords:
  - software de localização
  - ferramentas de localização
  - ferramentas de localização de software
  - plataforma de localização
  - localização de apps
  - ferramentas i18n
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Ferramentas de localização de software: o stack de um app JavaScript

"Software de localização" cobre coisas muito diferentes: uma biblioteca React, um comando que extrai strings, uma plataforma de tradução, uma API de tradução automática, um check na CI. As listas de ferramentas de localização costumam misturar tudo isso, o que dificulta a comparação.

Este guia divide o trabalho em seis camadas, cita as ferramentas comuns de cada uma e mostra três stacks que funcionam para um app JavaScript. Ele não cobre mobile nativo, jogos ou documentos, onde as ferramentas são outras.

## Índice

<TOC/>

## As seis camadas

| Camada                       | Função                                                 | Ferramentas comuns                                                            |
| :--------------------------- | :----------------------------------------------------- | :---------------------------------------------------------------------------- |
| 1. Biblioteca i18n           | Renderizar o texto certo, plurais, datas e números     | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer      |
| 2. Extração                  | Tirar strings hardcoded dos componentes                | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`       |
| 3. Tradução                  | Produzir os outros locales                             | Tradutores, DeepL, Google Tradutor, LLMs (OpenAI, Anthropic, Mistral)         |
| 4. Gerenciamento             | Permitir que pessoas editem e revisem traduções        | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, visual editor  |
| 5. Verificações de qualidade | Pegar traduções faltando ou quebradas antes da release | Tipos, testes de chaves faltando, pseudo-locales, validação ICU               |
| 6. Entrega e SEO             | Servir o locale certo para usuários e crawlers         | Roteamento por locale, `hreflang`, sitemaps localizados, auditorias do bundle |

A camada 4 recebe mais atenção, porque é a que tem times de vendas por trás. Na minha experiência, os bugs em produção vêm das camadas 1, 5 e 6.

## 1. A biblioteca i18n

A biblioteca decide onde o conteúdo fica e quanto dele chega ao navegador. No [benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md), a maioria das bibliotecas enviava o conteúdo de todas as outras páginas (cerca de 90% do conteúdo traduzido no bundle) até os namespaces serem separados à mão. Escolha por isso, não por downloads. O [guia de React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md) explica a escolha.

- [Benchmark de TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/tanstack.md)
- [Guia de React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)

## 2. Extração

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Os extratores trabalham em três níveis. Os extratores de chaves (`formatjs extract`, `i18next-cli extract`) coletam as chaves que você já envolveu em uma função e as gravam em um catálogo. Os extratores de mensagens (`lingui extract`) usam o texto de origem como chave, então você envolve o texto em uma macro em vez de inventar uma chave. Os reescritores de código encontram sozinhos o texto hardcoded: `i18next-cli localize` o envolve em `t()` e conecta o projeto ao Locize, e o compilador do Intlayer o move para arquivos de conteúdo ao lado de cada componente, no seu repo.

- [Compilador do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compiler.md)
- [Compilador vs i18n declarativa](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/compiler_vs_declarative_i18n.md)

## 3. Tradução

Três fontes, muitas vezes combinadas:

- Tradutores humanos, internos ou por meio de uma agência, são os mais indicados para textos de marketing e jurídicos, e também a opção mais lenta e cara.
- A tradução automática (DeepL, Google Tradutor) é rápida e barata, mas trabalha frase por frase e não sabe nada sobre o seu produto.
- Os grandes modelos de linguagem aceitam contexto: o componente, o tom, os termos a manter. Por isso muitos times agora começam a tradução da UI com um rascunho de um LLM.

Onde a chamada ao modelo acontece faz diferença na conta. Dentro de um TMS, a tradução por IA é cobrada nas condições da plataforma. Pela sua própria CLI, você paga o provedor do modelo diretamente.

## 4. Gerenciamento

É a camada que as pessoas chamam de "plataforma de localização". Dois modelos:

- Um TMS guarda uma cópia de cada string e a sincroniza com o repo. Indicado quando tradutores ou agências fazem a maior parte do trabalho. Veja [o que um sistema de gerenciamento de tradução faz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/translation_management_system.md).
- O repo continua sendo a fonte da verdade, com um visual editor ou um CMS por cima para quem não escreve código. Indicado quando os desenvolvedores e a IA fazem a maior parte do trabalho.

- [o que um sistema de gerenciamento de tradução faz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/translation_management_system.md)

## 5. Verificações de qualidade

Bugs de tradução chegam à produção porque ninguém os verifica. Quatro verificações pegam a maioria:

- Tipos nas chaves, para que `t("checkout.totl")` quebre o build.
- Um teste de traduções faltando na CI, para que um locale não seja publicado pela metade.
- Validação de placeholders e plurais, para que `{count}` não seja traduzido como `{contagem}`.
- Um pseudo-locale, para encontrar strings hardcoded e layouts que quebram com textos mais longos.

- [Detectar traduções faltando](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md)
- [Testar traduções](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_testing_strategies.md)

## 6. Entrega e SEO

Uma página traduzida que os buscadores não encontram, ou que envia outros nove idiomas no seu JavaScript, está pela metade. Verifique o locale na URL, `<html lang>`, alternates `hreflang` que apontam uns para os outros, um sitemap localizado e quanto conteúdo de outros locales acaba no bundle. O [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) faz essas verificações em qualquer URL pública, e `npx intlayer scan` as executa na CI.

- [Scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner)
- [Comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/scan.md)
- [Guia de hreflang](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/hreflang_guide_multilingual_seo.md)

## Três stacks que funcionam

<Tabs defaultTab="classic">
  <Tab label="Centrado no TMS" value="classic">

Para um produto com tradutores ou agências, e várias plataformas.

- Biblioteca: `react-i18next`, `next-intl` ou `vue-i18n`
- Extração: o extrator da própria biblioteca
- Tradução: tradutores no TMS, tradução automática como rascunho
- Gerenciamento: Crowdin, Lokalise ou Phrase, sincronizados pela integração com o GitHub
- Verificações: um script de chaves faltando na CI

Esse stack é comprovado e bem documentado. Você paga por palavra ou por assento, e o repo e a plataforma podem se desalinhar entre uma sincronização e outra.

  </Tab>
  <Tab label="Centrado no repo" value="repo">

Para um app JavaScript em que os desenvolvedores são donos dos textos e a IA escreve o primeiro rascunho.

- Biblioteca e extração: Intlayer, com o compilador ou arquivos `.content.ts`
- Tradução: `intlayer fill` com a sua própria chave de IA ou um modelo local
- Gerenciamento: pull requests, mais o visual editor ou o CMS auto-hospedado
- Verificações: tipos gerados, `intlayer test` e `intlayer scan` na CI

Você tem uma única fonte da verdade e nenhuma conta por palavra, mas o stack se limita a frameworks JavaScript e não tem memória de tradução.

  </Tab>
  <Tab label="Híbrido" value="hybrid">

Para um time com uma biblioteca existente e um TMS usado pelo marketing.

- Biblioteca: mantenha a atual, por meio de um adaptador de compatibilidade do Intlayer ou do plugin de sincronização JSON
- Tradução: `intlayer fill` para o app, o TMS para as páginas de marketing
- Gerenciamento: o TMS para os tradutores, o visual editor para os desenvolvedores
- Verificações: `intlayer test` na CI

Ele reduz a conta por palavra nas strings do app sem reescrever nada.

- [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)
- [Regras de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md)

  </Tab>

</Tabs>

## Perguntas frequentes

<FAQ>

<Question title="O que é software de localização?">

Software que adapta um produto a outros idiomas e regiões. Para um app, isso significa uma biblioteca i18n no código, mais ferramentas para extrair, traduzir, revisar, testar e entregar o texto. Um sistema de gerenciamento de tradução é uma dessas ferramentas, não o stack inteiro.

</Question>

<Question title="Existe software de localização gratuito?">

Sim. As bibliotecas i18n são open source. Para o gerenciamento de traduções, o Weblate e o Intlayer são gratuitos para auto-hospedar, e a CLI do Intlayer traduz com a sua própria chave de IA. TMS hospedados costumam oferecer um pequeno plano grátis.

</Question>

<Question title="A IA pode substituir as ferramentas de localização?">

A IA substitui a maior parte da etapa de tradução, não o resto. Você ainda precisa de uma biblioteca para renderizar o texto, de verificações para pegar o que o modelo deixou passar e de uma forma de as pessoas revisarem e corrigirem.

</Question>

</FAQ>

## Para ir mais longe

- [O que é um sistema de gerenciamento de tradução](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/translation_management_system.md)
- [Como traduzir seu app para vários idiomas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_translate_an_app.md)
- [Alternativa ao Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md)
- [Alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md)
- [Alternativa ao Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/phrase.md)
- [Benchmark de bibliotecas i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/benchmark/index.md)
