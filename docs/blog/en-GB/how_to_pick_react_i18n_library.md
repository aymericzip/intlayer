---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Best i18n Library for React in 2027: How to Choose"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee and Intlayer compared on bundle size, leakage, type safety and RSC, with benchmark data."
keywords:
  - best i18n library for react
  - react i18n
  - react internationalisation
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - react i18n library comparison
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# Best i18n library for React: how to choose in 2027

React ships no i18n primitive. The library you pick on day one decides how translations are stored, how they reach the bundle, and how much of the work stays yours for the next few years. Most teams pick by popularity, then discover the trade-offs at 2,000 keys.

This guide focuses on plain React (Vite, React Router, TanStack Start). Next.js has its own constraints, covered in the [Next.js comparison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md). The numbers come from the [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md) run on 5 December 2026: the same 10-page, 10-locale app built with each library.

- [Next.js comparison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)

## Short answer

The right library depends on your project. These defaults cover most cases.

- **You already use `react-i18next` and it works**: keep it. It has the largest ecosystem and the most answers online. Plan for namespaces, lazy loading and key types yourself, since none of them are on by default.
- **Your translations arrive as ICU from a TMS or an agency**: `react-intl` or `use-intl`. Both read ICU natively.
- **You want the least JavaScript per page and accept an `extract` / `compile` step**: Lingui. It added 4.5 KB per page over the app without i18n, the lowest of the set.
- **You want typed keys and no leaked content without splitting namespaces by hand**: Intlayer. With `importMode: "dynamic"`, it was the only library at 0% content from other pages and 0% from other locales without any namespace work.

## Table of Contents

<TOC/>

## Six questions to answer before comparing libraries

A feature table is useless without knowing which rows matter to you. Go through these first.

1. **How is the app rendered?** SPA only, SSR with hydration, or React Server Components. Context-based hooks work everywhere in an SPA. With RSC, a hook forces `"use client"` on every component that renders text, so you will need a server-side API too.
2. **Who writes the translations?** Developers, an in-house team using a TMS, an agency delivering ICU files, or an AI pipeline. This dictates the catalogue format more than any API detail.
3. **How many locales and pages?** Two locales and five pages can afford to ship everything. Ten locales and fifty routes cannot, and the loading strategy becomes the main cost.
4. **Do you need types on keys?** A typo in `t("checkout.totl")` compiles in every key-based library unless you wire the types yourself. Decide whether that is acceptable.
5. **What does the string contain?** Plain text, plurals, or sentences with a `<Link>` in the middle. Rich content is where most APIs get awkward.
6. **How long will the project live?** A three-month prototype and a five-year product do not need the same amount of build tooling.

Write the answers down. Everything below refers back to them.

## The landscape in one picture

Fifteen years of JavaScript i18n fit in four architectural waves, and the React libraries you will compare come from different ones.

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries (2011 to 2017): i18next, react-intl">

JSON catalogues loaded in memory, `t("a.b")` looked up at runtime, ICU or a custom syntax parsed in the browser. Largest ecosystems, heaviest runtimes, types are opt-in.

</Accordion>
<Accordion header="Compile-time macros (2018 to 2021): Lingui, typesafe-i18n">

Messages extracted at build, compiled to compact catalogues, typed arguments. An extra build step (`extract`, `compile`) in exchange for smaller bundles.

</Accordion>
<Accordion header="Server-first (2022 to 2024): use-intl / next-intl">

Designed around SSR and Server Components. Render on the server, hydrate only what the client needs. Still key-based and centralised.

</Accordion>
<Accordion header="Compiler and colocated content (2024 to 2026): Paraglide, Intlayer, wuchale">

Content is compiled into tree-shakable functions or per-component dictionaries. Types are generated, missing translations fail the build, and AI translation runs from the CLI.

</Accordion>
</AccordionGroup>

The [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md) details how each wave answered the previous one's problems.

- [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)

## The decision that matters most: where content lives and when it loads

Every React i18n library has the same shape: a store, a provider, a hook. Whatever the provider receives ends up in the client bundle or in the hydration payload. So the two structural choices are:

- **Centralised or scoped content.** One `en.json` for the app, or one declaration per component (or per namespace).
- **Static or dynamic import.** Everything bundled at startup, or the active locale and route fetched on demand.

The graph below estimates the payload for a theoretical app of 1 to 10 pages, translated into 1 to 10 locales, with about 30 KB of text per page.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Centralised content with static imports grows with both axes: 10 pages times 10 locales is 300 KB of text on every page. Dynamic imports remove the locale axis. Scoping removes the page axis. Only the combination stays flat.

