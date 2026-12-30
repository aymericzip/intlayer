---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "O que é um sistema de gerenciamento de tradução (TMS)? Guia 2027"
description: "O que faz um sistema de gerenciamento de tradução, como os TMS cobram, quais são open source e quando um time de desenvolvimento que traduz com IA pode viver sem um."
keywords:
  - sistema de gerenciamento de tradução
  - TMS
  - o que é um TMS
  - sistema de gerenciamento de tradução open source
  - software de gerenciamento de tradução
  - TMS gratuito
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# O que é um sistema de gerenciamento de tradução, e você ainda precisa de um?

Um sistema de gerenciamento de tradução (TMS, de translation management system) é um software que guarda o texto de um produto em todos os idiomas, envia esse texto para tradutores ou para tradução automática e devolve os arquivos traduzidos ao produto. Ele fica entre o código, onde as strings são usadas, e as pessoas que as traduzem.

Durante vinte anos essa camada intermediária foi necessária: tradutores não conseguiam trabalhar em um repositório Git, e traduzir era lento e caro o bastante para exigir um workflow. Os grandes modelos de linguagem tornaram a tradução rápida e barata, o que tira boa parte da razão de ser desse workflow. A seguir: o que um TMS faz hoje, como ele é cobrado, quais são open source e quando um time de desenvolvimento pode dispensá-lo.

## Índice

<TOC/>

## O que um TMS faz

A maioria dos TMS cobre as mesmas tarefas:

- Sincronização com o código: uma CLI ou integração com o Git envia as strings de origem para a plataforma e traz as traduções de volta como arquivos ou pull requests.
- Um editor para tradutores: uma string por vez, com o texto de origem, comentários, capturas de tela ou uma prévia ao vivo da página.
- Memória de tradução e glossário: frases já traduzidas são reaproveitadas, e os termos combinados são aplicados.
- Tradução automática e com IA: um primeiro rascunho do DeepL, do Google ou de um grande modelo de linguagem.
- Workflow: atribuir idiomas, revisar, aprovar e acompanhar o progresso por locale.
- Verificações de qualidade: placeholders faltando, limites de tamanho, termos inconsistentes.
- Entrega: arquivos no repo, ou atualizações over-the-air por uma CDN para apps mobile.

## Como os TMS cobram

Três medidores, muitas vezes combinados:

| Medidor         | O que conta                                                             | Exemplo                                                             |
| :-------------- | :---------------------------------------------------------------------- | :------------------------------------------------------------------ |
| Hosted words    | Palavras de origem vezes idiomas de destino, enquanto estão armazenadas | Crowdin: 500 palavras em 10 idiomas usam 5.000 hosted words         |
| Processed words | Cada palavra criada ou atualizada, por uma pessoa, importação ou IA     | Lokalise: uma passada de IA em texto alterado conta de novo         |
| Assentos        | Pessoas com acesso, às vezes por papel                                  | Assentos de desenvolvedor, tradutor e revisor com preços diferentes |

Além da plataforma, alguns fornecedores vendem tradução humana por palavra. O Phrase anuncia tradução profissional a partir de US$ 0,06 por palavra.

Para comparar preços, projete-os no seu próprio crescimento: hosted words sobem a cada novo locale, processed words a cada edição (inclusive as da IA), e assentos com o time.

## O panorama dos TMS

Preços tirados da página de preços de cada fornecedor em 10 de dezembro de 2026.

| TMS      | Licença                                   | Auto-hospedagem        | Base de cobrança                                                |
| :------- | :---------------------------------------- | :--------------------- | :-------------------------------------------------------------- |
| Crowdin  | Proprietária                              | Não                    | Hosted words, Pro a partir de US$ 75/mês (anual)                |
| Lokalise | Proprietária                              | Não                    | Processed words, a partir de US$ 149/mês                        |
| Phrase   | Proprietária                              | Não                    | Planos de plataforma, mais tradução por palavra                 |
| Locize   | Proprietária, feita pelo time do i18next  | Não                    | Palavras e idiomas, plano grátis e depois a partir de US$ 7/mês |
| Tolgee   | Open core: Apache-2.0 mais uma licença EE | Sim                    | Cloud a partir de 59 €/mês (anual), chave de licença EE         |
| Weblate  | GPL-3.0                                   | Sim                    | Auto-hospedado grátis, hospedagem paga                          |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Sim, sem limite de uso | Auto-hospedado grátis, planos cloud                             |

