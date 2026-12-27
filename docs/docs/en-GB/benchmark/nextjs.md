---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: Best i18n solution for Next.js in 2027 - Benchmark Report
description: Compare Next.js internationalisation (i18n) libraries like next-intl, next-i18next, and Intlayer. Detailed performance report on bundle size, leakage, and reactivity.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Update benchmark results"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Update benchmark results"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Update benchmark results"
  - version: 8.9.8
    date: 2026-05-18
    changes: "Add GitHub star comparative"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Init benchmark"
---

# Next.js i18n Libraries - 2027 Benchmark Report

I built the same Next.js app (10 pages, 10 languages) with each i18n library and measured what the browser downloads.

## Table of Contents

<Toc/>

## Interactive Benchmark

<I18nBenchmark framework="nextjs" vertical/>

## Results reference:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [See complete benchmark data](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 December 2026)
- [See complete benchmark repository](https://github.com/intlayer-org/benchmark-i18n)

## Introduction

Internationalisation libraries have a heavy impact on your application. The main risk is loading content for every page and every language when the user only visits one page.

As an example, for the worst offenders, once internationalised your page can end up nearly 2× larger.

Another impact of i18n libraries is slower development. Turning components into multilingual content across languages is time-consuming.

Because the problem is hard, many solutions exist: some focused on DX, others on performance or scalability, and so on. Intlayer tries to optimise across these dimensions.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## TL;DR

- **Lightest pages**: `next-intlayer` and `next-translate` add 1 to 2 KB to the app without i18n.
- **Trendiest**: `next-intl`. It is heavy (~2.6× the size of `next-intlayer`) and complex to optimise for a large app.
- **Popular, with many plugins**: `next-i18next`. Its library is heavy too (~4.1× `next-intlayer`).
- **To avoid**: `gt-next` and `lingo.dev`, for severe performance issues, vendor lock-in and bugs that break the build.

![JavaScript downloaded per page with 13 Next.js i18n setups, static and scoped dynamic: from 145.2 KB with next-intlayer to 281.4 KB with tolgee, against 144.3 KB without i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Test your app

The free [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner) checks your own pages for these issues.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## The problem

There are two major ways to limit the impact of a multilingual app on your bundle:

- Split your JSON (or content) across files / variables / namespaces so the bundler can tree-shake unused content for a given page
- Dynamically load your page content only in the page’s language

Technical limitations for these approaches:

**Dynamic loading**

Next.js does not treat `locale` as a constant at build time, even with `[locale]/page.tsx` and `generateStaticParams`. Webpack and Turbopack may therefore put every language in every page. The main way to limit this is a dynamic import (e.g. `import(`./locales/${locale}.json`)`).

Next.js then emits one JS file per language, and the browser fetches it with an extra HTTP request.

> `Tolgee` (`fetch()` on JSON files in `/public`) and `next-translate` (`getStaticProps`) also cost one extra request.

**Content splitting**

With `t('my-object.my-key')`, the library usually needs the entire JSON to find the key, so unused content ships too.

To mitigate this, some libraries ask you to declare per page which namespaces to load, e.g. `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

By contrast, `Paraglide` adds an extra step before build to turn JSON into flat symbols like `const en_my_var = () => 'my value'`. In theory that enables tree-shaking unused content on the page. As we will see, that method still has trade-offs.

Finally, `Intlayer` applies a build-time optimisation so `useIntlayer('my-key')` is replaced with the corresponding content directly.

## Methodology

For this benchmark, we compared the following libraries:

- `Base App` (No i18n library)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

These are the versions I reviewed. The December report measured more recent ones.

The app runs Next.js `16.5.0` with the App Router.

I built a multilingual app with **10 pages** and **10 languages**.

I compared **four loading strategies**:

| Strategy            | No namespaces (global)                       | With namespaces (scoped)                                             |
| :------------------ | :------------------------------------------- | :------------------------------------------------------------------- |
| **Static loading**  | **Static**: Everything in memory at startup. | **Scoped static**: Split by namespace; everything loaded at startup. |
| **Dynamic loading** | **Dynamic**: On-demand loading per locale.   | **Scoped dynamic**: Granular loading per namespace and locale.       |

![Theoretical content leakage for 10 pages in 10 languages: 30 KB when content is scoped and dynamic, 300 KB with only one of the two, 3000 KB with neither](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Strategy summary

- **Static**: Simple; no network latency after the initial load. Downside: large bundle size.
- **Dynamic**: Reduces initial weight (lazy-loading). Ideal when you have many locales.
- **Scoped static**: Keeps code organised (logical separation) without complex extra network requests.
- **Scoped dynamic**: Best approach for _code splitting_ and performance. Minimises memory by loading only what the current view and active locale need.

### What I measured:

Each page was opened in a real browser, and sizes are gzip.

- **Internationalisation library size**: After bundling, tree-shaking and minification, the size of the i18n library is the size of the providers (e.g. `NextIntlClientProvider`) + hooks (e.g. `useTranslations`) code in an empty component. It does not includes the loading of translation files.
- **JavaScript per page**: For each benchmark route, how much script the browser pulls in for that visit, averaged across the pages in the suite (and across locales where the report rolls them up).
- **Leakage from other locales**: It's the content of the same page but in another language that would be loaded by mistake in the audited page. This content is unnecessary and should be avoided. (e.g. `/fr/about` page content in `/en/about` page bundle)
- **Leakage from other routes**: The same idea for **other screens** in the app: whether their copy is riding along when you only opened one page. (e.g. `/en/about` page content in `/en/contact` page bundle). A high score hints at weak splitting or over-broad bundles.
- **Average component bundle size**: Common UI pieces are measured **one at a time** instead of hiding inside one giant app number. It shows whether internationalisation quietly inflates everyday components. For instance, if your component rerender, it will load all that data from memory.
- **Language switch responsiveness**: I flip the language using the app’s own control and time how long it takes until the page has clearly switched, what a visitor would notice, not a lab micro-step.
- **Rendering work after a language change**: A narrower follow-up: how much effort the interface took to repaint for the new language once the switch is in flight. Useful when the “felt” time and the framework cost diverge.
- **Initial page load time**: From navigation to the browser considering the page fully loaded for the scenarios I tested.
- **Hydration time**: When the app exposes it, how long the client spends turning server HTML into something you can actually click. A dash in the tables means that implementation did not provide a reliable hydration figure in this benchmark.

## GitHub STARs

GitHub stars are a strong indicator of a project's popularity, community trust, and long-term relevance. While not a direct measure of technical quality, they reflect how many developers find the project useful, follow its progress, and are likely to adopt it.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Commit activity

Stars show popularity. Commits show how much work goes into a project. At the time of writing, Intlayer counts about 8,700 commits, more than most libraries compared here, and about 5 times more than `next-intl` or `next-i18next`.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer is a monorepo, so its count includes every framework package, the CLI and the docs. Read commits as a signal of activity, not of quality.

## npm downloads

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Downloads favour the oldest libraries, still installed by every project that picked them years ago and by every CI run.

AI assistants add to it: they suggest `next-intl` or `i18next` by default because they saw them most in training. Compare on the benchmark rather than on downloads.

## Results in detail

### 1 - Solutions to avoid

Some solutions, such as `gt-next` or `lingo.dev`, are clearly best avoided. They combine vendor lock-in with polluting your codebase. Despite many hours trying to implement them, I never got them working, neither on TanStack Start nor on Next.js.

Issues encountered:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- It adds about 55 KB to a 144 KB page.
- `Quota Exceeded, please upgrade your plan` on the very first build with General Translation.
- Translations are not rendered: `Error: <T> used on the client-side outside of <GTProvider>`, which looks like a bug in the library.
- The app broke on `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. The maintainer fixed it within 24 hours of [my report](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- It blocks static rendering of Next.js pages.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Exceeding the AI quota blocks the build, so you cannot ship to production without paying.
- The compiler missed almost 40% of the content. I had to rewrite every `.map` into flat component blocks.
- The CLI is buggy and used to reset the config file for no reason.
- Adding content erased the generated JSON files at build time: a handful of new keys could wipe out more than 300 existing ones.

</Tab>
</Tabs>

### 2 - Experimental solutions

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

The idea is interesting but not yet viable. I hit reactivity issues and had to force the provider to rerender. The documentation is fairly unclear, which makes onboarding harder. The report has no Next.js figures for it.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

The approach is innovative and well thought out, but the advertised tree-shaking did not work in my Next.js and TanStack Start setups. The workflow is also more complex than the other options, and the tool seems more focused on Vite than on Next.js.

I dislike having to regenerate the JS files before every push: it is a constant risk of merge conflicts.

Every language stays in the bundle, with no way to lazy-load it, so pages grow with each language you add.

There is no store (such as a React context) for the current locale. Each node reads it from the cookie or localStorage, unnecessary work that hurts component reactivity.

> Its library size is close to zero because the code is generated in your codebase, with only the logic you use. Intlayer reaches a similar result with environment variables injected at build time. Both end up 2.6 to 9 times lighter than `next-intl` and `next-i18next`.

</Tab>
</Tabs>

### 3 - Acceptable solutions

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

It solves many of the issues above, but I found it harder to adopt than similar tools. There is no type safety: I had to wrap its functions to detect missing keys. The library is relatively heavy (14.3 KB, ~2.8× `next-intlayer`).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

The trendiest option and the one AI agents push most, in my view wrongly so. Getting started is easy, but limiting leakage is complex: combining dynamic loading, namespaces and TypeScript types slows development a lot. `NextIntlClientProvider` and `useTranslations` weigh 13.2 KB (~2.6× `next-intlayer`). It used to block static rendering. The `setRequestLocale()` helper seems to fix it for centralised files like `en.json`, but static rendering still breaks once content is split into namespaces like `en/shared.json`.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

Probably the most popular option, because it was among the first, with many community plugins. It has the same major downsides as `next-intl`, and `I18nProvider` with `useTranslation` weighs 21.3 KB (~4.1× `next-intlayer`).

Message formats also differ: `next-intl` uses ICU MessageFormat, while `i18next` uses its own format.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

It does not differ much from `next-intl` or `next-i18next`. Its `scopedT()` function, for translations of one namespace, has essentially no impact on bundle size.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

It is often praised. I found the `lingui extract` / `lingui compile` workflow more complex than the alternatives, without a clear upside. Its inconsistent syntaxes (`t()`, `t''`, `i18n.t()`, `<Trans>`) also confuse AIs.

</Tab>
</Tabs>

### 4 - Recommendations

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

My main recommendation if you like a `t()`-style API, and one of the lightest libraries (3.2 KB). `next-translate-plugin` loads the namespaces through `getStaticProps`. Declaring them per page in the config is easier to maintain than in `next-intl` or `next-i18next`. In version `3.1.2`, static rendering did not work: Next.js fell back to dynamic rendering.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

It is my own solution, so I will not review it.

</Tab>
</Tabs>

### Personal note

This note is personal and does not affect the benchmark results. Most i18n libraries agree on `const t = useTranslation('xx')` and `<>{t('xx.xx')}</>`.

In React, injecting a function as a `ReactNode` is, in my view, an anti-pattern. It adds avoidable complexity and some JavaScript execution, even if barely noticeable.

## Frequently Asked Questions

<FAQ>

<Question title="What is the best i18n library for the Next.js App Router?">

It depends on what you optimise for. In the December 2026 report, `next-intlayer` and `next-translate` produce the lightest pages, adding 1 to 2 KB to the same app without i18n. `next-translate` is a good pick for a `t()`-style API. `next-intl` and `next-i18next` are popular, but their libraries are about 2.6 and 4.1 times heavier than `next-intlayer`. Note that I am the author of Intlayer.

</Question>

<Question title="What is the difference between next-intl and next-i18next?">

Both expose a `t()` function and rely on namespaces that you declare per page to limit unused content. The main differences are the message format and the weight: `next-intl` uses ICU MessageFormat, while `next-i18next` uses the i18next format. Their provider and hook weigh 13.2 KB for `next-intl` and 21.3 KB for `next-i18next` in this benchmark.

</Question>

<Question title="Why does my Next.js page load translations for every language?">

Next.js does not treat `locale` as a build-time constant, even with `[locale]/page.tsx` and `generateStaticParams`, so Webpack or Turbopack can bundle every language into every page. Load the messages with a dynamic import of the current locale, at the cost of one extra request. With Intlayer, set `dictionary.importMode` to `'dynamic'` and install `@intlayer/swc`. See [bundle optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md).

</Question>

</FAQ>
