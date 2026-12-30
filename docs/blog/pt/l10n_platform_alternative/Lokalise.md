---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "Alternativa open source ao Lokalise para apps JavaScript"
description: "O Lokalise agora cobra por palavras processadas, IA incluída. O Intlayer é uma alternativa open source para apps JS: auto-hospedado, suas próprias chaves de IA, conteúdo tipado."
keywords:
  - alternativa ao lokalise
  - concorrentes do lokalise
  - preços do lokalise
  - alternativa open source ao lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: Versão inicial
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# Uma alternativa open source ao Lokalise para apps JavaScript

O Lokalise ficou conhecido como o sistema de gerenciamento de tradução (TMS) que os desenvolvedores não se importavam de usar: um editor limpo, uma API sólida, um plugin do Figma e atualizações over-the-air para apps mobile. Para um time de produto que publica web, iOS e Android a partir de um único conjunto de chaves, ele continua fazendo isso bem.

O Lokalise agora cobra por palavras processadas, e a tradução com IA entra na conta. Se a IA produz a maior parte das suas traduções, você paga a tarifa por palavra do seu plano por um trabalho que custa bem menos no provedor do modelo.

## Índice

<TOC/>

## Resposta curta

Fique com o Lokalise se:

- você publica apps nativos de iOS e Android e depende de atualizações de strings over-the-air;
- designers trabalham os textos no Figma antes de os desenvolvedores escreverem o código;
- você quer uma plataforma hospedada, sem infraestrutura para manter.

Considere o Intlayer se:

- seu produto é um app web feito com React, Next.js, Vue, Nuxt, Svelte, Angular ou outro framework JavaScript;
- a IA faz a maior parte da tradução e o que você paga é a cota de palavras processadas;
- você quer o conteúdo tipado na codebase, ou precisa auto-hospedar.

## Como o Lokalise cobra hoje

Os planos do Lokalise se baseiam em palavras processadas, não em chaves nem em assentos. Segundo a central de ajuda, uma palavra conta quando uma operação cria ou atualiza conteúdo no idioma base ou em um idioma de destino, seja à mão, por importação, por IA ou por tradução automática. Uma chave apagada e importada de novo conta outra vez.

Planos listados na página de preços do Lokalise em 10 de dezembro de 2026:

| Plano      | Preço         |
| :--------- | :------------ |
| Explorer   | US$ 149/mês   |
| Growth     | US$ 379/mês   |
| Advanced   | US$ 1.049/mês |
| Enterprise | sob consulta  |

Para um time que traduz primeiro com IA, cada mudança no texto de origem que dispara uma nova passada de IA conta as palavras de novo, e o preço da tradução com IA segue o plano, não o custo real do modelo.

## O mesmo ciclo com o Intlayer

<iframe title="Visual Editor + CMS para o seu app web: Intlayer explicado" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

O Intlayer mantém o ciclo dentro do seu repo e da sua CI:

- Cada componente tem um arquivo `.content.ts` ou JSON com todos os locales. Os tipos são gerados: o `tsc` acusa uma chave faltando e o build acusa um locale faltando.
- `npx intlayer fill` envia só os campos novos ou alterados para o seu provedor (OpenAI, Anthropic, Mistral, Gemini) ou para um modelo local via Ollama ou LM Studio. Um arquivo de journal registra o que já foi traduzido, então um texto sem mudança nunca é enviado duas vezes.
- Quem não programa edita o texto no visual editor, que roda sobre o seu app e grava as mudanças nos arquivos de conteúdo. O CMS cuida do conteúdo que precisa mudar sem deploy.
- Você pode usar a cloud do Intlayer, ou auto-hospedar o CMS e o editor com Docker. A versão auto-hospedada é Apache-2.0 + Commons Clause, sem limite de assentos, palavras ou projetos.
- `intlayer scan` audita uma página publicada: `hreflang`, links canônicos, `<html lang>` e conteúdo de outros locales vazando para o bundle JavaScript, algo que um TMS não verifica.

