---
createdAt: 2025-01-02
updatedAt: 2026-12-26
priority: 8
title: "Automate react-intl JSON Translations with Intlayer"
description: Automate your JSON translations with Intlayer and react-intl to internationalize React applications.
keywords:
  - react-intl
  - Intlayer
  - Internationalization
  - Blog
  - i18n
  - JavaScript
  - React
  - FormatJS
slugs:
  - blog
  - intlayer-with-react-intl
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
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

# How to automate your react-intl JSON translations using Intlayer

<iframe title="How to automate your react-intl JSON translations using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## What is Intlayer?

**Intlayer** is an open-source internationalization library that manages the content of React applications.

For a comparison with react-intl, see [react-i18next vs. react-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/react-i18next_vs_react-intl_vs_intlayer.md) blog post.

- [react-i18next vs. react-intl vs. Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/react-i18next_vs_react-intl_vs_intlayer.md)

## Why Combine Intlayer with react-intl?

Intlayer works on its own (see the [React integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)), but you might want to combine it with react-intl.

- [React integration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)

Intlayer adds **advanced features** that help you:

- **Automatically detect and fill missing translations** while localizing.
- **Test and validate your translations** in development or CI/CD.
- **Manage content per component**, which keeps your app maintainable as it grows.
- **Externalize your content**, so your whole team can edit it (developers, translators, and content managers).

**react-intl** remains widely adopted, with a **mature ecosystem**, **broad community support** and **many plugins**.

Combining **Intlayer** with **react-intl** keeps react-intl's stability and ecosystem, and adds Intlayer's content management and automation.

This guide uses Intlayer as an **adapter for react-intl**, so you can:

- Gradually migrate from react-intl to Intlayer.
- Keep existing react-intl plugins and workflows.
- Automate your JSON translations in CLI or CI/CD pipelines.
- Test, sync, and manage translations more effectively.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Step-by-Step Guide to Set Up Intlayer with react-intl

<Steps>
<Step number={1} title="Install Dependencies">

Install the packages:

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

> This command detects your environment and installs the required packages. For example:

```bash packageManager="npm"
npm install intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer
```

```bash packageManager="yarn"
yarn add intlayer
```

```bash packageManager="bun"
bun add intlayer
```

**Package descriptions:**

- **intlayer**: Core library for content management, declaration and building

</Step>
<Step number={2} title="Point Intlayer at your JSON files">

Create an Intlayer configuration file to define your supported locales:

Declare your react-intl JSON files with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md):

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "react-intl",
      content: ({ key, locale }) => `./intl/messages/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

Intlayer reads and writes these JSON files in the format of the library, without changing their structure.

To keep that JSON alongside Intlayer content declaration files (`.content` files), Intlayer works like this:

1. It loads both JSON and content declaration files and turns them into an Intlayer dictionary.
2. If they conflict, Intlayer merges the dictionaries according to the `priority` of the rules and content declaration files.

When you translate the JSON with the CLI or edit it in the CMS, Intlayer updates the JSON file.

See the [content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

- [Content rules documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md)

</Step>
<Step number={3} title="Set up AI provider">

Intlayer adds automation to your react-intl workflow.

- **Automatic detection and filling of missing translations**: Intlayer scans your JSON dictionaries and translates only untranslated or missing keys, so 99% of your JSON stays untouched.
- **Chunked translation for large JSON files**: Intlayer splits very large files into chunks and translates them independently, avoiding API limits and memory issues.
- **Namespace parallelization**: With hundreds of namespaces (or files), Intlayer translates them in parallel to speed up CI/CD or bulk runs.
- **Flexible AI provider support**: Configure credentials for your AI provider (e.g., OpenAI, Claude, Gemini), use your own API key, and switch as needed.
- **Resilient AI response handling**: Intlayer handles providers returning text as a string or an object, and retries when the format is inconsistent.
- **CLI & CI/CD ready**: Run Intlayer’s checks and auto-fill in your tests or pipelines.
- **Integrates on top of your existing setup**: Your react-intl and React setup stays. Intlayer plugs into it with minimal migration.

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
      format: "react-intl",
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

It uses the AI provider you configured.

> See all the available AI providers in the [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration).
> See all the available commands in the [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md).

- [Intlayer AI configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md#ai-configuration)
- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

</Step>

</Steps>

## Git Configuration

Ignore the files Intlayer generates:

```plaintext fileName=".gitignore"
# Ignore files generated by Intlayer
.intlayer
```

The build regenerates them, so don't commit them.

### VS Code Extension

Install the official **Intlayer VS Code Extension** for editor support:

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)
