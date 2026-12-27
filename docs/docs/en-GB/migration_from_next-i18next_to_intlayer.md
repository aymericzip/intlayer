---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrate from next-i18next to Intlayer"
description: "Migrate a Next.js app from next-i18next to Intlayer step by step, starting with the @intlayer/next-i18next compat adapter so nothing breaks."
keywords:
  - next-i18next
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from next-i18next to Intlayer

## Why migrate from next-i18next to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Load only the content each page needs, not whole JSON files. On a static Next.js build, the `next-intlayer` library weighs **5.2 KiB** gzipped, against 21.3 KiB for `next-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md)).

![Gzipped library size on a static Next.js build: next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2, next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

Since `next-i18next` wraps `react-i18next` and `i18next` under the hood, there are two complementary strategies for migrating to Intlayer:

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/next-i18next`, `@intlayer/react-i18next`, and `@intlayer/i18next`. These packages expose the **exact same API** as their counterparts but delegate all translation work to Intlayer under the hood. You keep your existing `useTranslation`, `appWithTranslation`, `serverSideTranslations` calls, and Next.js Pages routing unchanged: the only change is the initialisation.

2. **Full migration**: Gradually replace `next-i18next` APIs with native Intlayer hooks (`useIntlayer`) and co-locate content in `.content.ts` files alongside your components.

This guide covers **Strategy 1** first (drop-in compat adapter), then walks through the optional full migration.

## Table of Contents

<TOC/>

## Quick migration

The following steps are the minimum required to get your existing Next.js Pages Router app running on Intlayer with zero code changes in your pages and components.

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

It detects `next-i18next` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/next-i18next`, `@intlayer/react-i18next` and `@intlayer/i18next` adapters
- moves `next-i18next` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- wraps `next.config.ts` with the adapter plugin
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files to finish the quick migration.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer core packages and the compat adapters:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Keep `next-i18next`, `react-i18next` and `i18next` installed: the adapters list them as peer dependencies and use their types (`devDependencies` is enough).

</Step>
<Step number={3} title="Configure Intlayer">

The `intlayer init` command creates a starter `intlayer.config.ts`. Update it to match your existing locales and point a content rule at your `next-i18next` message files (usually inside `public/locales`):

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** maps a locale and a namespace (`key`) to its JSON file path, from the project root. Intlayer watches these files in development. The `format: 'i18next'` option ensures that placeholders are parsed correctly for `next-i18next`.

</Step>
<Step number={4} title="Update Next.js Configuration">

Wrap your existing `next.config.ts` (or `.js`) with `createNextI18nPlugin` from `@intlayer/next-i18next/plugin`. This wrapper composes `withIntlayer` **and** injects the `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*` aliases, so your existing `import { useTranslation } from 'next-i18next'` calls are transparently redirected at build time. No source file changes are needed.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: keep the built-in i18n block that routes the locales
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Keep `next-i18next.config.js` while `next.config.ts` imports its `i18n` block**: the Pages Router routes locales with it, and the plugin reads `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` and `interpolation.escapeValue` from the file. Dictionary loading needs no config: Intlayer compiles all dictionaries at **build time**.
>
> Prefer the plain `withIntlayer` from `next-intlayer/server`? It compiles your dictionaries but does **not** add the `next-i18next` / `react-i18next` / `i18next` aliases. You would then rename imports to `@intlayer/*` manually (see Step 5).

</Step>

</Steps>

That's it for the quick migration. Your Next.js app now runs on Intlayer whilst keeping every `useTranslation`, `serverSideTranslations`, and `appWithTranslation` call intact.

> **Typed translation keys.** Once your dictionaries are compiled, import `useTranslation` from `@intlayer/next-i18next` and your i18next instance (for `getFixedT`) from `@intlayer/i18next` (see Step 5) to type them from your content: your IDE autocompletes keys, and invalid paths are TypeScript errors at build time. Unchanged `next-i18next` / `react-i18next` / `i18next` imports keep the types of the original library. No other setup is needed.
>
> ```tsx
> // Pages Router, 'about' is a registered dictionary key
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
>
> // getStaticProps / getServerSideProps (i18next instance)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typed
> ```

## Complete migration

The steps below are optional and can be done incrementally. They unlock the full Intlayer feature set: visual editor, Intlayer Studio, typed content files, AI-powered translation, and more.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

The Intlayer plugin already handles aliasing at the bundler level. If you prefer to make the dependency explicit in your source files, you can rename imports manually:

| Before                                                                         | After                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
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

Once the compat adapter is in place, the following `next-i18next` boilerplate can be removed:

| File / pattern                                  | Why it's no longer needed                                                                                                             |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `next-i18next.config.js`                        | Dictionary loading moves to `intlayer.config.ts`. Keep the file for the `i18n` routing block or runtime options such as `fallbackNS`. |
| `next-i18next` from `package.json`              | Move it to `devDependencies`: `@intlayer/next-i18next` takes its place in the bundle, but still lists it as a peer dependency.        |
| JSON language bundles (`public/locales/*.json`) | JSON bundles are only needed while a content rule reads them. Once you migrate to `.content.ts` files you can delete the JSON folder. |

Going further, Intlayer **discovers every `.content.ts` and `.content.json` file** in your codebase (anywhere in the project, except `node_modules` and build outputs). Put `my-component.content.ts` next to `MyComponent.tsx` and it is picked up at build time: no configuration, import, registration or central index.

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

<Question title="Can I migrate from next-i18next without moving to the App Router?">

Yes. Keep the Pages Router, your `getStaticProps` and `appWithTranslation`, and wrap `next.config.ts` with `createNextI18nPlugin()`. Your locale URLs stay the same because the built-in `i18n` block of Next.js still routes them. An App Router migration is a separate project that you can plan later.

</Question>

<Question title="Do I still need serverSideTranslations after migrating from next-i18next?">

You can leave the calls in place. The adapter version no longer loads JSON files: it returns the props shape that `appWithTranslation` expects, and applies a config override if you pass one. In development it logs that the call has no use with Intlayer. New pages do not need it to get their dictionaries.

</Question>

<Question title="Does next-i18next.config.js still work after migrating to Intlayer?">

Partly. The plugin reads `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` and `interpolation.escapeValue` from it, and the Pages Router still uses its `i18n` block. Message loading moves to `intlayer.config.ts`, so declare the same locales there and point a content rule at `public/locales`.

</Question>

</FAQ>

## Go Further

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_page_router.md)
