---
createdAt: 2026-09-13
updatedAt: 2026-12-26
priority: 8
title: "next-intl vs @intlayer/next-intl: Same API, Different Bundle"
description: "A Next.js app keeps its next-intl imports, served by the @intlayer/next-intl adapter. Bundle size, leakage, component size and hydration measured."
keywords:
  - next-intl
  - use-intl
  - "@intlayer/next-intl"
  - Intlayer
  - Compat adapter
  - Migration
  - Internationalization
  - i18n
  - Benchmark
  - Bundle size
  - Blog
  - Next.js
  - TanStack Start
  - React
slugs:
  - blog
  - next-intl-vs-intlayer-next-intl
author: aymericzip
---

# next-intl VS @intlayer/next-intl: Same API, Different Bundle

![next-intl VS Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-intl_vs_intlayer-next-intl.svg?raw=true)

`@intlayer/next-intl` is a compat adapter: the `next-intl` API (`useTranslations`, `getTranslations`, `useLocale`, `t.rich()`, ICU plurals, `NextIntlClientProvider`...), served from dictionaries compiled by Intlayer. Your application code stays the same. The bundle changes.

Both are compared here on the same Next.js app. The numbers come from [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom), an open-source suite that records what the browser downloads. For a comparison of the libraries themselves, read [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-intl_vs_intlayer.md). This article is about what changes when you keep your components as they are.

- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-intl_vs_intlayer.md)

<TOC/>

> **tl;dr**: On the same Next.js app, swapping `next-intl` for `@intlayer/next-intl` cut the per-page JavaScript from **153.6 KB to 147.5 KB** gzip, the average component from **21.8 KB to 8.1 KB**, foreign-page string leakage from **~90% to 0%**, and hydration from **14.7 ms to 12.8 ms**, with no component edited. On TanStack Start, the `use-intl` equivalent (`@intlayer/use-intl`) cut components from **76-87 KB to 9-11 KB** and locale switching from **7-21 ms to 4-9 ms**. The adapter costs **8.0 KB** of runtime versus **14.7 KB** for `next-intl` and **5.5 KB** for native `next-intlayer`. Navigation and middleware are rebuilt on Intlayer's routing config. Localized `pathnames` are the one feature not carried over.

## What `@intlayer/next-intl` is

`next-intl` is a runtime: `getRequestConfig` loads a `messages/{locale}.json` per request, `NextIntlClientProvider` ships it to the client, and `useTranslations("about")` reads keys from that object at render time. You write every optimization yourself: namespaces, `pick(messages, [...])` per page, lazy loading.

`@intlayer/next-intl` keeps both ends of that chain and replaces the middle. Your components still call `useTranslations("about")`, but get an Intlayer dictionary compiled at build time, scoped to that component, in the active locale only.

It relies on three mechanisms:

1. **Import aliasing.** `createNextIntlPlugin()` from `@intlayer/next-intl/plugin` wraps `withIntlayer` and adds Webpack / Turbopack aliases so that `next-intl`, `next-intl/server`, `next-intl/navigation` and `next-intl/middleware` resolve to `@intlayer/next-intl`. No import in your codebase is renamed.
2. **JSON as source of truth.** A content rule reads your existing `messages/{locale}.json`, makes one dictionary per top-level key (namespace), and writes CLI or CMS translations back to the same files. Translators keep their workflow.
3. **Call-site binding.** The Intlayer optimize pass (Babel or SWC) rewrites `useTranslations("about")` into a call that receives the `about` dictionary directly. The component reads its own content instead of a global message tree.

```tsx fileName="app/[locale]/about/page.tsx"
// Your code, unchanged
import { useTranslations } from "next-intl";

const AboutPage = () => {
  const t = useTranslations("about");
  return <h1>{t("title")}</h1>;
};
```

```tsx fileName="What the compiler emits (simplified)"
import _dicHash_about from "../.intlayer/dictionaries/about.mjs";
import { useDictionary as useTranslations } from "@intlayer/next-intl";

const AboutPage = () => {
  const t = useTranslations(_dicHash_about);
  return <h1>{t("title")}</h1>;
};
```

