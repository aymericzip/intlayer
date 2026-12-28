---
createdAt: 2024-12-24
updatedAt: 2026-12-27
priority: 8
title: "Automate i18next JSON Translations with Intlayer"
description: Automate your JSON translations with Intlayer and i18next for enhanced internationalization in JavaScript applications.
keywords:
  - Intlayer
  - i18next
  - Internationalisation
  - i18n
  - Localisation
  - Translation
  - React
  - Next.js
  - JavaScript
  - TypeScript
  - Migration
  - Integration
slugs:
  - blog
  - intlayer-with-i18next
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 7.5.0
    date: 2025-12-13
    changes: Add i18next format support
  - version: 7.0.7
    date: 2025-11-06
    changes: Add AI provider support doc
  - version: 7.0.6
    date: 2025-11-01
    changes: Add loadJSON plugin
  - version: 7.0.0
    date: 2025-10-29
    changes: Change to syncJSON plugin
author: aymericzip
---

# How to automate your i18next JSON translations using Intlayer

<iframe title="How to automate your i18next JSON translations using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## What is Intlayer?

**Intlayer** is an open-source internationalization library that manages content in JavaScript applications.

For a comparison with i18next, see [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)

## Why Combine Intlayer with i18next?

Intlayer works on its own (see the [Next.js integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)), but you might want to combine it with i18next.

- [Next.js integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)

Intlayer adds **features** that traditional i18n tools lack. It lets you:

- **Detect and fill missing translations** automatically.
- **Test your translations** in development or CI/CD.
- **Manage content per component**, which stays maintainable as the app grows.
- **Externalize your content**, so developers, translators and content managers can edit it.

**i18next** is still a widely used choice, with a **mature ecosystem**, **large community** and **many plugins**.

Using both keeps i18next's ecosystem and adds Intlayer's content management and automation.

This guide uses Intlayer as an **adapter for i18next**, so you can:

- Migrate from i18next to Intlayer step by step.
- Keep your i18next plugins and workflows.
- Automate your JSON translations from the CLI or CI/CD.
- Test, sync and manage translations.

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Step-by-Step Guide to Set Up Intlayer with i18next

<Steps>
<Step number={1} title="Install Dependencies">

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

> the `--interactive` flag is optional. Use `npx intlayer init` if you're an AI agent.

> This command will detect your environment and install the required packages. For example:

```bash packageManager="npm"
npm install intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer --dev
```

```bash packageManager="bun"
bun add intlayer --dev
```

**Package descriptions:**

- **intlayer**: Core library for internationalization management, content declaration, and building

</Step>
<Step number={2} title="Point Intlayer at your JSON files">

Declare your i18next JSON files with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer reads and writes these JSON files in the library's format and keeps their structure.

If the JSON files coexist with Intlayer content declaration files (`.content` files), Intlayer:

1. loads both and turns them into Intlayer dictionaries.
2. merges conflicting dictionaries according to the `priority` of the rules and content declaration files.

When you translate with the CLI or edit in the CMS, Intlayer writes the new translations to the JSON file.

See the [content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

- [Content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)

</Step>
<Step number={3} title="Set up AI provider">

Intlayer adds automation to your i18next workflow.

- **Missing translation detection and filling**: only untranslated or missing keys are translated, and the rest of your JSON stays as is.
- **Chunked translation for large JSON files**: large files are split into chunks and translated separately, which avoids API limits and memory issues.
- **Namespace parallelization**: with hundreds of namespaces or files, translations run in parallel, which speeds up CI/CD and bulk jobs.
- **Flexible AI provider support**: configure credentials for your provider (e.g. OpenAI, Claude, Gemini), use your own API key and switch when needed.
- **Resilient AI response handling**: handles providers that return a string or an object, and retries when the format is inconsistent.
- **CLI & CI/CD ready**: run checks and auto-filling in your tests or pipelines.
- **Integrates on top of your existing setup**: a plugin on top of your i18next or Next.js app, with minimal migration.

Set up the AI provider:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "openai",
    model: "gpt-5.6-terra",
    apiKey: process.env.OPENAI_API_KEY,
  },
  content: [
    {
      format: "i18next",
      content: ({ key, locale }) => `./locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Then fill your translations:

```bash
npx intlayer fill
```

It uses the AI provider you configured.

> See all the available AI providers in the [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration).
> See all the available commands in the [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration)
- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

</Step>

</Steps>

## Git Configuration

Ignore the generated Intlayer files:

```plaintext fileName=".gitignore"
# Ignore files generated by Intlayer
.intlayer
```

The build regenerates them, so do not commit them.

### VS Code Extension

You can also install the official **Intlayer VS Code Extension**:

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
