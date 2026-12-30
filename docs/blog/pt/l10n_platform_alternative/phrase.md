---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source ao Phrase Strings para apps JS"
description: "Phrase Strings comparado ao Intlayer para apps JavaScript: modelo de preços, fluxo do desenvolvedor, tradução com IA usando suas próprias chaves, auto-hospedagem e limites."
keywords:
  - alternativa ao phrase
  - alternativa ao phrase strings
  - alternativa ao memsource
  - phrase tms
  - tms open source
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versão inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# Uma alternativa open source ao Phrase Strings para apps JavaScript

O Phrase são dois produtos sob uma única marca. A Memsource, um sistema de gerenciamento de tradução (TMS) para documentos, comprou o Phrase, uma ferramenta baseada em chaves para strings de software, em janeiro de 2021. As marcas se fundiram em setembro de 2022: o Memsource virou Phrase TMS, e o produto original virou Phrase Strings.

Essa história explica para quem o Phrase foi feito: equipes de localização que tratam a tradução como um departamento, com agências, memórias de tradução, pontuação de qualidade e workflows que cobrem documentos, apps e conteúdo de marketing. Muitas equipes não se parecem nada com isso: alguns desenvolvedores publicam um app JavaScript e traduzem a maior parte dele com IA.

## Índice

<TOC/>

## Resposta curta

Fique com o Phrase se:

- uma equipe de localização gerencia agências e tradutores freelancers, com memória de tradução e pontuação de qualidade;
- você traduz documentos, arquivos do InDesign ou legendas além do seu app;
- o setor de compras exige um fornecedor enterprise com SSO, logs de auditoria e contrato de suporte.

Considere o Intlayer se:

- os desenvolvedores são responsáveis pelas traduções e não há um departamento de localização para equipar;
- seu app roda em React, Next.js, Vue, Nuxt, Svelte, Angular ou outro framework JavaScript;
- você quer tradução com IA cobrada pelo seu provedor de modelos, e a opção de auto-hospedar tudo.

## Como o Phrase ganha dinheiro

O Phrase vende seus planos em três linhas: empresas, desenvolvedores e designers, e freelancers e LSPs. A página de preços também vende tradução profissional pela plataforma, a partir de US$ 0,06 por palavra (verificado em 10 de dezembro de 2026).

É um negócio legítimo, e a plataforma foi construída em torno dele: rascunhos com IA, pontuações de qualidade que marcam segmentos para revisão humana e fornecedores a um clique. Se o seu app só precisa de tradução com IA revisada pelo desenvolvedor que escreveu a funcionalidade, você paga por um pipeline que não usa.

## O fluxo do desenvolvedor, comparado

Com o Phrase Strings, o código guarda as chaves e a plataforma guarda o texto. Um ciclo típico:

1. Um desenvolvedor adiciona chaves a um arquivo JSON ou YAML e envia com a CLI do Phrase ou a sincronização com o GitHub.
2. Tradutores ou a IA preenchem os outros locales no Phrase.
3. O desenvolvedor baixa as traduções antes da release.

Com o Intlayer, o ciclo fica no repo:

1. Um desenvolvedor escreve o componente e o arquivo `.content.ts` dele, ou deixa o `npx intlayer extract` tirar as strings do componente.
2. `npx intlayer fill` traduz os locales que faltam com a sua própria chave de IA.
3. `npx intlayer test` quebra a CI se ainda faltar algum locale.

<iframe title="Como automatizar suas traduções JSON do next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Sem etapa de sincronização, não há conflito entre o repo e a plataforma, nem release travada por um pull que ninguém rodou. Quem não programa continua tendo uma interface: o visual editor edita o app em execução e grava nos arquivos de conteúdo, e o CMS edita o conteúdo que muda sem deploy.

- [comando extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/extract.md)
- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)
- [comando test](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/test.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)

## Lado a lado

