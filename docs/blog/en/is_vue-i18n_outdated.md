---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: Is vue-i18n Outdated in 2027?
description: vue-i18n has been the standard for Vue and Nuxt apps for a decade. But in our benchmarks, it proved to be the heaviest i18n runtime on the web. Here is why.
keywords:
  - vue-i18n
  - Intlayer
  - Internationalization
  - i18n
  - Vue
  - Nuxt
  - Bundle size
  - Blog
slugs:
  - blog
  - is-vue-i18n-outdated
author: aymericzip
---

# Is vue-i18n Outdated in 2027?

Few Vue libraries are as widely adopted as `vue-i18n`. Maintained by Kazupon since Vue 2, it powers `@nuxtjs/i18n` and is the default choice for almost every multilingual Vue app.

Yet in our 2026 benchmarks, **`vue-i18n` was the heaviest localization runtime of all the frontend frameworks we tested.**

On a clean 31.5 KB Vite + Vue baseline, adding `vue-i18n` pushed average page JavaScript to **136.4 KB**, more than quadrupling the payload.

How did a framework known for being lightweight end up with such a heavy i18n stack? And does its runtime model still make sense?

<TOC/>

## Key Takeaways

**Heaviest runtime benchmarked:**

At **24.3 KB gzipped (83.2 KB minified)** before adding any content, `vue-i18n` is roughly **9x heavier** than `intlayer`'s 2.7 KB runtime.

**A 330% payload penalty:**

`vue-i18n` took a 31.5 KB baseline Vue page to 136.4 KB. With Intlayer it was 59.3 KB, a **56% smaller page payload**.

**The hidden runtime compiler:**

Unless you configure bundler aliases, `vue-i18n` ships a whole message compiler to the browser to parse strings on the fly.

**Maintenance velocity:**

`vue-i18n` had ~259 commits over the past year, mostly patch fixes and Vue core compatibility.

**No first-party modern tooling:**

No first-party Language Server (LSP), AI MCP server or automated CLI translation pipeline.

## Maintenance vs. Modern Tooling