This rewrite explains the component-size and page-leak columns below: a page only pulls the dictionaries of the components it renders, in the served locale.

## What the adapter keeps, ignores, and does not replace

| `next-intl` API                                                      | With `@intlayer/next-intl`                                                                                       |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `useTranslations("ns")` / `getTranslations("ns")`                    | ✅ Kept. Bound to the `ns` dictionary at build time. Keys are typed against your content.                        |
| `getTranslations({ locale, namespace })`                             | ✅ Kept                                                                                                          |
| `t("key", { name })`, `t.rich()`, `t.markup()`, `t.raw()`            | ✅ Kept. ICU plurals, `select`, `selectordinal`, `#`, `{ts, date, long}` run through Intlayer's ICU resolver     |
| `useLocale()` / `getLocale()` / `setRequestLocale()` / `setLocale`   | ✅ Kept                                                                                                          |
| `useFormatter()`                                                     | ✅ Kept. `dateTime`, `number`, `relativeTime`, `list`, `dateTimeRange` bridge to native `Intl`                   |
| `NextIntlClientProvider`                                             | ✅ Kept. The `messages`, `timeZone` and `now` props are **accepted but ignored** (`messages` logs a dev warning) |
| `getMessages()`                                                      | ✅ Kept for compatibility; no longer needed                                                                      |
| `getRequestConfig()` in `src/i18n.ts`                                | ⚠️ Not needed. Dictionaries are compiled at build time, with no per-request loading                              |
| `defineRouting()`                                                    | ✅ Kept. Omitted fields (`locales`, `defaultLocale`, `localePrefix`) are read from `intlayer.config.ts`          |
| `createNavigation()`, `Link`, `redirect`, `usePathname`, `useRouter` | ✅ Kept. Re-implemented on Intlayer's routing config; the `routing` argument is accepted but ignored             |
| `pathnames` (localized route names)                                  | ❌ Accepted for typing, **not interpolated**. Keep plain pathnames or move that mapping to Intlayer's `rewrite`  |
| `createMiddleware()`                                                 | ✅ Kept. Returns Intlayer's proxy; sets the `NEXT_LOCALE` cookie for `useLocale()` and your switcher             |
| `NEXT_LOCALE` cookie                                                 | ✅ Read by default (unless you configure `routing.storage` yourself)                                             |
| Bare `useTranslations()` with no namespace                           | ⚠️ Works through the runtime registry, unbound. Pass a namespace to get the bundle gains                         |

## The benchmark

### What was measured

