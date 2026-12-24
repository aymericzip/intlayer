---
createdAt: 2024-08-12
updatedAt: 2026-12-23
priority: 8
title: "How Intlayer Works: Architecture Overview"
description: Learn how Intlayer operates internally. Understand the architecture and components that make Intlayer powerful.
keywords:
  - Intlayer
  - How it works
  - Architecture
  - Components
  - Internal workings
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Message files are read with content rules, the sync plugins are deprecated"
  - version: 9.11.0
    date: 2026-12-12
    changes: "Use `await getIntlayer` instead of the deprecated `getIntlayerAsync`"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Add compat adapters, group packages by category, update the dependency graph, merge @intlayer/editor-react into @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# How Intlayer Works

## Table of Contents

<TOC/>

## Overview

Intlayer manages content per component: you can declare it anywhere in your codebase, for instance next to the component that uses it.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Intlayer finds all your `content declaration files`, whatever their format, and generates `dictionaries` from them. It works in two steps:

- Build step
- Interpretation step

![Intlayer build flow: content files are compiled into the .intlayer folder, which your app reads with useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/build_flow.svg?raw=true)

### Build of dictionaries step

Run the build in one of three ways:

- the CLI, with `npx intlayer build`
- the [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- an app plugin such as [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/vite-intlayer/exports.md), or its [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/next-intlayer/exports.md) equivalent. It builds your dictionaries when your application starts (dev) or builds (prod).

1. Declaration of content files
   - Formats include TypeScript, JavaScript (ESM or CommonJS), JSON, YAML and Markdown.
   - Files can live anywhere in the project. By default they are named `*.content.{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|yaml|yml|md|mdx}`. [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) in the [configuration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md) change which files are read.

2. Generation of `dictionaries`
   - Dictionaries are generated from content files, by default in `.intlayer/dictionary`.
   - They are emitted in several formats to cover every need and optimise performance.

3. Generation of dictionary types

From your dictionaries, Intlayer generates types so your application can use them.

- Types come from your `content declaration files` and are written to `.intlayer/types` by default.
- [Module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), a TypeScript feature, lets Intlayer extend its own types, so your editor suggests available and required arguments. Dictionary types and language configuration types go to `types/intlayer.d.ts`, which other packages use. Your `tsconfig.json` must include the `.intlayer/types` directory.

### Interpretation of dictionaries step

In your application, read your content with the `useIntlayer` hook.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

The hook detects the locale and returns the content for it. It also interprets markdown, handles pluralisation and more.

> For all Intlayer features, read the [dictionary documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md).

- [dictionary documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)

## Distant content

You can declare content locally, then export it to Studio so your non-technical team can edit it.

You push and pull content between Studio and your application, much as you do with Git for code.

For dictionaries externalised to Studio, Intlayer fetches the distant dictionaries and merges them with your local ones. If your project is configured for it, this happens when the application starts (dev) or builds (prod).

## Visual editor

The [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md), shipped in the separate `intlayer-editor` package, lets you edit content visually.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)

![visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.webp?raw=true)

- The server is a Fastify application. It answers the client's requests and makes your application's content (`dictionaries`, configuration) accessible on the client side.
- The client is a Preact application that lets you interact with your content in a visual interface.

With the editor enabled, `useIntlayer` wraps each string in an `IntlayerNode`. It communicates through `window.postMessage` with the visual editor, which displays your application in an iframe. The editor listens to these messages and simulates real interaction with your content, so you edit text in the context of your application.

## App build optimisation

Two plugins reduce your bundle size: `@intlayer/babel` and `@intlayer/swc`.

They analyse your application's Abstract Syntax Tree (AST) and replace Intlayer function calls with optimised code. Production bundles then import only the dictionaries you use, with better chunking.

In development, Intlayer imports dictionaries statically from a central place, which keeps the developer experience simple.

Set `importMode = "dynamic"` in the `dictionary` section of your [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md) to load dictionaries with dynamic imports. It is off by default, to avoid async processing during rendering.

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

> `@intlayer/babel` is available by default in `vite-intlayer`.

> `@intlayer/swc` is not installed by default with `next-intlayer`, as SWC plugins are still experimental on Next.js.

