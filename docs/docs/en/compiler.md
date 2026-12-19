---
createdAt: 2025-09-09
updatedAt: 2026-12-19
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
    changes: 'Extract Angular templates and Vue Pug templates, skip `translate="no"`, parse Flow files, add `intlayer extract --check`'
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

The **Intlayer Compiler** is a powerful tool designed to automate the process of internationalization (i18n) in your applications. It scans your source code (JSX, TSX, Vue, Svelte) for content declarations, extracts them, and automatically generates the necessary dictionary files. This allows you to keep your content co-located with your components while Intlayer handles the management and synchronization of your dictionaries.

## Why Use the Intlayer Compiler?

- **Automation**: Eliminates manual copy-pasting of content into dictionaries.

- **Speed**: Optimized content extraction ensuring your build process remains fast.

- **Developer Experience**: Keep content declarations right where they are used, improving maintainability.

- **Live Updates**: Supports Hot Module Replacement (HMR) for instant feedback during development.

See the [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md) blog post for a deeper comparison.

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

## Why not use the Intlayer Compiler?

While the compiler offers an excellent "just works" experience, it also introduces some trade-offs you should be aware of:

- **Heuristic ambiguity**: The compiler must guess what is user-facing content vs. application logic (e.g., `className="active"`, status codes, product IDs). In complex codebases, this can lead to false positives or missed strings that require manual annotations and exceptions.

- **Static-only extraction**: Compiler-based extraction relies on static analysis. Strings that only exist at runtime (API error codes, CMS fields, etc.) cannot be discovered or translated by the compiler alone, so you still need a complementary runtime i18n strategy.

For a deeper architectural comparison, see the blog post [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md).

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

As an alternative, to automate your i18n process while keeping full control of your content, Intlayer also provides an auto-extraction command `intlayer extract` (see [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md)), or the `Intlayer: extract content to Dictionary` command from the Intlayer VS Code extension (see [VS Code extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)).

- [CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/extract.md)
- [VS Code extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)

## Usage

> The quickest way to wire the compiler in is `npx intlayer init --interactive`: when it asks how you declare your content, pick a `.content` file layout (multilingual or per-locale) and it sets `compiler.output` for you. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/init.md). On Next.js and Vite, the compiler activates automatically once `compiler.enabled` is set and a `compiler.output` path is configured.

<Tabs>
 <Tab value='vite'>

### Vite

For Vite-based applications (React, Vue, Svelte, etc.), the compiler is bundled directly into the main `intlayer()` plugin from the `vite-intlayer` package. There is no separate plugin to register.

#### Installation

```bash
npm install vite-intlayer
```

#### Configuration

