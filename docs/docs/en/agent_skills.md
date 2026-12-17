---
createdAt: 2026-02-09
updatedAt: 2026-12-17
priority: 6
title: "Intlayer Agent Skills for AI Coding Agents"
description: "Give your AI coding agent Intlayer skills: setup guides for content, metadata, sitemaps and server actions it can follow in your project."
keywords:
  - Intlayer
  - Agent Skills
  - AI Agent
  - Internationalization
  - Documentation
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

## Setup

### Using CLI

The `intlayer init skills` command is the easiest way to set up agent skills in your project. It detects your environment and installs the necessary configuration files for your preferred platforms.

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

### Using Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### Using Intlayer VS Code extension

1. Open the Command Palette (Ctrl+Shift+P or Cmd+Shift+P).
2. Type `Intlayer: Setup AI Agent Skills`
3. Pick the platform you use (e.g. `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace`, etc.).
4. Pick the Skills you want to install (e.g. `Next.js`, `React`, `Vite`, `Compiler`, `Configuration`).
5. Press Enter.

## Skills List

**intlayer-config**

- Empowers the agent to understand your project's specific i18n settings, enabling it to accurately configure locales, routing patterns, and fallback strategies.

**intlayer-cli**

- Enables the agent to autonomously manage your translation lifecycle, including auditing missing translations, building dictionaries, and syncing content via the command line.

**intlayer-angular**

- Equips the agent with framework-specific expertise to correctly implement reactive i18n patterns and signals according to Angular best practices.

**intlayer-astro**

- Provides the agent with the knowledge to handle server-side translations and localized routing patterns unique to the Astro ecosystem.

**intlayer-content**

- Teaches the agent how to utilize advanced content nodes-such as pluralization, conditions, and markdown-to construct rich, dynamic, and localized dictionaries.

**intlayer-next-js**

- Gives the agent the depth to implement i18n across Next.js Server and Client components, ensuring SEO optimization and seamless localized routing.

**intlayer-react**

- Provides specialized knowledge for the agent to implement declarative i18n components and hooks efficiently within any React-based environment.

**intlayer-preact**

- Optimizes the agent's ability to implement i18n for Preact, allowing it to write lightweight, localized components using signals and efficient reactive patterns.

**intlayer-solid**

- Enables the agent to leverage SolidJS's fine-grained reactivity for high-performance, localized content management.

**intlayer-svelte**

- Teaches the agent to use Svelte stores and idiomatic syntax for reactive and type-safe localized content across Svelte and SvelteKit apps.

**intlayer-remote-content**

- Allows the agent to integrate and manage remote content, enabling it to handle live-syncing and remote translation workflows via the Intlayer CMS.

**intlayer-usage**

- Standardizes the agent's approach to project structure and content declaration, ensuring it follows the most efficient workflows for your i18n project.

**intlayer-vue**

- Equips the agent with Vue-specific patterns-including Composables and Nuxt support-to build modern, localized web applications.

**intlayer-compiler**

- Simplifies the agent's workflow by enabling automatic content extraction, allowing it to write translatable strings directly in your code without manual dictionary files.

**intlayer-bundle-optimization**

- Shows the agent how to reduce bundle size by removing unused dictionary fields with `build.purge`, shortening keys with `build.minify`, and choosing how to load dictionaries with `importMode`.

**intlayer-dynamic-dictionaries**

- Teaches the agent to group content files under one dictionary key and use `useIntlayer` to select a collection entry with `item` or an alternative version with `variant`.

**intlayer-lit**

- Teaches the agent to translate Lit web components with the `useIntlayer` and `useLocale` ReactiveControllers.

**intlayer-vanilla**

- Enables the agent to localize plain JavaScript / TypeScript pages with `vanilla-intlayer`, with or without a bundler.

**intlayer-remix**

- Gives the agent the Remix 3 router middleware and the request-scoped `useIntlayer` / `useLocale` hooks.

**intlayer-backend**

- Equips the agent to translate server responses in Express, Fastify, Hono, NestJS, AdonisJS and Elysia through one shared middleware + `t` / `getIntlayer` pattern.

**intlayer-dev-tools**

- Lets the agent set up the Intlayer tooling around your code: ESLint rules for hardcoded strings, the Language Server, the VS Code and Chrome extensions, the MCP server and CI/CD translation checks.

**intlayer-markdown**

- Teaches the agent to declare Markdown content (`md()`, `.content.md` files, external files) and render it with MDX components, a global `MarkdownProvider`, Suspense and server-side parsing.

**intlayer-compat**

- Guides the agent through migrating from i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n or Lingui with compat adapters that keep the original API, so translation calls don't need rewriting.

**intlayer-database**

- Teaches the agent to declare multilingual tables in zod, read and write them with `@intlayer/db`, let Auto Fill translate them, and let users edit their own records from the browser.

**intlayer-analytics**

- Teaches the agent to track page views and content exposure with `@intlayer/analytics`, run A/B tests on content variants with `useExperiment` and `useConversion`, and read the results per variant.

**intlayer-feature-flags**

- Teaches the agent to declare typed feature flags in `intlayer.config.ts`, read them with `useFlag` or `getFlag` in every framework, and switch them from the CMS through Live Sync without a rebuild.
