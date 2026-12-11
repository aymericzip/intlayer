---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte and SvelteKit i18n: Best Library in 2027"
description: "svelte-i18n, Paraglide, Tolgee, wuchale and Intlayer compared for Svelte 5 and SvelteKit: bundle size, leakage, key types and SSR, with benchmark data."
keywords:
  - best svelte i18n library
  - svelte i18n
  - sveltekit i18n
  - svelte internationalisation
  - svelte localisation
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n library comparison
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# Best Svelte i18n library for SvelteKit and Vite: how to choose in 2027

Svelte ships nothing for i18n. No `$t`, no locale primitive, no message format. Every option is a third-party choice, and the Svelte ecosystem is where compile-time i18n has gone furthest, so the candidates differ more from each other than in React or Vue.

This guide covers Vite + Svelte and SvelteKit. The numbers come from the [Svelte benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/svelte.md) run on 5 December 2026: the same 10-page, 10-locale Vite + Svelte app built with each library.

- [Svelte benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/svelte.md)

## Short answer

These defaults cover most projects.

- **You run a Vite SPA on `svelte-i18n` and it works**: keep it. It is the most documented option and reads ICU. Each locale catalogue ships whole, though: in the benchmark, 90% of the translated text on a page belonged to other pages.
- **You are on SvelteKit**: pick a library that keeps the locale per request, not in a module-level store. Paraglide and Intlayer handle it. With `svelte-i18n` you wire it yourself (see the SvelteKit section below).
- **Your translations arrive as ICU from a TMS or an agency**: `svelte-i18n`, or Tolgee if you want in-context editing. Both read ICU natively.
- **You want the smallest runtime and accept generated files in the repo**: Paraglide. Its library is 1.8 KB, but every locale of a message ships with the page.
- **You want typed keys and the least JavaScript per page, without generated files in the repo**: Intlayer. In dynamic mode it added 11.2 KB per page over the app without i18n, the lowest of the set.

## Table of Contents

<TOC/>

## Six questions to answer before comparing libraries

1. **Vite SPA or SvelteKit?** In an SPA a module-level store is fine. On SvelteKit it is shared across server requests, which changes the shortlist (see the SvelteKit section).
2. **Who writes the translations?** Developers, a TMS, an agency delivering ICU strings, or an AI pipeline. `svelte-i18n` and Tolgee speak ICU. Paraglide and `typesafe-i18n` use their own syntax. Match the vendor.
3. **How many locales and pages?** Two locales and five pages can ship everything. Ten locales and forty routes cannot, and the difference between runtime catalogues and compiled messages becomes the main cost.
4. **Do you need types on keys?** `$_("cart.totl")` is a runtime failure in `svelte-i18n`. Compile-time libraries make it a type error by construction.
5. **Svelte 4 stores or Svelte 5 runes?** Runes change the syntax of the locale state, not the sharing problem. But `$state` in a `.ts` file compiles to a plain variable, so the library's runtime has to be rune-aware if you are on Svelte 5.
6. **Can you live with generated files in the repo?** Paraglide and `typesafe-i18n` both generate JavaScript or TypeScript into your source tree. Some teams are fine with that, others get merge conflicts on every parallel branch.

Write the answers down. Everything below refers back to them.

## The landscape in one picture

Svelte i18n arrived later than React or Vue, and skipped straight to the compile-time waves.

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries (2019 to 2020): svelte-i18n, sveltekit-i18n">

JSON catalogues, ICU parsed in the browser through `intl-messageformat`, locale in module-level stores (`$locale`, `$_`). Most adopted, well documented, SSR wiring is yours.

</Accordion>
<Accordion header="Generated types (2020 to 2022): typesafe-i18n">

A generator watches your catalogues and emits typed accessors (`$LL.cart.total()`). Sound model, generated files in the repo, and the repository has not moved much recently.

</Accordion>
<Accordion header="Compiler and colocated content (2022 to 2026): Paraglide, wuchale, Intlayer">

