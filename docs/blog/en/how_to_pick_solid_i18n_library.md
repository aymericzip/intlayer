---
createdAt: 2026-09-16
updatedAt: 2026-12-26
priority: 8
title: "How to pick the right Solid i18n library in 2027"
description: "A decision guide for SolidJS and SolidStart i18n: the questions to answer before comparing @solid-primitives/i18n, solid-i18next, Paraglide, Lingui and Intlayer."
keywords:
  - solidjs i18n
  - solid start i18n
  - solid internationalization
  - solid-primitives i18n
  - solid-i18next
  - Paraglide
  - Lingui
  - Intlayer
  - i18n library comparison
slugs:
  - blog
  - how-to-pick-solid-i18n-library
author: aymericzip
---

# How to pick the right Solid i18n library

Solid components run once. A translation stored in a `const` at setup is a frozen string, so with a library that returns strings instead of accessors, the page switches language everywhere except in the three components where someone did that. Pick for the API, and for how hard it makes that mistake to write.

This guide lists questions to answer first, then maps them to `@solid-primitives/i18n`, `solid-i18next`, Paraglide, `@lingui/solid` and Intlayer, for Vite + Solid and for SolidStart.

## Table of Contents

<TOC/>

## Six questions to answer before comparing libraries

1. **Vite SPA or SolidStart?** In an SPA a signal is enough for the locale. On SolidStart the server resolves it from the URL, and anything a crawler must see without JavaScript (`<html lang>`, `hreflang`) belongs in `entry-server.tsx`.
2. **How reactive does locale change need to be?** Some apps can reload the page on switch. Otherwise, the library's values must be signals or accessors, read in a tracked way instead of copied.
3. **Who writes the translations?** Developers, a TMS, an agency delivering ICU strings, or an AI pipeline. `solid-i18next` speaks i18next's format. `@solid-primitives/i18n` is whatever your dictionary object is. Match the vendor.
4. **How many locales and pages?** Two locales and five pages can ship everything. Ten locales and forty routes cannot: lazy catalogs and scoping become the main cost.
5. **Do you need types on keys?** `@solid-primitives/i18n` infers them from the source dictionary. `solid-i18next` needs manual declaration. Compile-time libraries generate them.
6. **How much feature surface do you need?** Cookie management, locale-prefixed routing, redirects, formatters. The lightest option has none of it, which may be fine for a while.

Write the answers down. Everything below refers back to them.

## The landscape in one picture

Solid has the youngest ecosystem and the fewest options, spread across three waves.

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries: solid-i18next">

i18next wrapped for Solid. Namespaces, backends, detectors, and a decade of plugins. Heaviest of the set, and the same `t("a.b")` costs as in React.

</Accordion>
<Accordion header="Minimal primitives (2022): @solid-primitives/i18n">

A flat dictionary you own, a `translator()` that returns accessors, types inferred from the source object. Very small, no scoping, no routing, no formatters. The community default.

</Accordion>
<Accordion header="Compiler and colocated content (2024 to 2026): Paraglide, Intlayer, @lingui/solid">

Paraglide generates one function per message. Intlayer declares content per component in `.content.ts` files and returns signal-backed nodes. Lingui's Solid binding arrived in 2026 and brings its macro-based extraction.

</Accordion>
</AccordionGroup>

The [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md) covers each wave in detail.

