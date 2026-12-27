---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrate from @nuxtjs/i18n to Intlayer"
description: "Migrate a Nuxt app from @nuxtjs/i18n to Intlayer step by step, starting with the @intlayer/nuxtjs-i18n compat adapter so nothing breaks."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from @nuxtjs/i18n to Intlayer

## Why migrate from @nuxtjs/i18n to Intlayer?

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

Since `@nuxtjs/i18n` is powered by `vue-i18n` under the hood, there are two complementary strategies for migrating to Intlayer:

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/nuxtjs-i18n`, which includes `@intlayer/vue-i18n` and `nuxt-intlayer`. It exposes the **same API** as `@nuxtjs/i18n` but translates with Intlayer. Your `$t`, `useI18n()` and Nuxt routing stay unchanged; only the module changes.

2. **Full migration**: Gradually replace `@nuxtjs/i18n` APIs with native Intlayer hooks (`useIntlayer`) and co-locate content in `.content.ts` files alongside your components.

This guide covers **Strategy 1** first (drop-in compat adapter), then walks through the optional full migration.

## Table of Contents

<TOC/>

## Quick migration

The following steps are the minimum required to get your existing Nuxt app running on Intlayer with zero code changes in your components.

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

It detects `@nuxtjs/i18n` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/nuxtjs-i18n` adapter
- moves `@nuxtjs/i18n` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds the `@intlayer/nuxtjs-i18n` module to `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` includes `nuxt-intlayer` and `@intlayer/vue-i18n`. `@nuxtjs/i18n` can stay installed (`devDependencies`) once you remove it from your Nuxt config.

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
      // matches vue-i18n placeholder syntax: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** maps a locale to its JSON file path, from the project root. Intlayer watches these files in development. The `format: 'vue-i18n'` option ensures that placeholders are parsed correctly for `vue-i18n`.

</Step>
<Step number={4} title="Update Nuxt Configuration">

Replace the `@nuxtjs/i18n` module with `@intlayer/nuxtjs-i18n` in your `nuxt.config.ts`. It installs `nuxt-intlayer`, provides `$t` and `<NuxtLinkLocale>`, auto-imports `useI18n()`, `useLocalePath()` and the other composables, and aliases `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Replaces "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **No i18n config to maintain.** Dictionaries compile at **build time**. Locales, default locale and routing come from `intlayer.config.ts` (`routing.mode` replaces `strategy`); a remaining `i18n` key is ignored.

</Step>

</Steps>

That's it for the quick migration. Your Nuxt app now runs on Intlayer whilst keeping every `$t` and `useI18n()` intact.

## Complete migration

The steps below are optional and can be done incrementally. They unlock the full Intlayer feature set: visual editor, Intlayer Studio, typed content files, AI-powered translation, and more.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

The module aliases `#i18n` and auto-imports `useI18n()`, but does **not** alias `vue-i18n`. If your sources import from `vue-i18n`, rename those imports:

| Before                               | After                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

Once the compat adapter is in place, the following boilerplate can be removed:

| File / pattern                            | Why it's no longer needed                                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | The module ignores them: locales, default locale and routing come from `intlayer.config.ts`.                                          |
| `@nuxtjs/i18n` from `package.json`        | Replaced by `@intlayer/nuxtjs-i18n`. Only an optional peer dependency, for its types.                                                 |
| JSON language bundles (`locales/*.json`)  | JSON bundles are only needed while a content rule reads them. Once you migrate to `.content.ts` files you can delete the JSON folder. |

Going further, Intlayer **discovers every `.content.ts` and `.content.json` file** in your codebase (anywhere in the project by default, except `node_modules` and build outputs). Put `my-component.content.ts` next to `MyComponent.vue` and it is picked up at build time: no configuration, import, registration or central index.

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

The Nuxt module already adds them to Nuxt's generated tsconfig.

## Git Configuration

Add Intlayer's generated directory to your `.gitignore`:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Frequently Asked Questions

<FAQ>

<Question title="How do I convert the @nuxtjs/i18n strategy option to Intlayer?">

Set `routing.mode` in `intlayer.config.ts`: `prefix_except_default` becomes `'prefix-no-default'` (the default), `prefix` becomes `'prefix-all'` and `no_prefix` becomes `'no-prefix'`. There is no equivalent of `prefix_and_default`, so plan redirects if you rely on it.

</Question>

<Question title="Do visitors keep their language preference after leaving @nuxtjs/i18n?">

Not by default. `@nuxtjs/i18n` usually stores it in the `i18n_redirected` cookie, and Intlayer reads `INTLAYER_LOCALE`. To honour existing cookies, name yours in the config: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Use your own name if you had changed `cookieKey`.

</Question>

<Question title="Do I have to change my #i18n and vue-i18n imports in Nuxt?">

`#i18n` imports keep working: the module aliases them, and it auto-imports `useI18n()`, `useLocalePath()` and `useSwitchLocalePath()`. It does not alias `vue-i18n`, so rename any direct import from `vue-i18n` to `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Go Further

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vue.md)
