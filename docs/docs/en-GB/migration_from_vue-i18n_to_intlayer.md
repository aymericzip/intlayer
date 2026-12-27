---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Migrate from vue-i18n to Intlayer"
description: "Migrate a Vue or Nuxt app from vue-i18n to Intlayer step by step, starting with the @intlayer/vue-i18n compat adapter so nothing breaks."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Migrating from vue-i18n to Intlayer

## Why migrate from vue-i18n to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Load only the content each page needs, not whole JSON files. The native `vue-intlayer` library weighs **5.3 KiB** gzipped, against 27.3 KiB for `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md)).

![Library size, gzipped: 5.3 KiB for vue-intlayer, 27.3 KiB for vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

There are two complementary strategies for migrating from `vue-i18n` to Intlayer:

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/vue-i18n` (for Vue components). This package exposes the **exact same API** as `vue-i18n` but delegates all translation work to Intlayer under the hood. You keep your existing `$t`, `useI18n()`, and `<i18n-t>` calls, the only change is the import path and initialisation.

2. **Full migration**: Gradually replace `vue-i18n` APIs with native Intlayer hooks (`useIntlayer`) and co-locate content in `.content.ts` files alongside your components.

This guide covers **Strategy 1** first (drop-in compat adapter), then walks through the optional full migration.

## Table of Contents

<TOC/>

## Quick migration

The following steps are the minimum required to get your existing `vue-i18n` app running on Intlayer with zero code changes in your components.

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

It detects `vue-i18n` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/vue-i18n` adapter
- moves `vue-i18n` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds `vueI18nVitePlugin` to `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Keep `vue-i18n` installed: the adapter lists it as a peer dependency and uses its types (`devDependencies` is enough).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** maps a locale to its JSON file path, from the project root. Intlayer watches these files in development. The `format: 'vue-i18n'` option ensures that placeholders are parsed correctly for `vue-i18n`.

</Step>
<Step number={4} title="Add the Intlayer Plugin to your Bundler">

Wrap your bundler config with the compat plugin. It composes the core Intlayer plugin, watches content and **injects a module alias** that redirects your `import … from 'vue-i18n'` calls to `@intlayer/vue-i18n` at build time. No source changes needed.

**For Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` wraps the `intlayer()` plugin of `vite-intlayer` and adds the `vue-i18n` alias. The plain `intlayer()` plugin compiles dictionaries but does **not** add the alias: rename the imports yourself (Step 5).

**For Nuxt:**

If you use `@nuxtjs/i18n`, replace it with [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/nuxtjs-i18n.md), which includes `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Replaces "@nuxtjs/i18n"
});
```

> **No locale messages to load.** Intlayer compiles all dictionaries at **build time**. In a Vue app, keep `createI18n()` and `app.use(i18n)`: they register `$t`, `<i18n-t>` and `v-t`.

</Step>

</Steps>

That's it for the quick migration. Your app now runs on Intlayer while keeping every `vue-i18n` import and API intact.

> **Typed translation keys.** Once your dictionaries are compiled, import `useI18n` from `@intlayer/vue-i18n` (see Step 5) and pass a `namespace` option to type it from your content: your IDE autocompletes keys, and invalid paths are TypeScript errors at build time. Unchanged `vue-i18n` imports keep the types of the original library. No other setup is needed.
>
> ```ts
> // 'about' is a registered dictionary key
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
> ```

## Complete migration

The steps below are optional and can be done incrementally. They unlock the full Intlayer feature set: visual editor, Intlayer Studio, typed content files, AI-powered translation, and more.

<Steps>
<Step number={5} title="Explicit import renaming (optional)" isOptional={true}>

`vueI18nVitePlugin()` already aliases `vue-i18n` → `@intlayer/vue-i18n` in the bundler. To make the dependency explicit in your sources, rename the imports:

| Before                                  | After                                             |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Once the compat adapter is in place, here is which `vue-i18n` boilerplate to remove, and which to keep:

| File / pattern                            | What to do                                                                                                                                                           |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `messages` option of `createI18n()`       | Remove it: dictionaries are compiled at build time, `messages` is only a fallback. Keep the `createI18n()` call.                                                     |
| Vue plugin registration (`app.use(i18n)`) | Keep it with the adapter: it registers `$t`, `<i18n-t>` and `v-t`. After a full migration to `useIntlayer`, replace it with `app.use(intlayer)` from `vue-intlayer`. |
| JSON language bundles (`locales/*.json`)  | JSON bundles are only needed while a content rule reads them. Once you migrate to `.content.ts` files you can delete the JSON folder.                                |

Going further, Intlayer **discovers every `.content.ts` and `.content.json` file** in your codebase (anywhere in the project, except `node_modules` and build outputs). Put `my-component.content.ts` next to `MyComponent.vue` and it is picked up at build time: no configuration, import, registration or central index.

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

<Question title="Do I have to switch to the Composition API to migrate from vue-i18n?">

No. The adapter's `createI18n()` accepts `legacy: true` and registers `$t`, `$tc`, `$te`, `$d`, `$n` and `$i18n` for Options API components. You can keep that style during the migration and move components to `useI18n()` or `useIntlayer` when you rework them.

</Question>

<Question title="Can I migrate a Vue app from vue-i18n to useIntlayer one component at a time?">

Yes. With the adapter, `app.use(i18n)` also installs Intlayer, so components using `$t` and components calling `useIntlayer` from `vue-intlayer` run side by side. Move one first-level key of your JSON into a `.content.ts` file at a time, and delete it from the JSON so a single source declares it.

</Question>

<Question title="Why are changes to the createI18n messages option ignored after migrating?">

`messages` is only a fallback once the adapter is in place: content comes from the dictionaries compiled from your files. Edit the message file your content rule points at, then remove the `messages` option and its JSON imports, which would otherwise stay in your bundle.

</Question>

</FAQ>

## Go Further

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)