Paraglide compiles each message to an exported function so the bundler tree-shakes what a route never calls. `wuchale` extracts strings from markup at build. Intlayer declares content per component and generates types and per-component dictionaries.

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

`svelte-i18n` sits in the top-left by default: `register("fr", () => import("./fr.json"))` gives you dynamic loading per locale, but a locale catalogue is one object and loading it loads every page's copy. Paraglide takes the opposite path: every message is its own export, so tree-shaking removes the page axis, but there is no per-locale loading. Intlayer handles the page axis through per-component declarations and the locale axis through dynamic imports.

If your answer to question 3 was "many pages", weigh this section more than any API preference. The [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md) post covers the maintenance side of the same trade-off.

- [per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)

## The candidates

![Svelte i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Library           | Content model                       | Key types                | Message format               | Library size (gzip) |
| :---------------- | :---------------------------------- | :----------------------- | :--------------------------- | :------------------ |
| `svelte-i18n`     | JSON catalogues per locale          | No (hand-written union)  | ICU                          | 16.6 KB             |
| `@tolgee/svelte`  | Central, in-context editing         | No                       | ICU                          | 13.0 KB             |
| `svelte-intlayer` | `.content.ts` next to the component | Generated, on by default | Intlayer (+ ICU via adapter) | 3.8 KB              |
| Paraglide         | Generated message functions         | Generated                | Own                          | 1.8 KB              |
| `wuchale`         | Extracted from markup at build      | None needed (no keys)    | Own                          | Not measured        |
| `typesafe-i18n`   | Generated TS modules                | Generated                | Own                          | Not benchmarked     |

Library size is the store plus the accessor in an empty component, after bundling and minification. It says little on its own: Paraglide's runtime is small because the code is generated into your repo. What users download is the library plus the content of the page, which the next table measures.

### What a page actually ships

Same app, measured per page. The app without i18n weighs 31.5 KB of JavaScript (gzip). "Extra JS" is the best result each library reached across four loading strategies. The leakage columns use dynamic loading without namespaces, or the only mode a library supports.

| Library          | Extra JS per page (best strategy) | Other-page content | Other-locale content    |
| :--------------- | :-------------------------------- | :----------------- | :---------------------- |
| Intlayer         | +11.2 KB                          | 58.7%              | 19.3%                   |
| `@tolgee/svelte` | +17.5 KB                          | 90.0%              | 0%                      |
| `svelte-i18n`    | +24.4 KB                          | 90.0%              | 23.1%                   |
| Paraglide        | +29.4 KB                          | 63.1%              | 50.0% (no dynamic mode) |
| `wuchale`        | +46.8 KB                          | 89.8%              | Not measured            |

Versions: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0. Tolgee, `svelte-i18n` and `wuchale` have partial results in some modes. The [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main) include every page and locale.

- [raw results](https://github.com/intlayer-org/benchmark-i18n/tree/main)

Read the other-page column against a floor: the app without i18n already scores 61.6%, because this Vite SPA bundles every page's markup together. Intlayer and Paraglide stay at that floor, so they add next to nothing from other pages. Catalogue-based libraries go to 90%. On the locale axis, Tolgee was the only one at 0%, and Paraglide ships every locale of each message.

The tables leave out workflow costs. Paraglide generates code into your repo, which means a regeneration step before every commit and merge conflicts on generated files. Intlayer requires a bundler plugin (`vite-intlayer`), so it cannot run in a no-build setup.

## SvelteKit i18n: one locale per request

In a Vite SPA, a module-level store is correct: one tab, one user, one locale. On SvelteKit the same module runs on the server for every visitor, so a locale set during one request is read by the next one, and request B renders in request A's language. The bug only shows under concurrent traffic, which is why it tends to reach production.

What each candidate does about it:

- **`svelte-i18n`**: the store is module-level. You read the locale in `hooks.server.ts`, pass it through `locals` and `load`, then `setContext` it yourself.
- **Paraglide**: ships a SvelteKit integration that handles routing, and reads the locale on every message call instead of from a shared store.
- **Intlayer**: an optional `[[locale=locale]]` route segment, locale detection from headers and cookies in `hooks.server.ts`, and `setupIntlayer(data.locale)` in the root layout, which puts the locale in context. The [SvelteKit guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md) walks through each file.

- [SvelteKit guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md)

Settle two routing questions before you pick the library: whether the default locale gets a prefix (`/en/about` or `/about`), and where the first request reads the locale from (URL, cookie or `Accept-Language`). Both matter more for SEO than the library itself.

## Commit activity

Commits show how much work goes into each project. Monorepos count every package they ship, so read the number as a signal of activity, not of quality.

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm downloads

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Downloads measure inertia. A library released years ago is still installed by every project that picked it back then and by every CI run, and AI assistants suggest the libraries they saw most in training, which adds more downloads.

## Match your answers to a library

<AccordionGroup>
<Accordion header="Vite SPA, small team, few locales">

`svelte-i18n`. It is the most documented option, `$_` reads naturally in markup, and `register` plus `waitLocale()` covers lazy loading per locale. Gate the first paint on `isLoading` or you will flash raw keys. If the app might grow a server later, put the locale in Svelte context from day one instead of relying on the module store; it costs nothing now and saves a production-only bug later.

</Accordion>
<Accordion header="Translations come from a TMS or an agency delivering ICU">

`svelte-i18n` is ICU-native through `intl-messageformat`, so it plugs into most vendors directly. Tolgee reads ICU too. Paraglide and `typesafe-i18n` use their own syntax and need conversion. Intlayer reads ICU through its `svelte-i18n` adapter, which keeps your catalogues as they are. Its own `.content.ts` format uses its own plural syntax, so an ICU pipeline should go through the adapter.

</Accordion>
<Accordion header="Type safety is non-negotiable">

Anything but a bare `svelte-i18n` setup, where the only typing is a hand-written union that drifts from the JSON immediately. `typesafe-i18n`, Paraglide and Intlayer all generate types from the content. Check `typesafe-i18n`'s repository activity before committing a codebase to it. The [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md) post compares what each catches at build time.

- [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md)

</Accordion>
<Accordion header="You do not want generated files in the repo">

That removes Paraglide and `typesafe-i18n`. `svelte-i18n` and Intlayer keep their output in `node_modules` or a build directory; with Intlayer the `.content.ts` files are hand-written source, the compiled dictionaries and types live in `.intlayer/` and are ignored.

</Accordion>
<Accordion header="Translations will be produced by AI">

Then the centralised JSON has no consumer left to justify it. Colocated content plus a CLI that fills the missing locales is the shorter path. Intlayer's `fill` command runs with your own API key (OpenAI, Anthropic, Mistral, Gemini) or a local model, and only translates what changed. Tolgee sells hosted AI translation, and Paraglide's README now points to General Translation for the same job.

</Accordion>
</AccordionGroup>

## Where each library falls short

- **`svelte-i18n`**: heaviest runtime of the set, no key types, no per-page splitting, and a module-level store that leaks across requests on SvelteKit unless you wire context yourself.
- **Tolgee**: no key types, no per-page splitting (90% other-page content), in-context editing is the selling point.
- **`typesafe-i18n`**: a watcher process, generated files in the repo, and a repository that has not moved much recently.
- **Paraglide**: generated files committed to the repo and regenerated before every push, merge conflicts on parallel branches, every locale of a message ships with it, and the locale is resolved on every call rather than read from a store. Since November 2026 the project belongs to General Translation.
- **`wuchale`**: interesting extraction idea, still early. Only partial results in the Svelte benchmark, reactivity issues in the React one, and thin documentation.
- **Intlayer**: mandatory build plugin, smaller ecosystem, ICU only through the adapter, and content spread across the codebase by design, so exporting one JSON for a translator needs tooling. In dynamic mode the benchmark still found 19.3% content from other locales on a page.

## What each option looks like in code

The same component, a cart summary with a title and a plural, written with each candidate. Compare where the content lives, how the locale is stored, and what the type checker knows.

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="French">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

ICU through `intl-messageformat`, locale in a module-level store. `$_` accepts any string; the only typing is a union you write by hand.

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
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

Every message is a generated, typed function, tree-shaken if never called. The `paraglide/` folder is generated into your repo, and the locale is read per call rather than from a store.

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="English">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="French">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Typed accessors generated by a watcher process. The model is sound; the generated files live in the repo and the project has been quiet recently.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ "en-GB": "Your basket", en: "Your cart", fr: "Votre panier" }),
    items: t({
      "en-GB": plural({ one: "{{count}} item", other: "{{count}} items" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

All locales in one file beside the component. `useIntlayer` returns a readable store, so `$content` is the auto-subscription you already know, and the locale is held in context (SSR-safe) rather than a module singleton.

  </Tab>
</Tabs>

Already on `svelte-i18n`? The [`@intlayer/svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md) aliases the package at the bundler level so `$_`, `$date`, `$number` and your flat keys keep working while Intlayer serves the content.

- [`@intlayer/svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md)

## Before you commit

**Check repository activity.**

Commits, issue response time, and whether the last minor release was this year. A sound design with no maintainer is a migration in waiting.

**Do not pick by npm downloads.**

The most installed library is the one that shipped first, not the one that fits a 2027 Svelte codebase. Downloads measure history, not fit.

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Ask who pays the maintainer, and what they sell.**

Two of the Svelte candidates lead to a company that sells translation:

- Paraglide: joined General Translation on 16 November 2026, and its README now recommends GT to translate message files.
- Tolgee: the library is the entry point to Tolgee's own platform.

Maintainers need funding, and sponsorship is how most open source survives. It still shapes the roadmap: a company that bills per hosted word or per processed word has little reason to make translation free inside your toolchain. Intlayer does not charge per word. `intlayer fill` calls the model with your own key, and the [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) has no seat, word or project limit.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

**Is it AI-agent ready?**

Agents still struggle with i18n: they forget locales, invent keys, and mix message syntaxes. Does the library ship [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md) or an [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) so the agent can list, fill and test content? And is content loading optimised by default, or does someone have to review namespaces and lazy imports every quarter?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)

**Detection of unused content.**

Catalogues only grow. Intlayer's build purges unused fields and logs them (`build.purge`). Paraglide gets there by architecture, since an uncalled message function is tree-shaken. Everything else leaves the sweep to you.

**Developer experience.**

Time to the first translated string, editor support ([VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md) with hover and go-to-definition), a [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) that pulls hard-coded strings out of your components, and a way for non-developers to edit content ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)) without a pull request.

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)

