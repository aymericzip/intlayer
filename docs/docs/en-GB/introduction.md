---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Get Started with Intlayer: i18n for Any Framework"
description: "Add translations to Next.js, React, Vue, Svelte, Angular, Astro or a Node.js backend with Intlayer. See what the code looks like, then open the guide for your framework."
keywords:
  - Introduction
  - Get started
  - Intlayer
  - Application
  - Packages
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# Get Started with Intlayer: i18n for Any Framework

Intlayer is an open-source internationalisation (i18n) library for JavaScript and TypeScript apps. You declare the text of a component in a file next to it, in every language, and read it with one hook.

## Example of usage

![A Home folder that holds the component Home.tsx and its content file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

Declare the text of the component:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      "en-GB": "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "en-GB": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo"
      }
    }
  }
}
```

Then read it with `useIntlayer`:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

At build time, Intlayer compiles the content files into typed dictionaries, so your editor autocompletes each field. The details are in [how Intlayer works](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/how_works_intlayer.md).

## Choose your framework

Each guide goes from the installation to a working multilingual app.

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack+solid.md)

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro_lit.md)

### Other front-end setups

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_elysia.md)

## Why Intlayer over alternatives?

With a central JSON catalog, a page often downloads text from other pages and other languages. Intlayer compiles content per component: a page gets the text of the components it uses, and [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md) limit it to the current language. You can also move or delete a feature folder with its text, and an AI agent finds both in the same place.

![Library size on Next.js, gzipped: 5.2 KiB for next-intlayer, 12.2 for lingui, 13.2 for next-intl and 21.3 for next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

See the [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md) for the other frameworks, and [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md) for a feature by feature comparison.

## Main Features

| You want to                                                 | Use                                                                                                                                                                                                 |
| :---------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Let translators edit the text directly in the app           | [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)                                                                                         |
| Change content without a new deployment                     | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)                                                                                              |
| Translate missing content with the LLM of your choice       | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md)                                                                                                 |
| Find missing translations, locally or in CI                 | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/testing.md)                                                                                                  |
| Pull the text out of existing components                    | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) |
| Keep the API of `i18next`, `next-intl` or `vue-i18n`        | [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)                                                                                                 |
| Jump to a content file and preview translations in your IDE | [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)          |
| Give your AI agent the docs and the commands                | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)             |
| Catch hardcoded text                                        | [ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/eslint.md)                                                                                                         |
| Set locales and routing, look up a command                  | [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)            |

| Visual editor                                                                                                                                                                                      | `npx intlayer fill`                                                                                                                                                        |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Visual editor: a text selected in the app, with its English, French and Spanish values in a side panel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![The npx intlayer fill command translating a title into English, French and Spanish](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Content types

A field of a [content file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md) can hold more than a translation:

- [Get Started](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)
- [Translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/translation.md)
- [Plural](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)
- [Select](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/select.md)
- [Enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/enumeration.md)
- [Condition](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/condition.md)
- [Gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md)
- [Insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)
- [File embeddings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/file.md)
- [Nesting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/nesting.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/html.md)
- [Function Fetching](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/function_fetching.md)
- [Schema validation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/schema.md)

## Contributing & Feedback

Found a mistake or a missing guide? Open an issue or a pull request on [GitHub](https://github.com/aymericzip/intlayer).

## Frequently Asked Questions

<FAQ>

<Question title="How much does i18n add to my bundle size?">

On Next.js, the library weighs 5.2 KB gzipped, against 13.2 KB for `next-intl` and 21.3 KB for `next-i18next` ([Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md)). The rest is your text: load one language at a time with [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md), and remove unused fields with the `purge` option ([bundle optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)).

</Question>
<Question title="Can I migrate from `i18next`, `next-intl` or `react-i18next` without rewriting my components?">

Yes. The [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) expose the same API as `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` and `Lingui`, but read Intlayer dictionaries. Your components stay as they are. To switch to `useIntlayer` progressively, follow the [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration.md).

</Question>
<Question title="Can I keep my existing JSON translation files?">

Yes. Point a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) at your JSON or gettext PO files, and Intlayer reads and writes them in place. On v9, use the [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md) and [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md) plugins. `.content` files can also be split [by language](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md).

</Question>
<Question title="Do I have to move my content key by key?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md) pulls the text out of your components and writes a `.content` file next to each one. The [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) does the same at every build. Text that only exists at runtime, such as API messages, still has to be declared.

</Question>
<Question title="What are the different solutions available to internationalize a JavaScript app?">

| Approach              | Libraries                                                               | Trade-off                                                                                             |
| :-------------------- | :---------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| Runtime catalogs      | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | Mature, but untyped by default and loaded by whole namespace                                          |
| Compile-time messages | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | Lighter bundles and some typing, but catalogs stay centralised. `next-intl` needs its extraction step |
| Content per component | `Intlayer`                                                              | Typing, tree shaking and editing tools rely on the same content files                                 |

See [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md) for the detailed comparison.

</Question>
<Question title="How do I translate my app automatically with AI?">

Run [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md). It translates the missing content with your own AI provider and API key. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/CI_CD.md), add `--git-diff` to translate only what changed on the branch.

</Question>
<Question title="How do I find missing translations?">

Run `npx intlayer test`. It fails when a language is incomplete, so your CI can block the merge. See [testing your content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/testing.md).

</Question>
<Question title="Do I need to put the locale in the URL?">

No. `routing.mode` accepts `"prefix-no-default"` (the default: `/about` and `/fr/about`), `"prefix-all"`, `"no-prefix"` and `"search-params"`. Each language can also have [its own domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/custom_domains.md). In every case, `getMultilingualUrls` builds the `hreflang` links. See the [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

</Question>
<Question title="How can translators and content editors work without touching the code?">

In the [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md), they click a text in the running app, and the change is written to your content files. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md), content is managed outside the code, and [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md) updates the app without a deployment.

</Question>
<Question title="Is Intlayer free and open source?">

Yes, under the Apache 2.0 licence, commercial projects included. This covers the library, the CLI, the compiler and the visual editor. Hosted Intlayer Studio is an optional paid service, and you can [host it yourself](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md).

</Question>

</FAQ>