To configure the build, see the [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

- [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

## Packages

Intlayer is made of several packages, each with its role in the translation process. Here is a graphical representation of these packages:

<Tabs group="framework">
  <Tab label="React" value="react">

![packages of intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![packages of intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![packages of intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![packages of intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![packages of intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![packages of intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![packages of intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![packages of intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Backend" value="backend">

![packages of intlayer: Backend](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Dev tools" value="dev-tools">

![packages of intlayer: Dev tools](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

The `intlayer` package is used in applications to declare content in content files.

### Frontend Frameworks

<Tabs group="framework">
  <Tab label="React" value="react">

The `react-intlayer` package is used to interpret Intlayer dictionaries and make them usable in React applications.

  </Tab>
  <Tab label="Next.js" value="nextjs">

The `next-intlayer` package is used as a layer on top of `react-intlayer` to make Intlayer dictionaries usable in Next.js applications. It integrates essential features to make Intlayer work in a Next.js environment, such as translation middleware, routing, or the `next.config.js` file configuration.

  </Tab>
  <Tab label="Vue" value="vue">

The `vue-intlayer` package is used to interpret Intlayer dictionaries and make them usable in Vue applications.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

The `nuxt-intlayer` package is a Nuxt module to make Intlayer dictionaries usable in Nuxt applications. It integrates essential features to make Intlayer work in a Nuxt environment, such as translation middleware, routing, or the `nuxt.config.js` file configuration.

  </Tab>
  <Tab label="Svelte" value="svelte">

The `svelte-intlayer` package is used to interpret Intlayer dictionaries and make them usable in Svelte applications.

  </Tab>
  <Tab label="Solid" value="solid">

The `solid-intlayer` package is used to interpret Intlayer dictionaries and make them usable in Solid.js applications.

  </Tab>
  <Tab label="Preact" value="preact">

The `preact-intlayer` package is used to interpret Intlayer dictionaries and make them usable in Preact applications.

  </Tab>
  <Tab label="Angular" value="angular">

The `angular-intlayer` package is used to interpret Intlayer dictionaries and make them usable in Angular applications.

  </Tab>
  <Tab label="Astro" value="astro">

The `astro-intlayer` package provides the necessary tools to integrate Intlayer into Astro applications. It configures locale-based routing and dictionary management.

  </Tab>
  <Tab label="Remix" value="remix">

The `remix-intlayer` package provides the necessary tools to integrate Intlayer into Remix applications. It configures locale-based routing, server-side context, and dictionary management.

  </Tab>
  <Tab label="React Native" value="react-native">

The `react-native-intlayer` package provides tools that integrate plugins for Intlayer to work with the Metro bundler.

  </Tab>
  <Tab label="Lit" value="lit">

The `lit-intlayer` package provides tools and components to interpret and use Intlayer dictionaries in Lit applications.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

The `vanilla-intlayer` package provides tools to integrate Intlayer into vanilla JavaScript, HTML, or PHP applications.

  </Tab>
</Tabs>

### Backend Frameworks

<Tabs group="backend">
  <Tab label="Express" value="express">

The `express-intlayer` package is used to use Intlayer on an Express.js backend.

  </Tab>
  <Tab label="Fastify" value="fastify">

The `fastify-intlayer` package provides a plugin for Fastify applications to handle internationalisation. It detects the user's locale and decorates the request object.

  </Tab>
  <Tab label="Hono" value="hono">

The `hono-intlayer` package provides a middleware for Hono applications to handle internationalization. It detects the user's locale and populates the context object.

  </Tab>
  <Tab label="Elysia" value="elysia">

The `elysia-intlayer` package provides a plugin for Elysia applications to handle internationalisation. It detects the user's locale and injects an `intlayer` object into the route context.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

The `adonis-intlayer` package provides a middleware for AdonisJS applications to handle internationalisation. It detects the user's locale and provides translation functions.

  </Tab>
</Tabs>

### Compat Adapters

Compat adapters keep the API of an existing i18n library and serve it from Intlayer dictionaries, so you can migrate without rewriting your components.

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- The `@intlayer/i18next` package exposes the `i18next` API (`init`, `t`, `changeLanguage`). See the [i18next adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/i18next.md).
- The `@intlayer/react-i18next` package exposes the `react-i18next` API (`useTranslation`, `Trans`, `I18nextProvider`). See the [react-i18next adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md).
- The `@intlayer/next-i18next` package exposes the `next-i18next` API (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). See the [next-i18next adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- The `@intlayer/next-intl` package exposes the `next-intl` API (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). See the [next-intl adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md).
- The `@intlayer/use-intl` package exposes the `use-intl` API (`useTranslations`, `useFormatter`, `IntlProvider`). `@intlayer/next-intl` is built on top of it.

  </Tab>
  <Tab label="react-intl" value="react-intl">

The `@intlayer/react-intl` package exposes the `react-intl` API (`useIntl`, `FormattedMessage`, `IntlProvider`). See the [react-intl adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

The `@intlayer/vue-i18n` package exposes the `vue-i18n` API (`createI18n`, `useI18n`). See the [vue-i18n adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

The `@intlayer/nuxtjs-i18n` package exposes the `@nuxtjs/i18n` API (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). See the [@nuxtjs/i18n adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

The `@intlayer/svelte-i18n` package exposes the `svelte-i18n` API (`_`, `locale`, `format`). See the [svelte-i18n adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

The `@intlayer/lingui` package exposes the `Lingui` API (`useLingui`, `Trans`, `I18nProvider`). See the [Lingui adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

The `@intlayer/ngx-translate` package exposes the `ngx-translate` API (`TranslateService`, `TranslatePipe`, `provideTranslateService`). See the [ngx-translate adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Internal Packages

These packages power the other Intlayer packages. You usually do not install them yourself.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

The `@intlayer/core` package is the master Intlayer package. It contains translation and dictionary management functions. `@intlayer/core` is multiplatform and is used by other packages to perform interpretation of dictionaries.

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

The `@intlayer/engine` package is used to monitor content files and regenerate the modified dictionary at each modification.

  </Tab>
  <Tab label="@intlayer/entry" value="entry">

The `@intlayer/entry` package returns the entry path of the Intlayer dictionaries: the merged dictionaries from its root, and the unmerged, remote, dynamic and fetch ones from its `/unmerged`, `/remote`, `/dynamic` and `/fetch` subpaths. Since searching the filesystem from the browser is impossible, using bundlers like Webpack or Rollup to retrieve the entry path of the dictionaries is not possible. The package and its subpaths are designed to be aliased, allowing for bundling optimisation across various bundlers such as Vite, Webpack, and Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

The `@intlayer/config` package is used to configure Intlayer settings, such as available languages, Next.js middleware parameters, or the integrated editor settings.

  </Tab>
  <Tab label="@intlayer/types" value="types">

The `@intlayer/types` package contains the TypeScript types shared by the Intlayer packages.

  </Tab>
  <Tab label="@intlayer/api" value="api">

The `@intlayer/api` package is an API SDK to interact with the backend.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

The `@intlayer/backend-contract` package describes the routes and schemas of the Intlayer backend API. It is shared by the backend, `@intlayer/api` and the OpenAPI documentation.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

The `@intlayer/editor` package provides the utilities related to the dictionary editor. It notably includes the API to interface an application with the Intlayer editor, and utilities to manipulate dictionaries. This package is cross-platform.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

The `@intlayer/design-system` package shares the UI components between Studio and the visual editor. It also provides the React states, contexts and hooks that connect an application to the visual editor, from `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Tools for your terminal, code editor, linter and AI agents.

<Tabs group="devtools">
  <Tab label="@intlayer/cli" value="cli">

The `@intlayer/cli` package can be used to generate dictionaries using the `npx intlayer dictionaries build` command. If `intlayer` is already installed, the CLI is automatically installed and this package is not necessary.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

The `@intlayer/mcp` package provides an MCP (Model Context Protocol) server that delivers AI-powered IDE assistance tailored for the Intlayer ecosystem. It automatically loads documentation and integrates with the Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

The `@intlayer/lsp` package provides a Language Server Protocol (LSP) server tailored for Intlayer. It brings IDE features like Go to Definition, Find References, hover previews, autocompletion of dictionary keys, and diagnostic warnings to any editor that speaks LSP.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

The `eslint-plugin-intlayer` package provides ESLint and oxlint rules to catch untranslated strings, validate dictionary definitions, and enforce i18n best practices across your codebase.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

The `prettier-plugin-intlayer` package formats your content declaration files: it sorts `t()` locales, `plural()` categories and `enu()` conditions. See the [Prettier plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/prettier.md).

  </Tab>
</Tabs>

### Extension Packages

Optional packages that add features to Intlayer or optimize your bundle.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

The optional `intlayer-editor` package enables the visual editor, for instance with `react-intlayer`. It has two parts: a server and a client.

The client is the editor interface, which your application connects to.

The server, built on Fastify, receives the editor's requests and manages or modifies content files.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

The `@intlayer/ai` package provides SDK capabilities for Intlayer applications, enabling automated translation and AI-powered content generation.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

The `@intlayer/analytics` package provides tools to collect content impression metrics, page/locale and node-level analytics, and powers content A/B testing.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

The `@intlayer/babel` package provides tools that optimize bundling of dictionaries for Vite and Webpack based applications.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

The `@intlayer/swc` package provides tools that optimize bundling of dictionaries for Next.js applications.

  </Tab>
</Tabs>

### Framework Compatibility Packages

These packages integrate Intlayer with your bundler.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Includes the Vite plugin for integrating Intlayer with the [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), as well as middleware for detecting the user's preferred locale, managing cookies, and handling URL redirection.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

The `@intlayer/webpack` package is used to provide a Webpack configuration to make a Webpack-based application work with Intlayer. The package also provides a plugin to add to an existing Webpack application.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Includes the `react-scripts-intlayer` commands and plugins for integrating Intlayer with the Create React App based application. These plugins are based on [craco](https://craco.js.org/) and include additional configuration for the [Webpack](https://webpack.js.org/) bundler.

  </Tab>
</Tabs>

### Plugins

Plugins are added to the `plugins` field of your configuration file.

Plugins hook into the build of the dictionaries. To read JSON or PO message files (next-intl, i18next, vue-i18n, react-intl, Lingui), you no longer need a plugin: declare them with [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md). The `@intlayer/sync-json-plugin` and `@intlayer/sync-po-plugin` packages are deprecated in v10.

## Chat with our smart documentation

- [Ask your questions to our smart documentation](https://intlayer.org/doc/chat)

## Frequently Asked Questions

<FAQ>

<Question title="When are dictionaries built, at build time or at runtime?">

At build time. The bundler plugin, or `npx intlayer build`, scans your `.content.ts` files, resolves them into dictionaries in the `.intlayer` folder, and generates the matching TypeScript types. At runtime your components only read the result, so no parsing or file loading happens on the request path.

</Question>
<Question title="How much does i18n add to my bundle size?">

Much less than a namespace based setup, because a page never downloads a catalogue it does not render. Server rendered markup resolves its content on the server, and the build time compiler replaces `useIntlayer` calls with the exact dictionary entries a component uses, so unused keys and unused languages are dropped. [Dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md) split the rest per locale. Measured against the usual alternatives, Intlayer reduces bundle and page size by up to 50%. See [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md) and the [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md).

- [Dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)

</Question>
<Question title="Can I migrate from `i18next`, `next-intl` or `react-i18next` without rewriting my components?">

Yes, and there are two paths. You can migrate the content progressively with the [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md) or the [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md). Or you can keep your current API entirely: the [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) expose the exact same API as `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` and `Lingui`, but served by Intlayer dictionaries, so imports change and component code does not.

- [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md)
- [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)

</Question>
<Question title="Can I keep my existing JSON translation files?">

Yes. Declare them with [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md), and your `/messages/{locale}/{namespace}.json` files stay the source of truth. The [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md) and the [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md) for gettext catalogs still work, but are deprecated in v10. [Per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md) let you split content by language instead of grouping locales in one file.

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md)

</Question>
<Question title="Do I have to move my content key by key?">

No. Run `npx intlayer extract` and Intlayer reads your source files, pulls the user facing strings out and writes a `.content` file next to each one, so you review a diff instead of copying strings into a catalogue one at a time. See the [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md).

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md)

For a fully automated pipeline, the [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) does the same at build time on JSX, TSX, Vue and Svelte source, generating the dictionaries on every change so there are no keys to maintain by hand. It works by static analysis, so strings that only exist at runtime stay out of reach, and it needs a few annotations to tell user facing text apart from application logic.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)

</Question>
<Question title="What editor and AI agent tooling is available?">

Five pieces, all optional:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)**: jump from a `useIntlayer` key to the content file that declares it, extract content from a component, and run build, fill, test, push and pull from the command palette or a dedicated Intlayer tab.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**: the same awareness in any editor that speaks LSP, with go to definition, find all references, hover previews of a translated value, autocompletion of keys and fields, and a warning when a key is not declared anywhere. It also resolves `i18next`, `react-i18next`, `next-intl` and `use-intl` calls, which helps while you migrate.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)**: exposes the Intlayer documentation and CLI to Cursor, VS Code, Claude Desktop, Claude Code and ChatGPT, so an assistant answers from current docs instead of guessing, and can run commands such as `intlayer fill` itself.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)**: focused skills such as `intlayer-config`, `intlayer-cli` and `intlayer-content`, plus one per framework, that teach an agent your routing setup and the content node types.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/eslint.md)**: `no-raw-text` flags hardcoded strings, with further rules for static dictionary keys and unused content.

</Question>
<Question title="What is the .intlayer folder and should I commit it?">

It is the generated output: the compiled dictionaries and the generated types. It is derived from your content files, so it should be listed in `.gitignore` and rebuilt by your build step, exactly like a `dist` folder.

</Question>
<Question title="How is the active locale determined?">

The URL prefix comes first, when `routing.mode` uses one. Then the locale stored in the `routing.storage` sources (a cookie by default), then the `Accept-Language` header, then your default locale. A locale the user picks explicitly is persisted, so it survives the next visit. See the [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

</Question>
<Question title="What is the difference between local and remote dictionaries?">

A local dictionary is declared in your code base and compiled with your application. A remote dictionary is managed in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) and resolved at runtime, so it can change without a deployment. Both are read through the same hooks, and remote content falls back to the local declaration when it is unavailable.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Question>
<Question title="Does Intlayer work without TypeScript?">

Yes. Content files can be written in TypeScript, JavaScript, ESM, CommonJS or JSON. TypeScript is what unlocks the generated types and the autocompletion, so it is the recommended setup, but it is not required.

</Question>
<Question title="How do server rendering and client rendering share the same content?">

The server resolves the content of server rendered components directly, so no dictionary is sent to the client for that markup. Client components read the same dictionaries through the provider, which receives the locale resolved on the server, so the first client render matches the server HTML and does not flash a different language.

</Question>
<Question title="How does Intlayer avoid a hydration mismatch on locale?">

The locale is resolved once on the server and passed to the provider, rather than being detected again in the browser. Because the client starts from the same locale the server rendered, the markup matches, which is what usually breaks with client side locale detection.

</Question>
<Question title="Can I use Intlayer without a global provider?">

Yes. `getIntlayer` and `getDictionary` are plain functions that need no provider, and `useIntlayer` also works outside of one. When no locale is passed, they resolve the locale of the current request on the server (through the Intlayer middleware of Express, Fastify, Hono, AdonisJS, Elysia, Remix and Astro, or `IntlayerProvider` in React Server Components), then the locale stored in the browser by your locale switcher, then the `defaultLocale`. Awaited, `getIntlayer` also waits for the request locale where it is only readable asynchronously, such as the Next.js `headers()` and `cookies()`. Each request resolves its own cookies and headers, so concurrent users never share a locale. See [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md#without-a-locale).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md#without-a-locale)

The difference is about reactivity and rendering cost, not about the content:

- **With a provider**, the locale lives in the framework state. Every `useIntlayer` subscribes to it, so a locale switch re-renders the components in place, without a reload. On a server-rendered page, the provider hands the client the locale the server rendered, so the markup always matches. The cost is the provider code in the bundle and the re-render of its consumers on each switch.
- **Without a provider**, a read is a memoised function call: no context lookup, no subscription, and the same object is returned for the same `key + locale`. Nothing re-renders on a locale switch: the new locale shows on the next call, typically after a navigation or a reload. The stored locale is read once and cached until the locale changes, which adds about 100 bytes (gzipped) to a bundle already shipping Intlayer. The trade-off is on server-rendered pages outside of any request integration: the server renders the `defaultLocale` while the browser reads the stored one, which can cause a hydration mismatch.

Keep the provider for interactive apps that switch locale in place or render on the server. Go without one for backends, scripts, static pages whose locale comes from the URL (pass it explicitly), or code that reads content once.

</Question>
<Question title="Do I need to rebuild when I add a translation?">

In development, no: the plugin watches your content files and rebuilds the affected dictionaries on save. In production the dictionaries are part of the build, unless the content is remote, in which case [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) and [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/live.md) apply the change without a deployment.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/live.md)

</Question>

</FAQ>
