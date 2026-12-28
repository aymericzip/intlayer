---
createdAt: 2025-01-02
updatedAt: 2026-12-27
priority: 8
title: "Automate next-intl JSON Translations with Intlayer"
description: Automate your JSON translations with Intlayer and next-intl for enhanced internationalization in Next.js applications.
keywords:
  - Intlayer
  - next-intl
  - Internationalization
  - Blog
  - Next.js
  - JavaScript
  - React
slugs:
  - blog
  - intlayer-with-next-intl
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
    changes: Change to syncJSON plugin
author: aymericzip
---

# How to automate your next-intl JSON translations using Intlayer

<iframe title="How to automate your next-intl JSON translations using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## What is Intlayer?

**Intlayer** is an open-source internationalization library that addresses shortcomings of traditional i18n solutions, including content management in Next.js apps.

For a concrete comparison, see the [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md) blog post.

- [next-i18next vs. next-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)

## Why Combine Intlayer with next-intl?

Intlayer adds **features** that traditional i18n tools lack:

- **Automatically detect and fill missing translations**.
- **Test and validate your translations** in development or CI/CD.
- **Manage content per component**, so the structure stays maintainable as your app grows.
- **Externalize your content**, so developers, translators and content managers can all edit it.

**next-intl** remains a good and widely adopted choice, with a **mature ecosystem**, **broad community support** and **many plugins**.

Combining them keeps next-intl's stability and ecosystem, and adds Intlayer's content management, automation and developer experience.

This guide uses Intlayer as an **adapter for next-intl**, so you can:

- Gradually migrate from next-intl to Intlayer.
- Keep existing next-intl plugins and workflows.
- Automate your JSON translations in CLI or CI/CD pipelines.
- Test, sync, and manage translations more effectively.

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Step-by-Step Guide to Set Up Intlayer with next-intl

<Steps>
<Step number={1} title="Install Dependencies">

Install the necessary packages:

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

> The command detects your environment and installs the required packages. For example:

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

- **intlayer**: core library for i18n management, content declaration and building

</Step>
<Step number={2} title="Point Intlayer at your JSON files">

Create an Intlayer configuration file with your supported locales, and declare your next-intl JSON files with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "next-intl",
      content: ({ key, locale }) => `./messages/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer reads and writes these JSON files in the library's format, keeping their structure.

To use these JSON files alongside `.content` declaration files, Intlayer:

1. loads both and turns them into Intlayer dictionaries.
2. merges conflicting dictionaries according to the `priority` of the rules and content declaration files.

Translations made with the CLI or the CMS are written back to the JSON files.

See the [content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

- [Content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)

</Step>
<Step number={3} title="Set up AI provider">

Intlayer adds automation to your next-intl workflow.

- **Automatic detection and filling of missing translations**: only untranslated or missing keys are translated, so 99% of your JSON stays untouched.
- **Chunked translation for large JSON files**: very large files are split into chunks translated independently, to avoid API limits and memory issues.
- **Namespace parallelization**: hundreds of namespaces (or files) are translated in parallel, which speeds up CI/CD and bulk runs.
- **Flexible AI provider support**: configure credentials for the provider you want (e.g., OpenAI, Claude, Gemini), with your own API key, and switch when needed.
- **Resilient AI response handling**: handles providers returning a string or an object, and retries when the format is inconsistent.
- **CLI & CI/CD ready**: run checks and auto-filling in your tests or pipelines.
- **Integrates on top of your existing setup**: your next-intl and Next.js foundation stays. Intlayer is an add-on plugin, with minimal migration.

Here is an example of how to set up the AI provider:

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
      format: "next-intl",
      content: ({ key, locale }) => `./messages/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Then fill your translations:

```bash
npx intlayer fill
```

This uses the AI provider you configured.

> See all the available AI providers in the [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration).
> See all the available commands in the [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration)
- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

</Step>

</Steps>

## Git Configuration

Ignore the auto-generated Intlayer files:

```plaintext fileName=".gitignore"
# Ignore files generated by Intlayer
.intlayer
```

The build regenerates them, so don't commit them.

### VS Code Extension

Install the official **Intlayer VS Code Extension**:

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