This is not a library property, it is a discipline property. `react-i18next` can be scoped with namespaces and lazy backends. `use-intl` can be split per route. But nothing enforces it, and a shared `<Button>` reaching for `t("common:cta")` quietly makes `common` a dependency of every route. The [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md) measures this as "leakage from other routes" and "leakage from other locales", and it is where most of the gap between libraries comes from.

- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)

If your answer to question 3 was "many locales, many pages", weigh this section more than any API preference. The [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md) post goes deeper on the maintenance side of the same choice.

- [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)

## The candidates

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![React i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library                 | Content model                            | Key types                    | Message format                | Library size (gzip) |
| :---------------------- | :--------------------------------------- | :--------------------------- | :---------------------------- | :------------------ |
| `react-i18next`         | Central JSON, namespaces                 | Opt-in (`CustomTypeOptions`) | i18next (suffix plurals)      | 20.0 KB             |
| `react-intl` (FormatJS) | Central JSON, ICU                        | Opt-in (extraction + union)  | ICU                           | 15.8 KB             |
| `@tolgee/react`         | Central, in-context editing              | No                           | ICU                           | 13.8 KB             |
| `use-intl`              | Central JSON, ICU                        | Opt-in (declaration merging) | ICU                           | 13.0 KB             |
| `react-intlayer`        | `.content.ts` per component              | Generated, on by default     | Intlayer (+ ICU via adapters) | 4.8 KB              |
| Lingui                  | Source text in code, compiled catalogues | From the compiler            | ICU via macros                | 3.7 KB              |
| Paraglide               | Generated message functions              | Generated                    | Own                           | 1.7 KB              |

Library size is the provider plus the hook in an empty component, after bundling and minification. It says little on its own: Paraglide's runtime is small because the code is generated into your repo. What users download is the library plus the content of the page, which the next table measures.

### What a page actually ships

Same app, measured per page. The app without i18n weighs 117.3 KB of JavaScript (gzip). "Extra JS" is the best result each library reached across four loading strategies. The two leakage columns use dynamic loading without namespaces, which is how most apps start.

| Library         | Extra JS per page (best strategy) | Other-page content (no namespaces) | Other-locale content (no namespaces) |
| :-------------- | :-------------------------------- | :--------------------------------- | :----------------------------------- |
| Lingui          | +4.5 KB                           | 0%                                 | 9.3%                                 |
| Intlayer        | +10.5 KB                          | 0%                                 | 0%                                   |
| `use-intl`      | +13.2 KB                          | 89.8%                              | 0%                                   |
| Paraglide       | +13.6 KB                          | 0%                                 | 49.7% (no dynamic mode)              |
| `react-intl`    | +15.6 KB                          | 89.7%                              | 0%                                   |
| `@tolgee/react` | +17.8 KB                          | 90.0%                              | 0%                                   |
| `react-i18next` | +19.7 KB                          | 89.7%                              | 23.0%                                |

Versions: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. The [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main) include every page and locale.

- [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` and Tolgee all reach 0% leakage, but only after you split messages into namespaces per route and load them lazily. Lingui ships the least code. Intlayer gets to 0% on both axes because content is already declared per component. Paraglide has no per-locale loading, so with 2 locales half of the translated text on a page is never displayed.

Two things the tables do not show. Paraglide generates code into your repo, which means a regeneration step before every commit and merge conflicts on generated files. And Intlayer requires a bundler plugin (`vite-intlayer` or equivalent), so it cannot run in a no-build setup.

## Commit activity

Commits show how much work goes into each project. Monorepos count every package they ship, so read the number as a signal of activity, not of quality.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## npm downloads

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

Downloads reward the oldest solutions, not the best ones. A library released years ago is still installed by every project that chose it back then, by every CI run and by every package that depends on it. The count measures inertia more than a fresh choice.

AI assistants amplify the effect. `next-intl`, `i18next` and `vue-i18n` are everywhere in the code they were trained on, so they suggest them by default, without comparing the alternatives. Each suggestion adds downloads, which feeds the next suggestion. Compare on the benchmark rather than on the download count.

## Match your answers to a library

<AccordionGroup>
<Accordion header="Prototype, small team, few locales">

Pick the simplest thing that works and do not over-invest. `react-i18next` with a single JSON per locale is fine, and the decade of Stack Overflow answers will save you time. Skip namespaces until you need them. If the prototype becomes a product, budget a migration to scoped content; the [react-i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md) makes that incremental.

- [react-i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md)

</Accordion>
<Accordion header="Translations come from an agency or a TMS that speaks ICU">

Your catalogue format is decided for you. `react-intl` is ICU-native and the FormatJS extraction tooling is built for that pipeline. `use-intl` also reads ICU. `react-i18next` needs the ICU plugin and its own plural keys otherwise. Intlayer reads ICU through its `react-intl` and `next-intl` adapters, which keep your catalogues as they are. Its own `.content.ts` format uses its own plural syntax, so an ICU pipeline should go through an adapter.

</Accordion>
<Accordion header="Large app, many routes, bundle budget matters">

Prefer scoped content and dynamic loading by default, not by convention. `Lingui` gets there through compilation. Paraglide splits by page but not by locale. Intlayer gets there through per-component declarations: a route only imports the dictionaries its components use. With `react-i18next` or `use-intl`, plan the namespace and lazy-loading strategy on day one and enforce it in review, because the tooling will not.

</Accordion>
<Accordion header="Type safety is non-negotiable">

Every key-based library can be typed, and almost none is by default. If you do not want to maintain declaration merging that has to survive lazily loaded namespaces, pick a library where types are generated from the content: `Lingui`, `Paraglide`, or Intlayer. The [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md) post compares what each catches at build time.

- [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md)

</Accordion>
<Accordion header="Lots of rich content: markdown, links inside sentences, per-locale components">

Rich nodes are where `t()` returning a string breaks down. `react-i18next` and `Lingui` have `<Trans>`, `react-intl` has rich text tags, all of them more awkward than the plain string case. Intlayer's content nodes accept JSX, markdown and nested objects directly, which is the better fit if content is more than UI labels.

</Accordion>
<Accordion header="Translations will be produced by AI, reviewed by developers">

Then a centralised JSON is no longer a requirement, since there is no TMS to import into. Colocated content plus a CLI that fills missing locales is the shorter path. Intlayer's `fill` command runs with your own API key (OpenAI, Anthropic, Mistral, Gemini) or a local model, and only translates what changed. Tolgee and Locize sell hosted AI translation, and Paraglide's README now points to General Translation for the same job.

</Accordion>
<Accordion header="You may move to Next.js App Router later">

React context does not cross the server/client boundary. Libraries built on a client hook alone (`react-i18next`, `react-intl`) will need a parallel server API the day you adopt RSC. `use-intl` (as `next-intl`) and Intlayer (as `next-intlayer`) already have that split. Read the [Next.js i18n post](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md) before standardising a pattern.

- [Next.js i18n post](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Where each library falls short

Honest limits, since every option has them.

- **`react-i18next`**: heaviest of the set, its own plural format, types are your wiring to maintain, dead keys accumulate silently.
- **`react-intl`**: verbose DX (`useIntl()` then `formatMessage({ id })`), global instance tied to many nodes.
- **`use-intl`**: simple to start, painful to optimise. Namespaces, dynamic loading and types together slow development a lot.
- **`Lingui`**: extra `extract` / `compile` build step, several overlapping syntaxes (`t()`, tagged template, `i18n.t()`, `<Trans>`) that confuse both humans and AI assistants.
- **`Paraglide`**: generated files in the repo, every locale of a message ships with it, and the locale is resolved on every call rather than read from a store. Since November 2026 the project belongs to General Translation.
- **`Tolgee`**: no key types, harder onboarding, in-context editing is the selling point.
- **`Intlayer`**: mandatory build plugin, smaller ecosystem, ICU only through the compat adapters, content spread across the codebase by design so exporting one JSON for a translator needs tooling.
- **`gt-react`, `lingo.dev`**: not recommended in the benchmark: quota errors at build, vendor lock-in, and reactivity issues that required forcing provider re-renders.

## What each option looks like in code

The same component, a cart summary with a title and a plural, written with each candidate. The interesting part is not the component, it is where the content lives and what the type checker knows about it.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Plurals are suffix keys resolved through `Intl.PluralRules`. `t` is `(key: string) => string` unless you declare `CustomTypeOptions`, so `t("titel")` compiles.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

ICU end to end, which is what most TMS platforms export. Types on `id` come from the `formatjs` extraction step plus a generated union, not out of the box.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="Spanish">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Same shape as `next-intl` without the Next.js bindings. Keys are typed once you augment `AppConfig` with the messages type; namespaces are yours to split.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="English">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="French">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="Spanish">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

The source language lives in the component; other locales live in `.po` files under hashed ids after `lingui extract`. Forgetting `extract` or `compile` silently falls back to English.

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

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Every message is a generated, typed function, so a missing key is an import error. The `paraglide/` folder is generated into your repo and regenerated on every change.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ en: "Your cart", fr: "Votre panier", es: "Tu carrito" }),
    items: t({
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

All locales in one file beside the component. Types are generated at build, so `title` autocompletes and a typo fails `tsc` with no declaration merging. Deleting the folder deletes the strings.

  </Tab>
</Tabs>

Already on `react-i18next`, `react-intl` or `Lingui`? The compat adapters ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/lingui.md)) alias the imports at the bundler level so the existing API keeps working while you move component by component. The [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_react-i18next_to_intlayer.md) covers the rest.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/lingui.md)
- [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_react-i18next_to_intlayer.md)

## Before you commit

A feature table tells you what a library does today. These points tell you what living with it will be like.

**Check repository activity.**

Commits, issue response time, and whether the last minor release was this year. A sound design with no maintainer is a migration in waiting.

**Do not pick by npm downloads.**

The most installed library is the one that shipped first, not the one that fits a 2027 React codebase. Downloads measure history, not fit.

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Ask who pays the maintainer, and what they sell.**

Most popular i18n libraries are funded by a company that sells translation management:

- `i18next`: its README presents Locize as "the official service by i18next's creators", and `i18next-cli localize` connects new projects to it.
- Lingui: the README carries a Crowdin partner logo, and its second most active committer is an engineering lead at Crowdin.
- `next-intl` / `use-intl`: the README showed Crowdin as partner up to version 4.15.
- Paraglide: joined General Translation on 16 November 2026, and its README now recommends GT to translate message files.
- Tolgee: the library is the entry point to Tolgee's own platform.

Maintainers need funding, and sponsorship is how most open source survives. It still shapes the roadmap: a company that bills per hosted word or per processed word has little reason to make translation free inside your toolchain. Intlayer does not charge per word. `intlayer fill` calls the model with your own key, and the [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) has no seat, word or project limit.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

**Is it AI-agent ready?**

Agents still struggle with i18n: they forget locales, invent keys, and mix message syntaxes. Does the library ship [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md) or an [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) so the agent can list, fill and test content? And is content loading optimised by default, or does someone have to review namespaces and lazy imports every quarter?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)

**Type safety out of the box.**

Not "can be typed with extra wiring" but "a wrong key fails `tsc` on a fresh install". Check what happens with a key that does not exist, and with a locale that is missing one translation.

**Detection of unused content.**

Catalogues only grow. Intlayer's build purges unused fields and logs them (`build.purge`). Paraglide gets there by architecture, since an uncalled message function is tree-shaken. Everything else leaves the sweep to you.

**Developer experience.**

Setup time to first translated string, an [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md) or [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md) that shows the translation on hover and jumps to the declaration, a [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md) for fill, test and push, a [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) or extractor that pulls hard-coded strings out of your components so you do not manage every string key by key, and a way for non-developers to edit content ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md) or [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)) without a pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

## Frequently Asked Questions

<FAQ>

<Question title="Is react-i18next still a good default in 2027?">

Yes for most teams. It has the largest ecosystem and the most answers online. Its costs are real but predictable: the heaviest runtime, a custom plural format, and type safety plus scoping that you have to set up and defend yourself.

</Question>

<Question title="Which React i18n library has the smallest bundle?">

In the December 2026 TanStack Start benchmark, Lingui added the least JavaScript per page (+4.5 KB over the app without i18n), then Intlayer (+10.5 KB), `use-intl` (+13.2 KB) and Paraglide (+13.6 KB). `react-i18next` added the most (+19.7 KB). Those are best-case numbers: without namespaces, most libraries also ship the content of every other page.

</Question>

<Question title="What is the most used React i18n library?">

`react-i18next`, by a wide margin in npm downloads. Downloads reflect what was picked years ago and what AI assistants suggest by default, so they say little about fit for a new project.

</Question>

<Question title="Do I need a compiler-based library?">

Only if bundle size, generated types or build-time missing-key checks are among your requirements. For a small app with two locales, a runtime library is simpler. The [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md) post explains what compilers give you and what they can get wrong.

- [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Can I switch library later without rewriting every component?">

Partially. Key-based libraries share enough shape that a compat adapter can alias one API to another, which is how the Intlayer adapters work. Message formats (ICU vs i18next vs helpers) do not convert automatically, so plurals and interpolation are the part you will touch.

</Question>

<Question title="Does the library choice affect SEO?">

Indirectly. What crawlers see is decided by routing, `hreflang`, `<html lang>` and whether text is in the server-rendered HTML. Some libraries ship helpers for that, most leave it to you. See the [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md).

- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Going further

<iframe title="The best i18n solution for Vite and React? Discover Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n library benchmark: bundle size, leakage and locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)
- [TanStack Start report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)
- [react-i18next vs react-intl vs Intlayer, feature by feature](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)
- [Per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)
- [How bundle optimisation works at build time](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)
- [Set up i18n in a Vite + React app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [Paraglide joined General Translation, should you migrate?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/migrate_from_paraglide_to_intlayer.md)
- [Open-source alternative to Crowdin](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/crowdin.md)

Same guide for

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_solid_i18n_library.md)
