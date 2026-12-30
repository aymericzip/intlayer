---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "What Is a Translation Management System (TMS)? 2027 Guide"
description: "What a translation management system does, how TMS pricing works, which TMS are open source, and when an AI-first dev team can do without one."
keywords:
  - translation management system
  - TMS
  - what is a TMS
  - open source translation management system
  - translation management software
  - free translation management system
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# What is a translation management system, and do you still need one?

A translation management system (TMS) is software that stores the text of a product in every language, sends it to translators or machine translation, and delivers the translated files back to the product. It sits between the code, where strings are used, and the people who translate them.

For twenty years that middle layer was necessary: translators could not work in a Git repository, and translation was slow and expensive enough to need a workflow. Large language models have since made translation fast and cheap, which removes much of the reason for that workflow. Below: what a TMS does today, how it is priced, which ones are open source, and when a development team can skip it.

## Table of Contents

<TOC/>

## What a TMS does

Most TMS cover the same jobs:

- Sync with the code: a CLI or a Git integration pushes source strings to the platform and pulls translations back as files or pull requests.
- An editor for translators: one string at a time, with the source, comments, screenshots or a live preview of the page.
- Translation memory and glossary: sentences already translated are reused, and agreed terms are enforced.
- Machine and AI translation: a first draft from DeepL, Google, or a large language model.
- Workflow: assign languages, review, approve, track progress per locale.
- Quality checks: missing placeholders, length limits, inconsistent terms.
- Delivery: files in the repo, or over-the-air updates through a CDN for mobile apps.

## How TMS pricing works

Three meters, often combined:

| Meter           | What counts                                                        | Example                                                     |
| :-------------- | :----------------------------------------------------------------- | :---------------------------------------------------------- |
| Hosted words    | Source words multiplied by target languages, while they are stored | Crowdin: 500 words in 10 languages use 5,000 hosted words   |
| Processed words | Every word created or updated, by a person, an import or AI        | Lokalise: an AI pass on changed text counts again           |
| Seats           | People with access, sometimes by role                              | Developer, translator and reviewer seats priced differently |

On top of the platform, some vendors sell human translation by the word. Phrase lists professional translation from US$0.06 per word.

To compare prices, project them on your own growth: hosted words rise with each new locale, processed words with each edit (AI edits included), and seats with the team.

## The TMS landscape

Prices from each vendor's pricing page on 10 December 2026.

| TMS      | Licence                                   | Self-hosting             | Pricing basis                                     |
| :------- | :---------------------------------------- | :----------------------- | :------------------------------------------------ |
| Crowdin  | Proprietary                               | No                       | Hosted words, Pro from $75/month (annual)         |
| Lokalise | Proprietary                               | No                       | Processed words, from $149/month                  |
| Phrase   | Proprietary                               | No                       | Platform plans, plus per-word translation         |
| Locize   | Proprietary, made by the i18next team     | No                       | Words and languages, free plan then from $7/month |
| Tolgee   | Open core: Apache-2.0 plus an EE licence  | Yes                      | Cloud from €59/month (annual), EE licence key     |
| Weblate  | GPL-3.0                                   | Yes                      | Free self-hosted, paid hosting                    |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Yes, with no usage limit | Free self-hosted, cloud plans                     |

Several TMS vendors also fund i18n libraries. i18next's README presents Locize as the official service of its creators. Crowdin has sponsored `next-intl`, Lingui and `vue-i18n`. Paraglide joined General Translation in November 2026. A library funded by a per-word platform has little reason to make translation free inside your repo.

## Open-source TMS

If you need to own the platform, look at these three:

- Weblate is fully open source under the GPL and reads most file formats. It is the closest open-source equivalent to a classic hosted TMS, translation memory included.
- Tolgee is open core. Most of the code is Apache-2.0, but the official binaries include enterprise modules under a separate licence, unlocked by a key.
- Intlayer is MIT (Studio: Apache 2.0 + Commons Clause) end to end: library, CLI, visual editor, CMS backend and dashboard. In self-hosted mode the backend has no seat, word or project limit, and AI runs on your own provider. It only targets JavaScript frameworks, and it has no translation memory.

- [Intlayer self-hosting guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

## Do you still need a TMS?

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

A TMS assumes one central catalogue per locale, edited outside the code by people who do not use Git. When that is true, it is the right tool.

You probably need one if:

- translators or agencies do most of the work, and need translation memory and glossaries;
- the product spans platforms: web, native iOS and Android, backend emails, documents;
- legal or brand review must approve every string before release.

You can probably skip it if:

- developers write the copy and review translations in pull requests;
- an AI model produces the first draft of every locale;
- the app is built with one JavaScript framework.

In that second case, the TMS jobs move into the repo. Content lives next to the component, the CLI fills missing locales with your own AI key, CI fails on a missing translation, and a visual editor or CMS covers the people who do not write code. That is the setup the [Intlayer TMS](https://intlayer.org/tms) is built around.

- [Intlayer TMS](https://intlayer.org/tms)
- [Automating translations in CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/i18n_in_ci_cd_pipelines.md)
- [Per-component vs centralised i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/per-component_vs_centralized_i18n.md)

## Frequently Asked Questions

<FAQ>

<Question title="What is the difference between a TMS and a CAT tool?">

A CAT (computer-assisted translation) tool is the editor a translator works in, with translation memory and term suggestions. A TMS manages the whole flow around it: projects, files, people, deadlines and delivery. Most modern TMS include a CAT editor.

</Question>

<Question title="What is the difference between a TMS and a CMS?">

A CMS manages content: pages, articles, product data, usually in one language first. A TMS manages the translation of content that lives elsewhere. Headless CMS with built-in localisation, such as Intlayer Studio, blur the line for app content.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Question>

<Question title="Is there a free translation management system?">

Weblate and Intlayer are free to self-host with no usage limit. Tolgee's self-hosted version is free for the Apache-2.0 part. Crowdin is free for public open-source projects, and several hosted TMS have a small free plan.

</Question>

<Question title="Which TMS is best for developers?">

It depends on who translates. If translators do, pick the TMS with the best Git integration for your stack and a meter that fits your release pace. If developers and AI do, a library with AI translation in the CLI removes the sync step entirely. The [vendor alternatives](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/crowdin.md) compare the main options.

- [vendor alternatives](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Going further

- [Crowdin alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/crowdin.md)
- [Lokalise alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/Lokalise.md)
- [Phrase alternative](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/l10n_platform_alternative/phrase.md)
- [Software localisation tools for JavaScript apps](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/software_localization_tools.md)
- [What is internationalisation](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/what_is_internationalization.md)
