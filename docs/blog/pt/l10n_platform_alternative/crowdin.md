---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "Alternativa open source ao Crowdin para apps JavaScript"
description: "Procurando uma alternativa mais barata ao Crowdin? O Intlayer é open source, pode ser auto-hospedado de graça e traduz com suas próprias chaves de IA."
keywords:
  - alternativa ao crowdin
  - alternativas ao crowdin
  - alternativa open source ao crowdin
  - preços do crowdin
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versão inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Uma alternativa open source ao Crowdin para apps JavaScript

O Crowdin é um TMS (translation management system) maduro. Ele lê quase qualquer formato de arquivo, reúne uma grande comunidade de tradutores e é gratuito para projetos open source públicos. Se você localiza um app mobile, um backend PHP e uma central de ajuda no mesmo lugar, ele é difícil de substituir.

Esta página trata de um caso mais específico: um app JavaScript ou TypeScript em que um modelo de IA já produz a maior parte das traduções e os desenvolvedores as revisam. Nesse cenário, um TMS hospedado acrescenta uma etapa de sincronização, uma cobrança por palavra e uma segunda cópia do seu conteúdo ao lado do código.

## Índice

<TOC/>

## Resposta curta

Fique com o Crowdin se:

- você também traduz conteúdo fora do JavaScript: XML do Android, strings do iOS, PHP, documentos do Office;
- tradutores voluntários ou de agência trabalham todos os dias no editor do Crowdin;
- seu projeto é público e open source, e o plano Free o cobre.

Considere o Intlayer se:

- seu app roda em React, Next.js, Vue, Nuxt, Svelte, Angular, Solid ou outro framework JavaScript;
- a IA faz a maior parte da tradução e você prefere pagar o provedor do modelo a uma plataforma por palavra;
- você precisa auto-hospedar, ou quer o conteúdo tipado e revisado na codebase.

## Quanto custa o Crowdin

O Crowdin cobra por hosted words: as palavras dos seus arquivos de origem multiplicadas pelo número de idiomas de destino. Um arquivo de 500 palavras em um projeto com 10 idiomas de destino consome 5.000 hosted words.

Planos listados na página de preços do Crowdin em 10 de dezembro de 2026:

| Plano    | Preço (cobrança anual)  | Hosted words                                  |
| :------- | :---------------------- | :-------------------------------------------- |
| Free     | US$ 0                   | 40.000, um projeto privado, projetos públicos |
| Pro      | a partir de US$ 75/mês  | 80.000                                        |
| Team     | a partir de US$ 450/mês | 500.000                                       |
| Business | sob consulta            | personalizado                                 |

Um app com 8.000 palavras de origem em 10 idiomas já preenche o plano Pro, e cada novo locale soma o texto de origem inteiro de novo.

## O Crowdin e as bibliotecas de i18n

O Crowdin financia boa parte do ecossistema de i18n em JavaScript:

- o `next-intl` exibia o Crowdin como parceiro no README até a versão 4.15;
- o README do Lingui traz um logo de parceiro do Crowdin, e o segundo committer mais ativo do projeto é engineering lead no Crowdin;
- o Crowdin patrocina o mantenedor do `vue-i18n` no GitHub.

O Crowdin não comprou esses projetos, que continuam sob licença MIT. O financiamento os mantém vivos, e também orienta o roadmap deles. O Crowdin ganha com as palavras armazenadas e processadas na plataforma, então uma biblioteca que traduzisse seu app de graça, dentro do seu repo, com seu próprio modelo, concorreria com o produto principal dele.

O Intlayer não vende nada por palavra. O comando `fill` chama o modelo com a sua própria chave, e o CMS auto-hospedado é o mesmo código da versão cloud, sem limites.

## O que o Intlayer faz de diferente

<iframe title="Visual Editor + CMS para o seu app web: Intlayer explicado" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

O Intlayer começou como biblioteca de i18n e ganhou um CMS ao redor. As partes que substituem um TMS:

- Cada componente declara seu conteúdo em um arquivo `.content.ts` ou JSON ao lado dele. Os tipos são gerados a partir desse conteúdo, então um locale faltando quebra o build, e não existe nenhum projeto remoto para manter sincronizado.
- `npx intlayer fill` traduz os campos novos ou alterados com a sua própria chave da OpenAI, Anthropic, Mistral ou Gemini, ou com um modelo local via Ollama ou LM Studio. Você paga o provedor diretamente.
- O CMS e o visual editor são distribuídos como imagens Docker, seja um container all-in-one, seja um stack Compose. Tudo é Apache-2.0 + Commons Clause, sem limite de assentos, palavras ou projetos.
- No visual editor, você clica em um texto do seu app em execução e o edita. A alteração é gravada no arquivo de conteúdo certo e passa pela sua revisão habitual.
- Na CI, `intlayer test` lista as traduções faltando, e `intlayer scan` audita uma página publicada: `hreflang`, links canônicos, `<html lang>` e quanto conteúdo de outros locales vai junto no JavaScript.
- Os adaptadores de compatibilidade mantêm as APIs do `next-intl`, `vue-i18n`, Lingui, `react-i18next` e `react-intl`, e seus arquivos JSON ou PO ficam onde estão.