| Repository            | Stars                                                                                                                                                  | Total commits                                                                                                                                                       | Commits / year                                                                                                                                                     | Last commit                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlify/vue-i18n`    | [![stars](https://img.shields.io/github/stars/intlify/vue-i18n?style=for-the-badge&label=stars)](https://github.com/intlify/vue-i18n/stargazers)       | [![commits](https://img.shields.io/github/commit-activity/t/intlify/vue-i18n?style=for-the-badge&label=commits)](https://github.com/intlify/vue-i18n/commits)       | [![yearly](https://img.shields.io/github/commit-activity/y/intlify/vue-i18n?style=for-the-badge&label=%2Fyear)](https://github.com/intlify/vue-i18n/commits)       | [![last](https://img.shields.io/github/last-commit/intlify/vue-i18n?style=for-the-badge)](https://github.com/intlify/vue-i18n/commits)       |
| `aymericzip/intlayer` | [![stars](https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&label=stars)](https://github.com/aymericzip/intlayer/stargazers) | [![commits](https://img.shields.io/github/commit-activity/t/aymericzip/intlayer?style=for-the-badge&label=commits)](https://github.com/aymericzip/intlayer/commits) | [![yearly](https://img.shields.io/github/commit-activity/y/aymericzip/intlayer?style=for-the-badge&label=%2Fyear)](https://github.com/aymericzip/intlayer/commits) | [![last](https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge)](https://github.com/aymericzip/intlayer/commits) |

Trailing twelve months:

- `intlify/vue-i18n`: **259 commits** (routine patches and Vue 3 / Nuxt dependency maintenance).
- `aymericzip/intlayer`: **4,343 commits** (compiler optimizations, LSP tools and AI agents).

<GithubStars repositories="intlify/vue-i18n,aymericzip/intlayer" />

<GithubCommits repositories="intlify/vue-i18n,aymericzip/intlayer" />

A mature library can be complete. But frontends now rely on build-time AST transformations, bundler dead-code elimination and AI translation, which are hard to add to a runtime-bound architecture.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## npm downloads

<NpmDownloads packages="vue-i18n,vue-intlayer" period="last-6-months" />

Downloads reward the oldest solutions, not the best ones. Every project that picked a library years ago still installs it, as does every CI run and every package that depends on it. The count measures inertia more than fresh choices.

AI assistants amplify this. `next-intl`, `i18next` and `vue-i18n` are all over their training code, so they suggest them by default without comparing alternatives. Each suggestion adds downloads, which feeds the next one. Compare on the benchmark rather than the download count.

## Measuring Performance in Vite + Vue

We benchmarked a 10-page, 10-locale application built with Vite and Vue 3:

<I18nBenchmark framework="vite-vue" packages="vue-i18n,@intlayer/vue-i18n,intlayer" vertical/>

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

> Tested in a real browser with production gzip compression. Full data in the [Vue benchmark documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/vue.md).

- [Vue benchmark documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/vue.md)

### Baseline Framework Overhead

Overhead before adding any translation strings:

| Library           | Gzipped    | Minified   |
| ----------------- | ---------- | ---------- |
| `vue-i18n@11.4.0` | 24.3 KB    | 83.2 KB    |
| `intlayer@8.7.12` | **2.7 KB** | **7.6 KB** |

`vue-i18n`’s runtime alone weighs **24.3 KB gzipped**, nearly the weight of Vue core itself. Intlayer adds just **2.7 KB**.

### Page Weight and Leakage

| Setup          | Page JS avg (gz) | Locale leak | Other-page leak | Avg component (gz) |
| -------------- | ---------------- | ----------- | --------------- | ------------------ |
| Base (no i18n) | 31.5 KB          | 0.0%        | 90.0%           | 0.9 KB             |
| `vue-i18n`     | **136.4 KB**     | 50.2%       | 90.0%           | 196.0 KB           |
| Intlayer       | **59.3 KB**      | 51.1%       | **0.0%**        | **6.5 KB**         |

### Key Findings

**Substantial relative bloat:**

Baseline Vue is lean (~31 KB), so `vue-i18n` more than quadruples the page payload.

**Other-page leakage:**

By default, **90% of the localized text** sent to a route belongs to other pages. Intlayer brings this to **0.0%**.

**Isolated component weight:**

Components compiled with localized scopes averaged 196 KB with `vue-i18n`, because catalogs were duplicated inside them, against **6.5 KB** with Intlayer.

**How leakage scales:**

The benchmark is one data point. On a theoretical app of 1 to 10 pages in 1 to 10 locales (about 30 KB of text per page), a centralized catalog with static imports grows with both. Lazy-loading per locale removes one axis, scoping content per component removes the other, and only the two combined stay flat.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Why Is vue-i18n Heavy?

### An AST Compiler Shipped to the Browser

`vue-i18n` contains its own message format compiler. Plural rules and interpolations are parsed into Abstract Syntax Trees at runtime.

To avoid it, you alias `vue-i18n/dist/vue-i18n.runtime.esm-bundler.js` in your bundler and pre-compile catalogs with `@intlify/unplugin-vue-i18n`. Many projects miss this step and ship the compiler to users.

### Monolithic Feature Set

`vue-i18n` includes number and datetime engines, linked message resolvers, legacy Options API bridges (`$t`, `v-t`) and reactive message proxies. You pay for all of it even if you only need plain strings in `<script setup>`.

### Dynamic Keys Defeat Tree-Shaking

`"home.hero.title"` is evaluated at runtime, so bundlers cannot tell which keys are used, and unused strings in your message files cannot be tree-shaken.

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="vue-i18n" value="vue-i18n">

```vue fileName="Hero.vue"
<script setup>
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <h1>{{ t("home.hero.title") }}</h1>
</template>
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```vue fileName="Hero.vue"
<script setup>
import { useIntlayer } from "vue-intlayer";

const { title } = useIntlayer("hero");
</script>

<template>
  <h1>{{ title }}</h1>
</template>
```

  </Tab>
</Tabs>

The [Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) tracks exact properties and removes unreferenced content before building client chunks. See [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md) for details.

- [Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)

## Developer Experience

### Disconnected Catalogs vs. Co-Location

With `vue-i18n`, copy lives in a separate `locales/` directory. Intlayer puts typed content files beside components:

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="vue-i18n" value="vue-i18n">

```json fileName="locales/en.json"
{
  "hero": {
    "title": "Ship in every language"
  }
}
```

```json fileName="locales/fr.json"
{
  "hero": {
    "title": "Livrez dans toutes les langues"
  }
}
```

