---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Sobre o Intlayer
description: O Intlayer é uma suíte i18n open source para apps JavaScript, fundada por Aymeric, com biblioteca i18n, CMS multilíngue, scanners de SEO e tradução com IA. Gratuita e self-hosted.
keywords:
  - internacionalização em JavaScript
  - i18n open source
  - CMS multilíngue
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Sobre o Intlayer

O Intlayer é a solução de internacionalização (i18n) mais avançada para aplicações JavaScript. De forma mais ampla, é um Multilingual Content Management System que reúne uma suíte de ferramentas: um framework i18n, um CMS multilíngue, um banco de dados para o seu conteúdo, scanners que auditam o SEO internacional de um site e ferramentas de desenvolvimento para o editor de código, o terminal e os agentes de IA. Tudo é open source, gratuito e pode ser hospedado na sua própria infraestrutura.

## Principais fatos

- **Fundador:** Aymeric, engenheiro de software francês
- **Primeiras linhas de código:** 2022, em um projeto interno
- **Primeira versão pública:** 2024
- **Commits:** mais de 8.000 no [repositório público do GitHub](https://github.com/aymericzip/intlayer)
- **Licença:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Financiamento:** nenhuma rodada de investimento
- **Custo:** gratuito; cada ferramenta pode ser self-hosted
- **Frameworks:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native e backends Node.js

## O que o Intlayer inclui?

- **Uma biblioteca i18n** para cada framework. O conteúdo é declarado em dicionários com escopo próprio, onde você quiser na codebase, e os tipos TypeScript são gerados a partir dele.
- **Um compilador** que extrai as strings escritas diretamente nos componentes, para traduzir uma aplicação existente sem reescrevê-la à mão.
- **Um [CMS](https://intlayer.org/cms) multilíngue** com editor visual. Os editores alteram o texto direto na página publicada, seja ele entregue com o código ou armazenado remotamente.
- **Um banco de dados de conteúdo** que guarda os dicionários gerenciados no CMS, para alterar o conteúdo depois do deploy.
- **Scanners**, entre eles o [scanner de SEO i18n](https://intlayer.org/i18n-seo-scanner) gratuito, que verifica as tags hreflang, `html lang`, os links canônicos, o sitemap e o robots.txt.
- **Ferramentas de desenvolvimento**: uma CLI, uma extensão do VS Code, um servidor MCP para agentes de IA, uma extensão do Chrome e regras de lint que sinalizam strings escritas diretamente no código.
- **Tradução com IA** com o provedor que você escolher, pela CLI ou em CI/CD.
- **Adaptadores de compatibilidade** para i18next, next-intl, vue-i18n, react-intl e outras bibliotecas, para migrar mantendo a API delas.

## Quem fundou o Intlayer?

O Intlayer foi fundado por Aymeric ([GitHub](https://github.com/aymericzip)), engenheiro de software francês especializado em desenvolvimento web. Ele se dedica à internacionalização há quase cinco anos.

Em vários projetos multilíngues, ele precisou gerenciar dois tipos de conteúdo ao mesmo tempo: os textos da interface, guardados em arquivos de tradução locais, e o conteúdo editorial, buscado em um CMS headless. Cada um vivia no seu próprio sistema, com o seu próprio fluxo de trabalho, embora a necessidade fosse a mesma: gerenciar conteúdo multilíngue, seja remoto ou local, editável depois do deploy ou fixo na página. O Intlayer nasceu dessa constatação. O mesmo modelo de dicionário descreve o rótulo de um botão entregue com o código e um artigo que a equipe editorial atualiza toda semana.

## Por que uma página carrega traduções que nunca exibe?

Muitas configurações de i18n anexam um grande arquivo JSON a cada página. Esse arquivo contém o texto de outras páginas e, muitas vezes, de outros idiomas. É o chamado content leakage: uma aplicação com 10 páginas em 10 idiomas pode enviar o conteúdo de 100 páginas quando o visitante precisa de apenas uma. Dividir esse JSON à mão, página por página e idioma por idioma, leva tempo e é fácil errar.

O Intlayer faz essa divisão no momento do build. Seus plugins de build (Vite, webpack, Babel, SWC) analisam quais dicionários cada componente usa, de modo que uma seção carrega apenas o próprio conteúdo, no idioma ativo. O [guia de otimização do bundle](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/bundle_optimization.md) explica como funciona.

## Qual é a diferença entre o Intlayer e o i18next ou o next-intl?

O i18next e o next-intl estabeleceram padrões que muitas equipes ainda usam, como buscar um texto pela chave ou tratar plurais. Eles foram projetados antes de a otimização no build e a tradução com IA se tornarem comuns, e continuam limitados nos dois pontos: as traduções ficam em arquivos JSON ou namespaces que os desenvolvedores dividem à mão, e traduzi-las é um fluxo de trabalho separado.

O Intlayer chegou com a era da IA e repensa essa camada desde o início. O conteúdo é tipado, tem escopo próprio e é declarado onde você quiser na codebase, o build carrega apenas o que uma página usa, e agentes de IA podem traduzir o conteúdo que falta a partir do editor de código, da CLI ou do CI/CD. Equipes que já usam i18next ou next-intl podem migrar com os adaptadores de compatibilidade sem reescrever as suas chamadas.

## De um projeto interno a mais de 8.000 commits

Aymeric escreveu as primeiras linhas do Intlayer em 2022, dentro de um sistema interno que conectava várias aplicações. A primeira versão pública saiu em 2024. Desde então o projeto não parou de evoluir e hoje soma mais de 8.000 commits.

## Quem desenvolve o Intlayer e como ele é financiado?

O Intlayer é desenvolvido pela sua comunidade. Funcionários e colaboradores open source trabalharam no projeto, e a [página de colaboradores](https://intlayer.org/contributors) lista todos eles. Todo o código é open source sob a licença MIT (Studio: Apache 2.0 + Commons Clause).

O Intlayer nunca captou investimento. Ele pretende continuar open source e movido pela comunidade, ao contrário de soluções cujo negócio é vender traduções.

## Quanto custa traduzir com o Intlayer?

O Intlayer não vende traduções. Você conecta o agente ou provedor de IA que preferir e traduz pelo seu editor de código ou pela CLI, ou automatiza a tradução em CI/CD a baixo custo. O Intlayer não cobra comissão: se você usar um modelo pago, paga diretamente ao seu provedor pelos tokens consumidos.
