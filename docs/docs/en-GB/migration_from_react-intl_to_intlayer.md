---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Migrate from react-intl (FormatJS) to Intlayer"
description: "Migrate a React app from react-intl to Intlayer step by step. Keep useIntl, FormattedMessage and every Formatted* component working with the @intlayer/react-intl compat adapter."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Read the message files with a content rule instead of the `syncJSON` / `syncPO` plugin"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Migrating from react-intl (FormatJS) to Intlayer

## Why migrate from react-intl to Intlayer?

<AccordionGroup>
<Accordion header="Bundle size">

With react-intl, every message of the locale is passed to `IntlProvider`, so each page carries the whole catalogue. Intlayer loads only the content each page needs. On a TanStack Start (React) app with 10 pages and 10 languages, in static mode, a page downloads **135.0 KB** of JavaScript (gzip) with `react-intlayer`, against 196.7 KB with `react-intl` and 117.3 KB with no i18n library. With content split per page and language, the gap narrows to 127.8 against 132.9 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)). These figures are for the native `react-intlayer` API (Step 7). The `@intlayer/react-intl` adapter is not measured, and the adapters measured for other libraries (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) do not reach them.

![JavaScript downloaded per page with 13 TanStack Start i18n setups, static and scoped dynamic: from 120.8 KB with lingo.dev to 199.3 KB with @intlayer/use-intl, against 117.3 KB without i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Maintainability">

Message ids are **typed** against your dictionaries once you import from `@intlayer/react-intl` (Step 6): invalid ids fail the type check. Content can be co-located with the components that use it.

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

1. **Compat adapter (recommended for existing apps)**: Install `@intlayer/react-intl`. It exposes the same API as `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) and serves messages from Intlayer dictionaries. ICU MessageFormat, plurals, selects and rich text tags work as before.
2. **Full migration**: Gradually replace react-intl calls with `useIntlayer` and `.content.ts` files co-located with your components.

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

It detects `react-intl` and plugs Intlayer in behind it, without changing your components:

- installs Intlayer and the `@intlayer/react-intl` adapter
- moves `react-intl` to `devDependencies`, as the adapter takes its place in the bundle
- creates `intlayer.config.ts` with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) pointing at your existing message files
- adds `reactIntl()` to `vite.config.ts`
- leaves your routes, providers and layouts untouched

With `--interactive`, you can also add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files, then continue with step 5.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the Intlayer packages and the compat adapter:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Keep `react-intl` installed: the adapter lists it as a peer dependency and uses its types (`devDependencies` is enough).

</Step>
<Step number={3} title="Configure Intlayer">

Point a content rule at your existing message files. react-intl catalogues are flat maps of dotted ids:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → dictionary `home`, key `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> The first segment of each id (`home`) becomes an Intlayer dictionary, so each page only loads the dictionaries it uses. When Intlayer writes translations back, the file keeps its flat shape.

</Step>
<Step number={4} title="Add the Vite plugin">

`reactIntl()` runs the Intlayer build and aliases `react-intl` to `@intlayer/react-intl`, so no source file changes are needed.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Using another bundler? Rename the imports to `@intlayer/react-intl` (see Step 6) and use the Intlayer plugin for your bundler, for example `withIntlayer` from `next-intlayer/server` for Next.js.

</Step>
<Step number={5} title="Stop passing messages to IntlProvider">

`IntlProvider` keeps working, but messages are now loaded by Intlayer. Remove the `messages` prop and the catalogue import:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> If `messages` is still passed, it is ignored and a warning is printed in development.

</Step>
</Steps>

Your components keep working unchanged (for typed ids, see Step 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Complete migration

<Steps>
<Step number={6} title="Explicit import renaming (optional)" isOptional={true}>

The Vite plugin already handles aliasing. Rename the imports to make the dependency explicit and to type message ids against your dictionaries:

| Before                                          | After                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Move content to .content.ts files" isOptional={true}>

New components can use native Intlayer content, side by side with existing react-intl calls:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

Filled translations are written back to your JSON files. See the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for AI configuration.

</Step>
</Steps>

## What you can delete after migration

| File / pattern                        | Why it's no longer needed                                  |
| ------------------------------------- | ---------------------------------------------------------- |
| `messages` prop and catalogue loading | Dictionaries are compiled and loaded by Intlayer.          |
| `formatjs compile` step               | Intlayer parses ICU messages from the JSON files directly. |
| `babel-plugin-formatjs` id generation | Use explicit dotted ids so each id maps to a dictionary.   |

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

<Question title="Why are my react-intl messages missing after migrating to Intlayer?">

Check the message ids. The first dotted segment of an id names the dictionary, so `home.title` reads `title` in `home`. Ids generated by `babel-plugin-formatjs` are hashes that match no entry in your catalogues. Give each message an explicit dotted id. A missing message falls back to `defaultMessage`, then to the id.

</Question>

<Question title="Can I migrate from react-intl in a Next.js or Webpack project?">

Yes, with one extra step. `reactIntl()` only covers Vite, so elsewhere rename imports from `react-intl` to `@intlayer/react-intl` and add the Intlayer plugin of your bundler to build the dictionaries, such as `withIntlayer` from `next-intlayer/server` for Next.js.

</Question>

<Question title="Should I keep IntlProvider after migrating from react-intl?">

Yes. `IntlProvider` still gives components their locale and formatting settings, so keep passing `locale` and `defaultLocale`. Only the `messages` prop goes away: Intlayer loads messages from its dictionaries, ignores the prop and warns in development. You can then delete the code that imported one catalogue per locale.

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-intl.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)
- [Intlayer with Vite and React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [Migrate from react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_react-i18next_to_intlayer.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
