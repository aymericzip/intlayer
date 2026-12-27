---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrate from react-i18next to Intlayer"
description: "Migrate a React or Next.js app from react-i18next to Intlayer step by step, starting with the compat adapters so nothing breaks."
keywords:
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
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from react-i18next / i18next to Intlayer

## Why migrate from react-i18next / i18next to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Load only the content each page needs, not whole JSON files. On a static TanStack Start (React) build, the `react-intlayer` library weighs **4.8 KiB** gzipped, against 20.0 KiB for `react-i18next` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)).

![Library size on TanStack Start (React), gzipped: 4.8 KiB for react-intlayer, 3.7 for lingui, 13.0 for use-intl and 20.0 for react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

There are two complementary strategies for migrating from `react-i18next` / `i18next` to Intlayer:

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/react-i18next` (for React components) and/or `@intlayer/i18next` (for the core `i18n` instance). These packages expose the **exact same API** as `react-i18next` / `i18next` but delegate all translation work to Intlayer under the hood. You keep your existing `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` calls: the only change is the import path.

2. **Full migration**: Gradually replace `react-i18next` APIs with native Intlayer hooks (`useIntlayer`, `IntlayerProvider`) and co-locate content in `.content.ts` files alongside your components.

This guide covers **Strategy 1** first (drop-in compat adapter), then walks through the optional full migration.

## Table of Contents

<TOC/>

## Quick migration

The following steps are the minimum required to get your existing `react-i18next` app running on Intlayer with zero code changes.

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

It detects `react-i18next` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/react-i18next` and `@intlayer/i18next` adapters
- moves `react-i18next` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds the adapter plugin to `vite.config.ts` or `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Keep `react-i18next` and `i18next` installed: the adapters list them as peer dependencies and use their types (`devDependencies` is enough).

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
      // matches react-i18next placeholder syntax: {{name}}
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
<Step number={4} title="Add the Intlayer Plugin to your Bundler">

Wrap your existing bundler config with the compat plugin. It composes the core Intlayer plugin, wires up content watching, and, critically, **injects module aliases** so that your existing `import … from 'react-i18next'` (and `'i18next'`) calls are transparently redirected to `@intlayer/react-i18next` / `@intlayer/i18next` at build time. No source file changes are needed.

**For Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` wraps `vite-intlayer`'s `intlayer()` plugin and adds the `react-i18next` / `i18next` aliases. Using the plain `intlayer()` plugin from `vite-intlayer` compiles dictionaries but does **not** add those aliases. You would then rename imports to `@intlayer/*` manually (see Step 5).

**For Next.js:**

If you are using `next-i18next` (Pages Router integration), install `@intlayer/next-i18next` and `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Then add the compat plugin to your `next.config.ts` (it injects the `next-i18next` / `react-i18next` / `i18next` aliases):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* your options */};

export default withIntlayer(nextConfig);
```

> **You no longer need `i18next.init()` or manual provider bootstrapping.** Intlayer compiles all dictionaries at **build time**, so there is no runtime loading step. The aliased provider handles initialisation for you.

</Step>

</Steps>

That's it for the quick migration. Your app now runs on Intlayer while keeping every `react-i18next` import and API intact.

> **Typed translation keys.** Once your dictionaries are compiled, import `useTranslation` from `@intlayer/react-i18next` and your i18next instance (for `getFixedT`) from `@intlayer/i18next` (see Step 5) to type them from your content: your IDE autocompletes keys, and invalid paths are TypeScript errors at build time. Unchanged `react-i18next` / `i18next` imports keep the types of the original library. No other setup is needed.
>
> ```tsx
> // 'about' is a registered dictionary key → t() only accepts valid dot-paths
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
>
> // Server-side (i18next instance)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typed
> ```

## Complete migration

The steps below are optional and can be done incrementally. They unlock the full Intlayer feature set: visual editor, Intlayer Studio, typed content files, AI-powered translation, and more.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

The Intlayer plugins already handle aliasing at the bundler level. If you prefer to make the dependency explicit in your source files, you can rename imports manually:

| Before                                             | After                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

For Next.js (`next-i18next`):

| Before                                                                         | After                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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

Once the compat adapters are in place, the following `react-i18next` / `i18next` boilerplate can be removed:

| File / pattern                           | Why it's no longer needed                                                                                                             |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Intlayer's provider initialises everything automatically; there is no runtime loading step.                                           |
| `I18nextProvider` / `initReactI18next`   | The Intlayer plugin handles injection and bootstrapping under the hood.                                                               |
| JSON language bundles (`locales/*.json`) | JSON bundles are only needed while a content rule reads them. Once you migrate to `.content.ts` files you can delete the JSON folder. |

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

<Question title="How do I lazy load translations after migrating from react-i18next?">

You no longer need `i18next-http-backend`, and `loadNamespaces()` does nothing in the adapter. Intlayer splits content by dictionary at build time. To load each locale on demand, set `dictionary.importMode` to `'dynamic'` in `intlayer.config.ts`. Dynamic mode relies on Suspense, so keep a `<Suspense>` boundary around translated components.

</Question>

<Question title="Can I use useIntlayer and react-i18next's useTranslation in the same app?">

Yes. After the adapter is in place, both hooks read Intlayer dictionaries, so you can migrate one component at a time. Existing components keep `useTranslation`, while new ones declare a `.content.ts` file and call `useIntlayer` from `react-intlayer`. When you move a namespace, remove its JSON entries so a single source declares each key.

</Question>

<Question title="Will AI translation overwrite my existing react-i18next JSON files?">

`intlayer fill` runs in `complete` mode by default: it adds what is missing and leaves existing translations as they are. It writes into your JSON files and keeps their key order, nesting and indentation. `--mode review` also revisits existing keys. See the [`fill` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md).

</Question>

</FAQ>

## Go Further

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
