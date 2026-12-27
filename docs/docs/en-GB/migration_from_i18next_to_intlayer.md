---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrate from i18next to Intlayer"
description: "Migrate a JavaScript or TypeScript app from i18next to Intlayer step by step, starting with the @intlayer/i18next compat adapter so nothing breaks."
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from i18next to Intlayer

## Why migrate from i18next to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Load only the content each page needs, not whole JSON files. Intlayer helps **reduce your bundle and page sizes by up to 50%**.

</Accordion>
<Accordion header="Maintainability">

Scoped content **facilitates maintenance** in large apps: duplicate or delete a feature folder without reviewing your whole content codebase. Intlayer is also **fully typed**, to keep your content accurate.

Intlayer also has the **most active development** in the i18n ecosystem: fast fixes, regular new framework adapters, and a core API refined from production feedback.

</Accordion>
<Accordion header="AI Agent">

Co-located content **reduces the context** LLMs need. A **CLI** to test for missing translations, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)** and **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)** also improve the developer experience with AI agents.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)

</Accordion>
<Accordion header="Automation">

Use automation to translate in your CI/CD pipeline using the LLM of your choice at the cost of your AI provider. Intlayer also offers a **compiler** to automate content extraction, as well as [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md) to help **translate in the background**.

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Connecting massive JSON files to components can lead to performance and reactivity issues. Intlayer optimises your content loading at build time.

</Accordion>
<Accordion header="Scaling with non-dev">

A **self-hosted [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)** and **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)** let translators, copywriters and teammates manage multilingual content in **real time**. Content can be stored locally, remotely, or both.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## Migration strategies

There are two complementary strategies for migrating from `i18next` to Intlayer:

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/i18next`. This package exposes the **exact same API** as `i18next` but delegates all translation work to Intlayer under the hood. You keep your existing `i18next.t()`, `i18next.changeLanguage()`, and `createInstance()` calls: the only change is the import path and initialisation.

2. **Full migration**: Gradually replace `i18next` APIs with native Intlayer tools and co-locate content in `.content.ts` files.

This guide covers **Strategy 1** first (drop-in compat adapter), then walks through the optional full migration.

## Table of Contents

<TOC/>

## Quick migration

The following steps are the minimum required to get your existing `i18next` app running on Intlayer with zero code changes.

<Steps>
<Step number={1} title="Quick Setup with `intlayer init`">

Run the `init` command at the root of your project:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

It detects `i18next` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/i18next` adapter
- moves `i18next` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds `i18nextVitePlugin` to `vite.config.ts`
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files to finish the quick migration.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer core packages and the compat adapter:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Keep `i18next` installed: the adapter lists it as a peer dependency and uses its types (`devDependencies` is enough).

</Step>
<Step number={3} title="Configure Intlayer">

The `intlayer init` command creates a starter `intlayer.config.ts`. Update it to match your existing locales and point a content rule at your message files:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Add all your existing locales here
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // matches i18next placeholder syntax: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** maps a locale to its JSON file path, from the project root. Intlayer watches these files in development. The `format: 'i18next'` option ensures that placeholders like `{{name}}` are parsed correctly.

</Step>
<Step number={4} title="Update Bundler Aliases (Optional)">

If you are using a bundler (Vite, Webpack, esbuild), you can inject a module alias so that `import ... from 'i18next'` automatically resolves to `@intlayer/i18next`. This removes the need to manually change any imports in your codebase.

**For Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` wraps `vite-intlayer`'s `intlayer()` plugin and adds the
> `i18next` → `@intlayer/i18next` alias for you. Using the plain `intlayer()` plugin
> from `vite-intlayer` compiles dictionaries but does **not** add that alias. You
> would then rename imports to `@intlayer/i18next` manually (see the next step).

</Step>

</Steps>

That's it for the quick migration. Your app now runs on Intlayer while keeping every `i18next` import and API intact.

## Complete migration

The steps below are optional and can be done incrementally. They unlock the full Intlayer feature set: visual editor, Intlayer Studio, typed content files, AI-powered translation, and more.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

If you prefer to make the dependency explicit in your source files, or if you aren't using a bundler plugin to alias imports, you can rename imports manually:

| Before                                     | After                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

These are **drop-in replacements**, no changes to call signatures, arguments, or return types are required.

</Step>
<Step number={6} title="Enable AI-Powered Translation Automation" isOptional={true}>

Once Intlayer is wired up, use its CLI to fill missing translations automatically:

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Add the AI configuration to `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> See [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for all available options.

- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)

</Step>

</Steps>

## What you can delete after migration

Once the compat adapter is in place, the following `i18next` boilerplate can be removed:

| File / pattern                           | Why it's no longer needed                                                                                                                                                        |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer initializes everything automatically; there is no runtime loading step. Keep a call that sets options such as `defaultNS` or `interpolation`: the adapter applies them. |
| `i18next.use(...)`                       | Intlayer does not use i18next plugins, backends, or language detectors.                                                                                                          |
| JSON language bundles (`locales/*.json`) | JSON bundles are only needed while a content rule reads them. Once you migrate to `.content.ts` files you can delete the JSON folder.                                            |

Going further, Intlayer **discovers every `.content.ts` and `.content.json` file** in your codebase (anywhere in the project, except `node_modules` and build outputs). Put `my-component.content.ts` next to `my-component.ts` and it is picked up at build time: no configuration, import, registration or central index.

## Configure TypeScript

Intlayer uses module augmentation to provide full TypeScript intellisense for your translation keys. Make sure your `tsconfig.json` includes the auto-generated types:

```json5 fileName="tsconfig.json"
{
  // ... Your existing TypeScript configurations
  "include": [
    // ... Your existing TypeScript configurations
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Git Configuration

Add Intlayer's generated directory to your `.gitignore`:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Frequently Asked Questions

<FAQ>

<Question title="What replaces i18next-browser-languagedetector and i18next-http-backend after migrating?">

Nothing has to be loaded over HTTP: Intlayer compiles your dictionaries at build time. Language detection is different. The `@intlayer/i18next` instance starts on `lng`, or on your `defaultLocale`, and does not run a detector. Read the visitor's locale yourself and pass it to `i18next.changeLanguage()`.

</Question>

<Question title="Why are the resources passed to i18next.init() ignored after migrating?">

The adapter reads messages from compiled Intlayer dictionaries, so `resources` given to `init()` or `createInstance()` are ignored and a warning is printed. Point a content rule at the JSON files that fed `resources`, then remove the option. Keep the rest of the `init()` call, such as `defaultNS` or `interpolation`.

</Question>

<Question title="How do i18next namespaces map to Intlayer dictionaries?">

One namespace becomes one dictionary, so `t('common:title')` reads the `title` field of the `common` dictionary. With one file per namespace, use a path such as `./src/locales/{{locale}}/{{key}}.json`. With all namespaces as first-level keys of a single file per locale, keep `splitKeys: true`. See [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md).

</Question>

<Question title="Can I migrate a Node.js backend from i18next without a bundler?">

Yes. There is no bundler to alias imports, so rename `from 'i18next'` to `from '@intlayer/i18next'` in your server files, and run `npx intlayer build` before starting the server so the dictionaries exist. In request handlers, `i18next.getFixedT(locale)` keeps the language scoped to one request.

</Question>

</FAQ>

## Go Further

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
