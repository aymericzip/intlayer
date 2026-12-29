---
createdAt: 2025-01-16
updatedAt: 2026-12-29
priority: 9
title: "i18n Meaning: What Is Internationalisation? (vs l10n)"
description: "i18n stands for internationalisation: i, 18 letters, n. What it covers, how it differs from l10n, g11n and t9n, with code examples and common pitfalls."
keywords:
  - i18n meaning
  - What does i18n stand for
  - what is i18n
  - i18n
  - i18n vs l10n
  - l10n
  - Internationalisation
  - Localisation
  - Blog
  - Web Development
  - multilingual
  - JavaScript
slugs:
  - blog
  - what-is-internationalization
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us
---

# i18n meaning: what internationalisation is and how it differs from l10n

**i18n** is short for internationalisation: the first letter i, the last letter n, and the 18 letters in between. It means building software so it can be adapted to any language and region (text, dates, numbers, currencies, text direction) without changing its code.

<iframe title="All About i18n: The Complete Guide to Web Internationalisation" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Table of Contents

<TOC/>

## What does i18n mean?

"i18n" is a numeronym: a word shortened to its first letter, the number of letters removed, and its last letter. Developers use it because the full word is long to type. Other common ones are l10n (localisation) and a11y (accessibility).

In practice, an internationalised app keeps its text and formats out of the code. Instead of a hardcoded label:

```jsx
<button>Submit</button>
```

the component reads a key, and the app loads the right dictionary for the user's language:

```jsx
<button>{t("submit_button")}</button>
```

To add Japanese, you add a Japanese dictionary and leave the component as it is.

## i18n vs l10n, g11n and t9n

| Term | Stands for           | What it covers                                                                                         | Example                                                               |
| :--- | :------------------- | :----------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| i18n | internationalisation | Making the code ready for any locale: extracted strings, locale-aware formatting, right-to-left layout | Replacing `<button>Submit</button>` with `t("submit_button")`         |
| l10n | localisation         | Adapting the product to one locale: translated text, local formats, images, legal content              | Shipping the French version with "Envoyer" and day/month/year dates   |
| g11n | globalisation        | The overall strategy of selling in several markets, which combines i18n and l10n                       | Deciding to launch in Germany and Japan, then doing the work for both |
| t9n  | translation          | Converting text from one language to another. It is one part of l10n                                   | Translating "Submit" to "Envoyer"                                     |

i18n is done once, mostly by developers. l10n is repeated for every new locale, often by translators. Think of i18n as building a car whose steering wheel can sit on either side, and l10n as moving the wheel to the right to sell the car in the UK.

## What i18n looks like in code

A minimal version, with no library:

```js
const messages = {
  en: { greeting: "Hello, {name}!" },
  fr: { greeting: "Bonjour, {name} !" },
};

const t = (locale, key, params = {}) =>
  messages[locale][key].replace(/\{(\w+)\}/g, (_, name) => params[name]);

t("fr", "greeting", { name: "Ada" }); // "Bonjour, Ada !"

new Intl.DateTimeFormat("fr-FR").format(new Date(2026, 11, 25)); // "25/12/2026"
new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(
  1000.5
); // "1.000,50 €"
```

