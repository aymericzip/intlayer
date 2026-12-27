---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: i18n Bundle Size & Performance Optimisation
description: Reduce your application bundle size by optimising internationalisation (i18n) content. Learn how to leverage tree shaking and lazy loading for dictionaries with Intlayer.
keywords:
  - Bundle Optimisation
  - Content Automation
  - Dynamic Content
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Await `getIntlayer` to apply the import mode to content read outside of components"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Link to the Load Optimisation doc from the dynamic mode section"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` and `minify` now work on Next.js through `@intlayer/swc`, no `babel.config.js` required"
  - version: 8.12.0
    date: 2026-06-24
    changes: "List Babel plugins in required pipeline order (extract → purge → minify → optimize) in the reference tables. Added `intlayerPurgeBabelPlugin` and `intlayerMinifyBabelPlugin` for Babel/Webpack; clarified the plugin pipeline"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Added `minify` and `purge` options to build configuration"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# i18n Bundle Size & Performance Optimisation

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

With i18n libraries that rely on JSON files, unless you split content into namespaces by hand, users often download the translations of every page, and potentially every language, to view a single page.

**Intlayer solves this at build time.** It detects which dictionaries each component uses and injects only that content into your bundle.

## Table of Contents

<TOC />

## Problems to keep in mind

An i18n solution adds weight to your bundle in five ways. Intlayer addresses each of them:

1. **Library code.** Intlayer's functions are small, share their logic and are tree-shakable: your bundler drops the ones you do not use.

2. **Content from other pages and locales.** An average i18n library weighs 5 KB to 25 KB, while the text content of a page in a JS chunk weighs 20 KB to 60 KB. The real cost is content leakage: an app with 10 pages in 10 locales can ship the content of 100 pages when only **one** is needed. At build time (Babel / SWC / Vite plugins), Intlayer loads only the content of the current page, and with the `dynamic` import mode, only the current locale.

   ![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   The graph estimates that cost for 1 to 10 pages in 1 to 10 locales, with about 30 KB of text per page. Dynamic imports remove the locale axis, per-component content removes the page axis, and only the combination keeps the payload flat.

3. **Unused features.** Cookies, local storage, URL prefixes, content fallback, ICU message format: each adds logic. Rather than generating code into your codebase (as Paraglide does), Intlayer injects environment variables from your configuration at build time, so the bundler removes the features you do not use.

4. **Unused and verbose content.** On Vite and Next.js, Intlayer can [purge](#purging-unused-field-removal) the dictionary fields your code never reads and [minify](#minification-field-key-rename) the remaining keys.

5. **Duplicated content.** Dictionaries sharing the same key, whether they come from multiple `.content` files or from local and remote ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)) sources, are merged into a single dictionary.

## How it works

Intlayer uses a **per-component approach**. Unlike global JSON files, your content is defined alongside or within your components. During the build process, Intlayer will:

1. **Analyse** your code to find `useIntlayer` calls.
2. **Build** the corresponding dictionary content.
3. **Replace** the `useIntlayer` call with optimised code based on your configuration.

This ensures that:

- If a component is not imported, its content is not included in the bundle (Dead Code Elimination).
- If a component is lazy-loaded, its content is also lazy-loaded.

## Setup by Platform

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js requires the `@intlayer/swc` plugin, because Next.js uses SWC for builds. Since **v9.2.1** this single package covers the whole pipeline, optimise (import rewriting), purge and minify.

> This plugin is not installed by default as SWC plugins are still experimental for Next.js. This may change in the future.

> **Next.js 14.2.x, or 15.2.0 and later, is required.** A Wasm plugin only loads in a Next.js version whose SWC speaks its format, so `@intlayer/swc` ships one build per range and `withIntlayer` picks the right one. On other versions (below 14.2, 15.0 and 15.1), the plugin is not registered. Those builds still succeed, they just run without bundle optimization.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Once installed, Intlayer will automatically detect and use the plugin.

The **purge and minify** passes (field removal and field renaming) require no extra package and no `babel.config.js`. Wrap your config with `withIntlayer` and toggle the flags in `intlayer.config.ts`:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* your config */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // remove unused content fields from bundled JSON
    minify: true, // rename content field keys to short aliases
  },
};

export default config;
```

During `next build`, `withIntlayer` analyses your sources, rewrites the compiled dictionaries, and forwards the resulting field-rename tables to `@intlayer/swc`, which updates the matching property accesses in your code.

> Use the async `withIntlayer`, not `withIntlayerSync`. The sync variant does not run the analysis pipeline, so purge and minify have no effect with it.

> Purge and minify run on `next build` only, the optimise pipeline is off during `next dev`.

