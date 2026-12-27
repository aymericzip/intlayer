---
createdAt: 2025-09-09
updatedAt: 2026-12-26
priority: 8
title: Intlayer Compiler | Automated Content Extraction for i18n
description: "Extract content from your components automatically with the Intlayer Compiler, for faster i18n in Vite, Next.js and more."
keywords:
  - Intlayer
  - Compiler
  - Internationalization
  - i18n
  - Automation
  - Extraction
  - Speed
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Choose where extracted content goes with content rules. `compiler.output`, `compiler.noMetadata` and `compiler.dictionaryKeyPrefix` are replaced. Extraction works without an output path, and into next-intl, i18next, vue-i18n, react-intl or Lingui message files. Extract Angular templates and Vue Pug templates, skip `translate="no"`, parse Flow files, add `intlayer extract --check`'
  - version: 9.11.0
    date: 2026-12-09
    changes: "Fix the `intlayer init --interactive` compiler setup hint"
  - version: 9.9.7
    date: 2026-12-02
    changes: "Extract `description` by default, add `extractAttributes`, `extractComponentProps` and `cache`, document module-scope strings after a locale switch"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add change regarding Intlayer v9"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "Update compiler options"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Release Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: Automated Content Extraction for i18n

<iframe title="All About i18n: The Complete Guide to Web Internationalization" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## What is the Intlayer Compiler?

The **Intlayer Compiler** automates internationalization (i18n). It scans your source code (JSX, TSX, JS, TS, Vue, Svelte, Astro, plus Angular templates through `intlayer extract`), extracts the content and generates the dictionary files. Content stays co-located with your components, and Intlayer keeps the dictionaries in sync.