Real apps need more than this: plurals, lazy loading per page and per locale, typed keys, locale routing. That is what i18n libraries handle. To pick one for your stack:

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md)
- [Vue and Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_vue_i18n_library.md)
- [Svelte and SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_solid_i18n_library.md)
- [Next.js: next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [Angular: ngx-translate vs Angular i18n vs Transloco vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)
- [How to translate your app into multiple languages](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_translate_an_app.md)

## What should be internationalised?

1. Text: headings, body copy, buttons, placeholders.
2. Error messages: "Invalid email address" becomes "Adresse e-mail non valide" in French.
3. Emails and notifications: password resets, order confirmations, push messages.
4. Accessibility labels: `alt` text and `aria-label` values, so screen readers speak the user's language.
5. Numbers: "1,000.50" in the US, "1.000,50" in Germany.
6. Currencies: the symbol, its position and the separators change ("$1,000.50" vs "1.000,50 €"). Converting the amount itself is a pricing decision that sits outside i18n.
7. Units: 68°F for US users, 20°C for most others.
8. Text direction: Arabic and Hebrew are read right to left, so the layout has to mirror.
9. Dates and times: "12/25/2026, 3:00 PM" in the US, "25/12/2026 15:00" in France.
10. Time zones: a webinar at 3:00 PM EST is 8:00 PM GMT for a viewer in London.

## Why i18n matters

People who do not read English can only use your product if it speaks their language, and dates, prices and units in their own format are easier to read correctly. Search engines can also rank each language version in its own market, provided the URLs, `hreflang` tags and `<html lang>` are set correctly. See [SEO and i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md) and the [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md).

- [SEO and i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md)
- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

## Common i18n challenges

![i18n pain illustration](https://github.com/aymericzip/intlayer/blob/main/docs/assets/pain_i18n.svg)

- Maintenance: every content change has to reach every language, or versions drift apart.
- String concatenation: `"Hello, " + username + "!"` breaks in languages with a different word order. Use placeholders such as `Hello, {username}!`.
- Plurals: English has two forms, Arabic has six, Japanese has one. Use ICU MessageFormat or your library's plural API. See [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/icu_message_format.md).
- Text length: German strings often run longer than English ones, so fixed-width buttons overflow.
- Encoding: use UTF-8 everywhere, or non-Latin scripts turn into garbled text.
- Language switching: users expect to change language without reloading the app or signing in again.
- Right-to-left support: adding RTL late means reworking the layout.
- Cultural meaning: icons, colours and gestures do not mean the same thing everywhere.

- [ICU message format](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/icu_message_format.md)

## Best practices

- Plan i18n from the first commit. Retrofitting means hunting hardcoded strings across the whole codebase.
- Use a library. Plurals, interpolation and formatting are solved problems.
- Keep zero hardcoded text in components. A lint rule can enforce it.
- Use the `Intl` APIs for dates, numbers, currencies and lists instead of formatting by hand. See [date, time and number formatting](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/date_time_number_formatting_locales.md).
- Catch missing translations in CI, before they reach users. See [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md).
- Give translators context: screenshots, a visual editor or a preview environment prevent translations that do not fit the UI.

- [date, time and number formatting](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/date_time_number_formatting_locales.md)
- [detecting missing translations](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/detecting_missing_translations.md)

## Translation files vs a CMS

For a blog or a marketing site, a CMS such as WordPress, Wix or Drupal usually handles multiple languages out of the box. For an application with business logic, content tends to live in translation files inside the codebase, managed by an i18n library.

Translation files have one drawback: a content change needs a code change and a deploy. Moving content to a headless CMS solves that, but brings its own costs:

- Not every CMS supports multiple languages well, so plugins and workarounds pile up.
- Locales are configured twice, once in the CMS and once in the app.
- Content split between the CMS and the code is harder to keep consistent.
- Premium CMS plans and i18n add-ons cost money.

Pick based on who edits the content. If developers do, files in the repo are enough. If a content team does, plan for a CMS or an editor connected to your translation files.

## Frequently Asked Questions

<FAQ>

<Question title="What does i18n stand for?">

Internationalisation. The "18" replaces the 18 letters between the first "i" and the last "n".

</Question>

<Question title="How do you pronounce i18n?">

It is usually read "i-eighteen-n". Some people just say "internationalisation".

</Question>

<Question title="What is the difference between i18n and l10n?">

i18n prepares the code to support any locale. l10n (localisation) adapts the product to one specific locale, by translating text and applying local formats.

</Question>

<Question title="Is i18n the same as translation?">

No. Translation (t9n) is only the text. i18n also covers plurals, dates, numbers, currencies, text direction and the code structure that makes all of that swappable.

</Question>

<Question title="Can i18n be added to an existing app later?">

Yes, but it costs more than starting with it: every hardcoded string has to be found and extracted, and layouts built for one language often need rework for longer text or right-to-left scripts.

</Question>

</FAQ>
