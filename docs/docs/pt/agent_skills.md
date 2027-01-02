---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Agent Skills do Intlayer para agentes de código com IA"
description: "Dê ao seu agente de código com IA as skills do Intlayer: guias de configuração para conteúdo, metadados, sitemaps e server actions."
keywords:
  - Intlayer
  - Agent Skills
  - Agente de IA
  - Internacionalização
  - Documentação
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Init history"
author: aymericzip
---

# Agent Skills

## Inicialização

### Usando a CLI

`intlayer init skills` é a maneira mais fácil de configurar as Agent Skills. Deteta o seu ambiente e instala os arquivos de configuração de que as suas plataformas precisam.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Usando o SDK Vercel Skill

```bash
npx skills add aymericzip/intlayer-skills
```

### Usando a extensão do VS Code

1. Abra a Paleta de Comandos (Ctrl+Shift+P ou Cmd+Shift+P).
2. Digite `Intlayer: Setup AI Agent Skills`.
3. Escolha a plataforma que você usa (ex: `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Escolha as Agent Skills que deseja instalar (ex: `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Pressione Enter.

## Lista de Agent Skills

**intlayer-config**

- Ensina ao agente as configurações i18n do seu projeto, para configurar com precisão localidades, padrões de roteamento e estratégias de fallback.

**intlayer-cli**

- Permite ao agente gerenciar sozinho as traduções pela linha de comando: auditar traduções ausentes, construir dicionários e sincronizar conteúdo.

**intlayer-angular**

- Ensina o agente a implementar padrões i18n reativos e sinais seguindo as melhores práticas do Angular.

**intlayer-astro**

- Cobre traduções do lado do servidor e os padrões de roteamento localizado específicos do Astro.

**intlayer-content**

- Ensina o agente a construir dicionários ricos, dinâmicos e localizados com nós de conteúdo como pluralização, condições e markdown.

**intlayer-next-js**

- Cobre i18n em componentes Server e Client do Next.js, com otimização de SEO e roteamento localizado.

**intlayer-react**

- Cobre componentes e hooks i18n declarativos em qualquer ambiente baseado em React.

**intlayer-preact**

- Ensina o agente a escrever componentes Preact leves e localizados com o hook `useIntlayer`.

**intlayer-solid**

- Usa a reatividade granular do SolidJS para conteúdo localizado de alto desempenho.

**intlayer-svelte**

- Ensina o agente a usar stores do Svelte e sintaxe idiomática para conteúdo localizado reativo e com segurança de tipos em aplicativos Svelte e SvelteKit.

**intlayer-remote-content**

- Permite ao agente integrar e gerenciar conteúdo remoto, incluindo sincronização em tempo real e tradução remota via Intlayer Studio.

**intlayer-usage**

- Ensina ao agente a estrutura de projeto e os fluxos de declaração de conteúdo mais eficientes para i18n.

**intlayer-vue**

- Cobre padrões do Vue, incluindo Composables e suporte a Nuxt, para aplicações web localizadas.

**intlayer-compiler**

- O agente escreve as strings traduzíveis diretamente no seu código: o conteúdo é extraído automaticamente, sem arquivos de dicionário manuais.

**intlayer-bundle-optimization**

- Ensina o agente a reduzir o tamanho do bundle ao remover campos não utilizados dos dicionários com `build.purge`, encurtar as chaves com `build.minify` e escolher como carregar os dicionários com `importMode`.

**intlayer-dynamic-dictionaries**

- Ensina o agente a agrupar vários ficheiros de conteúdo sob a mesma chave de dicionário e a usar `useIntlayer` para selecionar um elemento de uma coleção com `item` ou uma variante do conteúdo com `variant`.

**intlayer-lit**

- Ensina o agente a traduzir web components Lit com os ReactiveControllers `useIntlayer` e `useLocale`.

**intlayer-vanilla**

- Permite ao agente localizar páginas em JavaScript / TypeScript puro com `vanilla-intlayer`, com ou sem bundler.

**intlayer-remix**

- Fornece ao agente o middleware de router do Remix 3 e os hooks `useIntlayer` / `useLocale` com âmbito de pedido.

**intlayer-backend**

- Prepara o agente para traduzir respostas do servidor em Express, Fastify, Hono, NestJS, AdonisJS e Elysia através de um padrão partilhado de middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Permite ao agente configurar as ferramentas Intlayer em torno do seu código: regras ESLint para strings hardcoded, o Language Server, as extensões VS Code e Chrome, o servidor MCP e as verificações de tradução em CI/CD.

**intlayer-markdown**

- Ensina o agente a declarar conteúdo Markdown (`md()`, ficheiros `.content.md`, ficheiros externos) e a renderizá-lo com componentes MDX, um `MarkdownProvider` global, Suspense e parsing do lado do servidor.

**intlayer-compat**

- Orienta o agente na migração a partir de i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n ou Lingui com adaptadores de compatibilidade que mantêm a API original, pelo que as chamadas de tradução não precisam de ser reescritas.

**intlayer-database**

- Ensina o agente a declarar tabelas multilingues com Zod, a ler e escrever dados com `@intlayer/db`, a traduzir campos com o Auto Fill e a permitir que os utilizadores editem os seus próprios registos no navegador.

**intlayer-analytics**

- Ensina o agente a medir as visualizações de página e os conteúdos apresentados com `@intlayer/analytics`, a registar objetivos com `useTracker` e a ler os resultados dos testes A/B por variante.

**intlayer-feature-flags**

- Ensina o agente a declarar feature flags tipadas em `intlayer.config.ts`, a ler os seus valores com `useFlag` ou `getFlag` em qualquer framework e a alterá-los no Studio através do Live Content sem repetir o build.

**intlayer-ab-testing**

- Ensina o agente a realizar um teste A/B em conteúdo ou código: declarar a experiência, escrever uma variante por grupo, segmentar os visitantes, medir os objetivos e terminar o teste.

**intlayer-live-content**

- Ensina o agente a configurar, implementar e depurar o `intlayer live`, para que as alterações do Studio cheguem a uma aplicação em execução sem repetir o build.

## Perguntas Frequentes

<FAQ>

<Question title="Quais agentes de código com IA podem usar os Agent Skills do Intlayer?">

`intlayer init skills` é compatível com Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro e outros. Ele detecta sua plataforma quando possível. Caso contrário, informe-a você mesmo:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Onde os skills do Intlayer são instalados no meu projeto?">

Cada skill é uma pasta com um arquivo `SKILL.md`, colocada no diretório de skills do seu agente: `.claude/skills` para o Claude Code, `.cursor/skills` para o Cursor, `.windsurf/skills` para o Windsurf, `.github/skills` para o GitHub Copilot. Faça o commit deles se quiser que os agentes da sua equipe sigam as mesmas instruções.

</Question>

<Question title="Como atualizar os Agent Skills do Intlayer depois de atualizar o Intlayer?">

Execute `npx intlayer upgrade`. Além da migração dos pacotes e da configuração, ele atualiza os skills do Intlayer já instalados no seu projeto e nos workspaces. Você também pode executar `npx intlayer init skills` novamente para adicionar skills que não escolheu da primeira vez. Consulte o [comando upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pt/cli/upgrade.md).

</Question>

</FAQ>
