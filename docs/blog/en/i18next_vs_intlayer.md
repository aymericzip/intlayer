---
createdAt: 2026-09-13
updatedAt: 2026-12-26
priority: 8
title: "i18next vs Intlayer: 2027 Benchmark & Comparison"
description: react-i18next and next-i18next measured against Intlayer on Next.js and TanStack Start. Bundle size, content leakage, locale-switch reactivity and developer experience.
keywords:
  - i18next
  - react-i18next
  - next-i18next
  - Intlayer
  - Internationalization
  - i18n
  - Benchmark
  - Bundle size
  - Blog
  - Next.js
  - TanStack Start
  - JavaScript
  - React
slugs:
  - blog
  - i18next-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# i18next VS Intlayer: React & Next.js Internationalization (i18n) Benchmark

<iframe title="All About i18n: The Complete Guide to Web Internationalization" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![i18next VS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/i18next_vs_intlayer.svg?raw=true)

`i18next` is the most widely used i18n framework in JavaScript, and through `react-i18next` and `next-i18next` it runs a large share of React and Next.js apps. Intlayer is a compiler-based alternative that scopes content per component.

This article compares them on measurements. The numbers come from [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom), an open-source suite that builds the same app with each library and records what the browser downloads.

<TOC/>

> **tl;dr**: `i18next` is the heaviest runtime in the benchmark: **+77 KB gzip per page** on Next.js in the naive setup, **+22 KB** after the full namespace + lazy-loading optimization. Intlayer adds **+0.3 KB**. Every `i18next` configuration except the fully scoped one ships **~90% of foreign-page strings**; Intlayer ships **0%** by default. Switching locale with a lazily-loaded backend cost **123-185 ms** with `react-i18next` versus **3-4 ms** with Intlayer. The `@intlayer/next-i18next` adapter keeps the `i18next` API and landed at **150.7 KB** per page versus **218.5 KB** for the original.

## In short

- **i18next / react-i18next / next-i18next**: mature, framework-agnostic, many plugins. Namespaces, language detectors, backends, ICU via plugin, `<Trans>` for rich content. Content sits in central `locales/{lng}/{ns}.json` files. You configure and maintain every optimization yourself (namespace splitting, per-page loading, type safety).
- **Intlayer**: `.content.ts` dictionaries sit next to their component. A compiler tree-shakes and lazy-loads them per component and per locale, TypeScript types are generated from your content, and missing translations fail at build time. Ships middleware, SEO helpers, a Visual Editor / CMS and AI translation.

