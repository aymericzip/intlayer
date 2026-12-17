---
createdAt: 2026-02-09
updatedAt: 2026-12-17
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

O comando `intlayer init skills` é a maneira mais fácil de configurar as Agent Skills em seu projeto. Ele detecta seu ambiente e instala os arquivos de configuração necessários para suas plataformas preferidas.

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
4. Escolha as Agent Skills que deseja instalar (ex: `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Pressione Enter.

## Lista de Agent Skills

**intlayer-config**

- Capacita o agente a entender as configurações de i18n específicas do seu projeto, permitindo-lhe configurar com precisão os locais, os padrões de roteamento e as estratégias de fallback.

**intlayer-cli**

- Permite que o agente gerencie autonomamente o seu ciclo de vida de tradução, incluindo a auditoria de traduções em falta, a criação de dicionários e a sincronização de conteúdos através da linha de comandos.

**intlayer-angular**

- Equipar o agente com conhecimentos específicos da framework para implementar corretamente padrões i18n reativos e sinais de acordo com as melhores práticas Angular.

**intlayer-astro**

- Fornece ao agente os conhecimentos necessários para lidar com traduções do lado do servidor e padrões de roteamento por localeizados exclusivos do ecossistema Astro.

**intlayer-content**

- Ensina o agente a utilizar nós de conteúdo avançados – tais como pluralização, condições e markdown – para construir dicionários ricos, dinâmicos e localizados.

**intlayer-next-js**

- Dá ao agente a profundidade necessária para implementar i18n em componentes Server e Client de Next.js, assegurando a otimização SEO e um roteamento por localeizado suave.

**intlayer-react**

- Fornece conhecimentos especializados para o agente implementar componentes e hooks i18n declarativos de forma eficiente em qualquer ambiente baseado em React.

**intlayer-preact**

- Otimiza a capacidade do agente para implementar i18n para Preact, permitindo-lhe escrever componentes leves e localizados usando sinais e padrões reativos eficientes.

**intlayer-solid**

- Permite ao agente tirar partido da reatividade de grão fino do SolidJS para uma gestão de conteúdos localizados de alto desempenho.

**intlayer-svelte**

- Ensina o agente a utilizar stores Svelte e uma sintaxe idiomática para conteúdos localizados reativos e com tipagem segura nas aplicações Svelte e SvelteKit.

**intlayer-remote-content**

- Permite ao agente integrar e gerir conteúdos remotos, permitindo-lhe lidar com fluxos de trabalho de sincronização em tempo real e tradução remota através do CMS Intlayer.

**intlayer-usage**

- Normaliza a abordagem do agente quanto à estrutura do projeto e à declaração de conteúdos, assegurando que este segue os fluxos de trabalho mais eficazes para o seu projeto i18n.

**intlayer-vue**

- Equipar o agente com padrões específicos de Vue – incluindo Composables e suporte Nuxt – para criar aplicações web modernas e localizadas.

**intlayer-compiler**

- Simplifica o fluxo de trabalho do agente ao permitir a extração automática de conteúdos, permitindo-lhe escrever strings traduzíveis diretamente no código sem ficheiros de dicionários manuais.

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

- Ensina o agente a medir as visualizações de página e os conteúdos apresentados com `@intlayer/analytics`, a fazer testes A/B com variantes de conteúdo através de `useExperiment` e `useConversion` e a ler os resultados por variante.

**intlayer-feature-flags**

- Ensina o agente a declarar feature flags tipadas em `intlayer.config.ts`, a ler os seus valores com `useFlag` ou `getFlag` em qualquer framework e a alterá-los no CMS através do Live Sync sem repetir o build.
