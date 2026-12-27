---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Best i18n solution for Vue in 2027 - Benchmark Report
description: Compare Vue internationalisation (i18n) libraries like vue-i18n, fluent-vue, Tolgee, and Intlayer. Detailed performance report on bundle size, leakage, and reactivity.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Update benchmark results"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results and add Tolgee"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Update benchmark results"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Add GitHub star comparative"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Init benchmark"
---

# Vue i18n Libraries - 2027 Benchmark Report

I built the same Vue app (10 pages, 10 languages) with each i18n library and measured what the browser downloads.

## Table of Contents

<Toc/>

## Interactive Benchmark

<I18nBenchmark framework="vite-vue" vertical/>

## Results reference:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [See complete benchmark data](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [See complete benchmark repository](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Introduction

Internationalisation solutions are among the heaviest dependencies in a Vue app. The main risk is shipping unnecessary content: translations for other pages and other locales in a single route’s bundle.

As your app grows, that problem can quickly blow up the JavaScript sent to the client and slow down navigation.

In practice, for the least optimised implementations, an internationalised page can end up several times heavier than the version without i18n.

The other impact is on developer experience: how you declare content, types, namespace organisation, dynamic loading, and reactivity when the locale changes.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): the smallest library in the December report (5.3 KB gzip), with built-in scoping and dynamic loading.
- **Tolgee**: Effective dynamic loading with no locale leakage in dynamic mode, but heavier (~2.6× Intlayer) and lacks built-in compile-time type safety.
- **vue-i18n**: The industry standard with a rich ecosystem, but can become significantly heavier and harder to optimise for code-splitting in large applications.
- **fluent-vue**: Innovative message organisation but lacks type-safety and turns out to be an extremely heavy solution.

## Test your app

The free [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner) checks your own pages for these issues.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## The problem

Two levers are essential to limit the cost of a multilingual app:

- Split content by page / namespace so you do not load whole dictionaries when you do not need them
- Load the right locale dynamically, only when needed

Understanding the technical limitations of these approaches:

**Dynamic loading**

Without dynamic loading, most solutions keep messages in memory from the first render, which adds significant overhead for apps with many routes and locales.

With dynamic loading, you accept a trade-off: less initial JS, but sometimes an extra request when switching language.

**Content splitting**

Syntaxes built around `const { t } = useI18n()` + `t('a.b.c')` are very convenient but often encourage keeping large JSON objects at runtime. That model makes tree-shaking hard unless the library offers a real per-page split strategy.

## Methodology

For this benchmark, we compared the following libraries:

- `Base App` (No i18n library)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

These are the versions I reviewed. The December report measured more recent ones.

The framework is `Vue` with a multilingual app of **10 pages** and **10 languages**.

We compared **four loading strategies**:

| Strategy            | No namespaces (global)                       | With namespaces (scoped)                                             |
| :------------------ | :------------------------------------------- | :------------------------------------------------------------------- |
| **Static loading**  | **Static**: Everything in memory at startup. | **Scoped static**: Split by namespace; everything loaded at startup. |
| **Dynamic loading** | **Dynamic**: On-demand loading per locale.   | **Scoped dynamic**: Granular loading per namespace and locale.       |

## Strategy summary

- **Static**: Simple; no network latency after the initial load. Downside: large bundle size.
- **Dynamic**: Reduces initial weight (lazy-loading). Ideal when you have many locales.
- **Scoped static**: Keeps code organised (logical separation) without complex extra network requests.
- **Scoped dynamic**: Best approach for _code splitting_ and performance. Minimises memory by loading only what the current view and active locale need.

### What I measured:

Each page was opened in a real browser, and sizes are gzip.

- **Internationalisation library size**: After bundling, tree-shaking and minification, the size of the i18n library is the size of the providers + composables code in an empty component. It does not include the loading of translation files.

- **JavaScript per page**: For each benchmark route, how much script the browser pulls in for that visit, averaged across the pages in the suite (and across locales where the report rolls them up).

- **Leakage from other locales**: It's the content of the same page but in another language that would be loaded by mistake in the audited page. This content is unnecessary and should be avoided (e.g. `/fr/about` page content in `/en/about` page bundle).

- **Leakage from other routes**: The same idea for **other screens** in the app: whether their copy is riding along when you only opened one page (e.g. `/en/about` page content in `/en/contact` page bundle). A high score hints at weak splitting or over-broad bundles.