| Library                 | GitHub Stars                                                                                                                                                                       | Total Commits                                                                                                                                                                          | Last Commit                                                                                                                                             | First Version | NPM Version                                                                                                           | NPM Downloads                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `aymericzip/intlayer`   | [![GitHub Repo stars](https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&label=%E2%AD%90%20stars)](https://github.com/aymericzip/intlayer/stargazers)     | [![GitHub commit activity](https://img.shields.io/github/commit-activity/t/aymericzip/intlayer?style=for-the-badge&label=commits)](https://github.com/aymericzip/intlayer/commits)     | [![Last Commit](https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge)](https://github.com/aymericzip/intlayer/commits)     | April 2024    | [![npm](https://img.shields.io/npm/v/intlayer?style=for-the-badge)](https://www.npmjs.com/package/intlayer)           | [![npm downloads](https://img.shields.io/npm/dm/intlayer?style=for-the-badge)](https://www.npmjs.com/package/intlayer)           |
| `i18next/i18next`       | [![GitHub Repo stars](https://img.shields.io/github/stars/i18next/i18next?style=for-the-badge&label=%E2%AD%90%20stars)](https://github.com/i18next/i18next/stargazers)             | [![GitHub commit activity](https://img.shields.io/github/commit-activity/t/i18next/i18next?style=for-the-badge&label=commits)](https://github.com/i18next/i18next/commits)             | [![Last Commit](https://img.shields.io/github/last-commit/i18next/i18next?style=for-the-badge)](https://github.com/i18next/i18next/commits)             | Jan 2012      | [![npm](https://img.shields.io/npm/v/i18next?style=for-the-badge)](https://www.npmjs.com/package/i18next)             | [![npm downloads](https://img.shields.io/npm/dm/i18next?style=for-the-badge)](https://www.npmjs.com/package/i18next)             |
| `i18next/react-i18next` | [![GitHub Repo stars](https://img.shields.io/github/stars/i18next/react-i18next?style=for-the-badge&label=%E2%AD%90%20stars)](https://github.com/i18next/react-i18next/stargazers) | [![GitHub commit activity](https://img.shields.io/github/commit-activity/t/i18next/react-i18next?style=for-the-badge&label=commits)](https://github.com/i18next/react-i18next/commits) | [![Last Commit](https://img.shields.io/github/last-commit/i18next/react-i18next?style=for-the-badge)](https://github.com/i18next/react-i18next/commits) | Dec 2015      | [![npm](https://img.shields.io/npm/v/react-i18next?style=for-the-badge)](https://www.npmjs.com/package/react-i18next) | [![npm downloads](https://img.shields.io/npm/dm/react-i18next?style=for-the-badge)](https://www.npmjs.com/package/react-i18next) |
| `i18next/next-i18next`  | [![GitHub Repo stars](https://img.shields.io/github/stars/i18next/next-i18next?style=for-the-badge&label=%E2%AD%90%20stars)](https://github.com/i18next/next-i18next/stargazers)   | [![GitHub commit activity](https://img.shields.io/github/commit-activity/t/i18next/next-i18next?style=for-the-badge&label=commits)](https://github.com/i18next/next-i18next/commits)   | [![Last Commit](https://img.shields.io/github/last-commit/i18next/next-i18next?style=for-the-badge)](https://github.com/i18next/next-i18next/commits)   | Nov 2018      | [![npm](https://img.shields.io/npm/v/next-i18next?style=for-the-badge)](https://www.npmjs.com/package/next-i18next)   | [![npm downloads](https://img.shields.io/npm/dm/next-i18next?style=for-the-badge)](https://www.npmjs.com/package/next-i18next)   |

> Badges update automatically, so snapshots vary over time.

## Side-by-side feature comparison

| Feature                                        | Intlayer (`react-intlayer` / `next-intlayer`)                                    | i18next (`react-i18next` / `next-i18next`)                                      |
| ---------------------------------------------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Translations near components**               | ✅ Yes, `.content.ts` collocated with each component                             | ❌ No, centralized `locales/{lng}/{ns}.json`                                    |
| **TypeScript integration**                     | ✅ Strict types auto-generated from content                                      | ⚠️ Basic; strict keys need `CustomTypeOptions` augmentation and resource typing |
| **Missing translation detection**              | ✅ TypeScript error + build-time error/warning                                   | ⚠️ Runtime fallback (`saveMissing`, key echo)                                   |
| **Rich content (JSX / Markdown / components)** | ✅ Direct support                                                                | ⚠️ `<Trans>` with indexed placeholders                                          |
| **ICU support**                                | ⚠️ WIP                                                                           | ⚠️ Via plugin (`i18next-icu`)                                                   |
| **Pluralization**                              | ✅ `plural()` (CLDR categories) and enumerations                                 | ✅ `_one` / `_other` suffixes (Intl.PluralRules)                                |
| **Formatting (dates, numbers, currencies)**    | ✅ `useNumber`, `useDate`, ... (Intl under the hood)                             | ⚠️ Interpolation formatters or manual `Intl.*`                                  |
| **Localized routing & middleware**             | ✅ Built-in proxy/middleware, `getMultilingualUrls`                              | ⚠️ Not core; custom middleware or third-party                                   |
| **SEO helpers (hreflang, sitemap, robots)**    | ✅ Built-in helpers                                                              | ❌ Manual                                                                       |
| **Synchronous server components**              | ✅ `useIntlayer` from `next-intlayer/server` works in any child server component | ⚠️ `getFixedT` on the page, then `t` passed as props                            |
| **Tree-shaking (ship only used content)**      | ✅ Per component, per locale, automated by the compiler                          | ⚠️ Manual: namespaces + `ns` list per page + backend                            |
| **Lazy loading**                               | ✅ `importMode: 'dynamic'` (one line of config)                                  | ✅ Via backend plugins (`i18next-resources-to-backend`, `i18next-http-backend`) |
| **Purge unused content**                       | ✅ Dead dictionaries are dropped at build time                                   | ❌ Not built-in                                                                 |
| **Testing missing translations (CLI / CI)**    | ✅ `npx intlayer content test`                                                   | ⚠️ `i18next-parser` / third-party                                               |
| **AI-powered translation**                     | ✅ Built-in, uses your own provider keys                                         | ❌ No (Locize is a separate paid service)                                       |
| **Visual Editor / CMS**                        | ✅ Free Visual Editor + optional CMS                                             | ❌ No (Locize / external platforms)                                             |
| **MCP server & Agent Skills**                  | ✅ Yes                                                                           | ❌ No                                                                           |
| **Ecosystem / community**                      | ⚠️ Smaller but growing fast                                                      | ✅ Largest and most mature                                                      |

## The benchmark

### What was measured

[Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom) builds **the same application** with each library: **10 pages** (home, about, blog, careers, contact, FAQ, pricing, products, settings, team), **10 locales** (`en`, `fr`, `es`, `de`, `it`, `pt`, `zh`, `ja`, `ko`, `ru`), same components and content. Pages are measured in `en` and `fr`, with up to four **loading strategies** per library, from naive to optimal:

| Strategy           | Description                                                                           | Who does this                         |
| ------------------ | ------------------------------------------------------------------------------------- | ------------------------------------- |
| **static**         | Every locale and every page bundled together (`resources` inlined in `init()`)        | Quick prototypes, AI-generated code   |
| **dynamic**        | Only the active locale is loaded through a backend, but all namespaces at once        | Most projects                         |
| **scoped-static**  | One namespace per route, all bundled upfront                                          | Rare                                  |
| **scoped-dynamic** | One namespace per route + backend lazy loading. Only the current page, current locale | Apps with a strict performance budget |

Intlayer has no "scoped" variant: the compiler already scopes content **per component** in its `static` and `dynamic` rows.

Each build records:

- **Lib size**: gzip size of an empty component that only imports the i18n library, i.e. the fixed runtime cost.
- **Page JS**: gzip JavaScript downloaded per page, averaged over all pages and locales.
- **Locale leak %**: share of translated strings found in the downloaded JS that belong to a locale the user is **not** viewing (fingerprinted on `en` and `fr`, so 50% means "the other measured locale is fully present"; with 10 locales bundled, the real waste is higher).
- **Page leak %**: share of translated strings found in the downloaded JS that belong to a page the user is **not** on.
- **Component avg**: average gzip size of each component compiled alone, showing how much i18n runtime one component pulls in.
- **E2E reactivity**: wall-clock time between selecting a new locale and `html[lang]` updating in the DOM (Playwright, 5 iterations).
- **Hydration**: React hydration phase duration.

> Numbers below come from the run dated **2026-09-12** with `next-i18next` 16.3.0, `react-i18next` 17.0.13 and `intlayer` 9.5.1. The test app is deliberately small (a few dozen strings per locale), so read leakage percentages as a **pattern**: the leaked weight grows with your content, the runtime cost stays fixed.

### Results on Next.js (`next-i18next`)

Pick your metrics and libraries:

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intlayer" vertical/>

| Library                           | Strategy       | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity | Hydration |
| --------------------------------- | -------------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | --------: |
| **base** (no i18n)                | -              |        0.0 KB |         141.0 KB |        0.0% |      0.0% |             0.9 KB |        13.4 ms |   11.8 ms |
| `next-i18next`                    | static         |       19.7 KB |         218.5 KB |        0.0% |     89.8% |            78.5 KB |        16.4 ms |   15.6 ms |
| `next-i18next`                    | dynamic        |       19.7 KB |         169.5 KB |       50.0% |     89.8% |            26.1 KB |        15.4 ms |   27.7 ms |
| `next-i18next`                    | scoped-static  |       19.7 KB |         220.1 KB |        0.0% |     89.8% |            78.9 KB |        16.4 ms |   14.7 ms |
| `next-i18next`                    | scoped-dynamic |       19.7 KB |         163.4 KB |        0.0% |      0.0% |            27.1 KB |        15.9 ms |   15.1 ms |
| **`next-intlayer`**               | static         |    **5.5 KB** |     **141.3 KB** |    **0.0%** |  **0.0%** |         **8.5 KB** |    **15.5 ms** |   16.9 ms |
| **`next-intlayer`**               | dynamic        |    **5.5 KB** |     **141.3 KB** |    **0.0%** |  **0.0%** |         **6.9 KB** |    **15.3 ms** |   15.9 ms |
| `@intlayer/next-i18next` (compat) | static         |        9.4 KB |         150.7 KB |        0.0% |      0.0% |             9.7 KB |        10.7 ms |   11.3 ms |
| `@intlayer/next-i18next` (compat) | dynamic        |        9.4 KB |         150.7 KB |        0.0% |      0.0% |             9.7 KB |        11.9 ms |   10.6 ms |

**How to read it**

- **Runtime cost.** `i18next` plus `react-i18next` is the largest runtime measured: **19.7 KB gzip** for an empty component, against 5.5 KB for `next-intlayer`.
- **The naive setup is expensive.** Inlining `resources` in `init()` gives **218.5 KB per page**, +77.5 KB over the base app, with every namespace on every page.
- **Optimizing is a long road.** A backend (`dynamic`) saves 49 KB but still leaks **90% of foreign-page strings**, and here half of the strings belong to the wrong locale. Adding per-route namespaces (`scoped-dynamic`) reaches 0% leakage at **163.4 KB**, still **+22.4 KB per page** over Intlayer's 141.3 KB, which needed no configuration.
- **Component size.** A component calling `useTranslation()` compiles to 26-79 KB depending on the setup, against 6.9 KB with `useIntlayer()`.
- **Hydration** spikes to 27.7 ms in `dynamic`: the i18next instance initializes and resolves its backend on the client before React can hydrate.

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

> Every library and strategy is in the [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md).

- [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)

### Results on TanStack Start (`react-i18next`)

Same test app on TanStack Start with plain `react-i18next`, without any Next.js wiring.

| Library            | Strategy       | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity | Hydration |
| ------------------ | -------------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | --------: |
| **base** (no i18n) | -              |        0.0 KB |         111.0 KB |        0.0% |      0.0% |             0.7 KB |         8.1 ms |   21.6 ms |
| `react-i18next`    | static         |       18.4 KB |         180.3 KB |       50.0% |     89.8% |            24.3 KB |        12.9 ms |   85.1 ms |
| `react-i18next`    | dynamic        |       18.4 KB |         136.4 KB |       23.1% |     89.8% |            24.8 KB |       123.1 ms |   32.9 ms |
| `react-i18next`    | scoped-static  |       18.4 KB |         184.2 KB |       50.7% |     89.8% |            25.3 KB |       185.1 ms |   25.2 ms |
| `react-i18next`    | scoped-dynamic |       18.4 KB |         127.2 KB |        0.0% |      0.0% |            26.7 KB |        17.6 ms |   11.3 ms |
| **`intlayer`**     | static         |    **5.0 KB** |     **125.8 KB** |       50.0% |  **0.0%** |         **8.1 KB** |     **3.2 ms** |   11.5 ms |
| **`intlayer`**     | dynamic        |    **5.0 KB** |     **118.6 KB** |    **0.0%** |  **0.0%** |         **6.3 KB** |     **3.6 ms** |   14.1 ms |

**How to read it**

- The naive `react-i18next` app ships **+69 KB per page** over the base app, and hydration takes **85 ms** (4x the base) because the client parses and registers the whole resource tree before the first render.
- **Locale switching is where lazy loading bites.** With a backend loading resources on demand, a language change waits for a network round-trip before `html[lang]` updates: **123 ms** in `dynamic`, **185 ms** in `scoped-static`. Intlayer updates the DOM in **3-4 ms** in both modes, without blocking on the network.
- `scoped-dynamic` reaches 0% leakage at 127.2 KB, still **+8.6 KB** over Intlayer's `dynamic` row, after a route-to-namespace map, a resources backend and a Suspense boundary per route.
- Intlayer's `static` row already has **0% page leakage**, since only the dictionaries imported by the page's components are bundled. `importMode: 'dynamic'` removes the locale leakage too.
- **Component size**: 24-27 KB per component with `react-i18next`, 6-8 KB with Intlayer. `useTranslation()` binds every component to the global i18next instance.

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
width="100%"
height="600px"
style="border:none;"
/>

> Full table in the [TanStack Start benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md).

- [TanStack Start benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md)

## Why the gap? Global instance vs. compiled dictionaries

`i18next` was designed in 2012 as a runtime: a global instance holds a resource store, plugins extend it, and `t()` looks keys up at render time. That gives it its flexibility (any framework, backend or format) and its cost:

```bash
.
├── i18n.ts                      # createInstance().use(...).use(...).init({...})
└── src
    ├── locales
    │   ├── en
    │   │   ├── common.json
    │   │   ├── home.json
    │   │   └── about.json
    │   └── fr
    │       ├── common.json
    │       ├── home.json
    │       └── about.json
    ├── components
    │   └── Counter.tsx          # useTranslation("about") + t("counter.label")
    └── app
        └── [locale]
            └── about
                └── page.tsx     # must know it needs ["common", "about"]
```

The instance cannot know which keys a component will request, so it keeps whatever namespaces you load. To optimize, **you** split catalogs into namespaces, **you** list what each page needs, and **you** keep that list correct as components move.

The bill grows with both pages and locales:

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

As the [benchmark notes](https://github.com/intlayer-org/benchmark-bloom/blob/main/report/NOTE.md) put it: "maintaining type safety and knowing exactly which namespace should be included on which page is a nightmare".

Intlayer has no such instance. You declare content next to the component, and the compiler resolves the dependency graph at build time:

```bash
.
├── intlayer.config.ts
└── src
    ├── components
    │   └── Counter
    │       ├── index.tsx        # useIntlayer("counter")
    │       └── index.content.ts
    └── app
        └── [locale]
            └── about
                ├── page.tsx
                └── page.content.ts
```

`@intlayer/swc` / `@intlayer/babel` see which component imports which dictionary, bundle only those, for the active locale only, and drop the ones nothing imports. The build produces the "scoped-dynamic" pattern, so your team has nothing to maintain.

> To get the `dynamic` row's numbers, set `dictionary.importMode: 'dynamic'` in `intlayer.config.ts`. See the [bundle optimization doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md).

- [bundle optimization doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)

## Developer experience

### Setup

<Tabs defaultTab="intlayer" group="techno">
<Tab label="next-i18next" value="i18next">

```ts fileName="src/app/i18n/server.ts"
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next/initReactI18next";
import resourcesToBackend from "i18next-resources-to-backend";
import { defaultLocale } from "@/i18n.config";

const backend = resourcesToBackend(
  (locale: string, namespace: string) =>
    import(`../../locales/${locale}/${namespace}.json`)
);

export const initI18next = async (
  locale: string,
  namespaces: string[] = ["common"]
) => {
  const i18n = createInstance();
  await i18n
    .use(initReactI18next)
    .use(backend)
    .init({
      lng: locale,
      fallbackLng: defaultLocale,
      ns: namespaces,
      defaultNS: "common",
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
  return i18n;
};
```

Plus a client-side `I18nProvider` that re-creates the instance with the same options, a `generateStaticParams`, and a `namespaces` list on every page.

</Tab>
<Tab label="Intlayer" value="intlayer">

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```tsx fileName="src/app/[locale]/layout.tsx"
import { getHTMLTextDir } from "intlayer";
import { IntlayerClientProvider, type NextLayoutIntlayer } from "next-intlayer";

const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  const { locale } = await params;

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <body>
        <IntlayerClientProvider locale={locale}>
          {children}
        </IntlayerClientProvider>
      </body>
    </html>
  );
};

export default LocaleLayout;
```

</Tab>
</Tabs>

### Client component

<Tabs defaultTab="intlayer" group="techno">
<Tab label="react-i18next" value="i18next">

```json fileName="src/locales/en/about.json"
{
  "counter": {
    "label": "Counter",
    "increment": "Increment"
  }
}
```

```tsx fileName="src/components/Counter.tsx"
"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";

export const Counter = () => {
  const { t, i18n } = useTranslation("about");
  const [count, setCount] = useState(0);
  const numberFormat = new Intl.NumberFormat(i18n.language);

  return (
    <div>
      <p>{numberFormat.format(count)}</p>
      <button
        aria-label={t("counter.label")}
        onClick={() => setCount((c) => c + 1)}
      >
        {t("counter.increment")}
      </button>
    </div>
  );
};
```

> The page rendering this component must load the `about` namespace, and `t("counter.label")` is a plain string until you augment `CustomTypeOptions`.

</Tab>
<Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/Counter/index.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ en: "Counter", fr: "Compteur" }),
    increment: t({ en: "Increment", fr: "Incrémenter" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/Counter/index.tsx"
"use client";

import { useState } from "react";
import { useIntlayer } from "next-intlayer";
import { useNumber } from "next-intlayer/format";

export const Counter = () => {
  const { label, increment } = useIntlayer("counter");
  const number = useNumber();
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>{number(count)}</p>
      <button aria-label={label} onClick={() => setCount((c) => c + 1)}>
        {increment}
      </button>
    </div>
  );
};
```

`label` and `increment` are typed: a typo is a TypeScript error, a missing French value a build error.

</Tab>
</Tabs>

### Synchronous server component

<Tabs defaultTab="intlayer" group="techno">
<Tab label="next-i18next" value="i18next">

```tsx fileName="src/components/ServerCounter.tsx"
type ServerCounterProps = {
  t: (key: string) => string;
  locale: string;
  count: number;
};

export const ServerCounter = ({ t, locale, count }: ServerCounterProps) => (
  <div>
    <p>{new Intl.NumberFormat(locale).format(count)}</p>
    <button aria-label={t("counter.label")}>{t("counter.increment")}</button>
  </div>
);
```

The page calls `i18n.getFixedT(locale, "about")` and passes `t` and `locale` down as props.

</Tab>
<Tab label="Intlayer" value="intlayer">

```tsx fileName="src/components/ServerCounter.tsx"
import { useIntlayer } from "next-intlayer/server";
import { useNumber } from "next-intlayer/server/format";

export const ServerCounter = ({ count }: { count: number }) => {
  const { label, increment } = useIntlayer("counter");
  const number = useNumber();

  return (
    <div>
      <p>{number(count)}</p>
      <button aria-label={label}>{increment}</button>
    </div>
  );
};
```

</Tab>
</Tabs>

## Keep the i18next API, get Intlayer's output

You can get these numbers without rewriting components. With the drop-in adapters `@intlayer/i18next`, `@intlayer/react-i18next` and `@intlayer/next-i18next`, `useTranslation`, `t()`, `<Trans>`, `{{interpolation}}`, `_one` / `_other` plurals, context suffixes and `returnObjects` keep working, served from dictionaries built by the Intlayer compiler.

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [reactI18nextVitePlugin()],
});
```

In the benchmark, the compat build of the same Next.js app went from **218.5 KB to 150.7 KB** per page, from **78.5 KB to 9.7 KB** per component, from **~90% page leakage to 0%**, and hydration from 15.6 ms to 11.3 ms, with the application code untouched. Your `locales/{lng}/{ns}.json` files can remain the source of truth through [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/content_rules.md).

See the migration guides: [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md), [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-i18next_to_intlayer.md), [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-i18next_to_intlayer.md).

- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md)
- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-i18next_to_intlayer.md)
- [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-i18next_to_intlayer.md)

## When to choose which?

<AccordionGroup>
<Accordion header="Choose i18next">

You need its plugins (detectors, backends, ICU, Locize), you localize outside React too (Node services, vanilla JS, other frameworks), your team knows it, or a translation platform expects `locales/{lng}/{ns}.json`. If performance matters, budget time to namespace catalogs, wire a backend and maintain the page-to-namespace map.

</Accordion>
<Accordion header="Choose Intlayer">

You want **component-scoped content**, **strict TypeScript**, **build-time missing-key errors**, **automatic tree-shaking and lazy loading**, instant locale switching, synchronous server components and built-in editorial tools ([Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md), [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md), [AI translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md), [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)). This matters most for large, modular codebases and design systems.

- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)
- [AI translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)

</Accordion>
<Accordion header="Choose the @intlayer/*-i18next adapters">

You are on i18next and want the bundle and reactivity gains without a rewrite. Your `locales/{lng}/{ns}.json` files stay the source of truth. Side-by-side numbers: [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18next_vs_intlayer-i18next.md).

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18next_vs_intlayer-i18next.md)

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Why is i18next so much heavier than the other libraries?">

It is a framework-agnostic runtime (global instance, plugin pipeline, resource store, key resolver), and all of it ships in every bundle. An empty component that only imports the library costs **19.7 KB gzip** with `next-i18next` against **5.5 KB** with `next-intlayer`, on every page, whatever your content weighs.

</Question>

<Question title="Does lazy loading with a backend fix it?">

It saves bytes and adds latency. `i18next-resources-to-backend` saves ~49 KB per page but puts a network round-trip on the locale switch: **123 ms** in the `dynamic` setup and **185 ms** in `scoped-static`, against **3-4 ms** with Intlayer. Hydration also jumps to 27.7 ms because the instance resolves its backend before React can hydrate.

</Question>

<Question title="Can I reach 0% leakage with i18next?">

Yes, with `scoped-dynamic`: one namespace per route, a resources backend and a hand-maintained page-to-namespace map. It lands at 163.4 KB per page on Next.js, still **+22 KB** over Intlayer's 141.3 KB, which needed no configuration. See [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md).

- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)

</Question>

<Question title="Do I have to rewrite my components to migrate?">

No. `@intlayer/i18next`, `@intlayer/react-i18next` and `@intlayer/next-i18next` keep `useTranslation`, `t()`, `<Trans>`, `{{interpolation}}`, `_one` / `_other` plurals, context suffixes and `returnObjects`. Add one plugin line in `next.config.ts` or `vite.config.ts`, then follow the [next-i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-i18next_to_intlayer.md).

- [next-i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-i18next_to_intlayer.md)

</Question>

<Question title="What happens to my i18next plugins?">

Backends and language detectors are accepted but inert, since nothing is left to load or detect at runtime. Intlayer's routing config handles locale detection (URL prefix, cookie, header). If your app fetches translations from a CMS at request time, use [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) or `intlayer pull` / `push` instead.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

</Question>

</FAQ>

## Related comparisons

Same benchmark, other libraries:

- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-intl_vs_intlayer.md)
- [Lingui vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/lingui_vs_intlayer.md)
- [vue-i18n vs Intlayer benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/vue-i18n_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)
- [react-i18next vs react-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/react-i18next_vs_react-intl_vs_intlayer.md)

Going further on i18next:

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18next_vs_intlayer-i18next.md)
- [Is i18next outdated?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/is_i18next_outdated.md)
- [Using Intlayer with i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/intlayer_with_i18next.md)
- [with react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/intlayer_with_react-i18next.md)
- [How to internationalize a Next.js app with next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_using_next-i18next.md)

