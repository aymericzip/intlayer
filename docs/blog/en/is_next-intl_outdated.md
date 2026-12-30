---
createdAt: 2026-09-02
updatedAt: 2026-12-26
priority: 8
title: Is next-intl Outdated in 2027?
description: next-intl became the go-to choice for Next.js App Router. But beneath the surface, it still carries runtime bundle bloat and manual namespace overhead.
keywords:
  - next-intl
  - Intlayer
  - Internationalization
  - i18n
  - Next.js
  - Bundle size
  - Blog
  - JavaScript
slugs:
  - blog
  - is-next-intl-outdated
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1617s
---

# Is next-intl Outdated in 2027?

<iframe title="All About i18n: The Complete Guide to Web Internationalization" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1617&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

When Vercel introduced the App Router and phased out the built-in Pages Router i18n, `next-intl` filled the gap. Jan Amann shipped great docs and early App Router support, and it became the community default.

So why ask if it's showing its age?

**Web architecture moved fast over the past three years. `next-intl`'s model didn't.**

Next.js moved to React Server Components (RSC), streaming and compiler optimization. `next-intl` still handles i18n at runtime: large JSON objects passed through client providers, ICU formatters in the browser bundle, and namespaces curated by hand to limit bloat.

<TOC/>

## Key Takeaways

**Maintenance plateau:**

In the past 12 months, `next-intl` recorded ~187 commits, mostly Next.js compatibility bumps and patches.

**Client runtime tax:**

Mounting `NextIntlClientProvider` with `useTranslations()` adds ~12.8 KB gzipped (51 KB minified) before rendering a single word, roughly 3x `next-intlayer` (4.3 KB).

**The 90% copy leak:**

In typical setups, **89.8% of the translation payload sent to a page belongs to other routes**. Landing on `/contact` downloads `/pricing` and `/dashboard` copy as well.

**Manual namespace overhead:**

Avoiding copy bloat means mapping namespaces to routes by hand, which makes production misses more likely.

**Commercial sponsorship:**

`next-intl` is an official Crowdin partner, so it has little incentive to build a free, local AI translation command into a CLI.

## Maintenance vs. Modern Tooling

Commit activity over the past twelve months:

| Repository            | Stars                                                                                                                                                  | Total commits                                                                                                                                                       | Commits / year                                                                                                                                                     | Last commit                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `amannn/next-intl`    | [![stars](https://img.shields.io/github/stars/amannn/next-intl?style=for-the-badge&label=stars)](https://github.com/amannn/next-intl/stargazers)       | [![commits](https://img.shields.io/github/commit-activity/t/amannn/next-intl?style=for-the-badge&label=commits)](https://github.com/amannn/next-intl/commits)       | [![yearly](https://img.shields.io/github/commit-activity/y/amannn/next-intl?style=for-the-badge&label=%2Fyear)](https://github.com/amannn/next-intl/commits)       | [![last](https://img.shields.io/github/last-commit/amannn/next-intl?style=for-the-badge)](https://github.com/amannn/next-intl/commits)       |
| `aymericzip/intlayer` | [![stars](https://img.shields.io/github/stars/aymericzip/intlayer?style=for-the-badge&label=stars)](https://github.com/aymericzip/intlayer/stargazers) | [![commits](https://img.shields.io/github/commit-activity/t/aymericzip/intlayer?style=for-the-badge&label=commits)](https://github.com/aymericzip/intlayer/commits) | [![yearly](https://img.shields.io/github/commit-activity/y/aymericzip/intlayer?style=for-the-badge&label=%2Fyear)](https://github.com/aymericzip/intlayer/commits) | [![last](https://img.shields.io/github/last-commit/aymericzip/intlayer?style=for-the-badge)](https://github.com/aymericzip/intlayer/commits) |

Trailing 12-month activity:

- `amannn/next-intl`: **187 commits** (mostly patch updates and peer dependency bumps).
- `aymericzip/intlayer`: **4,343 commits** (compilers, IDE extensions, MCP servers and translation engines).

<GithubStars repositories="amannn/next-intl,aymericzip/intlayer" />

<GithubCommits repositories="amannn/next-intl,aymericzip/intlayer" />

A small library can be complete and stable. But i18n has moved on: compilers prune unused copy at build time, LLMs translate in CI, and editors use Language Servers (LSP) and AI agents. A library in maintenance mode cannot easily absorb that.

> To understand where these libraries come from, read the history of JavaScript i18n.

- [The history of JavaScript i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/history_of_i18n.md)

## npm downloads

<NpmDownloads packages="next-intl,next-intlayer" period="last-6-months" />

Downloads reward the oldest libraries, not the best. Old projects, CI runs and dependent packages keep installing them, so the count measures inertia more than fresh choices.

AI assistants amplify this. `next-intl`, `i18next` and `vue-i18n` are all over their training code, so they suggest them by default, without comparing. Each suggestion adds downloads, which feeds the next one. Compare on the benchmark, not the download count.

## Measuring Next.js 16 App Router Performance

We benchmarked a standard App Router application with 10 routes and 10 locales:

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

> Tested in real browsers with production gzip compression. Details in the [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md).

- [Next.js benchmark report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)

### Core Library Footprint

Client footprint before adding any content:

| Library                | Gzipped    | Minified    |
| ---------------------- | ---------- | ----------- |
| `next-intl@4.9.1`      | 12.8 KB    | 51.0 KB     |
| `next-intlayer@8.7.12` | **4.3 KB** | **13.3 KB** |

### Page Weight and Leakage

| Setup                 | Page JS avg (gz) | Locale leak | Other-page leak | Avg component (gz) |
| --------------------- | ---------------- | ----------- | --------------- | ------------------ |
| Base (no i18n)        | 150.8 KB         | 0.0%        | 0.0%            | 0.7 KB             |
| `next-intl` (static)  | 163.5 KB         | 4.2%        | **89.8%**       | 20.5 KB            |
| `next-intl` (dynamic) | 163.4 KB         | 9.7%        | **89.9%**       | 20.5 KB            |
| `next-intlayer`       | **152.1 KB**     | **0.0%**    | **0.0%**        | **7.2 KB**         |

### Why Other-Page Leakage Happens

Standard `next-intl` setups load all messages in the root layout:

```tsx fileName="app/[locale]/layout.tsx"
export default async function RootLayout({ children, params }) {
  const messages = await getMessages();

  return (
    <html>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
```

Since `messages` goes to the client provider at the root, every page receives the full dictionary. Visiting `/login` also downloads the FAQ, docs and dashboard copy.

You can avoid this by splitting the JSON into namespaces and loading them per route. But keeping that route-to-namespace map by hand is tedious and leads to missing keys in production.

The graph below estimates the payload for a theoretical app of 1 to 10 pages in 1 to 10 locales, with about 30 KB of text per page. Loading messages dynamically per locale removes one axis, splitting them per route removes the other, and only the combination keeps the payload flat.

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

Intlayer uses static analysis: the [Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md) bundles only the copy the route references, so other-page leakage is **0.0%**.

- [Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compiler.md)

## Why next-intl Cannot Be Tree-Shaken

The API relies on string keys resolved at runtime:

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="next-intl" value="next-intl">

```tsx fileName="UserProfile.tsx"
"use client";

import { useTranslations } from "next-intl";

export function UserProfile() {
  const t = useTranslations("UserProfile");

  return <h2>{t("heading")}</h2>;
}
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```tsx fileName="UserProfile.tsx"
"use client";

import { useIntlayer } from "next-intlayer";

export function UserProfile() {
  const { heading } = useIntlayer("user-profile");

  return <h2>{heading}</h2>;
}
```

  </Tab>
</Tabs>

Turbopack and Webpack cannot know which keys `UserProfile` calls at runtime, so **the whole namespace goes into the client chunk**. With Intlayer's destructured properties, the compiler tracks references and strips unused fields. See [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md) for details.

- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/bundle_optimization.md)

## Developer Experience

### Disconnected JSON vs. Co-Location

With `next-intl`, copy lives in JSON files in a separate `messages/` folder. Intlayer puts content declarations next to components:

<Tabs defaultTab="intlayer" group="techno">
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "authModal": {
    "title": "Sign in to your account",
    "submitButton": "Continue"
  }
}
```

```json fileName="messages/fr.json"
{
  "authModal": {
    "title": "Connectez-vous à votre compte",
    "submitButton": "Continuer"
  }
}
```

```tsx fileName="AuthModal.tsx"
import { useTranslations } from "next-intl";

export const AuthModal = () => {
  const t = useTranslations("authModal");
  return (
    <form>
      <h2>{t("title")}</h2>
      <button type="submit">{t("submitButton")}</button>
    </form>
  );
};
```

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="AuthModal.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "auth-modal",
  content: {
    title: t({
      en: "Sign in to your account",
      fr: "Connectez-vous à votre compte",
    }),
    submitButton: t({
      en: "Continue",
      fr: "Continuer",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="AuthModal.tsx"
import { useIntlayer } from "next-intlayer";

export const AuthModal = () => {
  const { title, submitButton } = useIntlayer("auth-modal");
  return (
    <form>
      <h2>{title}</h2>
      <button type="submit">{submitButton}</button>
    </form>
  );
};
```

  </Tab>
</Tabs>

Refactor or delete `AuthModal.tsx`, and its translations go with it.

### Autocomplete vs. Strict Type Constraints

Augmenting `IntlMessages` in `next-intl` gives editor autocomplete based on your primary language file:

```ts fileName="global.d.ts"
import en from "./messages/en.json";

type Messages = typeof en;

declare global {
  interface IntlMessages extends Messages {}
}
```

But it only checks that locale. Delete a key from `fr.json` and TypeScript says nothing: CI stays green while French users get fallbacks or missing text.

Intlayer infers types from all content declarations. Enabling [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md) turns a missing translation in any locale into a compile error.

- [`strictMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)

### Tooling & AI Agent Workflows

| Feature                        | `next-intl` | Intlayer                                                                                                         |
| ------------------------------ | ----------- | ---------------------------------------------------------------------------------------------------------------- |
| **VS Code Extension**          | ❌ None     | ✅ [First-party extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)   |
| **Language Server (LSP)**      | ❌ None     | ✅ [Integrated LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md)                        |
| **MCP Server (for AI Agents)** | ❌ None     | ✅ [Built-in MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)            |
| **Agent Skills**               | ❌ None     | ✅ [Ready-to-use skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/agent_skills.md)          |
| **Visual In-Context CMS**      | ❌ None     | ✅ [Free & Open Source](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) |

With the LSP and MCP server, AI code assistants can inspect your content, complete strings across languages and update dictionaries.

## The Crowdin Partnership and Tooling

`next-intl` is an official Crowdin partner. Sponsorships keep open source healthy, but they shape roadmaps: `next-intl` is designed as a client for external TMS platforms, so a free, local AI translation command is unlikely to be a priority.

Intlayer has built-in tools:

**Local AI auto-fill (`intlayer fill`):**

Detects and translates missing keys with your own OpenAI, Anthropic, Mistral or Gemini API key.

**Self-hostable visual CMS:**

Use [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) so non-technical contributors can edit visually and commit back to Git.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

**Permissive open-source license:**

The entire stack is MIT (Studio: Apache 2.0 + Commons Clause).

## Where next-intl Still Fits

<AccordionGroup>
<Accordion header="Complex ICU MessageFormat requirements">

If you rely on intricate plurals, select ordinals and nested formatters, `next-intl`'s ICU implementation is mature and reliable.

</Accordion>
<Accordion header="Established Crowdin workflows">

If your team already uses Crowdin pipelines, `next-intl` fits right in.

</Accordion>
<Accordion header="Existing stable apps">

If your codebase runs well and bundle sizes meet your targets, you may not need to migrate.

</Accordion>
</AccordionGroup>

## How to Improve My Existing next-intl Setup?

Intlayer has a drop-in compatibility package with the same signatures as `next-intl` (`useTranslations`, `getTranslations`, routing helpers). You get the compiler optimizations without rewriting pages or components.

Setup takes a single command:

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

The interactive CLI:

1. Installs the `@intlayer/next-intl` compatibility package.
2. Configures bundler aliases so your `next-intl` and `next-intl/server` imports resolve to Intlayer. Keep `next-intl` in `package.json`: it is a peer dependency of the adapter.
3. Sets up IDE diagnostics (LSP), build-time tree-shaking (no cross-route translation leakage) and local AI translation, without a large refactor.

Step-by-step guides:

- **Drop-in Compatibility:** Keep your existing code using the [`next-intl` compatibility layer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/compat/next-intl.md).
- **Automated Migration:** Convert legacy JSON files into structured dictionaries with the [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/migration_from_next-intl_to_intlayer.md).
- **Hybrid Setup:** Keep `next-intl` for runtime rendering while [using Intlayer alongside next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/intlayer_with_next-intl.md) for local AI translation.

Check your live Next.js app's payload and leakage with the free [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner):

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Further Reading

- [Next.js i18n Benchmark: Complete Performance Analysis](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/benchmark/nextjs.md)
- [next-i18next vs next-intl vs Intlayer: Full Comparison](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/next-i18next_vs_next-intl_vs_intlayer.md)
- [Is i18next Outdated in 2027?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/is_i18next_outdated.md)
- [The Case for Compiler-Driven Internationalization](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/compiler_vs_declarative_i18n.md)
