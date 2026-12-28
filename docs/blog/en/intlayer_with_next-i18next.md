---
createdAt: 2025-08-23
updatedAt: 2026-12-27
priority: 8
title: Intlayer and next-i18next
description: Use Intlayer with next-i18next to translate, test and manage the JSON files of a Next.js app
keywords:
  - i18next
  - next-i18next
  - Intlayer
  - Internationalization
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - intlayer-with-next-i18next
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
history:
  - version: 7.0.7
    date: 2025-11-06
    changes: Add AI provider support doc
  - version: 7.0.6
    date: 2025-11-01
    changes: Add loadJSON plugin
  - version: 7.0.0
    date: 2025-10-29
    changes: Change to syncJSON plugin and comprehensive rewrite
author: aymericzip
---

# How to automate your next-i18next JSON translations using Intlayer

<iframe title="How to automate your next-i18next JSON translations using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## What is Intlayer?

**Intlayer** is an open-source i18n library that also manages your content in Next.js apps.

For a comparison, see [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md).

- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)

## Why Combine Intlayer with next-i18next?

Intlayer works on its own (see the [Next.js integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)), but you can also combine it with next-i18next.

- [Next.js integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)

Intlayer helps you:

- **Detect and fill missing translations** automatically.
- **Test your translations** in development or CI/CD.
- **Manage content per component**, so it stays maintainable as the app grows.
- **Externalize your content**, so developers, translators and content managers can edit it.

**i18next**, on the other hand, has a **mature ecosystem**, **broad community support** and **many plugins**.

Combined, you keep i18next and add content management and automation on top.

This guide uses Intlayer as an **adapter for i18next**, so you can:

- Gradually migrate from i18next to Intlayer.
- Keep existing i18next plugins and workflows.
- Automate your JSON translations in CLI or CI/CD pipelines.
- Test, sync and manage translations.

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Step-by-Step Guide to Set Up Intlayer with next-i18next

<Steps>
<Step number={1} title="Install Dependencies">

Install the packages with your package manager:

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

> The `--interactive` flag is optional. Use `npx intlayer init` if you're an AI agent.

> This command detects your environment and installs the required packages. For example:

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

**Package explanations:**

- **intlayer**: Core library for content declaration and management

</Step>
<Step number={2} title="Point Intlayer at your JSON files">

Create an Intlayer configuration file with your supported locales.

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer reads and writes these JSON files in the library's format, without changing their structure.

If you use these JSON files alongside Intlayer content declaration files (`.content` files), Intlayer:

1. Loads both and turns them into an Intlayer dictionary.
2. Merges them if they conflict, according to the `priority` of the rules and content declaration files.

When you translate the JSON with the CLI or the CMS, Intlayer updates the JSON file.

See the [content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

- [Content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)

</Step>
<Step number={3} title="Set up AI provider">

Intlayer adds these automation features to your i18next workflow:

- **Detects and fills missing translations**: Intlayer scans your JSON dictionaries and translates only untranslated or missing keys, so 99% of your JSON stays untouched.
- **Chunked translation for large JSON files**: very large files are split into chunks and translated separately, to avoid API limits and memory issues.
- **Namespace parallelization**: with hundreds of namespaces (or files), translation tasks run in parallel, which speeds up CI/CD and bulk translation.
- **Choice of AI provider**: OpenAI, Claude, Gemini, etc. Configure your own API key and switch when needed.
- **Resilient AI response handling**: handles providers that return text as a string or an object, and retries when the format is inconsistent.
- **CLI and CI/CD ready**: run checks and auto-fill in your tests or pipelines.
- **Works on your existing setup**: no change to your i18next or Next.js foundation. Intlayer plugs into it, with minimal migration.

Example AI provider setup:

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Then fill your translations:

```bash
npx intlayer fill
```

> See all the available AI providers in the [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration).
> See all the available commands in the [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration)
- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

</Step>

</Steps>

## Git Configuration

Exclude generated files from version control:

```plaintext fileName=".gitignore"
# Ignore files generated by Intlayer
.intlayer
```

The build regenerates these files, so don't commit them.

### VS Code Extension

Install the official **Intlayer VS Code Extension**:

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