The [Benchmark Bloom](https://github.com/intlayer-org/benchmark-bloom) suite builds **the same application** with each setup: **10 pages** (home, about, blog, careers, contact, FAQ, pricing, products, settings, team), **10 locales** (`en`, `fr`, `es`, `de`, `it`, `pt`, `zh`, `ja`, `ko`, `ru`), identical components and identical content. Pages are measured in `en` and `fr`.

`next-intl` was built with four loading strategies, from naive (`messages/{locale}.json` loaded whole) to optimal (one namespace per route + per-page `pick()`). The adapter uses the **same components as the naive setup**, changing only `next.config.ts` and `intlayer.config.ts`. It has no "scoped" variant: the compiler already scopes content per component, in both `static` and `dynamic`.

For each build, the suite records:

- **Lib size**: gzip size of an empty component that only imports the i18n library. This is the fixed cost of the runtime.
- **Page JS**: gzip JavaScript downloaded per page, averaged over all pages and locales.
- **Locale leak %**: share of translated strings found in the downloaded JS that belong to a locale the user is **not** viewing.
- **Page leak %**: share of translated strings found in the downloaded JS that belong to a page the user is **not** on.
- **Component avg**: average gzip size of each component compiled in isolation. It shows how much runtime and catalog one component drags in.
- **E2E reactivity**: wall-clock time between selecting a new locale and `html[lang]` updating in the DOM (Playwright, 5 iterations).
- **Hydration**: React hydration phase duration.

> Numbers below come from the run dated **2026-09-12** with `next-intl` / `use-intl` 4.14.2 and `@intlayer/*` 9.5.1. The test app is deliberately small (a few dozen strings per locale), so read leakage percentages as a **pattern**: leaked bytes grow with your content, the runtime cost stays fixed.

### Results on Next.js

Pick the metrics and the libraries you care about:

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

| Setup                     | Strategy       | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity |   Hydration |
| ------------------------- | -------------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | ----------: |
| **base** (no i18n)        | -              |        0.0 KB |         141.0 KB |        0.0% |      0.0% |             0.9 KB |        13.4 ms |     11.8 ms |
| `next-intl`               | static         |       14.7 KB |         153.6 KB |        4.2% |     89.8% |            21.8 KB |        16.0 ms |     14.7 ms |
| `next-intl`               | dynamic        |       14.7 KB |         153.6 KB |        9.7% |     89.9% |            21.8 KB |        15.6 ms |     14.8 ms |
| `next-intl`               | scoped-static  |       14.7 KB |         153.6 KB |        0.0% |      0.0% |            80.1 KB |        17.9 ms |     17.4 ms |
| `next-intl`               | scoped-dynamic |       14.7 KB |         153.6 KB |        0.0% |      0.0% |            22.9 KB |        17.8 ms |     16.8 ms |
| **`@intlayer/next-intl`** | static         |    **8.0 KB** |     **147.5 KB** |    **0.0%** |  **0.0%** |         **8.1 KB** |    **14.5 ms** | **12.8 ms** |
| **`@intlayer/next-intl`** | dynamic        |    **8.0 KB** |     **148.7 KB** |    **0.0%** |  **0.0%** |         **8.1 KB** |    **11.7 ms** | **12.8 ms** |
| `next-intlayer` (native)  | static         |        5.5 KB |         141.3 KB |        0.0% |      0.0% |             8.5 KB |        15.5 ms |     16.9 ms |
| `next-intlayer` (native)  | dynamic        |        5.5 KB |         141.3 KB |        0.0% |      0.0% |             6.9 KB |        15.3 ms |     15.9 ms |

**How to read it**

- **Same components, 6 KB less per page.** The adapter build of the naive app lands at **147.5 KB**, under every `next-intl` setup, including the fully optimized one (153.6 KB). The difference is the runtime, 8.0 KB versus 14.7 KB on every page.
- **Leakage goes to 0% without touching a component.** Naive `next-intl` ships ~90% of foreign-page strings on every page. Getting to 0% takes the `scoped-*` setups: one namespace per route and `pick(messages, [...])` in each page. The adapter gets there from the naive code, because the optimize pass binds each `useTranslations("ns")` to its dictionary.
- **Components shrink 2.7x.** A component compiled in isolation averages **21.8 KB** with `next-intl` (it reaches the provider and the message tree) and **8.1 KB** with the adapter. In `next-intl`'s `scoped-static` setup it goes _up_ to 80 KB, since every route's namespace file becomes reachable from the page that picks it.
- **Hydration is 2 ms faster** (12.8 vs 14.7 ms): React has no message object to deserialize from the RSC payload before hydrating.
- **The adapter is not the native runtime.** `next-intlayer` sits at **141.3 KB**, +0.3 KB over the base app, with a 5.5 KB runtime. It adds the `next-intl` API (`useFormatter`, `t.rich`, the ICU resolver) on top of Intlayer's core, hence 8.0 KB and +6 KB per page. It is a bridge.

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

> Full table, every library and every strategy, in the [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md).

- [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)

### Results on TanStack Start (`use-intl`)

`use-intl` is the framework-agnostic core of `next-intl`. Its adapter, `@intlayer/use-intl`, follows the same design with a Vite plugin (`@intlayer/use-intl/plugin`).

| Setup                    | Strategy       | Lib size (gz) | Page JS avg (gz) | Locale leak | Page leak | Component avg (gz) | E2E reactivity |   Hydration |
| ------------------------ | -------------- | ------------: | ---------------: | ----------: | --------: | -----------------: | -------------: | ----------: |
| **base** (no i18n)       | -              |        0.0 KB |         111.0 KB |        0.0% |      0.0% |             0.7 KB |         8.1 ms |     21.6 ms |
| `use-intl`               | static         |       14.1 KB |         179.8 KB |       50.0% |     89.8% |            76.0 KB |         6.7 ms |     15.3 ms |
| `use-intl`               | dynamic        |       14.1 KB |         119.4 KB |        0.0% |     89.8% |            75.9 KB |         7.0 ms |     15.4 ms |
| `use-intl`               | scoped-static  |       14.1 KB |         128.7 KB |        0.0% |      0.0% |            87.1 KB |        20.9 ms |     24.8 ms |
| `use-intl`               | scoped-dynamic |       14.1 KB |         128.7 KB |        0.0% |      0.0% |            87.1 KB |        13.3 ms |     25.9 ms |
| **`@intlayer/use-intl`** | static         |    **7.3 KB** |         135.8 KB |       49.7% |  **0.0%** |        **10.9 KB** |     **4.2 ms** | **10.5 ms** |
| **`@intlayer/use-intl`** | dynamic        |    **7.3 KB** |     **129.7 KB** |    **0.0%** |  **0.0%** |         **9.3 KB** |     **8.7 ms** |     16.1 ms |
| `intlayer` (native)      | static         |        5.0 KB |         125.8 KB |       50.0% |      0.0% |             8.1 KB |         3.2 ms |     11.5 ms |
| `intlayer` (native)      | dynamic        |        5.0 KB |         118.6 KB |        0.0% |      0.0% |             6.3 KB |         3.6 ms |     14.1 ms |

**How to read it**

- **Per-page bytes are a wash against the optimized `use-intl`.** `@intlayer/use-intl` in `dynamic` mode (129.7 KB) is within 1 KB of `use-intl`'s `scoped-dynamic` (128.7 KB) and 10 KB _above_ its plain `dynamic` (119.4 KB). That plain row still leaks 90% of foreign-page strings, and is only small because the test app has little content. The adapter stays at 0% as content grows.
- **Components are 7-9x smaller.** `use-intl` components average **76-87 KB** in every strategy, since `useTranslations` is bound to the provider's whole message object. The adapter averages **9-11 KB**.
- **Locale switching is faster.** The optimized `use-intl` setups take **13-21 ms** to update `html[lang]`; the adapter takes **4-9 ms**. Fewer components re-render and nothing is re-picked from a message tree.
- **`static` keeps every locale.** The adapter's `static` row shows 49.7% locale leak, like native Intlayer in `static` mode: it bundles only the page's dictionaries, but in all locales. `importMode: 'dynamic'` removes it.

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
width="100%"
height="600px"
style="border:none;"
/>

> Full table in the [TanStack Start benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md).

- [TanStack Start benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md)

## Why the numbers move

![The Intlayer compiler extracts content from components](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

The components did not change, so all the gains come from what `useTranslations` is bound to.

**With `next-intl`**, the binding is the provider. `NextIntlClientProvider` receives the whole `messages` object for the locale; and every `useTranslations("about")` reads from it. The bundler sees a hook reading a context and cannot know only the `about` branch is used. All routes share one message object, so page leak stays ~90% until you split the file yourself. The waste grows with both pages and locales:

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

```bash
.
├── messages
│   ├── en.json                       # every namespace, every page
│   └── fr.json
└── src
    ├── i18n.ts                       # getRequestConfig({ messages: await import(...) })
    ├── middleware.ts                 # createMiddleware(routing)
    └── app/[locale]
        ├── layout.tsx                # <NextIntlClientProvider messages={messages}>
        └── about/page.tsx            # useTranslations("about")
```

**With `@intlayer/next-intl`**, the binding is the dictionary. The content rule turns `messages/en.json` into one dictionary per top-level key. The compiler finds the components calling `useTranslations("about")` and hands them `about` in the active locale, as an import the bundler can trace and split.

```bash
.
├── intlayer.config.ts                # content: { format: "next-intl" }
├── messages
│   ├── en.json                       # unchanged, still the source of truth
│   └── fr.json
├── .intlayer/                        # generated: one dictionary per namespace, per locale
└── src
    ├── middleware.ts                 # createMiddleware() now returns Intlayer's proxy
    └── app/[locale]
        ├── layout.tsx                # <NextIntlClientProvider> (no messages prop)
        └── about/page.tsx            # useTranslations("about")  ← unchanged
```

`src/i18n.ts` and the `messages` prop go away. The rest is identical.

## Migration in three steps

<Steps>
<Step number={1} title="Install">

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

The command detects `next-intl` and installs `intlayer`, `next-intlayer` and `@intlayer/next-intl`. Keep `next-intl` installed: it is a peer dependency of the adapter and provides the types.

</Step>
<Step number={2} title="Point Intlayer at your messages">

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    // "static" bundles every locale; "dynamic" loads the active one on demand
    importMode: "dynamic",
  },
  content: [
    {
      // ICU placeholders: {name}, {count, plural, one {# item} other {# items}}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

`messages/{locale}.json` stays where it is. Each top-level key becomes a dictionary; `useTranslations("about")` maps to the `about` dictionary.

</Step>
<Step number={3} title="Wrap next.config.ts">

```ts fileName="next.config.ts"
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {};

export default withIntlayer(nextConfig);
```

`createNextIntlPlugin()` composes `withIntlayer` (content watching, dictionary compilation, the optimize pass) and the `next-intl` → `@intlayer/next-intl` aliases for Webpack and Turbopack. Then build.

</Step>
</Steps>

### What you can delete afterwards

| File / pattern                               | Why                                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `getRequestConfig` in `src/i18n.ts`          | No per-request message loading. Keep the file only if it also exports `createNavigation` helpers |
| `messages={...}` on `NextIntlClientProvider` | The adapter reads compiled output; the prop is ignored and logs a warning in development         |
| `await getMessages()` in layouts             | Same reason                                                                                      |
| Per-page `pick(messages, [...])`             | The compiler does the picking, per component                                                     |

### What you gain beyond bytes

- **Typed keys.** `useTranslations("about")` is typed against the compiled `about` dictionary. `t("does.not.exist")` is a TypeScript error, not a runtime fallback.
- **`npx intlayer test`** fails CI when a required locale is missing a key. **`npx intlayer fill`** translates the missing ones with the provider of your choice (OpenAI, Anthropic, Mistral, Gemini...) using your own key, and writes the result back into `messages/{locale}.json`.
- **Visual Editor and CMS** work on the same dictionaries, so non-developers can edit `messages/fr.json` through a UI.
- **Incremental move to `.content.ts`.** Any component can switch from `useTranslations("about")` to `useIntlayer("about")` with a co-located content file, one at a time. JSON and `.content.ts` dictionaries coexist and merge.

## Limits to know before you start

<AccordionGroup>
<Accordion header="Routing config moves to intlayer.config.ts">

`createNavigation(routing)` and `createMiddleware(routing)` keep their signature but ignore the argument. Locales, default locale and prefix strategy come from `intlayer.config.ts`. If you use `next-intl`'s localized `pathnames` (`/about` to `/a-propos`), the adapter does not interpolate them; Intlayer's `routing.rewrite` covers that case but it is a separate change.

</Accordion>
<Accordion header="Namespace-less useTranslations() is not bound">

The optimize pass needs a static namespace to know which dictionary to import. A bare call still works through a runtime registry that references every dictionary, which brings the leakage back. Pass the namespace.

</Accordion>
<Accordion header="The adapter is not free">

8.0 KB of runtime versus 5.5 KB for `next-intlayer`, and +6-7 KB per page over the native build. That is the price of the `next-intl` API. Once every component uses `useIntlayer`, drop the adapter.

</Accordion>
<Accordion header="messages, timeZone and now on the provider are ignored">

The formatters use native `Intl`, and only the locale affects their output. If you rely on a forced time zone or a fixed `now` for hydration-stable dates, handle it at the call site. See [date, time and number formatting](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/date_time_number_formatting_locales.md).

- [date, time and number formatting](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/date_time_number_formatting_locales.md)

</Accordion>
</AccordionGroup>

## When to use which?

<AccordionGroup>
<Accordion header="Stay on next-intl">

Your app is small, your bundle is not a concern, and your team is comfortable owning namespaces and `pick()` per page.

</Accordion>
<Accordion header="Use @intlayer/next-intl">

You use `next-intl` today and want the bundle, leakage and hydration gains, typed keys and the CLI / CMS tooling without a rewrite. I recommend starting here with any existing `next-intl` codebase.

</Accordion>
<Accordion header="Go native (next-intlayer)">

For new projects, or once the adapter has done its job. It is the lightest of the three (5.5 KB, +0.3 KB per page) and adds synchronous server components, per-component `.content.ts` files and the full feature set. Start with [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md).

- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)

</Accordion>
</AccordionGroup>

## FAQ

<FAQ>

<Question title="Does my application code really stay untouched?">

On Next.js, yes for components: the benchmark build changed `next.config.ts` and `intlayer.config.ts` only. `getRequestConfig` in `src/i18n.ts`, the `messages` prop on the provider and per-page `pick()` calls become dead code you can delete.

</Question>

<Question title="What happens to ICU messages?">

They keep working. `t("key", { count })`, `t.rich()`, `t.markup()`, `select`, `selectordinal`, `#` and `{ts, date, long}` are resolved by Intlayer's ICU resolver. See [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md).

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/icu_message_format.md)

</Question>

<Question title="Why is the adapter heavier than native next-intlayer?">

It adds the `next-intl` API on top of Intlayer's core: `useFormatter`, `t.rich`, the ICU resolver, the navigation helpers. That is 8.0 KB against 5.5 KB, and +6 KB per page.

</Question>

<Question title="Can I migrate component by component?">

Yes. Any component can switch from `useTranslations("about")` to `useIntlayer("about")` with a co-located `.content.ts`. JSON and `.content.ts` dictionaries coexist and merge, so there is no big-bang switch.

</Question>

<Question title="Do localized pathnames work?">

Not through `next-intl`'s `pathnames`: the adapter accepts it for typing but does not interpolate it. Use Intlayer's `routing.rewrite` instead, which adds the localized paths to the type registry.

</Question>

</FAQ>

## Related comparisons

Same adapter series:

- [i18next vs @intlayer/i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18next_vs_intlayer-i18next.md)
- [Lingui vs @intlayer/lingui](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/lingui_vs_intlayer-lingui.md)
- [vue-i18n vs @intlayer/vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/vue-i18n_vs_intlayer-vue-i18n.md)

The libraries compared head to head:

- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)
- [Is next-intl outdated?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/is_next-intl_outdated.md)

Reference docs:

- [Compat adapter: next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-intl.md)
- [Migration guide: next-intl to Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-intl_to_intlayer.md)
- [Bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)
- [the Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)
- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)
- [AI translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/autoFill.md)

Benchmark reports:

- [i18n Benchmark Overview](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/index.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/tanstack.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/vue.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/svelte.md)

> For where these libraries come from:

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## Conclusion

`@intlayer/next-intl` changes what `useTranslations` is bound to: a dictionary compiled for the component instead of a provider holding every message. On the same Next.js app that gives **6 KB less per page**, **2.7x smaller components**, **0% leakage** and **2 ms faster hydration**, without editing a component. Navigation and middleware keep their API on Intlayer's routing config. Native `next-intlayer` is lighter still.

All the raw data, the test apps and the scripts are in the [Benchmark Bloom repository](https://github.com/intlayer-org/benchmark-bloom). Run it yourself.

Refer to the ['Why Intlayer?' doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md) for more details.

- [Why Intlayer? Benefits over Other i18n Libraries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/interest_of_intlayer.md)
