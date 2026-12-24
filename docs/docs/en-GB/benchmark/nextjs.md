---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **Lightest pages**: `next-intlayer` and `next-translate` add 1 to 2 KB to the app without i18n.
- **Trendiest**: `next-intl`. It is heavy (~2.6× the size of `next-intlayer`) and complex to optimise for a large app.
- **Popular, with many plugins**: `next-i18next`. Its library is heavy too (~4.1× `next-intlayer`).
- **To avoid**: `gt-next` and `lingo.dev`, for severe performance issues, vendor lock-in and bugs that break the build.

![JavaScript downloaded per page with 13 Next.js i18n setups, static and scoped dynamic: from 145.2 KB with next-intlayer to 281.4 KB with tolgee, against 144.3 KB without i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Table of Contents

<Toc/>

## Interactive benchmark

<I18nBenchmark framework="nextjs" vertical/>

Figures from the report of December 5, 2026: [complete data](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [source code](https://github.com/intlayer-org/benchmark-i18n).

## Why i18n makes pages heavier

A page only needs its own text, in the language of the visitor. Two other kinds of text often leak into its bundle:

- **Other languages**: `/fr/about` content when you open `/en/about`.
- **Other pages**: `/en/contact` content when you open `/en/about`.

In the worst case, the page ends up nearly 2× larger. How much leaks depends on the loading strategy:

| Strategy           | Content downloaded             | Trade-off                                    |
| :----------------- | :----------------------------- | :------------------------------------------- |
| **Static**         | Every page, every language     | Simple, no extra request, largest bundle     |
| **Dynamic**        | Every page, current language   | One extra request, good with many languages  |
| **Scoped static**  | Current page, every language   | Content split by namespace, no extra request |
| **Scoped dynamic** | Current page, current language | Smallest download, one extra request         |

![Theoretical content leakage for 10 pages in 10 languages: 30 KB when content is scoped and dynamic, 300 KB with only one of the two, 3000 KB with neither](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Split by language

Next.js does not treat `locale` as a constant at build time, even with `[locale]/page.tsx` and `generateStaticParams`. Webpack and Turbopack may therefore put every language in every page. A dynamic import avoids it:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js then emits one JS file per language, and the browser fetches it with an extra HTTP request. `Tolgee` (`fetch()` on JSON files in `/public`) and `next-translate` (`getStaticProps`) also cost one extra request.

### Split by page

With `t('my-object.my-key')`, the library usually needs the entire JSON to find the key, so unused content ships too. Libraries solve this in three ways:

| Approach                                                                              | Libraries                                                                     |
| :------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------- |
| You declare the namespaces that each page loads                                       | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Each key becomes a function before the build, so the bundler can drop the unused ones | `Paraglide`                                                                   |
| The build replaces `useIntlayer('my-key')` with its content                           | `Intlayer`                                                                    |

## Library reviews

These are my opinions after integrating each library, in the version shown in the title. Sizes come from the latest report.

### Solutions to avoid

Both combine vendor lock-in with polluting your codebase. After many hours, I never got them working on Next.js or TanStack Start.

#### gt-next (11.1.24)

- It adds about 55 KB to a 144 KB page.
- `Quota Exceeded, please upgrade your plan` on the very first build.
- Translations are not rendered: `Error: <T> used on the client-side outside of <GTProvider>`, which looks like a bug in the library.
- The app broke on `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser`. The maintainer fixed it within 24 hours of [my report](https://github.com/generaltranslation/gt/issues/1210#event-24510646961).
- It blocks static rendering of Next.js pages.

#### @lingo.dev/compiler (0.4.12)

- Exceeding the AI quota blocks the build, so you cannot ship to production without paying.
- The compiler missed almost 40% of the content. I had to rewrite every `.map` into flat component blocks.
- The CLI is buggy and used to reset the config file for no reason.
- Adding content erased the generated JSON files at build time: a handful of new keys could wipe out more than 300 existing ones.

### Experimental solutions

#### wuchale (0.26.6)

The idea is interesting but not yet viable. I hit reactivity issues and had to force the provider to rerender. The documentation is fairly unclear, which makes onboarding harder.

#### @inlang/paraglide-js (2.15.1)

The approach is innovative and well thought out, but the advertised tree-shaking did not work in my Next.js and TanStack Start setups. The workflow is also more complex than the other options, and the tool seems more focused on Vite than on Next.js.

- Every language stays in the bundle, with no way to lazy-load it, so pages grow with each language you add.
- There is no store (such as a React context) for the current locale. Each node reads it from the cookie or localStorage, unnecessary work that hurts component reactivity.
- I dislike having to regenerate the JS files before every push: it is a constant risk of merge conflicts.

Its library size is close to zero because the code is generated in your codebase, with only the logic you use. Intlayer reaches a similar result with environment variables injected at build time. Both end up 2.6 to 9 times lighter than `next-intl` and `next-i18next`. See [Is Intlayer lighter than Paraglide?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/is_intlayer_lighter_than_paraglide.md)

### Acceptable solutions

#### @tolgee/react (7.2.0)

It solves many of the issues above, but I found it harder to adopt than similar tools. There is no type safety: I had to wrap its functions to detect missing keys. The library is relatively heavy (14.3 KB, ~2.8× `next-intlayer`).

#### next-intl (4.14.2)

The trendiest option and the one AI agents push most, in my view wrongly so. Getting started is easy, but limiting leakage is complex: combining dynamic loading, namespaces and TypeScript types slows development a lot. `NextIntlClientProvider` and `useTranslations` weigh 13.2 KB (~2.6× `next-intlayer`).

It used to block static rendering. The `setRequestLocale()` helper seems to fix it for centralised files like `en.json`, but static rendering still breaks once content is split into namespaces like `en/shared.json`.

#### next-i18next (16.3.0)

Probably the most popular option, because it was among the first, with many community plugins. It has the same major downsides as `next-intl`, and `I18nProvider` with `useTranslation` weighs 21.3 KB (~4.1× `next-intlayer`). It uses its own message format, while `next-intl` uses ICU MessageFormat.

#### next-international (1.3.1)

It does not differ much from `next-intl` or `next-i18next`. Its `scopedT()` function, for translations of one namespace, has essentially no impact on bundle size.

#### @lingui/core (6.6.0)

It is often praised. I found the `lingui extract` / `lingui compile` workflow more complex than the alternatives, without a clear upside. Its inconsistent syntaxes (`t()`, `t''`, `i18n.t()`, `<Trans>`) also confuse AIs.

### Recommendations

#### next-translate (3.2.0)

My main recommendation if you like a `t()`-style API, and one of the lightest libraries (3.2 KB). `next-translate-plugin` loads the namespaces through `getStaticProps`. Declaring them per page in the config is easier to maintain than in `next-intl` or `next-i18next`.

In version `3.1.2`, static rendering did not work: Next.js fell back to dynamic rendering.

#### next-intlayer (9.5.10)

It is my own solution, so I will not review it.

### Personal note on t()

Most i18n libraries agree on `const t = useTranslation('xx')` and `<>{t('xx.xx')}</>`. In React, injecting a function as a `ReactNode` is, in my view, an anti-pattern. It adds avoidable complexity and some JavaScript execution, even if barely noticeable.

## Popularity and activity

### GitHub stars

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commits

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer is a monorepo: its count includes every framework package, the CLI and the docs.

### npm downloads

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

Downloads favour the oldest libraries, still installed by every project that picked them years ago and by every CI run. AI assistants add to it: they suggest `next-intl` or `i18next` by default because they saw them most in training. Compare on the benchmark rather than on downloads.

## Methodology

The app runs Next.js `16.5.0` with the App Router. Each page was opened in a real browser, and sizes are gzip. The library size is the cost of the provider and the hooks in an empty component, before any translation.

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

`wuchale` is reviewed above but has no Next.js figures in the report. A missing hydration time means the library gave no reliable value.

## Test your app

The free [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner) checks your own pages for these issues.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

More benchmarks: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/svelte.md). To see where these libraries come from, read [the history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md).
