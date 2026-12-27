---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: Set Up Intlayer in Your Project"
description: "Run intlayer init to add Intlayer to an existing project: it detects your framework or current i18n library, installs the packages, writes the config and wires your bundler."
keywords:
  - Initialise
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
    changes: "init ci scaffolds GitLab CI, Bitbucket Pipelines and Codeberg pipelines"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Write content rules instead of `compiler.output` and the sync plugins"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Add init editor. Add init database. Add init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Document the framework scaffolding, the i18n library detection, the interactive questions and init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init also registers the lint / Prettier plugins; add init ai; ignore .content files in TanStack routes"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init only installs the packages and sets up the framework; add one sub-command per setup step; --interactive fails without a terminal"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Add init infra sub-command"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Added --no-gitignore option"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Added init command content"
author: aymericzip
---

# Initialise Intlayer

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

`intlayer init` adds Intlayer to an existing project: it detects your framework, package manager and current i18n library, installs the packages and writes the setup. Then declare your content by following the guide of your framework.

Everything else (AI translation, CI workflows, agent skills, MCP server, editor tooling, Studio, visual editor, analytics, database, infrastructure) is opt-in: pick it from the [`--interactive` checklist](#interactive-mode), or run its [dedicated sub-command](#set-up-one-step-at-a-time).

## Table of Contents

<TOC/>

## What it does

Run from the project root, `intlayer init`:

1. **Installs the packages** for your stack (e.g. `intlayer`, `react-intlayer`, `vite-intlayer`) and upgrades the outdated Intlayer packages.
2. **Creates the configuration file**: `intlayer.config.ts`, or `intlayer.config.mjs` in a JavaScript project. An existing configuration file is never overwritten.
3. **Configures TypeScript**: adds the Intlayer types (`.intlayer/**/*.ts`) to every `tsconfig.json`.
4. **Updates `.gitignore`**: adds the generated `.intlayer` folder to an existing file (`--no-gitignore` skips it).
5. **Wires your framework**, see the [table below](#framework-setup).
6. **Registers the lint and format plugins**: if the project uses ESLint (9+), oxlint or Prettier, installs `eslint-plugin-intlayer` / `prettier-plugin-intlayer` and adds them to your config. For a config it cannot edit safely, it prints the snippet to paste.

The generated configuration declares English only, or the locales of the JSON message files it finds. Add yours to `internationalization.locales` ([configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)).

### Framework setup

| Framework                                                                      | What `init` changes                                                                                                                                                                           |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                             | Wraps `next.config.ts` with `withIntlayer()`, creates `proxy.ts` (`middleware.ts` before Next.js 16), moves your pages under `app/[locale]` and wraps the root layout with `IntlayerProvider` |
| Next.js Pages Router                                                           | Wraps `next.config.ts` with `withIntlayer()`                                                                                                                                                  |
| TanStack Start (React)                                                         | Adds `intlayer()` to `vite.config.ts`, ignores `.content` files in `routes/`, moves your routes under `{-$locale}` and wraps the root document with `IntlayerProvider`                        |
| Vite apps (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Adds the `intlayer()` plugin to `vite.config.ts`, and ignores `.content` files in `routes/` with TanStack Router                                                                              |
| Nuxt                                                                           | Adds the `nuxt-intlayer` module to `nuxt.config.ts`                                                                                                                                           |
| Astro                                                                          | Adds the `intlayer()` integration to `astro.config.mjs`                                                                                                                                       |
| React Native / Expo                                                            | Adds the Intlayer Metro plugin to `metro.config.js`, or creates the file                                                                                                                      |
| Express, Fastify, Hono, Elysia, NestJS (on Express)                            | Registers the Intlayer middleware in your server entry file                                                                                                                                   |

- Pages and routes move under a locale segment only when the locale is part of the URL (`prefix-no-default` or `prefix-all` [routing](#options)).
- Code it cannot transform safely stays untouched, and the command prints what to add by hand.
- `--no-framework-setup` skips the project setup: config file, `tsconfig.json`, `.gitignore` and framework files.

### Migrating from another i18n library

When the project already uses an i18n library (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` plugs Intlayer in behind it instead:

- installs the matching `@intlayer/*` compat adapter
- moves the original library to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with the locales it found and a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your message files, such as `{ format: 'next-intl' }`
- adds the adapter plugin to `vite.config.ts`, `astro.config.mjs`, `next.config.ts` or `nuxt.config.ts`
- leaves your routes, providers and layouts untouched

Your translation calls keep working as they are. See the [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration.md) for each library.

## Interactive mode

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) lets you choose what to set up:

1. **A checklist of setup steps**, pre-selected except the GitHub App, the Chrome extension, the visual editor, analytics, the database and the infrastructure (lint and Prettier only when the project already uses them):
   - **Codebase**: packages, project setup, AI translation, CI pipelines, GitHub App
   - **DevTools**: VS Code extension, lint rules, Prettier plugin, Chrome extension
   - **Coding assistant**: AI skills, MCP server, editor LSP
   - **Studio**: Studio login, local visual editor, analytics, database, git repository, infrastructure (desktop app or self-hosting)
2. **The locale routing** of web apps, as with `--routing`.
3. **How you declare your content**, as with `--content`: the layout, its format and, for JSON catalogues, the message syntax.

The routing and content questions are skipped when an existing i18n library is detected, since it keeps its own routing and catalogues.

`--interactive` needs a terminal. Without one (AI agent, CI job), the command fails and lists the [sub-commands](#set-up-one-step-at-a-time) to run instead.

## Options

- `--project-root [projectRoot]`: the project root. Defaults to the closest folder with a `package.json`, starting from the working directory.
- `-i, --interactive`: pick the setup steps from a checklist, see [Interactive mode](#interactive-mode).
- `--routing <routing>`: how the locale appears in your URLs:
  - `prefix-no-default` (default): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, the locale comes from a cookie or a header
  - `search-params`: `/about?locale=fr`
  - `none`: no proxy and no locale segment, you handle the locale yourself
- `--content <layout>`: how you declare your content:
  - `multilingual`: `{fileName}.content.{ts,json}` next to the component, every locale in one file (the default for `ts`, a content rule for `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` next to the component (adds a content rule)
  - `centralized`: one `/locales/{locale}.{json,po}` file per locale (adds a content rule)
  - `namespaces`: `/locales/{locale}/{namespace}.{json,po}` files (adds a content rule)
- `--content-format <format>`: with `--content`. `ts` or `json` for `multilingual` / `per-locale`, `json` or `po` for `centralized` / `namespaces`. Defaults to the first one.
- `--message-format <format>`: with `--content centralized` or `namespaces` in JSON. The message syntax of the files, written to the `format` of the rule: `icu` (default), `i18next`, `vue-i18n` or `intlayer`.
- `--no-gitignore`: do not add `.intlayer` to `.gitignore`.
- `--no-framework-setup`: skip the project setup.
- `--no-eslint`: do not enable the Intlayer lint rules.
- `--no-prettier`: do not add the Intlayer Prettier plugin.
- `--no-github-actions`: with `--interactive`, never scaffold the CI pipelines, even if selected.

## Set up one step at a time

Every step of the `--interactive` checklist has its own sub-command. With values passed as flags, they never prompt, so AI agents and CI jobs can run them (`studio` and `repository` still wait for your browser).

| Command                                                                        | What it sets up                                                                                                                                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Installs the missing Intlayer packages and upgrades the outdated ones                                                                                                                                 |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Configuration file, TypeScript, `.gitignore` and the [framework setup](#framework-setup)                                                                                                              |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Installs the AI provider SDK, lists its models and stores the API key in `.env`                                                                                                                       |
| `intlayer init ci [--provider <provider>]`                                     | The `fill` and `test` pipelines, for `github`, `gitlab`, `bitbucket` or `codeberg`. Defaults to the host of your `origin` remote                                                                      |
| `intlayer init github-app`                                                     | Opens the page installing the [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/github_app.md), which adds the same pipelines in a pull request. GitHub repositories only |
| `intlayer init vscode-extension`                                               | Recommends the Intlayer extension in `.vscode/extensions.json`                                                                                                                                        |
| `intlayer init lsp`                                                            | The Intlayer language server in `.vscode/settings.json`                                                                                                                                               |
| `intlayer init eslint`                                                         | The Intlayer lint rules (ESLint / oxlint), when the project already lints                                                                                                                             |
| `intlayer init prettier`                                                       | The Intlayer Prettier plugin, when the project already formats with Prettier                                                                                                                          |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | The Intlayer documentation as AI agent skills                                                                                                                                                         |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | The Intlayer MCP server                                                                                                                                                                               |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Opens the store page of the Intlayer browser extension                                                                                                                                                |
| `intlayer init studio`                                                         | Logs in to Intlayer Studio through your browser and stores the credentials in `.env`                                                                                                                  |
| `intlayer init editor`                                                         | Installs `intlayer-editor` as a dev dependency and enables the editor in your config                                                                                                                  |
| `intlayer init analytics`                                                      | Installs `@intlayer/analytics` to track which content is shown and run A/B tests on it                                                                                                                |
| `intlayer init database`                                                       | Installs `@intlayer/db` and `zod` to store app data in multilingual tables                                                                                                                            |
| `intlayer init repository`                                                     | Connects your git repository to its Studio project and sets its build settings, through your browser                                                                                                  |
| `intlayer init infra --mode <desktop/docker/compose>`                          | The desktop app or a self-hosted stack                                                                                                                                                                |

### From an AI agent or a CI job

An AI agent's shell has no terminal, so a prompt cannot be answered. Use the default command, then the sub-commands you need:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Without a terminal:

- `init skills` installs the skills matching your stack unless `--skills` is set (e.g. `--skills Usage Content React`).
- `init skills` and `init mcp` use the detected AI platform (Claude Code, Cursor, VS Code, Windsurf, …) unless `--platform` is set, and fail with the list of platforms when none is detected.
- `init mcp` uses the `stdio` transport unless `--transport` is set.
- `init infra` requires `--mode`, and `init extension` only prints the store links unless `--browser` is set.

The MCP server is always configured inside the project (for Claude Code, in `.mcp.json`).

## Examples

```bash
# Prefix every URL with the locale
npx intlayer init --routing prefix-all

# One .content.ts file per component, every locale in it
npx intlayer init --content multilingual --content-format ts

# Centralised JSON catalogues written with the i18next syntax
npx intlayer init --content centralized --message-format i18next

# A package of a monorepo
npx intlayer init --project-root ./apps/web

# Leave .gitignore as it is
npx intlayer init --no-gitignore
```

### Set up the infrastructure (desktop app or self-hosting)

```bash
npx intlayer init infra
```

Asks how you want to run Intlayer, then downloads and runs the hosted installer (`https://intlayer.org/install.sh`, or `install.ps1` on Windows):

- **Desktop app**: installs the native dashboard on your machine, connected to the Intlayer Cloud.
- **All-in-one Docker**: dashboard + API + MongoDB + Redis + MinIO in a single container.
- **Docker Compose**: one container per service, for scalable self-hosting.

Skip the menu with `--mode`:

```bash
npx intlayer init infra --mode compose
```

See the [`init infra` reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/infra.md) for the installer settings, and the [self-hosting guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) for what each mode sets up.

## Example output

In a Vite + React project:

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

## Frequently Asked Questions

<FAQ>

<Question title="How do I add i18n to an existing Next.js, Vite or Nuxt project?">

Run `npx intlayer init` from the project root. It detects the framework and package manager, installs the packages, creates `intlayer.config.ts`, updates `tsconfig.json` and `.gitignore`, and wires the bundler or module. Then add your languages to `internationalization.locales` and declare your content. Code it cannot change safely is left alone, with instructions printed for you.

</Question>

<Question title="Is it safe to run intlayer init twice?">

Yes. The command is idempotent: a second run skips what is already set up, and it never overwrites an existing configuration file. It does upgrade outdated Intlayer packages. If you want the package installation without changes to your config files, `tsconfig.json`, `.gitignore` or framework files, pass `--no-framework-setup`.

</Question>

<Question title="Why does intlayer init --interactive fail in CI or in an AI agent?">

The `--interactive` checklist needs a terminal to read your answers, and CI jobs and agent shells have none. Run `npx intlayer init` without the flag, then add the steps you want with their sub-commands, such as `intlayer init ci` or `intlayer init mcp --platform Claude`. Values passed as flags are never prompted for.

</Question>

</FAQ>

## Notes

- The command is idempotent: a second run skips what is already set up.
- An existing configuration file is never overwritten.
- `tsconfig.json` files without an `include` array (solution-style configs with references) are skipped.
- The command exits with an error when no `package.json` is found in the project root.