The `intlayer()` plugin already includes the compiler. It activates automatically once `compiler.enabled` is set and a `compiler.output` path is configured in your `intlayer.config.ts` (see [Custom config](#custom-config) below):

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

- **Vue**: Handled by `vue-intlayer/compiler`, included in `vue-intlayer`.

- **Svelte**: Handled by `svelte-intlayer/compiler`, included in `svelte-intlayer`.

- **Vue with Pug** (`<template lang="pug">`): read through the `pug` package your project already installs to compile it.

No extra package is needed: the Vue and Svelte extractors ship with `vue-intlayer` and `svelte-intlayer`, which your project already installs.

 </Tab>
 <Tab value='nextjs'>

### Next.js

On Next.js the compiler runs as a bundler loader, `next-intlayer/extractor-loader`. `withIntlayer` registers it for you on **both** Turbopack and webpack. There is no `babel.config.js` to write.

#### Installation

```bash
npm install @intlayer/babel
```

#### Configuration

Nothing to configure. As long as your `next.config.ts` goes through `withIntlayer`, installing `@intlayer/babel` is enough for the loader to be registered:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

The loader runs on `.tsx` and `.jsx` files, ahead of `next-swc-loader`, so it reads your original JSX. Content declared in your components is extracted to `.content` files and built into `.intlayer` as the file is compiled.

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

This configuration ensures that content declared in your components is automatically extracted and used to generate dictionaries during your build process.

 </Tab>
</Tabs>

### Custom config

To customize the compiler behavior, you can update the `intlayer.config.ts` file in the root of your project.

````ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  compiler: {
    /**
     * Indicates if the compiler should be enabled.
     * Set to 'build-only' to skip the compiler during development and speed up start times.
     */
    enabled: true,

    /**
     * Defines the output files path. Replaces `outputDir`.
     *
     * - `./` paths are resolved relative to the component directory.
     * - `/` paths are resolved relative to the project root (`baseDir`).
     *
     * - Including the `{{locale}}` variable in the path will trigger the generation of separate dictionaries per locale.
     *
     * Example:
     * ```ts
     * {
     *   // Create Multilingual .content.ts files close to the component
     *   output: ({ fileName, extension }) => `./${fileName}${extension}`,
     *
     *   // output: './{{fileName}}{{extension}}', // Equivalent using template string
     * }
     * ```
     *
     * ```ts
     * {
     *   // Create centralize per-locale JSON at the root of the project
     *   output: ({ key, locale }) => `/locales/${locale}/${key}.content.json`,
     *
     *   // output: '/locales/{{locale}}/{{key}}.content.json', // Equivalent using template string
     * }
     * ```
     *
     * Variable list:
     *   - `fileName`: The name of the file.
     *   - `key`: The key of the content.
     *   - `locale`: The locale of the content.
     *   - `extension`: The extension of the file.
     *   - `componentFileName`: The name of the component file.
     *   - `componentExtension`: The extension of the component file.
     *   - `format`: The format of the dictionary.
     *   - `componentFormat`: The format of the component dictionary.
     *   - `componentDirPath`: The directory path of the component.
     */
    output: ({ fileName, extension }) => `./${fileName}${extension}`,

    /**
     * Indicates if the components should be saved after being transformed.
     *
     * - If `true`, the compiler will rewrite the component file in the disk. So the transformation will be permanent, and the compiler will skip the transformation for the next process. That way, the compiler can transform the app, and then it can be removed.
     *
     * - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.
     */
    saveComponents: false,

    /**
     * Inset only content into the generated file. Useful for per-locale i18next or ICU MessageFormat JSON outputs.
     *
     * - `output: ({ locale, key }) => `./locale/${locale}/${key}.json`,`
     */
    noMetadata: false,

    /**
     * Dictionary key prefix
     */
    dictionaryKeyPrefix: "", // Add an optional prefix for the extracted dictionary keys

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
````

### Compiler Configuration Reference

The following properties can be configured in the `compiler` block of your `intlayer.config.ts` file:

- **enabled**:
  - _Type_: `boolean | 'build-only'`
  - _Default_: `true`
  - _Description_: Indicates if the compiler should be enabled.

- **dictionaryKeyPrefix**:
  - _Type_: `string`
  - _Default_: `''`
  - _Description_: Prefix for the extracted dictionary keys.

- **transformPattern**:
  - _Type_: `string | string[]`
  - _Default_: `['**/*.{js,ts,mjs,cjs,jsx,tsx,vue,svelte}', '!**/node_modules/**']`
  - _Description_: (Deprecated: use `build.traversePattern` instead) Patterns to traverse the code to optimize.

- **excludePattern**:
  - _Type_: `string | string[]`
  - _Default_: `['**/node_modules/**']`
  - _Description_: (Deprecated: use `build.traversePattern` instead) Patterns to exclude from the optimization.

- **output**:
  - _Type_: `FilePathPattern`
  - _Default_: `({ key }) => 'compiler/${key}.content.json'`
  - _Description_: Defines the output files path. Replaces `outputDir`. Handles dynamic variables like `{{locale}}`, `{{key}}`, `{{fileName}}`, `{{extension}}`, `{{format}}`, `{{dirPath}}`, `{{componentFileName}}`, `{{componentExtension}}`, `{{componentFormat}}`. Can be set as a string using `'my/{{var}}/path'` format, or as a function.
  - _Note_: `./**/*` Path are resolved relatively to the component. `/**/*` path are resolved relatively to the Intlayer `baseDir`.
  - _Note_: If locale is set in the path, it will generate per-locale dictionaries.
  - _Example_: `output: ({ locale, key }) => 'compiler/${locale}/${key}.json'`

- **noMetadata**:
  - _Type_: `boolean`
  - _Default_: `false`
  - _Description_: Indicates if the metadata should be saved in the file. If true, the compiler will not save the metadata of the dictionaries (key, content wrapper). Useful for per-locale i18next or ICU MessageFormat JSON outputs.
  - _Note_: Useful if used with `loadJSON` plugin.
  - _Example_:
    If `true`:
    ```json
    {
      "key": "value"
    }
    ```
    If `false`:
    ```json
    {
      "key": "value",
      "content": {
        "key": "value"
      }
    }
    ```

- **saveComponents**:
  - _Type_: `boolean`
  - _Default_: `false`
  - _Description_: Indicates if the components should be saved after being transformed.
    - If `true`, the compiler will rewrite the component file in the disk. The transformation will be permanent, and the compiler can then be removed.
    - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.

- **extractAttributes**:
  - _Type_: `string[]`
  - _Default_: `undefined`
  - _Description_: Attributes extracted on every element, on top of the built-in `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`. Applies to React, Vue and Svelte components.
  - _Example_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _Type_: `boolean`
  - _Default_: `false`
  - _Description_: Also extracts the prose-like string props of components, such as `<SettingsRow hint="Shown in the sidebar" />`.
  - _Note_: Only applies to capitalized elements (`SettingsRow`, `Menu.Item`) and to values of two words or more. Identifier and style props are never extracted: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _Type_: `boolean`
  - _Default_: `true`
  - _Description_: Reuses the extraction of a component when neither its source, the compiler configuration nor its content declaration changed since the last build, so a second build does not extract the same components again. Results are stored in `.intlayer/cache/compiler`.
  - _Note_: Editing a component, or the content file it extracted to, re-extracts that component only. Set it to `false` to extract every component on each build.

### Extracted attributes

In JSX, Vue and Svelte templates, the compiler extracts the string value of these attributes on every element: `title`, `description`, `placeholder`, `alt`, `aria-label` and `label`.

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

Add more attributes with `compiler.extractAttributes`, or let the compiler pick the prose-like props of your components with `compiler.extractComponentProps`. To keep one value out of the dictionary, mark it with `intlayer-ignore-next-line` (see below).

### Strings declared at module level

Strings declared outside a component (a constant, a config array) are read when the module loads. The compiler reads their dictionary on each access instead, so they follow a locale switch:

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

Object properties become getters, and functions read the dictionary when they are called. A value computed once at module level, such as `const LABEL = "Theme"` or a string inside an array, keeps the locale of that moment. The build lists these strings in a warning. Move them into a component, a function or an object property to make them follow the locale.

### Exclude strings from extraction

The compiler extracts every string that reads as user-facing copy, including single words such as `Save`, `Settings` or `Counter`. It cannot tell a label from a proper noun or a brand name, so mark those with a comment directive:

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

The [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md) writes these comments for you: each line holding hardcoded text ends with `Extract · Ignore`, in React, Vue, Svelte and Angular files.

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)

An element marked `translate="no"` keeps its text and attributes as written, in JSX, Vue, Svelte and Angular templates alike:

```html
<span translate="no">Intlayer</span>
```

The `intlayer/no-raw-text` ESLint rule reads the same directives, so ignored strings are not reported either.

### Fill missing translation

Intlayer provide a CLI tool to help you fill missing translations. You can use the `intlayer` command to test and fill missing translations from your code.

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

Intlayer provide a CLI tool to extract content from your code. You can use the `intlayer extract` command to extract content from your code.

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

In an Angular project, `intlayer extract` rewrites each component with its template, inline (`template`) or in its `templateUrl` file. The class reads its content through a signal field, `content = useIntlayer('key')`: the template as `content().title`, the methods as `this.content().title.value`. A text field becomes a getter so that it follows the locale; a field the code assigns keeps the text of the locale it was built in.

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