|                         | Phrase Strings                                          | Intlayer                                      |
| :---------------------- | :------------------------------------------------------ | :-------------------------------------------- |
| Feito para              | Equipes de localização, agências, grandes empresas      | Desenvolvedores que publicam apps JavaScript  |
| Licença                 | Proprietária                                            | MIT (Studio: Apache 2.0 + Commons Clause)     |
| Hospedagem              | Cloud do Phrase                                         | Auto-hospedado de graça, ou cloud do Intlayer |
| Tradução com IA         | Integrada, nos planos do Phrase                         | Sua própria chave ou um modelo local          |
| Tradução humana         | Vendida na plataforma, a partir de US$ 0,06 por palavra | Seus próprios revisores                       |
| Memória de tradução, QA | Sim                                                     | Não                                           |
| Fonte da verdade        | Projeto do Phrase, sincronizado com o repo              | O repo e, opcionalmente, o CMS                |
| Tipagem                 | Depende da sua biblioteca de i18n                       | Gerada a partir do conteúdo                   |
| Agentes de IA           | Servidor MCP                                            | Servidor MCP, Agent Skills, LSP               |
| Documentos              | Sim, via Phrase TMS                                     | Apenas Markdown (`intlayer doc translate`)    |
| Plataformas             | Qualquer uma                                            | Apenas frameworks JavaScript                  |
| Auditoria de i18n e SEO | Não                                                     | `intlayer scan`, extensão do Chrome           |

## Onde o Intlayer fica devendo

- Ele não tem nenhuma das ferramentas de que uma equipe de localização depende: nada de memória de tradução, gerenciador de glossário, pontuação de qualidade ou gestão de fornecedores. Terminologia e tom vão no prompt `applicationContext`.
- Markdown é o único formato de documento. Word, InDesign e legendas não são suportados.
- Ele cobre apenas frameworks JavaScript: nada de PHP, Ruby, Python, Java, .NET, iOS nativo ou Android nativo. React Native e Expo são suportados.
- Se você auto-hospedar, backups, atualizações e o custo do modelo ficam por sua conta.

## O que o "grátis" cobre

O Intlayer é MIT (Studio: Apache 2.0 + Commons Clause) de ponta a ponta: a biblioteca, a CLI, o visual editor, o backend do CMS e o dashboard. No modo auto-hospedado, o backend desliga a cobrança por completo: sem limite de assentos, projetos ou armazenamento, e a IA roda com a configuração do seu próprio provedor. A cloud hospedada do Intlayer tem planos pagos para equipes que preferem não manter servidores.

Você continua pagando duas coisas: a máquina onde ele roda e os tokens que o seu modelo consome.

- [guia de auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)

## Perguntas frequentes

<FAQ>

<Question title="Phrase e Memsource são a mesma coisa?">

A Memsource comprou o Phrase em janeiro de 2021, e as duas marcas se fundiram em setembro de 2022. O Memsource TMS virou Phrase TMS, e o produto Phrase original virou Phrase Strings.

</Question>

<Question title="Existe uma alternativa open source ao Phrase?">

Para apps JavaScript, o Intlayer substitui o Phrase Strings e pode ser auto-hospedado sob Apache-2.0 + Commons Clause. Para tradução de documentos e workflows clássicos de TMS, o Weblate é totalmente open source sob GPL. O Tolgee é open core: a maior parte do código é Apache-2.0, e os recursos enterprise exigem uma chave de licença.

</Question>

<Question title="O Intlayer se integra a um stack existente?">

Sim, se o stack for JavaScript. Os adaptadores de compatibilidade mantêm as APIs do `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` e Lingui, e os plugins de sincronização deixam seus arquivos JSON ou PO como estão.

- [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

</Question>

<Question title="Posso usar o Phrase e o Intlayer juntos?">

Sim. O Intlayer pode gravar o conteúdo em arquivos JSON ou PO, que o Phrase Strings importa. Você pode manter o Phrase para documentos de marketing e deixar os desenvolvedores cuidarem do app com o Intlayer.

</Question>

</FAQ>

## Para ir mais longe

- [Alternativa ao Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md)
- [Alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md)
- [Automatizar traduções em CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
