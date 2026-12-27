---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrate from Lingui to Intlayer"
description: "Migrate a React app from Lingui to Intlayer step by step. Keep your Lingui macros, useLingui and <Trans> calls working with the @intlayer/lingui compat adapter."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Set up the macros with `@rolldown/plugin-babel` for `@vitejs/plugin-react` 6. Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrating from Lingui to Intlayer

## Why migrate from Lingui to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

Lingui loads one compiled catalogue per locale, holding every message of the app. Intlayer splits content per dictionary and only ships what each page uses.

On a static TanStack Start (React) build, a page downloads **135.0 KB** of gzipped JavaScript with `react-intlayer`, against 181.6 KB with Lingui. Once content is split per page and locale, the Lingui page is lighter: 121.8 KB against 127.8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Maintainability">

Intlayer dictionaries are **fully typed**, and can be co-located with the components that use them. No `compile` step to remember: the bundler plugin builds the dictionaries, and `.content.ts` files need no `extract` either.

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

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/lingui`. It exposes the same API as `@lingui/core` and `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) and serves messages from Intlayer dictionaries. Your macros (`` t`…` ``, `<Trans>`, `msg`, `plural`) keep compiling exactly as before.
2. **Full migration**: Gradually replace Lingui calls with `useIntlayer` and `.content.ts` files co-located with your components.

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

It detects Lingui and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/lingui` adapter
- moves Lingui to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- points the Lingui Vite plugin import at `@intlayer/lingui/plugin`
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files to finish the quick migration.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer packages and the compat adapter:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Keep `@lingui/core`, `@lingui/react` (≥ 6.3) and your macro plugin (`@lingui/babel-plugin-lingui-macro` or `@lingui/swc-plugin`) installed. The macros still run, and the Lingui packages provide the TypeScript types.

</Step>
<Step number={3} title="Configure Intlayer">

Intlayer reads your Lingui catalogues as the source of truth. With Lingui's default layout (`src/locales/{locale}/messages.po`), point a content rule at them:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Using JSON catalogues instead">

With `@lingui/format-json`, point the rule at the JSON files:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Use explicit message ids (`t({ id: "hero.title", message: "Welcome" })` or `<Trans id="hero.title">`). Ids generated from the source text are not resolved against the catalogues.

</Step>
<Step number={4} title="Replace the Lingui Vite plugin">

Swap `@lingui/vite-plugin` for `@intlayer/lingui/plugin`. The binding stays `lingui()`: it runs the Intlayer build and aliases `@lingui/core` and `@lingui/react` to `@intlayer/lingui`, so no source file changes are needed.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Keep the macro plugin in the React plugin (Babel or `@lingui/swc-plugin`), so macros are compiled to `i18n._()` calls before Intlayer resolves them.

`@vitejs/plugin-react` 6 (Vite 8) has no `babel` option. Run the macro plugin through `@rolldown/plugin-babel` instead:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> The macro plugin reads `lingui.config.js` and fails without it: keep that file, even though `lingui compile` is no longer needed.

</Step>
</Steps>

Your components keep working unchanged:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Switching locale still goes through `i18n.activate(locale)`, which updates every `useLingui()` consumer.

## Complete migration

<Steps>
<Step number={5} title="Remove runtime catalogue loading" isOptional={true}>

Messages now come from Intlayer dictionaries compiled at build time. Calls to `i18n.load()` / `i18n.loadAndActivate()` only serve as a fallback, and `i18n.load()` prints a warning in development. Replace them with `i18n.activate(locale)` and drop the `lingui compile` step. Keep `lingui extract` to collect new message ids.

</Step>
<Step number={6} title="Explicit import renaming (optional)" isOptional={true}>

The Vite plugin already handles aliasing. To make the dependency explicit:

| Before                                             | After                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Move content to .content.ts files" isOptional={true}>

New components can use native Intlayer content, side by side with existing Lingui calls:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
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

Filled translations are written back to your Lingui catalogues. See the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for AI configuration.

</Step>
</Steps>

## What you can delete after migration

| File / pattern                                 | Why it's no longer needed                                   |
| ---------------------------------------------- | ----------------------------------------------------------- |
| `i18n.load()` / dynamic catalogue imports      | Dictionaries are compiled and loaded by Intlayer.           |
| `lingui compile` and compiled `.js` catalogues | Intlayer builds dictionaries from your catalogues directly. |
| `@lingui/vite-plugin`                          | Replaced by `lingui()` from `@intlayer/lingui/plugin`.      |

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

<Question title="Why do my Lingui messages show the source text after migrating to Intlayer?">

Most often the message has no explicit id. Ids that Lingui generates from the source text are not resolved against the catalogues, so the adapter falls back to the source message. Write `t({ id: "hero.title", message: "Welcome" })` or `<Trans id="hero.title">`, then run `lingui extract` to update the catalogues.

</Question>

<Question title="Do I still need lingui extract and lingui compile after migrating?">

Keep `lingui extract`: it still collects new message ids into your catalogues. Drop `lingui compile`, since Intlayer builds dictionaries from the PO or JSON catalogues directly. Keep `lingui.config.js` and the macro plugin as well, because macros still have to compile to `i18n._()` calls.

</Question>

<Question title="How do I use @intlayer/lingui with Vite 8 and @vitejs/plugin-react 6?">

Version 6 of `@vitejs/plugin-react` dropped the `babel` option, so run the Lingui macro plugin through `@rolldown/plugin-babel` and add `lingui()` from `@intlayer/lingui/plugin` after it:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/lingui.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)
- [Intlayer with Vite and React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
