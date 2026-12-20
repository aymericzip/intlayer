---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Best Vue i18n and Nuxt i18n Library in 2027"
description: "vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide and Intlayer compared for Vue 3 and Nuxt: bundle size, key types and SSR, with benchmark data."
keywords:
  - best i18n library for vue
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue internationalisation
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n library comparison
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# Best Vue i18n and Nuxt i18n library: how to choose in 2027

"Vue i18n" is both a generic term and the name of the library nearly everyone installs. `vue-i18n` is a fine default, but it is not the only option, and the questions that should drive the choice (SSR or not, how many pages, who writes the translations) are rarely asked before `npm install`.

This guide covers Vite + Vue 3 and Nuxt. The numbers come from the [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md) run on 5 December 2026: the same 10-page Vite + Vue app built with each library.

- [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md)

## Short answer

These defaults cover most Vue and Nuxt projects.

- **Vite + Vue 3 app with a few locales**: `vue-i18n` in Composition API mode, with `@intlify/unplugin-vue-i18n` for the runtime-only build. It has the largest ecosystem, and lazy-loading each locale with `import()` is enough at this size.
- **Nuxt app that needs localised routes, `hreflang` and SEO tags**: `@nuxtjs/i18n`. It wraps `vue-i18n` and handles routing, language detection and head tags without code.
- **Your translations arrive as ICU from a TMS or an agency**: Tolgee reads ICU natively. `vue-i18n` uses its own plural syntax and needs a custom message compiler for ICU.
- **You want typed keys without maintaining a schema**: Paraglide or Intlayer. Both generate the types from the content.
- **Your content goes beyond UI labels (markdown, links inside sentences) or is translated by AI**: Intlayer. Its content nodes accept markdown and HTML, and `intlayer fill` translates missing locales with your own API key.

## Table of Contents

<TOC/>

## Six questions to answer before comparing libraries

1. **Vite + Vue 3 SPA or Nuxt?** In an SPA the catalogue cost is a JS bundle problem. In Nuxt it is also an HTML payload problem, because the messages are serialised into the SSR state and hydrated. Most "vue-i18n is slow" reports come from Nuxt apps for this reason.
2. **Who writes the translations?** Developers, a TMS, an agency delivering ICU strings, or an AI pipeline. `vue-i18n` uses its own pipe-separated plural syntax, not ICU. That matters if strings come from outside.
3. **How many locales and pages?** Two locales and five pages can ship everything. Ten locales and forty routes cannot, and the loading strategy becomes the main cost.
4. **Do you need types on keys?** `t("cart.totl")` compiles in `vue-i18n` unless you pass a message schema generic, and that schema fights with lazily loaded catalogues.
5. **What does the content contain?** UI labels only, or markdown, links inside sentences, and per-locale blocks. Rich content is where `t()` returning a string gets awkward.
6. **Is CSP a constraint?** The default `vue-i18n` build compiles messages in the browser with `new Function`. Runtime-only builds need `@intlify/unplugin-vue-i18n` to precompile at build time.

Write the answers down. Everything below refers back to them.

## The landscape in one picture