Vários fornecedores de TMS também financiam bibliotecas de i18n. O README do i18next apresenta o Locize como o serviço oficial dos seus criadores. O Crowdin já patrocinou `next-intl`, Lingui e `vue-i18n`. O Paraglide entrou para a General Translation em novembro de 2026. Uma biblioteca financiada por uma plataforma que cobra por palavra tem pouco motivo para tornar a tradução gratuita dentro do seu repo.

## TMS open source

Se você precisa ser dono da plataforma, olhe estes três:

- O Weblate é totalmente open source sob GPL e lê a maioria dos formatos de arquivo. É o equivalente open source mais próximo de um TMS hospedado clássico, com memória de tradução.
- O Tolgee é open core. A maior parte do código é Apache-2.0, mas os binários oficiais incluem módulos enterprise sob uma licença separada, liberados por uma chave.
- O Intlayer é MIT (Studio: Apache 2.0 + Commons Clause) de ponta a ponta: biblioteca, CLI, visual editor, backend do CMS e dashboard. No modo auto-hospedado, o backend não tem limite de assentos, palavras ou projetos, e a IA roda com o seu próprio provedor. Ele só atende frameworks JavaScript e não tem memória de tradução.

- [Guia de auto-hospedagem do Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

## Você ainda precisa de um TMS?

<iframe title="Tudo sobre i18n: o guia completo de internacionalização web" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Um TMS pressupõe um catálogo central por locale, editado fora do código por pessoas que não usam Git. Quando isso é verdade, ele é a ferramenta certa.

Você provavelmente precisa de um se:

- tradutores ou agências fazem a maior parte do trabalho e precisam de memória de tradução e glossários;
- o produto abrange várias plataformas: web, iOS e Android nativos, e-mails do backend, documentos;
- uma revisão jurídica ou de marca precisa aprovar cada string antes da release.

Você provavelmente pode dispensá-lo se:

- os desenvolvedores escrevem os textos e revisam as traduções em pull requests;
- um modelo de IA produz o primeiro rascunho de cada locale;
- o app é feito com um único framework JavaScript.

Nesse segundo caso, as tarefas do TMS passam para o repo. O conteúdo fica ao lado do componente, a CLI preenche os locales que faltam com a sua própria chave de IA, a CI falha quando falta uma tradução, e um visual editor ou um CMS atende quem não escreve código. É em torno desse funcionamento que o [TMS do Intlayer](https://intlayer.org/tms) foi construído.

- [TMS do Intlayer](https://intlayer.org/tms)
- [Automatizar traduções em CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_in_ci_cd_pipelines.md)
- [i18n por componente ou centralizada](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/per-component_vs_centralized_i18n.md)

## Perguntas frequentes

<FAQ>

<Question title="Qual a diferença entre um TMS e uma ferramenta CAT?">

Uma ferramenta CAT (tradução assistida por computador) é o editor em que o tradutor trabalha, com memória de tradução e sugestões de termos. Um TMS gerencia todo o fluxo em volta: projetos, arquivos, pessoas, prazos e entrega. A maioria dos TMS modernos inclui um editor CAT.

</Question>

<Question title="Qual a diferença entre um TMS e um CMS?">

Um CMS gerencia conteúdo: páginas, artigos, dados de produto, geralmente primeiro em um só idioma. Um TMS gerencia a tradução de conteúdo que fica em outro lugar. CMS headless com localização integrada, como o Intlayer Studio, borram essa fronteira para o conteúdo de um app.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)

</Question>

<Question title="Existe um sistema de gerenciamento de tradução gratuito?">

O Weblate e o Intlayer são gratuitos para auto-hospedar, sem limite de uso. A versão auto-hospedada do Tolgee é gratuita para a parte Apache-2.0. O Crowdin é gratuito para projetos open source públicos, e vários TMS hospedados têm um pequeno plano grátis.

</Question>

<Question title="Qual é o melhor TMS para desenvolvedores?">

Depende de quem traduz. Se são tradutores, escolha o TMS com a melhor integração Git para o seu stack e um medidor que combine com o seu ritmo de releases. Se são os desenvolvedores e a IA, uma biblioteca com tradução por IA na CLI elimina totalmente a etapa de sincronização. As [páginas de alternativas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md) comparam as principais opções.

- [páginas de alternativas](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Para ir mais longe

- [Alternativa ao Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md)
- [Alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md)
- [Alternativa ao Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/phrase.md)
- [Ferramentas de localização de software para apps JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/software_localization_tools.md)
- [O que é internacionalização](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/what_is_internationalization.md)