- [comando fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/fill.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/intlayer_visual_editor.md)
- [guia de auto-hospedagem](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md)
- [comando scan](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/scan.md)

## Lado a lado

|                         | Lokalise                                     | Intlayer                                      |
| :---------------------- | :------------------------------------------- | :-------------------------------------------- |
| Licença                 | Proprietária                                 | Apache-2.0 (CMS: Commons Clause)              |
| Hospedagem              | Cloud do Lokalise                            | Auto-hospedado de graça, ou cloud do Intlayer |
| Cobrança                | Palavras processadas, por plano              | Grátis auto-hospedado, custo do seu modelo    |
| Tradução com IA         | Integrada, conta como palavras processadas   | Sua própria chave ou um modelo local          |
| Fonte da verdade        | Projeto do Lokalise, sincronizado com o repo | O repo e, opcionalmente, o CMS                |
| Tipagem                 | Depende da sua biblioteca de i18n            | Gerada a partir do conteúdo                   |
| Ferramentas de design   | Plugin do Figma                              | Nenhuma                                       |
| Mobile                  | SDKs de iOS e Android, over-the-air          | Apenas React Native e Expo                    |
| Plataformas             | Qualquer uma                                 | Apenas frameworks JavaScript                  |
| Auditoria de i18n e SEO | Não                                          | `intlayer scan`, extensão do Chrome           |

## Onde o Intlayer fica devendo

- Ele cobre apenas frameworks JavaScript: nada de iOS ou Android nativos, nem PHP, Ruby, Python, Java ou .NET.
- Não há integração com ferramentas de design, então textos escritos no Figma precisam ser passados à mão.
- Não há memória de tradução nem gerenciador de glossário. Terminologia e tom vão no prompt `applicationContext`.
- Auto-hospedar exige tempo de operação. Se você não quer operar nada, use a versão cloud ou fique em um TMS hospedado.

## Perguntas frequentes

<FAQ>

<Question title="Biblioteca de i18n open source ou TMS: o que é melhor para um time liderado por desenvolvedores?">

Para um time em que os desenvolvedores escrevem e revisam os textos, uma biblioteca com tradução por IA na CLI costuma ganhar: uma única fonte da verdade, sem sincronização e com tipos em cada chave. Um TMS se justifica quando quem não programa traduz a maior parte do conteúdo, ou quando o produto abrange plataformas que a biblioteca não cobre.

</Question>

<Question title="Quais são os principais concorrentes do Lokalise?">

TMS hospedados: Crowdin, Phrase, Transifex, Smartling. Open source: Weblate sob GPL, e Tolgee, que é open core. Para apps JavaScript que traduzem com IA, o Intlayer substitui o TMS por uma biblioteca, uma CLI e um CMS auto-hospedável.

</Question>

<Question title="Qual plataforma de tradução serve para uma startup sem time de ops?">

Uma hospedada. Com o Intlayer, isso significa a versão cloud, ou só a CLI: `fill` e `test` rodam na sua CI atual sem servidor. Auto-hospedar é grátis, mas deixa backups e atualizações por sua conta.

</Question>

<Question title="Posso sair do Lokalise sem reescrever meus componentes?">

Sim. Baixe seus arquivos do Lokalise e use o adaptador de compatibilidade da sua biblioteca (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) ou o plugin de sincronização JSON. Seus componentes mantêm a API atual.

- [adaptadores de compatibilidade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/compat/index.md)
- [plugin sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/plugins/sync-json.md)

</Question>

</FAQ>

## Para ir mais longe

- [Alternativa ao Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/crowdin.md)
- [Alternativa ao Phrase](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/l10n_platform_alternative/phrase.md)
- [Automatizar traduções em CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/i18n_in_ci_cd_pipelines.md)
- [Detectar traduções faltando](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pt/detecting_missing_translations.md)