![The Intlayer Compiler turns the text of Home.tsx into a home.content.ts file](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Why Use the Intlayer Compiler?

- **Automation**: Eliminates manual copy-pasting of content into dictionaries.

- **Speed**: Optimized content extraction ensuring your build process remains fast.

- **Developer Experience**: Keep content declarations right where they are used, improving maintainability.

- **Live Updates**: Hooks into Hot Module Replacement (HMR), so an edited component is re-extracted during development.

See the [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md) blog post for a deeper comparison.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

## Why not use the Intlayer Compiler?

The compiler works out of the box, but it has trade-offs:

- **Heuristic ambiguity**: The compiler has to guess what is user-facing content and what is application logic (`className="active"`, status codes, product IDs). In a complex codebase, expect false positives or missed strings, fixed with annotations and exceptions.

- **Static-only extraction**: Extraction relies on static analysis. Strings that only exist at runtime (API error codes, CMS fields, etc.) cannot be discovered or translated, so you still need a runtime i18n strategy for them.

For a deeper architectural comparison, see the blog post [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

To automate i18n while keeping full control of your content, you can instead run the `intlayer extract` command (see [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md)), or the `Intlayer: extract content to Dictionary` command of the Intlayer VS Code extension (see [VS Code extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)).

- [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md)
- [VS Code extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)

## Usage

> The quickest way to wire the compiler in is `npx intlayer init --interactive`: when it asks how you declare your content, pick a layout and it writes the matching content rule. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/init.md). On Next.js and Vite, the compiler activates once `compiler.enabled` is set. Without any rule, extracted content goes to `./{{fileName}}.content.ts` next to each component.

<Tabs>
 <Tab value='vite'>

### Vite

In Vite apps (React, Vue, Svelte, etc.), the compiler is part of the `intlayer()` plugin from `vite-intlayer`. There is no separate plugin to register.

#### Installation

```bash
npm install vite-intlayer
```

#### Configuration

The `intlayer()` plugin already includes the compiler. It activates once `compiler.enabled` is set in your `intlayer.config.ts` (see [Custom config](#custom-config) below):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> The standalone `intlayerCompiler()` plugin is still exported for advanced setups. Registering it alongside `intlayer()` is safe, the compiler deduplicates itself and runs only once.

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)

#### Framework Support

The Vite plugin automatically detects and handles different file types:

- **React / JSX / TSX**: Handled natively.

- **Vue**: Handled by `@intlayer/vue-compiler`, included in `vue-intlayer`.

- **Svelte**: Handled by `@intlayer/svelte-compiler`, included in `svelte-intlayer`.

- **Vue with Pug** (`<template lang="pug">`): read through the `pug` package your project already installs to compile it.

No extra package is needed: both extractors come with the framework package you already installed.

 </Tab>
 <Tab value='nextjs'>

### Next.js

On Next.js, the compiler runs as a bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` registers it on **both** Turbopack and webpack, so there is no `babel.config.js` to write.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Install `@intlayer/babel` and wrap your `next.config.ts` with `withIntlayer`, which then registers the loader:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

The loader runs on `.tsx`, `.jsx` and `.js` files (only `.tsx` and `.jsx` with Turbopack before Next.js 16), not on `.ts`. It runs ahead of `next-swc-loader`, so it reads your original JSX. As each file compiles, its content is extracted to `.content` files and built into `.intlayer`.

 </Tab>

 <Tab value="Babel">

### Babel

For Webpack-based applications using Babel, you can configure the compiler using the `@intlayer/babel` plugin.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Update your `babel.config.js` (or `babel.config.json`) to include the extraction plugin. We provide a helper `getExtractPluginOptions` to load your Intlayer configuration automatically.

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

Your components' content is then extracted into dictionaries during the build.

 </Tab>
</Tabs>

### Custom config

To customize the compiler behavior, update the `intlayer.config.ts` file at the root of your project. Where the content of each component goes, its dictionary key and the target format are set by [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md). Run `npx intlayer config explain <component>` to see the rule applied to a component.

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Where extracted content is written: the most precise `code` glob wins.
   * Without a rule, `./{{fileName}}.content.ts` next to each component.
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Pages go to next-intl message files, one key per component
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * Indicates if the compiler should be enabled.
     * Set to 'build-only' to skip the compiler during development and speed up start times.
     */
    enabled: true,

    /**
     * Indicates if the components should be saved after being transformed.
     *
     * - If `true`, the compiler will rewrite the component file in the disk. So the transformation will be permanent, and the compiler will skip the transformation for the next process. That way, the compiler can transform the app, and then it can be removed.
     *
     * - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.
     */
    saveComponents: false,

    /**
     * Attributes extracted on every element, on top of the built-in
     * `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`.
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * Also extract the prose-like string props of components
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * Reuse the extraction of unchanged components between builds.
     */
    cache: true,
  },
};

export default config;
```

### Compiler Configuration Reference

Set these in the `compiler` block of `intlayer.config.ts`:

- **enabled**:
  - _Type_: `boolean | 'build-only'`
  - _Default_: `false`
  - _Description_: Indicates if the compiler should be enabled.

- **saveComponents**:
  - _Type_: `boolean`
  - _Default_: `false`
  - _Description_: Indicates if the components should be saved after being transformed.
    - If `true`, the compiler rewrites the component file on disk. The change is permanent, so you can then remove the compiler.
    - If `false`, it injects the `useIntlayer()` call into the build output only, in memory. Your source files stay intact.

- **extractAttributes**:
  - _Type_: `string[]`
  - _Default_: `undefined`
  - _Description_: Attributes extracted on every element, on top of the built-in `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`. Applies to React, Vue, Svelte and Angular components.
  - _Example_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Type_: `boolean`
  - _Default_: `false`
  - _Description_: Also extracts the prose-like string props of components, such as `<SettingsRow hint="Shown in the sidebar" />`.
  - _Note_: Only applies to capitalized elements (`SettingsRow`, `Menu.Item`) and to values of two words or more. Identifier and style props are never extracted: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Type_: `boolean`
  - _Default_: `true`
  - _Description_: Reuses a component's extraction if its source, the compiler configuration and its content declaration are unchanged since the last build. Results are stored in `.intlayer/cache/compiler`.
  - _Note_: Editing a component, or the content file it extracted to, re-extracts that component only. Set it to `false` to extract every component on each build.

### Extracted attributes

In JSX, Vue, Svelte and Angular templates, the compiler extracts the string value of these attributes on every element: `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Add more attributes with `compiler.extractAttributes`, or let the compiler pick the prose-like props of your components with `compiler.extractComponentProps`. To keep one value out of the dictionary, mark it with `intlayer-ignore-next-line` (see below).

### Strings declared at module level

Strings declared outside a component (a constant, a config array) are read once, when the module loads. So the compiler reads their dictionary on each access instead, and they follow a locale switch:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compiled to:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

Object properties become getters, and functions read the dictionary when called. A value computed once at module level (`const LABEL = "Theme"`, or a string inside an array) keeps the locale of that moment, and the build lists it in a warning. Move it into a component, a function or an object property to make it follow the locale.

### Exclude strings from extraction

The compiler extracts every string that reads as user-facing copy, even single words (`Save`, `Settings`, `Counter`). It cannot tell a label from a proper noun or a brand name, so mark those with a comment directive:

- `intlayer-ignore-next-line`: skips the strings of the next line. Placed above a JSX, Vue or Svelte element, it also skips the element's text and attributes.
- `intlayer-ignore-line`: skips the strings of its own line.
- `intlayer-ignore-file`: skips the whole file. Place it at the top of the file.

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

In Vue, Svelte and Angular templates, use an HTML comment: `<!-- intlayer-ignore-next-line -->`. In a Pug template, use `//- intlayer-ignore-next-line`.

The [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md) writes these comments for you: in React, Vue, Svelte and Angular files, each line holding hardcoded text ends with `Extract · Ignore` (`Ignore` shows when the compiler is enabled).

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)

An element marked `translate="no"` keeps its text and attributes as written, in JSX, Vue, Svelte and Angular templates alike:

```html
<span translate="no">Intlayer</span>
```

The `intlayer/no-raw-text` ESLint rule reads the same directives, so ignored strings are not reported either.

### Fill missing translation

Use the CLI to find missing translations, then fill them:

```bash packageManager="npm"
npx intlayer test         # Test if there is missing translations
```

```bash packageManager="yarn"
yarn intlayer test         # Test if there is missing translations
```

```bash packageManager="pnpm"
pnpm intlayer test         # Test if there is missing translations
```

```bash packageManager="bun"
bun x intlayer test         # Test if there is missing translations
```

```bash packageManager="npm"
npx intlayer fill         # Fill missing translations
```

```bash packageManager="yarn"
yarn intlayer fill         # Fill missing translations
```

```bash packageManager="pnpm"
pnpm intlayer fill         # Fill missing translations
```

```bash packageManager="bun"
bun x intlayer fill         # Fill missing translations
```

### Extract

To extract content from your code, run:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

In an Angular project, `intlayer extract` rewrites each component with its template, inline (`template`) or in its `templateUrl` file. The class reads its content through a signal field, `content = useIntlayer('key')`: `content().title` in the template, `this.content().title.value` in methods. A text field becomes a getter to follow the locale; a field the code assigns keeps the locale it was built in.

### Check in CI

`intlayer extract --check` extracts every component in memory and writes nothing. It exits with code 1 when a text is missing from its dictionary (extraction at build time), or when a component still holds text to extract (`compiler.saveComponents`).

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> For more details, refer to the [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

- [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)

## Frequently Asked Questions

<FAQ>

<Question title="How do I extract hardcoded strings into translation files automatically?">

Run `npx intlayer extract` to move the text of your components into content files once. To do it on every build, set `compiler.enabled: true` in `intlayer.config.ts`: on Vite the `intlayer()` plugin then handles extraction, and on Next.js `withIntlayer` does, once `@intlayer/babel` is installed. By default, each component gets a `.content.ts` file next to it.

</Question>

<Question title="Why is some hardcoded text not extracted by the Intlayer Compiler?">

Extraction relies on static analysis, so text that only exists at runtime, such as an API error message, cannot be found. A custom attribute needs `compiler.extractAttributes`, and prose passed as a component prop may need `compiler.extractComponentProps`. Also check for `translate="no"` or an `intlayer-ignore` comment. On Next.js, the loader does not process `.ts` files.

</Question>

<Question title="Does the Intlayer Compiler translate my content?">

Extraction and translation are two steps. The compiler moves your text into dictionaries, in the language you wrote it. To add the other locales, run `npx intlayer test` to list missing translations, then [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/fill.md) to translate them with AI. Review the generated translations like any other code change.

</Question>

<Question title="Can the Intlayer Compiler write to next-intl or i18next JSON files?">

Yes. A content rule with a `format` sends the extracted text to the message files of next-intl, i18next, vue-i18n, react-intl or Lingui instead of `.content.ts` files. You match components with a `code` glob, so you can keep your current file layout for one part of the app. See [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

</Question>

</FAQ>
