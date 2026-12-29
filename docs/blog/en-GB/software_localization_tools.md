---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "Software Localisation Tools for JavaScript Apps (2027)"
description: "The localisation tools a JavaScript app needs: i18n library, string extraction, AI or machine translation, TMS or CMS, CI checks and SEO audits."
keywords:
  - localisation software
  - localisation tools
  - software localisation tools
  - localisation platform
  - app localisation
  - i18n tools
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Software localisation tools: the stack for a JavaScript app

"Localisation software" covers very different things: a React library, a command that extracts strings, a translation platform, a machine translation API, a CI check. Lists of localisation tools usually mix them, which makes them hard to compare.

This guide splits the job into six layers, names the common tools for each, and shows three stacks that work for a JavaScript app. It does not cover native mobile, games or documents, where the tooling is different.

## Table of Contents

<TOC/>

## The six layers

| Layer               | Job                                                 | Common tools                                                                 |
| :------------------ | :-------------------------------------------------- | :--------------------------------------------------------------------------- |
| 1. i18n library     | Render the right text, plurals, dates and numbers   | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer     |
| 2. Extraction       | Move hard-coded strings out of components           | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`      |
| 3. Translation      | Produce the other locales                           | Translators, DeepL, Google Translate, LLMs (OpenAI, Anthropic, Mistral)      |
| 4. Management       | Let people edit and review translations             | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, visual editor |
| 5. Quality checks   | Catch missing or broken translations before release | Type checks, missing-key tests, pseudo-locales, ICU validation               |
| 6. Delivery and SEO | Serve the right locale to users and crawlers        | Locale routing, `hreflang`, localised sitemaps, bundle audits                |

Layer 4 gets the most attention, since it is the one with sales teams behind it. In my experience, production bugs come from layers 1, 5 and 6.

## 1. The i18n library

The library decides where content lives and how much of it reaches the browser. In the [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md), most libraries shipped the content of every other page (about 90% of the translated content in the bundle) until namespaces were split by hand. Pick it on that, not on downloads. The [React guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md) walks through the choice.

- [TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)
- [React guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md)

## 2. Extraction

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Extractors work at three levels. Key extractors (`formatjs extract`, `i18next-cli extract`) collect the keys you already wrapped in a function and write them to a catalogue. Message extractors (`lingui extract`) use the source text as the key, so you wrap text in a macro instead of inventing a key. Code rewriters find hard-coded text on their own: `i18next-cli localize` wraps it in `t()` and connects the project to Locize, and the Intlayer compiler moves it to content files next to each component, in your repo.

- [Intlayer compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)

## 3. Translation

Three sources, often mixed:

- Human translators, in-house or through an agency, are the best fit for marketing copy and legal text, and the slowest and most expensive option.
- Machine translation (DeepL, Google Translate) is fast and cheap, but it works sentence by sentence and knows nothing about your product.
- Large language models accept context: the component, the tone, the terms to keep. That is why many teams now start UI translation with an LLM draft.

Where the model call happens matters for the bill. Inside a TMS, AI translation is billed on the platform's terms. From your own CLI, you pay the model provider directly.

## 4. Management

This is the layer people mean by "localisation platform". Two models:

- A TMS holds a copy of every string and syncs it with the repo. Right when translators or agencies do most of the work. See [what a translation management system does](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/translation_management_system.md).
- The repo stays the source of truth, with a visual editor or a CMS on top for people who do not write code. Right when developers and AI do most of the work.

- [what a translation management system does](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/translation_management_system.md)

## 5. Quality checks

Translation bugs reach production because nobody checks them. Four checks catch most of them:

- Types on keys, so `t("checkout.totl")` fails the build.
- A missing-translation test in CI, so a locale cannot ship half translated.
- Placeholder and plural validation, so `{count}` is not translated into `{compte}`.
- A pseudo-locale, to spot hard-coded strings and layouts that break with longer text.

- [Detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md)
- [Testing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18n_testing_strategies.md)

## 6. Delivery and SEO

A translated page that search engines cannot find, or that ships nine other languages in its JavaScript, is half done. Check the locale in the URL, `<html lang>`, `hreflang` alternates that link back to each other, a localised sitemap, and how much content of other locales ends up in the bundle. The [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner) runs these checks on any public URL, and `npx intlayer scan` runs them from CI.

- [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner)
- [scan command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/scan.md)
- [Hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

## Three stacks that work

<Tabs defaultTab="classic">
  <Tab label="TMS-centred" value="classic">

For a product with translators or agencies, and several platforms.

- Library: `react-i18next`, `next-intl` or `vue-i18n`
- Extraction: the library's own extractor
- Translation: translators in the TMS, machine translation as a draft
- Management: Crowdin, Lokalise or Phrase, synced through their GitHub integration
- Checks: a missing-key script in CI

This stack is proven and well documented. You pay per word or per seat, and the repo and the platform can drift apart between syncs.

  </Tab>
  <Tab label="Repo-centred" value="repo">

For a JavaScript app where developers own the copy and AI writes the first draft.

- Library and extraction: Intlayer, with the compiler or `.content.ts` files
- Translation: `intlayer fill` with your own AI key or a local model
- Management: pull requests, plus the visual editor or the self-hosted CMS
- Checks: generated types, `intlayer test` and `intlayer scan` in CI

You get one source of truth and no per-word bill, but the stack is limited to JavaScript frameworks and has no translation memory.

  </Tab>
  <Tab label="Hybrid" value="hybrid">

For a team with an existing library and a TMS used by marketing.

- Library: keep your current one, through an Intlayer compat adapter or the JSON sync plugin
- Translation: `intlayer fill` for the app, the TMS for marketing pages
- Management: the TMS for translators, the visual editor for developers
- Checks: `intlayer test` in CI

It cuts the per-word bill on app strings without a rewrite.

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)
- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)

  </Tab>

</Tabs>

## Frequently Asked Questions

<FAQ>

<Question title="What is localisation software?">

Software that adapts a product to other languages and regions. For an app, that means an i18n library in the code, plus tools to extract, translate, review, test and deliver the text. A translation management system is one of these tools, not the whole stack.

</Question>

<Question title="Is there free localisation software?">

Yes. The i18n libraries are open source. For translation management, Weblate and Intlayer are free to self-host, and Intlayer's CLI translates with your own AI key. Hosted TMS usually offer a small free plan.

</Question>

<Question title="Can AI replace localisation tools?">

AI replaces most of the translation step, not the rest. You still need a library to render the text, checks to catch what the model missed, and a way for people to review and correct it.

</Question>

</FAQ>

## Going further

- [What is a translation management system](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/translation_management_system.md)
- [How to translate your app into multiple languages](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_translate_an_app.md)
- [Crowdin alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/crowdin.md)
- [Lokalise alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/Lokalise.md)
- [Phrase alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/phrase.md)
- [i18n library benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)
