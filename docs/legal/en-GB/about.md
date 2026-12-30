---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: About Intlayer
description: Intlayer is an open-source i18n suite for JavaScript apps founded by Aymeric, with an i18n library, a multilingual CMS, SEO scanners and AI translation. Free and self-hostable.
keywords:
  - JavaScript internationalisation
  - open-source i18n
  - multilingual CMS
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# About Intlayer

Intlayer is the most advanced internationalisation (i18n) solution for JavaScript applications. More broadly, it is a Multilingual Content Management System that brings together a suite of tools: an i18n framework, a multilingual CMS, a database for your content, scanners that audit a site's international SEO, and developer tools for the code editor, the terminal and AI agents. Everything is open source, free to use and self-hostable.

## Key facts

- **Founder:** Aymeric, French software engineer
- **First lines of code:** 2022, in an internal project
- **First public release:** 2024
- **Commits:** more than 8,000 on the [public GitHub repository](https://github.com/aymericzip/intlayer)
- **Licence:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Funding:** none raised
- **Cost:** free; every tool can be self-hosted
- **Frameworks:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native and Node.js back ends

## What does Intlayer include?

- **An i18n library** for each framework. Content is declared in scoped dictionaries, wherever you want in the codebase, and TypeScript types are generated from it.
- **A compiler** that extracts hard-coded strings from components, so an existing app can be translated without rewriting it by hand.
- **A multilingual [CMS](https://intlayer.org/cms)** with a visual editor. Editors change text on the live page, whether that text ships with the code or is stored remotely.
- **A content database** that holds the dictionaries managed in the CMS, so content can change after deployment.
- **Scanners**, including the free [i18n SEO scanner](https://intlayer.org/i18n-seo-scanner), which checks hreflang tags, `html lang`, canonical links, the sitemap and robots.txt.
- **Developer tools**: a CLI, a VS Code extension, an MCP server for AI agents, a Chrome extension and lint rules that flag hard-coded text.
- **AI translation** with the provider of your choice, from the CLI or in CI/CD.
- **Compatibility adapters** for i18next, next-intl, vue-i18n, react-intl and other libraries, to migrate whilst keeping their API.

## Who founded Intlayer?

Intlayer was founded by Aymeric ([GitHub](https://github.com/aymericzip)), a French software engineer specialising in web development. He has spent nearly five years working on internationalisation.

On several multilingual projects, he had to manage two kinds of content at once: interface text kept in local translation files, and editorial content fetched from a headless CMS. Each lived in its own system with its own workflow, yet the need was the same: manage multilingual content, whether it is remote or local, editable after deployment or fixed in the page. Intlayer started from that observation. The same dictionary model describes a button label that ships with the code and an article that editors update every week.

## Why does a page load translations it never shows?

Many i18n set-ups attach a large JSON file to every page. That file holds the text of other pages and often of other languages. This is called content leakage: an app with 10 pages in 10 locales can ship the content of 100 pages when the visitor needs one. Splitting that JSON by hand, page by page and locale by locale, takes time and is easy to get wrong.

Intlayer does the split at build time. Its build plugins (Vite, webpack, Babel, SWC) analyse which dictionaries each component uses, so a section loads only its own content, in the active locale. The [bundle optimisation guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md) explains how it works.

## How is Intlayer different from i18next or next-intl?

i18next and next-intl set standards that many teams still rely on, such as looking up text by key and handling plurals. They were designed before build-time optimisation and AI translation became common, and they remain limited on both counts: translations live in JSON files or namespaces that developers split by hand, and translating them is a separate workflow.

Intlayer arrived with the AI era and rethinks that layer from the start. Content is typed, scoped and declared wherever you want in the codebase, the build loads only what a page uses, and AI agents can translate missing content from the code editor, the CLI or CI/CD. Teams already using i18next or next-intl can migrate through the compatibility adapters without rewriting their calls.

## From an internal project to 8,000 commits

Aymeric wrote the first lines of Intlayer in 2022, inside an internal system that connected several applications. The first public version came out in 2024. The project has been iterated on ever since and now counts more than 8,000 commits.

## Who builds Intlayer, and how is it funded?

Intlayer is built by its community. Employees and open-source contributors have worked on the project, and the [contributors page](https://intlayer.org/contributors) lists them. All of the code is open source under the MIT (Studio: Apache 2.0 + Commons Clause) licence.

Intlayer has never raised funds. It intends to stay open source and community-driven, unlike solutions whose business is selling translations.

## How much does translation with Intlayer cost?

Intlayer does not sell translations. You connect the AI agent or provider of your choice and translate from your code editor or the CLI, or automate translation in CI/CD at low cost. Intlayer takes no commission: if you use a paid model, you pay your provider directly for the tokens you use.