- [history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## The decision that matters most: where content lives and when it loads

Two choices explain most of the bundle difference between setups:

- **Centralized or scoped content.** One dictionary for the app, or one declaration per component.
- **Static or dynamic import.** Everything at startup, or the active locale (and ideally the active route) fetched on demand.

The graph estimates the payload of a theoretical app of 1 to 10 pages, translated into 1 to 10 locales, with about 30 KB of text per page.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

`@solid-primitives/i18n` handles neither axis: you `createResource` a dictionary per locale to get dynamic loading, and the rest is yours. `solid-i18next` has namespaces and lazy backends, but nothing enforces the mapping, so a shared component importing `common` makes it a dependency of every route. Paraglide gets the page axis through tree-shaking, although it did not take effect in the [Solid benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md) implementation. Intlayer gets it through per-component declarations.

- [Solid benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md)

If your answer to question 4 was "many pages", weigh this section above API preference. The [per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md) post covers the maintenance side.

- [per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)

## The candidates

Library sizes are from the [Solid benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md): provider plus accessor in an empty component, after bundling, tree-shaking and minification, on a 10-page, 10-locale app. Content is measured separately.

- [Solid benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md)

![Solid i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.svg?raw=true)

| Library                  | Content model                          | Reactivity on locale change              | Type safety                               | Scoping and lazy loading    | Library size                                      |
| :----------------------- | :------------------------------------- | :--------------------------------------- | :---------------------------------------- | :-------------------------- | :------------------------------------------------ |
| `@solid-primitives/i18n` | Flat dictionary you own                | Signal, accessors returned by translator | 3/5 - Inferred from the source dictionary | None built in               | ~0.6 kB                                           |
| `solid-i18next`          | i18next catalogs and namespaces        | Store, re-render via provider            | 2/5 - Manual declaration                  | Namespaces, lazy backends   | ~14.9 kB                                          |
| Paraglide                | inlang project, generated functions    | Read per call from cookie or storage     | 3.5/5 - Generated                         | Tree-shaking (not in bench) | Near zero (due to generated code in the codebase) |
| `@lingui/solid`          | Source text in code, compiled catalogs | Signal-based                             | 2/5 - From the compiler                   | Per catalog                 | ~11.8 kB                                          |
| Intlayer                 | One `.content.ts` per component        | Signal-backed nodes, no component re-run | 5/5 - Generated, on by default            | Yes, per component          | ~4.3 kB                                           |

> Numbers are a snapshot at the benchmark's versions. `@lingui/solid` size comes from the TanStack Start benchmark. Run it on your own app before deciding on size alone.
> Type safety: 5/5 means keys, parameters and every locale are checked without manual setup, including URL formatter and helpers.

Paraglide's near-zero library size is by construction: the runtime is generated into your repository. Intlayer needs `vite-intlayer`, so it cannot run without a build step.

## Commit activity

Commits show activity, not quality. Monorepos count every package they ship.

<GithubCommits repositories="solidjs-community/solid-primitives,mbarzda/solid-i18next,opral/paraglide-js,lingui/js-lingui,aymericzip/intlayer" />

## npm downloads

<NpmDownloads packages="@solid-primitives/i18n,solid-i18next,@inlang/paraglide-js,@lingui/solid,solid-intlayer" period="last-6-months" />

Downloads reward age. A library released years ago is still installed by every project that picked it then, every CI run and every package that depends on it. The count measures inertia.

AI assistants amplify the effect. `next-intl`, `i18next` and `vue-i18n` are everywhere in their training data, so they suggest them without comparing alternatives. Each suggestion adds downloads, which feeds the next one. Compare on the benchmark instead.

## Match your answers to a library

<AccordionGroup>
<Accordion header="Vite SPA, small catalog, you want nothing in the way">

`@solid-primitives/i18n`. A flat dictionary, a `translator()` that returns accessors, types inferred with no wiring. It fits a small app, and you can read the source in ten minutes. You write locale persistence, routing, formatters and per-route splitting yourself. When that list grows, move.

</Accordion>
<Accordion header="Coming from React with an i18next codebase">

`solid-i18next` lets you reuse catalogs, namespaces, backends and detectors as they are. It is the heaviest option and carries the same costs as `react-i18next`: manual type declaration, optimizations that are possible but time-consuming, and a `t()` that returns a string, so the frozen-translation bug is easy to write. Wrap reads in JSX or a memo and never store them at setup.

</Accordion>
<Accordion header="SolidStart with locale-prefixed routes and SSR">

The server must read the locale from the URL so both sides agree; client detection is too late. `@solid-primitives/i18n` and `solid-i18next` leave the `[[locale]]` route, `matchFilters`, the redirect and the `entry-server.tsx` tags to you. Paraglide has a Vite plugin that handles routing. Intlayer ships middleware and the route helpers. Whichever you pick, put `<html lang>` and `hreflang` in `entry-server.tsx`; `@solidjs/meta` applies on the client after hydration in SolidStart v2. The [Solid i18n post](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_solid_start.md) walks through that setup.

- [Solid i18n post](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_solid_start.md)

</Accordion>
<Accordion header="Locale change must be instant and fine-grained">

Pick a library with signal or accessor values and tracked reads. `@solid-primitives/i18n` accessors and Intlayer nodes both update only the DOM nodes that read them, with no component re-run. `solid-i18next` re-renders through the provider. Paraglide reads the locale from cookie or storage on each message call instead of from a signal, which works but costs extra work per node.

</Accordion>
<Accordion header="Large app, many routes, bundle budget">

Scoped content compiled at build time. Intlayer ships only what a route renders. Paraglide should get there via tree-shaking; verify it in your setup, since it did not in the benchmark's. With `solid-i18next`, plan the namespace and lazy-loading strategy on day one and enforce it in review.

</Accordion>
<Accordion header="Type safety is non-negotiable">

`@solid-primitives/i18n` infers types for free, more than most React libraries offer. For generated types that survive lazy loading and per-route splitting, Paraglide, `@lingui/solid` and Intlayer all produce them from the content. The [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md) post compares what each catches at build time.

- [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/detecting_missing_translations.md)

</Accordion>
<Accordion header="Translations will be produced by AI">

Then nothing justifies a centralized dictionary anymore. Colocated content plus a CLI that fills missing locales is shorter. Intlayer's `fill` command runs against your own API key (OpenAI, Anthropic, Mistral, Gemini) and only re-translates what changed.

</Accordion>
</AccordionGroup>

## Where each library falls short

- **`@solid-primitives/i18n`**: no lazy loading or scoping beyond what you build, no routing, no cookie handling, no formatters. Excellent for small apps, quickly lacking for larger professional ones.
- **`solid-i18next`**: heaviest of the set, manual types, its own plural format, and `t()` returns a string so translations freeze if stored at setup.
- **Paraglide**: generated files committed to the repo and regenerated before every push, tree-shaking did not take effect in the Solid benchmark, and the locale is read from storage per call instead of from a signal.
- **`@lingui/solid`**: new in 2026, so little production feedback yet. Inherits Lingui's `extract` / `compile` build step and its several overlapping syntaxes.
- **Intlayer**: mandatory build plugin, smaller ecosystem, partial ICU support, and content spread across the codebase by design, so exporting one JSON for a translator needs tooling.

## What each option looks like in code

The same component, a cart summary with a title and a plural, written with each candidate. Watch where the translation is read: JSX tracks it, the setup body freezes it.

<Tabs defaultTab="solid-primitives">
  <Tab label="@solid-primitives/i18n" value="solid-primitives">

  <Tabs group="locale">
  <Tab value="en" label="English">

```ts fileName="src/i18n/en.ts"
export const en = {
  cart: { title: "Your cart", items: "{{ count }} items" },
};

export type Dict = typeof en;
```

  </Tab>
  <Tab value="fr" label="French">

```ts fileName="src/i18n/fr.ts"
import type { Dict } from "./en";

export const fr: Dict = {
  cart: { title: "Votre panier", items: "{{ count }} articles" },
};
```

  </Tab>
  <Tab value="es" label="Spanish">

```ts fileName="src/i18n/es.ts"
import type { Dict } from "./en";

export const es: Dict = {
  cart: { title: "Tu carrito", items: "{{ count }} artículos" },
};
```

  </Tab>
  </Tabs>

```ts fileName="src/i18n/index.ts"
import { createSignal } from "solid-js";
import * as i18n from "@solid-primitives/i18n";
import { en } from "./en";
import { fr } from "./fr";
import { es } from "./es";

export type Locale = "en" | "fr" | "es";

const dictionaries = {
  en: i18n.flatten(en),
  fr: i18n.flatten(fr),
  es: i18n.flatten(es),
};

export const [locale, setLocale] = createSignal<Locale>("en");
export const dictionary = () => dictionaries[locale()];
export const t = i18n.translator(dictionary, i18n.resolveTemplate);
```

```tsx fileName="src/components/CartSummary.tsx"
import type { Component } from "solid-js";
import { t } from "../i18n";

export const CartSummary: Component<{ count: number }> = (props) => (
  <section>
    <h2>{t("cart.title")}</h2>
    <p>{t("cart.items", { count: props.count })}</p>
  </section>
);
```

Keys are typed from the English object with no codegen. There is no plural rule, no lazy loading and no routing; each is yours to add.

  </Tab>
  <Tab label="solid-i18next" value="solid-i18next">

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
import { useTransContext } from "@mbarzda/solid-i18next";
import type { Component } from "solid-js";

export const CartSummary: Component<{ count: number }> = (props) => {
  const [t] = useTransContext();

  return (
    <section>
      <h2>{t("cart:title")}</h2>
      <p>{t("cart:items", { count: props.count })}</p>
    </section>
  );
};
```

i18next catalogs, namespaces and plugins as they are. `t` returns a string, so `const title = t("cart:title")` at setup freezes it; keep the call inside JSX.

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
import type { Component } from "solid-js";
import { m } from "../paraglide/messages.js";

export const CartSummary: Component<{ count: number }> = (props) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count: props.count })}</p>
  </section>
);
```

Every message is a generated, typed function. The locale is read from cookie or storage on each call rather than from a signal, so reactivity on switch is yours to wire.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { type Dictionary, plural, t } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ en: "Your cart", fr: "Votre panier", es: "Tu carrito" }),
    items: plural({
      one: t({ en: "{{count}} item", fr: "{{count}} article" }),
      other: t({ en: "{{count}} items", fr: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```tsx fileName="src/components/CartSummary.tsx"
import { useIntlayer } from "solid-intlayer";
import type { Component } from "solid-js";

export const CartSummary: Component<{ count: number }> = (props) => {
  const content = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{content.title}</h2>
      <p>{content.items(props.count)}</p>
    </section>
  );
};
```

All locales in one file beside the component. `useIntlayer` returns signal-backed nodes, so a locale change updates only the DOM nodes that read them. `{content.title}` in JSX is tracked; `content.title.value` in the setup body is not.

  </Tab>
</Tabs>

On an existing i18next codebase, the [i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md) aliases the package at the bundler level so catalogs and `t()` keep working while Intlayer serves the content, and the [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md) covers the rest.

- [i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md)

## Before you commit

A feature table shows what a library does today. These points show what living with it is like.

**Check repository activity.**

Look at commits, issue response time, and whether the last minor release was this year. Without a maintainer, you will end up migrating.

**Do not pick by npm downloads.**

The most installed library is the one that shipped first. That says nothing about how it fits a 2027 Solid codebase.

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Ask who pays the maintainer, and what they sell.**

`i18next` (behind `solid-i18next`) is backed by Locize. `next-intl`, `vue-i18n`, `svelte-i18n` and Lingui are backed by Crowdin. Tolgee, Paraglide (inlang) and Intlayer each run their own platform. A vendor earning from hosted translation has little reason to make translation free in your toolchain. Intlayer is the only one of the set that ships AI translation through the CLI with your own API key, and a CMS you can self-host.

**Is it AI-agent ready?**

Agents still forget locales, invent keys and mix message syntaxes. Does the library ship [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/agent_skills.md) or an [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md) so the agent can list, fill and test content? And is content loading optimized by default, or does someone have to review namespaces and lazy imports every quarter?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)

**Type safety out of the box.**

The bar: a wrong key fails `tsc` on a fresh install, without extra wiring. Check what happens with a key that does not exist, and with a locale missing one translation.

**Detection of unused content.**

Catalogs only grow. Intlayer's build purges unused fields and logs them (`build.purge`). Paraglide tree-shakes uncalled message functions. The others leave the cleanup to you.

**Developer experience.**

Look at setup time to the first translated string, an [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md) or [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md) that shows the translation on hover and jumps to the declaration, a [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md) for fill, test and push, a [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) or extractor that pulls hard-coded strings out of your components so you do not manage strings key by key, and a way for non-developers to edit content ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) or [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)) without a pull request.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

## Frequently Asked Questions

<FAQ>

<Question title="Is @solid-primitives/i18n enough for a production app?">

For a small one, yes, and it is the lightest option. Once you need lazy catalogs per route, locale routing on SolidStart, cookie persistence or formatters, you build them yourself.

</Question>

<Question title="Why does my translation not update when the locale changes?">

Solid components run once. A translation read into a `const` at setup is a plain string with no subscription. Read it inside JSX, an effect or a memo, or pick a library whose values are accessors so the wrong version is harder to write.

</Question>

<Question title="Do I need a compiler-based library?">

Only if bundle size, generated types or build-time missing-key checks are requirements. The [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md) post explains what compilers give you and where they can get it wrong.

- [compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Does the library choice affect SEO?">

Indirectly. Crawlers care about routing, `hreflang`, `<html lang>` and server-rendered text, which on SolidStart means `entry-server.tsx`. See the [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/hreflang_guide_multilingual_seo.md).

- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Going further

- [Solid i18n benchmark: bundle size, leakage and locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/solid.md)
- [Drop-in i18next compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/i18next.md)
- [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_i18next_to_intlayer.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)
- [Per-component vs centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/per-component_vs_centralized_i18n.md)
- [How bundle optimization works at build time](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)
- [Set up i18n in a Vite + Solid app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+solid.md)
- [SolidStart app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_solid_start.md)

Same guide for

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/how_to_pick_svelte_i18n_library.md)
