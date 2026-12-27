---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrate from svelte-i18n to Intlayer"
description: "Migrate a Svelte or SvelteKit app from svelte-i18n to Intlayer step by step. Keep the $_, $date and $number stores working with the @intlayer/svelte-i18n compat adapter."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrating from svelte-i18n to Intlayer

## Why migrate from svelte-i18n to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Intlayer ships only the dictionaries each page uses, not whole locale files. The native `svelte-intlayer` library weighs **3.8 KiB** gzipped, against 16.6 KiB for `svelte-i18n`. On the same 10-page, 10-language app, a page downloads **42.7 KB** of JavaScript instead of 55.9 KB with scoped dynamic loading, and 62.2 KB instead of 106.3 KB with static loading ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/svelte.md)). These figures measure native `svelte-intlayer`, not the compat adapter.

![Library size measured on Svelte, gzipped: 3.8 KiB for svelte-intlayer, 16.6 KiB for svelte-i18n, 1.8 KiB for paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Maintainability">

Dictionaries are **typed**: with `useIntlayer`, a wrong key or field is a TypeScript error. `$_` ids remain plain strings. Content can be co-located with the components that use it.

</Accordion>
<Accordion header="AI Agent">

Co-located content **reduces the context needed** by LLMs. Intlayer ships a **CLI** to test for missing translations, an **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**, an **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)** and **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)**.

</Accordion>
<Accordion header="Automation">

Translate missing messages in your CI/CD pipeline with the LLM of your choice, or in the background with [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md).

</Accordion>
<Accordion header="Scaling with non-dev">

Intlayer provides a self-hosted **[visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)** and **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)** so translators and copywriters can edit content in real time.

</Accordion>
</AccordionGroup>

> To understand where these libraries come from, read [the history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md).

## Migration strategies

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/svelte-i18n`. It exposes the same API as `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) and serves messages from Intlayer dictionaries. ICU MessageFormat works as before.
2. **Full migration**: Gradually replace svelte-i18n stores with `useIntlayer` from `svelte-intlayer` and `.content.ts` files co-located with your components.

## Table of Contents

<TOC/>

## Quick migration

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

It detects `svelte-i18n` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/svelte-i18n` adapter
- moves `svelte-i18n` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds `svelteI18n()` to `vite.config.ts`
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files, then continue with step 5. In the content rule, set `format: "icu"`: `init` currently writes `i18next`, which prints `{name}` as plain text.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer packages and the compat adapter:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Keep `svelte-i18n` installed (`devDependencies` is enough): unchanged `svelte-i18n` imports take their TypeScript types from it.

</Step>
<Step number={3} title="Configure Intlayer">

Point a content rule at your existing message files. With one file per namespace (`src/locales/en/home.json`), each file becomes a dictionary:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` resolves to the `title` field of the `home` dictionary. If you use a single file per locale (`src/locales/en.json`) with nested namespaces, use `content: ({ locale }) => \`./src/locales/${locale}.json\`` instead: each top-level key becomes a dictionary.

</Step>
<Step number={4} title="Add the Vite plugin">

`svelteI18n()` runs the Intlayer build and aliases `svelte-i18n` to `@intlayer/svelte-i18n`, so no source file changes are needed.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> For SvelteKit, add `svelteI18n()` after `sveltekit()` in the same `plugins` array.

</Step>
<Step number={5} title="Simplify the i18n setup">

Keep `init()`, but remove `register()` and `addMessages()`: messages come from Intlayer dictionaries.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Your components keep working unchanged:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Setting `$locale = 'fr'` switches the language for both svelte-i18n stores and `useIntlayer`.

## Complete migration

<Steps>
<Step number={6} title="Explicit import renaming (optional)" isOptional={true}>

The Vite plugin already handles aliasing. To make the dependency explicit:

| Before                                       | After                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Move content to .content.ts files" isOptional={true}>

New components can use native Intlayer content, side by side with existing svelte-i18n calls:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Enable AI-powered translation" isOptional={true}>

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

Filled translations are written back to your JSON files. See the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for AI configuration.

</Step>
</Steps>

## What you can delete after migration

| File / pattern                       | Why it's no longer needed                            |
| ------------------------------------ | ---------------------------------------------------- |
| `register()` / `addMessages()` calls | Dictionaries are compiled and loaded by Intlayer.    |
| `waitLocale()` before rendering      | Messages are available as soon as the locale is set. |

## Configure TypeScript

Include the generated types in your `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git Configuration

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Frequently Asked Questions

<FAQ>

<Question title="Can I still load some messages at runtime with svelte-i18n's register()?">

Yes. The adapter keeps `register()`, `addMessages()` and `waitLocale()` for catalogues that live outside Intlayer, such as messages fetched from your own API. Messages that come from your content rule files need none of them, so remove the loaders that imported those files.

</Question>

<Question title="How do I move from a single en.json file to per-component content in Svelte?">

Start with ``content: ({ locale }) => `./src/locales/${locale}.json` ``, so each first-level key becomes a dictionary and `$_` calls stay the same. Then move one key at a time into a `.content.ts` file next to its component, read it with `useIntlayer` from `svelte-intlayer`, and delete the key from every JSON file.

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)
- [Intlayer with Vite and Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+svelte.md)
- [Intlayer with SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