```vue fileName="Hero.vue"
<script setup>
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <h1>{{ t("hero.title") }}</h1>
</template>
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="Hero.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      en: "Ship in every language",
      fr: "Livrez dans toutes les langues",
    }),
  },
} satisfies Dictionary;
```

```vue fileName="Hero.vue"
<script setup>
import { useIntlayer } from "vue-intlayer";

const { title } = useIntlayer("hero");
</script>

<template>
  <h1>{{ title }}</h1>
</template>
```

  </Tab>
</Tabs>

When you delete or refactor `Hero.vue`, its content file moves or goes with it.

### Autocomplete vs. Strict Completeness

`DefineLocaleMessage` gives IDE autocomplete against a canonical schema, but does not guarantee translation completeness: a key missing from `fr.json` raises no TypeScript error at build time.

Intlayer types `t()` against your configured locales. Setting [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md) to `"strict"` turns a missing translation in any locale into a TypeScript error.

- [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)

### Modern Tooling for AI & IDEs

| Feature                   | `vue-i18n`              | Intlayer                                                                                                             |
| ------------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **VS Code Extension**     | Third-party (i18n Ally) | ✅ [First-party extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)       |
| **Language Server (LSP)** | ❌ None                 | ✅ [Integrated LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md)                            |
| **MCP Server for AI**     | ❌ None                 | ✅ [Built-in MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)                |
| **Agent Skills**          | ❌ None                 | ✅ [Autonomous agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/agent_skills.md)          |
| **Visual In-Context CMS** | ❌ None                 | ✅ [Free & Open Source CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) |

## Translation Pipelines

`vue-i18n` has no translation command. Teams usually export JSON to third-party platforms like Crowdin or Phrase.

Intlayer includes:

**Local AI auto-fill (`intlayer fill`):**

Translates missing keys with your own OpenAI, Anthropic, Mistral or Gemini API key.

**Self-hostable visual CMS:**

With [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md), non-developers edit copy and changes are committed to Git.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

**Permissive open-source license:**

The entire toolkit is MIT (Studio: Apache 2.0 + Commons Clause).

## When vue-i18n is Still the Right Choice

<AccordionGroup>
<Accordion header="Large legacy Nuxt 2/3 applications">

If your routing is deeply coupled to `@nuxtjs/i18n` and runs fine, a rewrite may not pay off soon.

</Accordion>
<Accordion header="Complex ICU formatting">

If you rely extensively on linked messages, complex datetime formatters, or intricate custom plural rules.

</Accordion>
<Accordion header="Small hobby projects">

If bundle size is not a constraint for your use case.

</Accordion>
</AccordionGroup>

## How to Improve My Existing vue-i18n Setup?

Intlayer has drop-in compatibility packages that keep the function signatures of `vue-i18n` and `@nuxtjs/i18n` (`useI18n`, `$t`, `<i18n-t>`), so your templates and composables stay as they are.

Setup is one command:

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

This interactive CLI:

1. Installs the `@intlayer/vue-i18n` or `@intlayer/nuxtjs-i18n` compatibility package.
2. Configures Vite or Nuxt aliases so your existing imports and templates route to Intlayer. Keep `vue-i18n` installed: the Vue adapter needs it as a peer dependency.
3. Enables language server (LSP) diagnostics, removes the 24 KB `vue-i18n` runtime and its message compiler from your client bundle, and adds local AI translation without a major refactor.

Step-by-step guides:

- **Drop-in Compatibility:** Keep existing templates using the [`vue-i18n` compatibility layer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/vue-i18n.md) or [`@nuxtjs/i18n` compatibility layer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/nuxtjs-i18n.md).
- **Automated Migration Guides:** Convert legacy JSON files into structured dictionaries with our guides: [from vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_vue-i18n_to_intlayer.md) or [from @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_nuxtjs_i18n_to_intlayer.md).
- **Hybrid Setup:** Keep `vue-i18n` at runtime while [using Intlayer alongside vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/intlayer_with_vue-i18n.md) for local type safety and AI translation.

Scan your live website for payload and leakage with the free [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner):

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Further Reading

- [Vue & Vite i18n Benchmark: Complete Performance Analysis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/vue.md)
- [vue-i18n vs Intlayer: Feature-by-Feature Comparison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/vue-i18n_vs_intlayer.md)
- [Is next-intl Outdated in 2027?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/is_next-intl_outdated.md)
- [Compiler vs. Declarative Internationalization](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)