**Earlier versions (before 9.2.1)** required `@intlayer/babel` and a `babel.config.js` declaring `intlayerPurgeBabelPlugin` and `intlayerMinifyBabelPlugin`. That file is no longer needed and can be deleted.

 </Tab>
 <Tab value="vite">

### Vite

Vite uses `@intlayer/babel`, a dependency of `vite-intlayer`, so there is no plugin to register. Import rewriting runs on production builds by default. Purge and minify stay off until you enable them.

Enable purge and minify by setting the corresponding flags in `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // remove unused content fields from bundled JSON
    minify: true, // rename content field keys to short aliases
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (and Next.js with Babel)

Install `@intlayer/babel`:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Add all four plugins to `babel.config.js` in the correct order:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: move hardcoded content into dictionaries (if compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: remove unused fields from .intlayer/**/*.json
    //    (reads the intlayer.config.ts build.purge flag)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: rename field keys in JSON + source code
    //    (reads the intlayer.config.ts build.minify flag)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: rewrite useIntlayer('key') → useDictionary(hash)
    //    Must come last because it erases the dictionary key.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Plugin Reference

Intlayer's build optimisation is split into several discrete plugins, each with a single responsibility. Understanding what each one does prevents confusion when configuring them.

### Babel plugins (`@intlayer/babel`)

These are used directly in `babel.config.js` for Webpack-based setups (Next.js with Babel, CRA, custom Webpack, etc).

The table below lists them in their required pipeline order (the same order they must appear in `babel.config.js`):

| Plugin                        | What it does                                                                                                                              |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: extracts hardcoded content from your components into dictionaries (only when `compiler.enabled` is set)                         |
| `intlayerPurgeBabelPlugin`    | Scans all source files, removes **unused content fields** from the compiled `.intlayer/**/*.json` dictionary files                        |
| `intlayerMinifyBabelPlugin`   | **Renames content field keys** to short alphabetic aliases (`title` → `a`) in source code (the purge pass renames them in the JSON files) |
| `intlayerOptimizeBabelPlugin` | Rewrites `useIntlayer('key')` → `useDictionary(hash)` and injects the matching dictionary `import`                                        |

> **Plugin order matters.** In your `babel.config.js` the purge and minify plugins must appear **before** the optimize plugin. The optimize pass replaces `useIntlayer('key')` with an opaque `useDictionary(hash)` call, wiping out the dictionary key information the purge and minify passes need to identify which fields are used.

Each Babel plugin has a corresponding options helper that reads your `intlayer.config.ts` once at config load time and returns pre-resolved values:

| Options helper               | Used with                     |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite plugins (`vite-intlayer`)

Vite users **never configure these directly**. They are wired up automatically when you call `intlayer()` in `vite.config.ts`. The `build.purge` and `build.minify` flags in `intlayer.config.ts` toggle the corresponding behaviour without any extra plugin registration.

| Internal Vite plugin | Equivalent behaviour                                                                   |
| :------------------- | :------------------------------------------------------------------------------------- |
| Usage analyzer       | Same as `intlayerPurgeBabelPlugin` analyse pass                                        |
| Dictionary prune     | Same as `intlayerPurgeBabelPlugin` JSON write pass                                     |
| Dictionary minify    | Same as the JSON rename pass of `intlayerPurgeBabelPlugin`                             |
| Babel transform      | Same as `intlayerMinifyBabelPlugin` source code rename + `intlayerOptimizeBabelPlugin` |

### SWC plugin (`@intlayer/swc`)

Next.js users **never configure these directly** either. Since **v9.2.1**, `withIntlayer()` in `next.config.ts` runs the full pipeline (purge, minify and import rewriting) from the `build.purge` and `build.minify` flags alone.

The work is split in two, because an SWC Wasm plugin transforms one file at a time with no file-system access:

| Pass                                      | Where it runs                 | What it does                                                                              |
| :---------------------------------------- | :---------------------------- | :---------------------------------------------------------------------------------------- |
| Usage analysis + JSON purge/minify        | Node, inside `withIntlayer()` | Reads every component source file, rewrites `.intlayer/**/*.json`, produces rename tables |
| Source rewriting (`content.title` → `.a`) | `@intlayer/swc` (Wasm)        | Applies the rename tables to the matching property accesses in your code                  |
| Import rewriting (`useIntlayer` → dict)   | `@intlayer/swc` (Wasm)        | Same as `intlayerOptimizeBabelPlugin`                                                     |

Deciding _which_ fields are unused and _what_ alias each one gets requires cross-file state and file I/O, so that half runs in Node; the SWC plugin only receives the resulting tables.

## Configuration

You can control how Intlayer optimises your bundle via the `build` property in your `intlayer.config.ts`.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Replace useIntlayer() calls with direct dictionary imports at build-time.
    // undefined = auto (enabled in production), true = always, false = never.
    optimize: undefined,

    // Rename content field keys in compiled dictionaries to short alphabetical
    // aliases (e.g. title → a). Reduces JSON size; requires optimize.
    minify: true,

    // Remove content fields that are never accessed in the source code.
    // Requires optimize.
    purge: true,
  },
};

export default config;
```