- **Average component bundle size**: Common UI pieces are measured **one at a time** instead of hiding inside one giant app number. It shows whether internationalisation quietly inflates everyday components. For instance, if your component rerenders, it will load all that data from memory. Attaching a giant JSON to any component is like connecting a big store of unused data that will slow down your components’ performance.

- **Language switch responsiveness**: I flip the language using the app’s own control and time how long it takes until the page has clearly switched, what a visitor would notice, not a lab micro-step.

- **Rendering work after a language change**: A narrower follow-up: how much effort the interface took to repaint for the new language once the switch is in flight. Useful when the “felt” time and the framework cost diverge.

- **Initial page load time**: From navigation to the browser considering the page fully loaded for the scenarios I tested. Good for comparing cold starts.

- **Hydration time**: When the app exposes it, how long the client spends turning server HTML into something you can actually click. A dash in the tables means that implementation did not provide a reliable hydration figure in this benchmark.

## GitHub STARs

GitHub stars are a strong indicator of a project's popularity, community trust, and long-term relevance. While not a direct measure of technical quality, they reflect how many developers find the project useful, follow its progress, and are likely to adopt it.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Commit activity

Stars show popularity. Commits show how much work goes into a project. At the time of writing, Intlayer counts about 8,700 commits, more than most libraries compared here, and about 5 times more than `next-intl` or `next-i18next`.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer is a monorepo, so its count includes every framework package, the CLI and the docs. Read commits as a signal of activity, not of quality.

## npm downloads

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

Downloads reward the oldest solutions, not the best ones. A library released years ago is still installed by every project that chose it back then, by every CI run and by every package that depends on it. The count measures inertia more than a fresh choice.

AI assistants amplify the effect. `next-intl`, `i18next` and `vue-i18n` are everywhere in the code they were trained on, so they suggest them by default, without comparing the alternatives. Each suggestion adds downloads, which feeds the next suggestion. Compare on the benchmark rather than on the download count.

## Results in detail

### 1 - Solutions to avoid

> No clear solution to avoid in the Vue ecosystem.

### 2 - Acceptable solutions

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee` addresses many of the issues mentioned earlier: its dynamic loading eliminates locale leakage (page JS drops to ~60.8 KB), but page leakage stays at 90%. It has no built-in compile-time type safety for keys, so missing keys are harder to catch. The library is also relatively heavy (~13.7 KB, about 2.6× `vue-intlayer`).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** is without question the most used i18n library for Vue, with many features and a huge ecosystem. But under the hood it is quite heavy. Even though vue-i18n has lazy loading for messages, it lacks scoping. That is fine in a classic Vue SPA, but in a Nuxt app using @nuxt/i18n, the messages of all pages end up in a single one. In a big Nuxt app with more than 10 pages, this can become really problematic.

The package is very heavy (~27.3 KB, about 5.2× `vue-intlayer`).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** attempts one innovation with the .ftl format. The message organisation is great and easier to get started with. In practice, the lack of type safety increases the risk of errors and can quickly make debugging time-consuming. Moreover, it loads messages through a Vite plugin that forces all the content, in all languages, into each page. It is also an extremely heavy solution (~29.5 KB, about 5.6× `vue-intlayer`).

</Tab>
</Tabs>

### 3 - Recommendations

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

I will not personally judge `vue-intlayer` for objectivity’s sake, since it is my own solution.

</Tab>
</Tabs>

## Frequently Asked Questions

<FAQ>

<Question title="What is the best i18n library for Vue 3?">

`vue-i18n` is the most used option, with many features and a large ecosystem, but its library weighs about 27.3 KB in this benchmark. `vue-intlayer` is the lightest, at about 5.3 KB, with per-component content and dynamic loading built in. Tolgee, at about 13.7 KB, suits teams that want a translation platform. Note that I am the author of Intlayer.

</Question>

<Question title="How do I reduce the bundle size of vue-i18n?">

Lazy load messages per locale, so visitors do not download every language. `vue-i18n` does not scope messages by component, so splitting them by page is up to you, especially in Nuxt where page messages can end up in a single file. To keep the `vue-i18n` API while moving to Intlayer dictionaries, use the [`@intlayer/vue-i18n` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md).

</Question>

<Question title="Does lazy loading translations in Vue remove all unused content?">

No. Loading one locale at a time removes the other languages, but the file can still hold the text of every page. In this benchmark, Tolgee's dynamic loading eliminates locale leakage and brings page JavaScript down to about 60.8 KB, yet 90% of page leakage remains. Removing both requires splitting content by page or component and loading it by locale.

</Question>

</FAQ>
