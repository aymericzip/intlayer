---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: configurar o Intlayer no projeto"
description: "Execute intlayer init para adicionar o Intlayer a um projeto existente: ele detecta seu framework ou sua biblioteca de i18n atual, instala os pacotes, escreve a configuração e conecta seu bundler."
keywords:
  - Inicializar
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci gera pipelines do GitLab CI, Bitbucket Pipelines e Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Escrever regras de conteúdo em vez de `compiler.output` e dos plugins sync"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Adiciona init editor. Adiciona init database. Adiciona init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Documentação da configuração dos frameworks, da detecção de bibliotecas i18n, das perguntas interativas e do init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init também registra os plugins de lint / Prettier; adiciona init ai; ignora arquivos .content nas rotas do TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init só instala os pacotes e configura o framework; um subcomando por etapa; --interactive falha sem terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Adicionar subcomando init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Adicionar opção --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Adicionar comando init"
author: aymericzip
---

# Inicializar o Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

O `intlayer init` adiciona o Intlayer a um projeto existente. Ele detecta seu framework, seu gerenciador de pacotes e a biblioteca de i18n que você já usa, depois instala os pacotes e escreve a configuração para você. Quando terminar, siga o guia do seu framework para declarar seu conteúdo.

Todo o resto (tradução com IA, workflows de CI, skills para agentes, servidor MCP, ferramentas do editor, Studio, editor visual, analytics, banco de dados, infraestrutura) é opcional: escolha na [checklist do `--interactive`](#modo-interativo) ou execute o [subcomando dedicado](#configurar-um-passo-de-cada-vez).

## Índice

<TOC/>

## O que ele faz

Executado na raiz do projeto, o `intlayer init`:

1. **Instala os pacotes** da sua stack (por ex. `intlayer`, `react-intlayer`, `vite-intlayer`) e atualiza os pacotes do Intlayer desatualizados.
2. **Cria o arquivo de configuração**: `intlayer.config.ts`, ou `intlayer.config.mjs` em um projeto JavaScript. Um arquivo de configuração existente nunca é sobrescrito.
3. **Configura o TypeScript**: adiciona os tipos do Intlayer (`.intlayer/**/*.ts`) a cada `tsconfig.json`.
4. **Atualiza o `.gitignore`**: adiciona a pasta gerada `.intlayer` a um arquivo existente (pule com `--no-gitignore`).
5. **Conecta seu framework**, veja a [tabela abaixo](#configuracao-do-framework).
6. **Registra os plugins de lint e formatação**: se o projeto usa ESLint (9+) ou oxlint, ou formata com Prettier, ele instala `eslint-plugin-intlayer` / `prettier-plugin-intlayer` e os adiciona à sua configuração. Se não puder editar uma configuração com segurança, ele mostra o snippet para colar.

A configuração gerada declara apenas o inglês, ou os locales dos arquivos de mensagens JSON que encontrar. Adicione os seus em `internationalization.locales` ([referência de configuração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/configuration.md)).

### Configuração do framework

| Framework                                                                      | O que o `init` altera                                                                                                                                                                          |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                             | Envolve o `next.config.ts` com `withIntlayer()`, cria o `proxy.ts` (`middleware.ts` antes do Next.js 16), move suas páginas para `app/[locale]` e envolve o layout raiz com `IntlayerProvider` |
| Next.js Pages Router                                                           | Envolve o `next.config.ts` com `withIntlayer()`                                                                                                                                                |
| TanStack Start (React)                                                         | Adiciona `intlayer()` ao `vite.config.ts`, ignora os arquivos `.content` em `routes/`, move suas rotas para `{-$locale}` e envolve o documento raiz com `IntlayerProvider`                     |
| Apps Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Adiciona o plugin `intlayer()` ao `vite.config.ts` e, com o TanStack Router, ignora os arquivos `.content` em `routes/`                                                                        |
| Nuxt                                                                           | Adiciona o módulo `nuxt-intlayer` ao `nuxt.config.ts`                                                                                                                                          |
| Astro                                                                          | Adiciona a integração `intlayer()` ao `astro.config.mjs`                                                                                                                                       |
| React Native / Expo                                                            | Adiciona o plugin Metro do Intlayer ao `metro.config.js`, ou cria o arquivo                                                                                                                    |
| Express, Fastify, Hono, Elysia, NestJS (sobre Express)                         | Registra o middleware do Intlayer no arquivo de entrada do seu servidor                                                                                                                        |

- Páginas e rotas só são movidas para um segmento de locale quando o locale faz parte da URL ([routing](#opcoes) `prefix-no-default` ou `prefix-all`).
- O código que não pode ser transformado com segurança fica intacto: o comando mostra o que adicionar manualmente.
- `--no-framework-setup` pula a configuração do projeto: arquivo de configuração, `tsconfig.json`, `.gitignore` e arquivos do framework.

### Migrar de outra biblioteca de i18n

Quando o projeto já usa uma biblioteca de i18n (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), o `init` conecta o Intlayer por trás dela:

- instala o adaptador de compatibilidade `@intlayer/*` correspondente
- move a biblioteca original para as `devDependencies`, já que o adaptador ocupa o lugar dela no bundle
- cria o `intlayer.config.ts` com os locales encontrados e uma [regra de conteúdo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/content_rules.md) apontando para seus arquivos de mensagens, como `{ format: 'next-intl' }`
- adiciona o plugin do adaptador ao `vite.config.ts`, `astro.config.mjs`, `next.config.ts` ou `nuxt.config.ts`
- mantém intactos suas rotas, providers e layouts

Suas chamadas de tradução continuam funcionando como estão. Veja o [guia de migração](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/migration.md) de cada biblioteca.

## Modo interativo

```bash
npx intlayer init --interactive
```

O `--interactive` (`-i`) permite escolher o que configurar:

1. **Uma checklist dos passos de configuração**, pré-selecionados exceto o GitHub App, a extensão do Chrome, o editor visual, o analytics, o banco de dados e a infraestrutura (lint e Prettier só quando o projeto já os usa):
   - **Codebase**: pacotes, configuração do projeto, tradução com IA, pipelines de CI, GitHub App
   - **DevTools**: extensão do VS Code, regras de lint, plugin do Prettier, extensão do Chrome
   - **Assistente de código**: skills de IA, servidor MCP, LSP do editor
   - **Studio**: login no Studio, editor visual local, analytics, banco de dados, repositório git, infraestrutura (app desktop ou self-hosting)
2. **O routing por locale** dos apps web, como com `--routing`.
3. **Como você declara seu conteúdo**, como com `--content`: a organização, seu formato e, para catálogos JSON, a sintaxe das mensagens.

As perguntas sobre routing e conteúdo são puladas quando uma biblioteca de i18n existente é detectada, pois ela mantém seu próprio routing e seus catálogos.

O `--interactive` precisa de um terminal. Sem ele (agente de IA, job de CI), o comando falha e lista os [subcomandos](#configurar-um-passo-de-cada-vez) para executar no lugar.

## Opções

- `--project-root [projectRoot]`: a raiz do projeto. Por padrão, a pasta mais próxima com um `package.json`, a partir do diretório de trabalho.
- `-i, --interactive`: escolher os passos de configuração em uma checklist, veja [Modo interativo](#modo-interativo).
- `--routing <routing>`: como o locale aparece nas suas URLs:
  - `prefix-no-default` (padrão): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, o locale vem de um cookie ou de um header
  - `search-params`: `/about?locale=fr`
  - `none`: sem proxy e sem segmento de locale, você gerencia o locale
- `--content <layout>`: como você declara seu conteúdo:
  - `multilingual`: `{fileName}.content.{ts,json}` ao lado do componente, todos os locales em um arquivo (padrão para `ts`, uma regra de conteúdo para `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` ao lado do componente (adiciona uma regra de conteúdo)
  - `centralized`: um arquivo `/locales/{locale}.{json,po}` por locale (adiciona uma regra de conteúdo)
  - `namespaces`: arquivos `/locales/{locale}/{namespace}.{json,po}` (adiciona uma regra de conteúdo)
- `--content-format <format>`: com `--content`. `ts` ou `json` para `multilingual` / `per-locale`, `json` ou `po` para `centralized` / `namespaces`. Por padrão, o primeiro.
- `--message-format <format>`: com `--content centralized` ou `namespaces` em JSON. A sintaxe das mensagens dos arquivos, escrita no `format` da regra: `icu` (padrão), `i18next`, `vue-i18n` ou `intlayer`.
- `--no-gitignore`: não adicionar `.intlayer` ao `.gitignore`.
- `--no-framework-setup`: pular a configuração do projeto.
- `--no-eslint`: não ativar as regras de lint do Intlayer.
- `--no-prettier`: não adicionar o plugin do Prettier do Intlayer.
- `--no-github-actions`: com `--interactive`, nunca gerar os pipelines de CI, mesmo se selecionados.

## Configurar um passo de cada vez

Cada passo da checklist do `--interactive` tem o seu próprio subcomando. Eles nunca fazem perguntas quando os valores são passados como flags, então você pode executá-los a partir de um agente de IA ou de um job de CI (`studio` e `repository` ainda aguardam o seu navegador).

| Comando                                                                        | O que ele configura                                                                                                                                                                                               |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Instala os pacotes do Intlayer que faltam e atualiza os desatualizados                                                                                                                                            |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Arquivo de configuração, TypeScript, `.gitignore` e a [configuração do framework](#configuracao-do-framework)                                                                                                     |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Instala o SDK do provedor de IA, lista os modelos e salva a API key no `.env`                                                                                                                                     |
| `intlayer init ci [--provider <provider>]`                                     | Os pipelines `fill` e `test`, para `github`, `gitlab`, `bitbucket` ou `codeberg`. Por padrão, o host do seu remote `origin`                                                                                       |
| `intlayer init github-app`                                                     | Abre a página de instalação do [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/github_app.md), que adiciona os mesmos pipelines em um pull request. Apenas para repositórios do GitHub |
| `intlayer init vscode-extension`                                               | Recomenda a extensão do Intlayer em `.vscode/extensions.json`                                                                                                                                                     |
| `intlayer init lsp`                                                            | O language server do Intlayer em `.vscode/settings.json`                                                                                                                                                          |
| `intlayer init eslint`                                                         | As regras de lint do Intlayer (ESLint / oxlint), quando o projeto já usa um linter                                                                                                                                |
| `intlayer init prettier`                                                       | O plugin do Prettier do Intlayer, quando o projeto já formata com Prettier                                                                                                                                        |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | A documentação do Intlayer como skills para agentes de IA                                                                                                                                                         |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | O servidor MCP do Intlayer                                                                                                                                                                                        |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Abre a página da loja da extensão de navegador do Intlayer                                                                                                                                                        |
| `intlayer init studio`                                                         | Faz login no Intlayer Studio pelo seu navegador e salva as credenciais no `.env`                                                                                                                                  |
| `intlayer init editor`                                                         | Instala `intlayer-editor` como dependência de desenvolvimento e ativa o editor na sua configuração                                                                                                                |
| `intlayer init analytics`                                                      | Instala o `@intlayer/analytics` para acompanhar qual conteúdo é exibido e fazer testes A/B nele                                                                                                                   |
| `intlayer init database`                                                       | Instala `@intlayer/db` e `zod` para armazenar os dados da aplicação em tabelas multilíngues                                                                                                                       |
| `intlayer init repository`                                                     | Conecta seu repositório git ao projeto do Studio e define as configurações de build, pelo seu navegador                                                                                                           |
| `intlayer init infra --mode <desktop/docker/compose>`                          | O app desktop ou uma stack self-hosted                                                                                                                                                                            |

### A partir de um agente de IA ou de um job de CI

O shell de um agente de IA não tem terminal, então não consegue responder a prompts. Use o comando padrão e depois os subcomandos de que precisar:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Sem terminal:

- `init skills` instala as skills que combinam com a sua stack, a menos que `--skills` esteja definido (por ex. `--skills Usage Content React`).
- `init skills` e `init mcp` usam a plataforma de IA detectada (Claude Code, Cursor, VS Code, Windsurf, …), a menos que `--platform` esteja definido, e falham com a lista de plataformas quando nenhuma é detectada.
- `init mcp` usa o transporte `stdio`, a menos que `--transport` esteja definido.
- `init infra` exige `--mode`, e `init extension` apenas mostra os links das lojas, a menos que `--browser` esteja definido.

O servidor MCP é sempre configurado dentro do projeto (para o Claude Code, em `.mcp.json`).

## Exemplos

```bash
# Prefixar cada URL com o locale
npx intlayer init --routing prefix-all

# Um arquivo .content.ts por componente, com todos os locales
npx intlayer init --content multilingual --content-format ts

# Catálogos JSON centralizados escritos com a sintaxe do i18next
npx intlayer init --content centralized --message-format i18next

# Um pacote de um monorepo
npx intlayer init --project-root ./apps/web

# Deixar o .gitignore como está
npx intlayer init --no-gitignore
```

### Configurar a infraestrutura (app desktop ou self-hosting)

```bash
npx intlayer init infra
```

Pergunta como você quer executar o Intlayer e então baixa e executa o instalador hospedado (`https://intlayer.org/install.sh`, ou `install.ps1` no Windows):

- **App desktop**: instala o dashboard nativo na sua máquina, conectado ao Intlayer Cloud.
- **Docker all-in-one**: dashboard + API + MongoDB + Redis + MinIO em um único container.
- **Docker Compose**: um container por serviço, para um self-hosting escalável.

Pule o menu com `--mode`:

```bash
npx intlayer init infra --mode compose
```

Veja a [referência do `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/infra.md) para as configurações do instalador, e o [guia de self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/self_hosting.md) para o que cada modo configura.

## Exemplo de saída

Em um projeto Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Perguntas Frequentes

<FAQ>

<Question title="Como adicionar i18n a um projeto Next.js, Vite ou Nuxt existente?">

Execute `npx intlayer init` na raiz do projeto. Ele detecta o framework e o gerenciador de pacotes, instala os pacotes, cria o `intlayer.config.ts`, atualiza `tsconfig.json` e `.gitignore` e conecta o bundler ou módulo. Depois, adicione seus idiomas em `internationalization.locales` e declare seu conteúdo. Código que ele não consegue alterar com segurança é mantido como está, com instruções exibidas para você.

</Question>

<Question title="É seguro executar intlayer init duas vezes?">

Sim. O comando é idempotente: uma segunda execução ignora o que já está configurado e nunca sobrescreve um arquivo de configuração existente. Ele atualiza os pacotes Intlayer desatualizados. Se quiser instalar os pacotes sem alterar seus arquivos de configuração, `tsconfig.json`, `.gitignore` ou arquivos do framework, passe `--no-framework-setup`.

</Question>

<Question title="Por que intlayer init --interactive falha no CI ou em um agente de IA?">

A checklist do `--interactive` precisa de um terminal para ler suas respostas, e jobs de CI e shells de agentes não têm um. Execute `npx intlayer init` sem a flag e depois adicione os passos que quiser com os subcomandos, como `intlayer init ci` ou `intlayer init mcp --platform Claude`. Valores passados como flags nunca são perguntados.

</Question>

</FAQ>

## Observações

- O comando é idempotente: você pode executá-lo de novo sem risco, ele pula o que já está configurado.
- Um arquivo de configuração existente nunca é sobrescrito.
- Arquivos `tsconfig.json` sem array `include` (configurações do tipo solution com references) são ignorados.
- O comando termina com erro quando nenhum `package.json` é encontrado na raiz do projeto.