The Vue ecosystem has fewer i18n libraries than React, and they come from different architectural waves.

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries (2015 to 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` appeared in 2015 and has been the default ever since. `@nuxt/i18n` wraps it with locale routing, SEO tags and lazy loading per locale. Messages are compiled to render functions, at build time if you add the unplugin, in the browser otherwise.

</Accordion>
<Accordion header="Alternative formats (2020): fluent-vue">

Mozilla Fluent `.ftl` files brought a friendlier message syntax with grammar-aware variants. No key types, and the Vite plugin loads every locale into every page.

</Accordion>
<Accordion header="Compiler and colocated content (2024 to 2026): Paraglide, Intlayer">

Paraglide generates one function per message and lets the bundler tree-shake the rest. Intlayer declares content per component in `.content.ts` files and generates types from it.

</Accordion>
</AccordionGroup>

The [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md) covers each wave in detail.

- [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## The decision that matters most: where content lives and when it loads

Two structural choices explain most of the bundle difference between setups:

- **Centralised or scoped content.** One `locales/en.json` for the app, or one declaration per component.
- **Static or dynamic import.** Everything at startup, or the active locale (and ideally the active route) fetched on demand.

The graph estimates the payload for a theoretical app of 1 to 10 pages, translated into 1 to 10 locales, with about 30 KB of text per page.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` supports the dynamic axis: `setLocaleMessage` after an `import()` means you stop shipping nine locales nobody reads. What it does not give you is the page axis. A locale catalogue is one object, and loading it loads every page's copy. In an SPA nobody notices. In Nuxt, with `@nuxtjs/i18n` and more than ten pages, every route carries the strings of every other route, twice: in the JS chunk and in the SSR payload.

The [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md) measures this as "leakage from other routes" and "leakage from other locales". If your answer to question 3 was "many pages", this section outweighs any API preference. The [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md) post covers the maintenance side of the same trade-off.

- [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md)
- [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)

## The candidates

![Vue i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library        | Content model                                               | Key types                | Message format                          | Library size (gzip)        |
| :------------- | :---------------------------------------------------------- | :----------------------- | :-------------------------------------- | :------------------------- |
| Paraglide      | Generated message functions                                 | Generated                | Own                                     | 59.2 KB                    |
| `fluent-vue`   | `.ftl` files (Mozilla Fluent)                               | No                       | Fluent                                  | 29.5 KB                    |
| `vue-i18n`     | Central catalogues per locale, optional SFC `<i18n>` blocks | Opt-in (schema generic)  | Own (pipe plurals)                      | 27.3 KB                    |
| `@nuxtjs/i18n` | Same as `vue-i18n`, plus routing and SEO tags               | Same as `vue-i18n`       | Same as `vue-i18n`                      | `vue-i18n` plus the module |
| `@tolgee/vue`  | Central, in-context editing                                 | No                       | ICU                                     | 13.7 KB                    |
| `vue-intlayer` | `.content.ts` per component                                 | Generated, on by default | Intlayer (+ ICU, vue-i18n via `format`) | 5.3 KB                     |

Library size is the plugin plus the composable in an empty component, after bundling and minification. Read Paraglide's figure with care: its code is generated into your repo, so the line between library and content is not the same as for the others.

Versions: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` is not in the benchmark.

### What a page actually ships

Library size says little on its own. What users download is the library plus the content of the page. In the same run, the app without i18n loads 43.4 KB of JavaScript per page (gzip).

- **`vue-i18n`**: 65.3 KB per page with namespaces per route and dynamic loading, and 0% content from other pages or other locales. Without namespaces, 90% of the translated content in a page's bundle belongs to other pages.
- **`@tolgee/vue`**: 60.8 KB with dynamic loading. Other locales drop to 0%, other pages stay at 90%.
- **`fluent-vue`**: 174.0 KB with its default setup, every locale and every page in each bundle, the heaviest page in the run.
- **Intlayer**: its dynamic build measured the same as its static one, 141.4 KB with every page and locale bundled, in all four releases tested since September. The benchmark has not confirmed per-route splitting on Vue yet, so measure it on your own app.
- **Paraglide**: incomplete run, no page-level figure.

Several Vue apps only ran partially, which the [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main) flag per metric.

- [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Commit activity

Commits show how much work goes into each project. Monorepos count every package they ship, so read the number as a signal of activity, not of quality.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm downloads

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Downloads reward the oldest solutions, not the best ones. A library released years ago is still installed by every project that picked it back then, by every CI run and by every package that depends on it. The count measures inertia more than a fresh choice. AI assistants add to it: they suggest `vue-i18n` by default because it fills the code they were trained on.

## Match your answers to a library

<AccordionGroup>
<Accordion header="Vite SPA, small team, few locales">

`vue-i18n` in Composition mode (`legacy: false`), with `@intlify/unplugin-vue-i18n` for the runtime-only build and locales lazy-loaded with `import()`. SFC `<i18n>` blocks colocate messages with the component, but the extraction and TMS tooling around them is thinner than around JSON catalogues, so decide early which one the team uses.

</Accordion>
<Accordion header="Translations come from a TMS or an agency delivering ICU">

`vue-i18n`'s plural syntax (`"no item | one item | {count} items"`) is not ICU and is not portable. A TMS export will not produce it, and translators need to be told about it. `vue-i18n` can read ICU through a custom message compiler, Tolgee reads it natively, and Intlayer reads ICU or `vue-i18n` strings through its `format` option. Agree on the format before the first catalogue exists.

</Accordion>
<Accordion header="Large app, many routes, bundle or SSR payload budget">

Plan scoped content and dynamic loading from day one. `vue-i18n` reached 0% leakage in the benchmark, but only with namespaces per route that you set up by hand, and nothing enforces them: a shared component importing a global namespace quietly undoes the split. Intlayer declares content per component so that a route imports only the dictionaries it uses, though the Vue benchmark has not confirmed it yet. Paraglide relies on tree-shaking of generated functions and has no per-locale loading.

</Accordion>
<Accordion header="Type safety is non-negotiable">

`vue-i18n` can be typed by passing a schema generic to `createI18n`. It works, and it breaks the moment catalogues are lazily loaded, because the schema describes messages that may not be there yet. If you do not want to maintain that, pick a library whose types are generated from the content: Paraglide or Intlayer. The [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md) post compares what each catches at build time.

- [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md)

</Accordion>
<Accordion header="Content is more than UI labels">

Markdown pages, sentences with a `<RouterLink>` in the middle, per-locale components. `vue-i18n` has `<i18n-t>` for component interpolation, which works and is verbose. Intlayer's content nodes accept markdown, HTML and nested objects directly, which fits better when the app is content-heavy.

</Accordion>
<Accordion header="Translations will be produced by AI">

Then the centralised JSON has no consumer left to justify it. Colocated content plus a CLI that fills the missing locales is the shorter path. Intlayer's `fill` command runs against your own API key (OpenAI, Anthropic, Mistral, Gemini) and only re-translates what changed.

</Accordion>
</AccordionGroup>

## Nuxt i18n: what @nuxtjs/i18n adds

`@nuxtjs/i18n` is `vue-i18n` plus what a Nuxt site needs around it:

- Localised routes: a routing strategy (`prefix`, `prefix_except_default`, `prefix_and_default` or `no_prefix`) and helpers such as `useLocalePath`, `useSwitchLocalePath` and `<NuxtLinkLocale>`.
- Language detection from the browser, stored in a cookie.
- SEO tags: `useLocaleHead` outputs `hreflang` links, `og:locale` and `<html lang>`.
- Locale files loaded per locale instead of all at startup.

That alone justifies the module for a content site with a handful of pages. It shares the limit of `vue-i18n`: a catalogue covers a whole locale, so past ten or so pages the SSR payload carries every route's copy. Splitting it means hand-wiring per-route messages, or moving to scoped content.

To keep the `@nuxtjs/i18n` API while Intlayer serves the content, the [`@intlayer/nuxt-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/nuxtjs-i18n.md) mirrors its routing composables. The [Nuxt guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md) covers a fresh setup.

- [`@intlayer/nuxt-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/nuxtjs-i18n.md)
- [Nuxt guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)

## Where each library falls short

- **`vue-i18n`**: heavy runtime, own plural format, types are opt-in and fragile with lazy loading, no per-route scoping by default, dead keys accumulate silently. Leaving `legacy: true` in a Vue 3 app keeps the Vue 2 compatibility layer and loses `useI18n()` typing.
- **`fluent-vue`**: nice message syntax, no key types, and the default Vite setup bundles every language into every page.
- **`@tolgee/vue`**: no key types, and in-context editing is the main reason to pick it.
- **Paraglide**: generated files committed to the repo, regeneration before every push, and the locale is resolved on every message call rather than read from a reactive store. The project joined General Translation in November 2026.
- **Intlayer**: mandatory build plugin, smaller ecosystem, native syntax is not ICU (ICU goes through the `format` option or the compat adapters), per-route splitting not yet confirmed by the Vue benchmark, and content spread across the codebase by design, so exporting one JSON for a translator needs tooling.

## What each option looks like in code

The same component, a cart summary with a title and a plural, written with each candidate. The interesting part is not the template, it is where the content lives and what `vue-tsc` knows about it.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Pipe-separated plurals are vue-i18n's own format, not ICU, and `{count}` is a named interpolation. Templates can also call the global `$t`. `t` accepts any string unless you pass a message schema generic to `createI18n`.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="English">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="French">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluent's syntax handles plurals and grammatical variants well. Message ids are untyped strings, and the Vite plugin bundles every locale into every page.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Every message is a generated, typed function, so a missing key is an import error. The `paraglide/` folder is generated into your repo and regenerated on every change.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      "en-GB": "Your basket",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      "en-GB": plural({ one: "{{count}} item", other: "{{count}} items" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

All locales in one file beside the component. Types are generated at build, so `title` autocompletes and a typo fails `vue-tsc`. `<title />` renders a node the visual editor can target; `{{ items(props.count) }}` gives the plain string.

  </Tab>
</Tabs>

Already on `vue-i18n`? The [`@intlayer/vue-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md) aliases the package at the bundler level, so `useI18n()`, `$t`, pipe plurals and `v-t` keep working while Intlayer serves the content. The [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_vue-i18n_to_intlayer.md) covers moving off the adapter afterwards, and there is a [Nuxt-specific one](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_nuxtjs_i18n_to_intlayer.md).

- [`@intlayer/vue-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md)
- [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt-specific one](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_nuxtjs_i18n_to_intlayer.md)

## Before you commit

A feature table tells you what a library does today. These points tell you what living with it will be like.

**Check repository activity.**

Commits, issue response time, and whether the last minor release was this year. A sound design with no maintainer is a migration in waiting.

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Ask who pays the maintainer, and what they sell.**

Several Vue i18n libraries are tied to a company that sells translation management:

- `vue-i18n`: Crowdin is a GitHub sponsor of its maintainer.
- `@tolgee/vue`: the library is the entry point to Tolgee's own platform.
- Paraglide: joined General Translation on 16 November 2026, and its README now recommends GT to translate message files.

Maintainers need funding, and sponsorship is how most open source survives. It still shapes the roadmap: a company that bills per hosted or processed word has little reason to make translation free inside your toolchain. Intlayer does not charge per word. `intlayer fill` calls the model with your own key, and the [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) has no seat, word or project limit.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

**Is it AI-agent ready?**

Agents still struggle with i18n: they forget locales, invent keys, and mix message syntaxes. Does the library ship [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md) or an [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) so the agent can list, fill and test content? And is content loading optimised by default, or does someone have to review namespaces and lazy imports every quarter?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)

**Detection of unused content.**

Catalogues only grow. Intlayer's build purges unused fields and logs them (`build.purge`). Paraglide gets there by architecture, since an uncalled message function is tree-shaken. Everything else leaves the sweep to you.

**Developer experience.**

Look for an [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md) or [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md) that shows translations on hover, a [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) to fill and test content, a [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) that extracts hard-coded strings, and a way for non-developers to edit content ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md) or [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)) without a pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

## Frequently Asked Questions

<FAQ>

<Question title="Is vue-i18n still the right default in 2027?">

For most Vue apps, yes. The ecosystem is the largest, the documentation is thorough, and the costs are predictable: a heavy runtime, a custom plural format, and per-route scoping that you have to build and defend yourself.

</Question>

<Question title="Which vue-i18n version works with Vue 3?">

Version 9 and later target Vue 3, version 8 is for Vue 2. On Vue 3, use the Composition API (`legacy: false`) and `useI18n()` in `<script setup>`.

</Question>

<Question title="Should I use @nuxtjs/i18n or wire vue-i18n by hand in Nuxt?">

Use the module unless your routing is unusual or your app has few pages. Hand-wiring means rebuilding locale routes, middleware, `hreflang` and the sitemap yourself, and those are fiddlier than they look.

</Question>

<Question title="Do I need a compiler-based library?">

Only if bundle size, SSR payload, generated types or build-time missing-key checks are actual requirements. The [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md) post explains what compilers give you and where they can get it wrong.

- [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Does the library choice affect SEO?">

Indirectly. Crawlers care about routing, `hreflang`, `<html lang>` and whether text is in the server-rendered HTML. See the [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md).

- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Going further

- [Vue i18n benchmark: bundle size, leakage and locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md)
- [vue-i18n vs Intlayer, feature by feature](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/vue-i18n_vs_intlayer.md)
- [Is vue-i18n outdated?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/is_vue-i18n_outdated.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)
- [Per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)
- [Set up i18n in a Vite + Vue app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vue.md)
- [Nuxt app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)

Same guide for

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_solid_i18n_library.md)