> It is recommended to keep the default value (`undefined`) for `optimize` in most cases.

> See the configuration reference for all options: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

### Build Options

| Property       | Type                  | Default     | Description                                                                                                                                                                                |
| :------------- | :-------------------- | :---------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | Enables the import rewrite pass. `undefined` = active in production builds only. `false` disables purge and minify as well.                                                                |
| **`minify`**   | `boolean`             | `false`     | Renames content field keys in compiled JSON files to short alphabetical aliases. Rewrites matching property accesses in the source code as well. Has no effect when `optimize` is `false`. |
| **`purge`**    | `boolean`             | `false`     | Removes content fields that are never statically accessed in the source code from the compiled JSON files. Has no effect when `optimize` is `false`.                                       |

### Minification (field key rename)

`build.minify` does **not** minify your JavaScript bundle, your bundler handles that. Instead, it shrinks the compiled dictionary JSON files by replacing every user-defined content field key with a short alphabetical alias:

```
// Before minification
{ "title": "Hello", "subtitle": "World" }

// After minification
{ "a": "Hello", "b": "World" }
```

The same rename is applied to all property accesses in your source code, so `content.title` becomes `content.a` in the compiled output. The runtime behaviour is identical.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> Minification is skipped when `optimize` is `false`. When `editor.enabled` is `true` it still runs, but without the field-renaming step, the visual editor resolves edits by `keyPath`, so the original field names have to survive.

> On Next.js, minification is also skipped when `@intlayer/swc` is not installed or cannot be loaded (Next.js < 14.2, 15.0, 15.1). The plugin is the half that rewrites the source accesses, so renaming the dictionaries without it would leave your code reading field names that no longer exist.

> Minification is also skipped for dictionaries loaded via `importMode: 'fetch'` because their JSON is served from a remote API using the original field names, renaming the client-side keys would break the server/client contract.

### Purging (unused field removal)

`build.purge` analyses which content fields are actually accessed in your source code and removes all others from the compiled JSON files.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Example:** a dictionary with five fields where only two are used:

```
// Before purge
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// After purge (only title + subtitle accessed in source)
{ "title": "…", "subtitle": "…" }
```

> Purge is skipped when `optimize` is `false`. It stays active when `editor.enabled` is `true`, a purged field is read by no component, so the editor never renders it. On Next.js, it is also skipped when `@intlayer/swc` is unavailable. Compat-adapter callers do not disable it.

> Purge is also conservatively skipped when a source file cannot be parsed, or when the result of `useIntlayer` is assigned to a variable and passed around in ways the static analyser cannot track (e.g. spread into an object, passed as a prop without destructuring). In those cases, the full dictionary is preserved.

### Import Mode

With several pages and locales, JSON can be a large part of your bundle. The `importMode` option controls how dictionaries are loaded.

### Global definition

The import mode can be defined globally in your `intlayer.config.ts` file.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Default is 'static'
  },
};

export default config;
```

### Per-dictionary definition

You can override the import mode for individual dictionaries in their `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` files.

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Override the default import mode
  content: {
    // ...
  },
};

export default appContent;
```

| Property         | Type                               | Default    | Description                                         |
| :--------------- | :--------------------------------- | :--------- | :-------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Determines how dictionaries are loaded (see below). |

`importMode` sets how dictionary content reaches your component. Set it globally under `dictionary` in `intlayer.config.ts`, or per dictionary in its `.content` file.

### 1. Static Mode (`default`)

In static mode, Intlayer replaces `useIntlayer` with `useDictionary` and injects the dictionary directly into the JavaScript bundle.

- **Pros:** Instant rendering (synchronous), zero additional network requests during hydration.
- **Cons:** The bundle includes translations for **all** available languages for that specific component.
- **Best for:** Single Page Applications (SPA).

**Transformed code example:**

```tsx
// Your code
const content = useIntlayer("my-key");

// Optimised code illustration after transformation (Static)
// This is for illustration only, the actual code will differ for optimisation reasons
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      fr: "Mon titre",
    },
  },
});
```

### 2. Dynamic Mode