Reference docs:

- [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)
- [TanStack Start benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md)
- [Bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)
- [the Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)
- [Per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)
- [Compiler-driven vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

Compat adapters:

- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/react-i18next.md)
- [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-i18next.md)

Migration guides:

- [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md)
- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_react-i18next_to_intlayer.md)
- [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-i18next_to_intlayer.md)

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## GitHub STARs

GitHub stars show popularity, community trust and long-term relevance. They do not measure technical quality.

<GithubStars repositories="i18next/i18next,i18next/react-i18next,i18next/next-i18next,aymericzip/intlayer" />

## Commit activity

Commits show how much work goes into a project. At the time of writing, Intlayer counts about 7,500 commits, more than most libraries compared here, and about 5 times more than `next-intl` or `next-i18next`.

<GithubCommits repositories="i18next/i18next,i18next/react-i18next,i18next/next-i18next,aymericzip/intlayer" />

> Intlayer is a monorepo, so its count includes every framework package, the CLI and the docs. Commits signal activity, not quality.

## npm downloads

<NpmDownloads packages="i18next,react-i18next,next-i18next,intlayer" period="last-6-months" />

Downloads reward the oldest libraries, not the best ones. A library released years ago is still installed by every project that picked it then, by every CI run and by every package that depends on it. The count measures inertia more than today's choices.

AI assistants add to it. `next-intl`, `i18next` and `vue-i18n` are all over their training code, so they suggest them by default, without comparing alternatives, and each suggestion adds downloads that feed the next one. Compare on the benchmark instead.

## Conclusion

`i18next` earned its position: it runs everywhere, has a plugin for everything and has been maintained for over a decade. The benchmark shows the price of its runtime-first design. The setup most teams ship costs **+70-77 KB gzip per page**, leaks **~90% of foreign-page content**, and a lazy-loaded locale switch takes **over 100 ms**. Reaching 0% leakage takes a backend, a namespace per route and a hand-maintained map, and still lands **+9-22 KB** above Intlayer.

Intlayer moves that work into the compiler, which handles per-component dictionaries, per-locale lazy loading and dead-content purging. On the same app: **+0.3 KB per page**, **0% leakage**, components **3-10x smaller**, and a locale switch in **3-4 ms**.

Raw data, test apps and scripts are in the [Benchmark Bloom repository](https://github.com/intlayer-org/benchmark-bloom), so you can run it yourself.

More in ['Why Intlayer?'](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md).

- [Why Intlayer? Benefits over Other i18n Libraries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md)