## Frequently Asked Questions

<FAQ>

<Question title="Is svelte-i18n still the right default in 2027?">

For a Vite SPA with a small catalogue, yes. It is the most documented option and ICU compatibility matters to many teams. On SvelteKit or past a few dozen pages, its costs (no types, no scoping, shared store) start to add up.

</Question>

<Question title="Which Svelte i18n library is safe for SvelteKit SSR?">

One that keeps the locale per request: Paraglide resolves it on every call, Intlayer holds it in Svelte context. `svelte-i18n` works too, once you pass the locale through `locals`, `load` and `setContext` yourself.

</Question>

<Question title="Is Paraglide's tree-shaking real?">

For pages, yes: in the benchmark Paraglide added next to nothing from other pages. It does not split by locale, so every locale of a message ships with the page. Check both in your own stack.

</Question>

<Question title="Does the library choice affect SEO?">

Indirectly. Crawlers care about routing, `hreflang`, `<html lang>` and whether text is in the server-rendered HTML. See the [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md).

- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Going further

- [Svelte i18n benchmark: bundle size, leakage and locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/svelte.md)
- [Drop-in `svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md)
- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/history_of_i18n.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)
- [Per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)
- [How bundle optimisation works at build time](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)
- [Set up i18n in a Vite + Svelte app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+svelte.md)
- [SvelteKit app](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md)

Same guide for

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_solid_i18n_library.md)
