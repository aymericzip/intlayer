---
createdAt: 2026-02-09
updatedAt: 2026-12-26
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

`intlayer init skills` is the easiest way to set up agent skills. It detects your environment and installs the configuration files your platforms need.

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
4. Pick the Skills you want to install (e.g. `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Press Enter.

## Skills List

**intlayer-config**

- Teaches the agent your project's i18n settings, so it can accurately configure locales, routing patterns and fallback strategies.

**intlayer-cli**

- Lets the agent manage translations on its own from the command line: audit missing translations, build dictionaries and sync content.

**intlayer-angular**

- Teaches the agent to implement reactive i18n patterns and signals following Angular best practices.

**intlayer-astro**

- Covers server-side translations and the localized routing patterns specific to Astro.

**intlayer-content**

- Teaches the agent to build rich, dynamic, localized dictionaries with content nodes such as pluralization, conditions and markdown.

**intlayer-next-js**

- Covers i18n across Next.js Server and Client components, with SEO optimization and localized routing.

**intlayer-react**

- Covers declarative i18n components and hooks in any React-based environment.

**intlayer-preact**

- Teaches the agent to write lightweight, localized Preact components with the `useIntlayer` hook.

**intlayer-solid**

- Uses SolidJS's fine-grained reactivity for high-performance localized content.

**intlayer-svelte**

- Teaches the agent to use Svelte stores and idiomatic syntax for reactive, type-safe localized content in Svelte and SvelteKit apps.

**intlayer-remote-content**

- Lets the agent integrate and manage remote content, including live sync and remote translation through Intlayer Studio.

**intlayer-usage**

- Teaches the agent the most efficient project structure and content declaration workflows for i18n.

**intlayer-vue**

- Covers Vue patterns, including Composables and Nuxt support, for localized web apps.

**intlayer-compiler**

- The agent writes translatable strings directly in your code: content is extracted automatically, without manual dictionary files.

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

- Teaches the agent to track page views and content exposure with `@intlayer/analytics`, track goals with `useTracker`, and read the results of A/B tests per arm.

**intlayer-feature-flags**

- Teaches the agent to declare typed feature flags in `intlayer.config.ts`, read them with `useFlag` or `getFlag` in every framework, and switch them from Studio through Live Content without a rebuild.

**intlayer-ab-testing**

- Teaches the agent to run an A/B test on content or code: declare the experiment, write one variant per arm, target visitors, track goals, and end the test.

**intlayer-live-content**

- Teaches the agent to set up, deploy and debug `intlayer live`, so that Studio changes reach a running app without a rebuild.

## Frequently Asked Questions

<FAQ>

<Question title="Which AI coding agents can use Intlayer Agent Skills?">

`intlayer init skills` supports Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro and others. It detects your platform when it can. Otherwise, name it yourself:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Where are the Intlayer skills installed in my project?">

Each skill is a folder with a `SKILL.md` file, placed in the skills directory of your agent: `.claude/skills` for Claude Code, `.cursor/skills` for Cursor, `.windsurf/skills` for Windsurf, `.github/skills` for GitHub Copilot. Commit them if you want your team's agents to follow the same instructions.

</Question>

<Question title="How do I update Intlayer Agent Skills after upgrading Intlayer?">

Run `npx intlayer upgrade`. Along with the package and configuration migration, it refreshes the Intlayer skills already installed in your project and its workspaces. You can also run `npx intlayer init skills` again to add skills you did not pick the first time. See the [upgrade command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/upgrade.md).

</Question>

</FAQ>