In dynamic mode, Intlayer replaces the `useIntlayer` with `useDictionaryDynamic`. This uses `import()` (a Suspense-like mechanism) to lazy-load specifically the JSON for the current locale.

- **Pros:** **Locale-level tree shaking.** A user viewing the English version will download _only_ the English dictionary. The French dictionary is never loaded.
- **Cons:** One network request per dictionary during hydration (Vite groups them per page section).
- **Best for:** Large text blocks, articles, or applications supporting many languages where bundle size is critical.

**Transformed code example:**

```tsx
// Your code
const content = useIntlayer("my-key");

// Optimised code illustration after transformation (Dynamic)
// This is for illustration only, the actual code will differ for optimisation reasons
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    fr: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/fr.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> In production builds, Intlayer starts these downloads early and waits for them before showing a page, so dynamic mode renders without a loading fallback. Next.js 14, and Next.js 15 with Turbopack, are the exception. See [Load Optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/load_optimization.md).

> When using `importMode: 'dynamic'`, if you have 100 components using `useIntlayer` on a single page, the browser will attempt 100 separate fetches. To avoid this "waterfall" of requests, group content into fewer `.content` files (e.g. one dictionary per page section) instead of one per atom component. You can also use multiple `.content` files that use the same key. Intlayer will merge them into a single dictionary.

### 3. Fetch Mode

Behaves similarly to Dynamic mode but attempts to fetch dictionaries from the Intlayer Live Content API first. If the API call fails or the content is not marked for live updates, it falls back to the dynamic import.

**Transformed code example:**

```tsx
// Your code
const content = useIntlayer("my-key");

// Optimised code illustration (Fetch)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    fr: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/fr"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> See Studio documentation for more details: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

> Fetch mode does not purge or rename the JSON served by the remote API, which keeps its original field names.

### Reading content outside of components

To optimise the content loaded by client-side functions, turn `getIntlayer("my-key", locale)` into an async call, `await getIntlayer("my-key", locale)`. In `dynamic` and `fetch` modes, it then loads only the needed content.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/intlayer/getIntlayer.md#awaiting-the-content)

## Summary: Static vs Dynamic

| Feature              | Static Mode                                       | Dynamic Mode                     |
| :------------------- | :------------------------------------------------ | :------------------------------- |
| **JS Bundle Size**   | Larger (includes all languages for the component) | Smallest (code only, no content) |
| **Initial Load**     | Instant (Content is in bundle)                    | Slight delay (Fetches JSON)      |
| **Network Requests** | 0 extra requests                                  | 1 request per dictionary key     |
| **Tree Shaking**     | Component-level                                   | Component-level + Locale-level   |
| **Best Use Case**    | UI Components, Small Apps                         | Text-heavy pages, Many Languages |

## Analyse your bundle

A bundle analyser draws a treemap of your compiled code. It shows which JSON files are heavy, which libraries take the most space and where to split code.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite uses Rollup under the hood. The `rollup-plugin-visualizer` generates an interactive HTML file showing the size of each module in your graph.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Automatically open the report in your browser
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

For projects using the App Router and Turbopack, Next.js provides a built-in, experimental analyser that requires no extra dependencies.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

If you build Next.js with Webpack, use the official bundle analyser, enabled by an environment variable during the build.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Your Next.js config
});
```

**Usage:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standard Webpack

For Create React App (ejected), Angular, or custom Webpack setups, use the industry standard `webpack-bundle-analyzer`.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Frequently Asked Questions

<FAQ>

<Question title="How do I tree-shake translation JSON files?">

A bundler cannot drop unused keys from a JSON file that is read through string lookups. Intlayer works at build time instead: it replaces each `useIntlayer('key')` call with an import of that dictionary only, so components you do not import bring no content. Set `build.purge: true` to also remove unused fields, and `dictionary.importMode: 'dynamic'` to load one locale at a time.

</Question>

<Question title="Why are unused translation fields still in my bundle after enabling purge?">

Check that you are looking at a production build and that `build.optimize` is not `false`. On Next.js, install `@intlayer/swc` and use `withIntlayer`, not `withIntlayerSync`. Purge also keeps a whole dictionary when a source file cannot be parsed, or when the `useIntlayer` result is passed around in a way the static analysis cannot follow, such as being spread into an object.

</Question>

<Question title="How do I check whether my bundle ships translations it does not need?">

Build for production, then open a bundle analyser: `rollup-plugin-visualizer` for Vite, `next experimental-analyze` for Turbopack, or `@next/bundle-analyzer` and `webpack-bundle-analyzer` for Webpack. Then search the chunks loaded by one page for a sentence from another page, and for a translation in another language. Finding either one means content is leaking.

</Question>

</FAQ>