- [guia de auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/scan.md)
- [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)

## Lado a lado

|                         | Crowdin                                         | Intlayer                                      |
| :---------------------- | :---------------------------------------------- | :-------------------------------------------- |
| Licença                 | Plataforma proprietária, CLI e SDKs open source | Apache-2.0 (CMS: Commons Clause)              |
| Hospedagem              | Cloud do Crowdin                                | Auto-hospedado de graça, ou cloud do Intlayer |
| Cobrança                | Hosted words, por plano                         | Grátis auto-hospedado, custo do seu modelo    |
| Tradução com IA         | Integrada, nos planos do Crowdin                | Sua própria chave ou um modelo local          |
| Fonte da verdade        | Projeto do Crowdin, sincronizado com o repo     | O repo e, opcionalmente, o CMS                |
| Tipagem                 | Depende da sua biblioteca de i18n               | Gerada a partir do conteúdo                   |
| Edição em contexto      | Sim                                             | Sim, grava nos arquivos de conteúdo           |
| Formatos de arquivo     | Dezenas: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown             |
| Plataformas             | Qualquer uma                                    | Apenas frameworks JavaScript                  |
| Tradutores humanos      | Marketplace de fornecedores e comunidade        | Seus próprios revisores                       |
| Auditoria de i18n e SEO | Não                                             | `intlayer scan`, extensão do Chrome           |

## Onde o Intlayer fica devendo

- Ele cobre apenas frameworks JavaScript. Não há suporte a PHP, Ruby, Python, Java, .NET, iOS nativo ou Android nativo. React Native e Expo são suportados.
- Não há memória de tradução, gerenciador de glossário nem marketplace de fornecedores. Terminologia e tom vão no prompt `applicationContext` da configuração de IA.
- Auto-hospedar não custa nada em licenças, mas backups, atualizações, o servidor de e-mail e o custo do modelo ficam por sua conta.
- O ecossistema é menor. O Crowdin tem anos de integrações com ferramentas de design, centrais de ajuda e agências de tradução.

## Saindo do Crowdin

<Steps>
<Step number={1} title="Baixe suas traduções uma última vez">

Rode `crowdin download` para que o seu repo tenha a versão mais recente de cada locale.

</Step>
<Step number={2} title="Mantenha sua biblioteca atual">

Instale o adaptador de compatibilidade da sua biblioteca, ou o plugin de sincronização JSON ou PO. Componentes e arquivos de mensagens continuam como estão.

- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)
- [plugin sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-po.md)

</Step>
<Step number={3} title="Traduza na sua máquina, depois na CI">

Adicione um provedor de IA em `intlayer.config.ts`, rode `npx intlayer fill` e revise o diff. Depois rode o mesmo comando na CI a cada pull request.

- [guia de CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/CI_CD.md)

</Step>
<Step number={4} title="Dê um editor a quem não programa, se precisar">

Inicie o visual editor para o conteúdo dos desenvolvedores, ou auto-hospede o CMS para o conteúdo de um time de marketing.

</Step>
</Steps>

<iframe title="Como automatizar suas traduções JSON do next-intl usando Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Perguntas frequentes

<FAQ>

<Question title="O Crowdin é open source?">

Não. A plataforma é proprietária. A CLI e vários SDKs são open source no GitHub, e projetos open source públicos podem usar a plataforma de graça.

</Question>

<Question title="Existe uma alternativa gratuita ao Crowdin?">

Para apps JavaScript, o Intlayer auto-hospedado é gratuito e sem limite de uso: você só paga o seu provedor de IA. Para qualquer formato de arquivo, o Weblate é um TMS totalmente open source sob GPL, mais próximo do funcionamento do Crowdin. O Tolgee é open core: a maior parte do código é Apache-2.0, e os recursos enterprise exigem uma chave de licença.

</Question>

<Question title="Existe uma alternativa mais barata ao Crowdin que usa IA em vez de tradutores humanos?">

Sim. Com o Intlayer, a chamada à IA vai direto da sua máquina ou da sua CI para o seu provedor, então uma tradução custa o que o modelo cobra pelos tokens, sem margem por palavra.

</Question>

<Question title="Crowdin ou Lokalise?">

Os dois são TMS hospedados cobrados por palavras, com medidores diferentes. O Crowdin conta hosted words, as palavras armazenadas vezes os idiomas de destino. O Lokalise conta processed words, cada palavra criada ou atualizada, inclusive por IA ou tradução automática. Conteúdo estável favorece o modelo do Lokalise; atualizações frequentes favorecem o do Crowdin. Veja a [alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md).

- [alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="Posso manter next-intl, Lingui ou vue-i18n?">

Sim. Os adaptadores de compatibilidade mantêm a API deles, então você pode adotar primeiro a CLI, o editor e o CMS, e migrar os componentes depois, se quiser.

</Question>

</FAQ>

## Para ir mais longe

- [Alternativa ao Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/phrase.md)
- [Alternativa ao Lokalise](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/Lokalise.md)
- [Automatizar traduções em CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_studio.md)
- [A melhor biblioteca de i18n para React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/how_to_pick_react_i18n_library.md)
