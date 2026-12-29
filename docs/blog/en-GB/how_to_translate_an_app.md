---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 9
title: "How to Translate Your App: 5 Solutions Compared (2027)"
description: "How to translate an app into multiple languages: i18n library, compiler, coding agent, website widget or translation platform. Pros, limits and steps for each."
keywords:
  - how to translate my app
  - translate my app
  - translate app into multiple languages
  - make my app multilingual
  - translate website
  - app translation
  - AI translation
  - React
  - Next.js
  - Vue
  - Intlayer
  - Internationalisation
slugs:
  - blog
  - how-to-translate-an-app
author: aymericzip
---

# How to translate your app into multiple languages

To translate an app, move its text out of the code, translate that text into each language, then show the right version to each user. For a web app you maintain, use an i18n library and let AI write the first translations. If you can't change the code, use a translation widget.

With Intlayer, the open-source library I build, an existing JavaScript app takes four commands:

```bash
npx intlayer init     # detect the framework and install the packages
npx intlayer extract  # move hardcoded text into content files
npx intlayer fill     # translate what is missing with AI
npx intlayer test     # list the translations still missing
```

If your app already uses `next-intl`, `i18next` or another i18n library, you can [keep it and add Intlayer on top](#add-intlayer-on-top-of-your-current-i18n-library).

<TOC/>

## Which solution fits your app?

| Solution                | Examples                                                           | Good for                             | Main limit                                            |
| :---------------------- | :----------------------------------------------------------------- | :----------------------------------- | :---------------------------------------------------- |
| i18n library            | `i18next`, `next-intl`, `react-intl`, `vue-i18n`, Lingui, Intlayer | Apps you maintain                    | Text must leave the components                        |
| Compiler or extractor   | Intlayer, Lingo.dev, `i18next-cli`                                 | Existing apps full of hardcoded text | Detection is heuristic, so review the result          |
| Coding agent            | Claude Code, Cursor, Codex                                         | Doing the setup for you              | Can miss strings without a check to run               |
| Website widget or proxy | Weglot, Localize                                                   | Sites whose code you can't change    | Subscription, and translations live outside your repo |
| Translation platform    | Crowdin, Lokalise, Phrase, Tolgee, Intlayer Studio                 | Teams with translators               | Still needs an i18n library in the app                |

You can combine them. A common setup is an i18n library, AI for the first draft and a person who reviews the important pages.

Native mobile apps have their own formats: String Catalogs in Xcode, `strings.xml` on Android and ARB files in Flutter. For React Native, follow the [React Native and Expo guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_react_native+expo.md).

## Should you build your own i18n solution?

I recommend using an existing one. A JSON file per language and a `t()` function take an afternoon, and it is a fun way to learn how i18n works. In production you then have to maintain everything that comes after it:

- locale detection, cookies and redirects
- localised URLs, `hreflang` and sitemaps
- plurals, dates, numbers and right-to-left languages
- server rendering without hydration errors
- loading only the current language, so pages stay light
- finding missing translations before your users do

Maintainers of i18n libraries spend years on these cases. When another user reports a bug or a slow page, you get the fix with the next update. Intlayer alone has about 9,000 commits (8,980 in December 2026), and its [test and release figures](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/is_intlayer_stable.md) are public. `i18next` has been maintained since 2011. Whichever library you choose, you start from that work instead of redoing it.

## 1. Use an i18n library

An i18n library stores each text once per language and renders the one that matches the user. It also handles plurals, dates and, depending on the library, localised URLs such as `/fr/about`.

With most libraries, you replace each text with a key and keep one JSON file per language. With Intlayer, the translations sit in a file next to the component:

```tsx fileName="src/Hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({
      "en-GB": "Welcome back",
      en: "Welcome back",
      fr: "Bon retour",
      es: "Te damos la bienvenida de nuevo",
    }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

To choose a library for your framework:

- [How to pick a React i18n library](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_react_i18n_library.md)
- [How to pick a Vue i18n library](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_vue_i18n_library.md)
- [How to pick a Svelte i18n library](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_svelte_i18n_library.md)
- [How to pick a Solid i18n library](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/how_to_pick_solid_i18n_library.md)
- [Angular i18n libraries compared](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/ngx-translate_vs_angular-i18n_vs_transloco_vs_intlayer.md)

## 2. Extract the text automatically

In an existing app, finding every hardcoded text takes longer than translating it. Two kinds of tools do that work:

- Extractors rewrite your code once. `i18next-cli instrument` wraps text in `t()` calls, and `intlayer extract` moves it to content files.
- Compilers run at build time, so you keep writing plain text in your components. The [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) and Lingo.dev work this way.

Both guess which strings are visible to users. Review the diff, and expect to handle text that only exists at runtime, such as API errors, yourself.

- [Make an existing Next.js app multilingual](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/transform_existing_nextjs_app_using_compiler.md)
- [Make an existing Vite and React app multilingual](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/transform_existing_vite_react_app_using_compiler.md)
- [Compiler vs declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/compiler_vs_declarative_i18n.md)

## 3. Ask a coding agent

"Translate my app" is a vague prompt. Name the languages, the words to keep and the check that proves the work is finished:

```md
Translate this app into French, Spanish and German.

1. Run `npx intlayer init`, then add the three locales to `intlayer.config.ts`.
2. Run `npx intlayer extract -f <files>` on the components that contain
   hardcoded text, and review the diff.
3. Translate the content files. Do not translate the product name.
4. Run `npx intlayer test` and continue until no translation is missing.
5. Build the app and open one page per language.
```

If the agent translates the files itself, you don't need an API key for `intlayer fill`. The [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md) and the [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) give it the current documentation.

- [Which i18n library should AI agents recommend?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/best_i18n_library_for_ai_agents.md)

## 4. Add a translation widget

A widget or proxy translates the rendered page, so the code barely changes. It suits a marketing site on a website builder, or a site nobody can redeploy.

Check three things before you subscribe: how the price grows with words and languages, whether each language gets its own URL that search engines can index, and what happens to your translations if you cancel. Pages behind a login also need a look at which data the service reads.

## 5. Work with translators on a platform

A translation management system (TMS) gives translators an interface, a review step and a history. It syncs with the translation files of your app and does not display them, so you still need solution 1.

It is worth it once several people edit the text. For a solo project, translation files in Git are enough.

- [What is a translation management system?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/translation_management_system.md)
- [Localisation tools for JavaScript apps](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/software_localization_tools.md)

## Add Intlayer on top of your current i18n library

You don't have to choose between your current i18n library and Intlayer. There are two ways to use both.

![Intlayer working with existing i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/interop.svg?raw=true)

**Keep the library and use Intlayer to translate.** Point Intlayer at your message files with a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md). `intlayer fill` completes your JSON or PO files, `intlayer test` finds the gaps, and your app still runs on the original library.

**Keep the code and replace the engine.** A [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) exposes the API of your library and serves the content from Intlayer. Your `useTranslations()` or `t()` calls and your message files stay, and you can move to `useIntlayer` one component at a time.

`npx intlayer init` detects the library, installs the matching adapter and writes the config. For the first option, follow the "without an adapter" guide of your library instead.

| Your library    | Without an adapter                                                                                       | Compat adapter                                                                                      |
| :-------------- | :------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `next-intl`     | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_next-intl.md)     | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md)     |
| `next-i18next`  | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_next-i18next.md)  | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-i18next.md)  |
| `react-i18next` | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_react-i18next.md) | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-i18next.md) |
| `i18next`       | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_i18next.md)       | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/i18next.md)       |
| `react-intl`    | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_react-intl.md)    | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/react-intl.md)    |
| `vue-i18n`      | [Guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/intlayer_with_vue-i18n.md)      | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/vue-i18n.md)      |
| `@nuxtjs/i18n`  |                                                                                                          | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/nuxtjs-i18n.md)   |
| Lingui          |                                                                                                          | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/lingui.md)        |
| `svelte-i18n`   |                                                                                                          | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/svelte-i18n.md)   |
| `ngx-translate` |                                                                                                          | [Adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/ngx-translate.md) |

Paraglide has no adapter, but there is a [migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/migrate_from_paraglide_to_intlayer.md). Widgets such as Weglot keep translations on their own service, so an adapter cannot read them.

## Translate an existing app step by step

<Steps>
<Step number={1} title="Set up the project">

Run this at the root of your project:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Then list your languages and your AI provider:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "anthropic",
    apiKey: process.env.ANTHROPIC_API_KEY,
    applicationContext: "Invoicing app for freelancers. Friendly tone.",
  },
};

export default config;
```

`applicationContext` tells the model what your app does, which helps with short labels such as "Save" or "Home".

</Step>
<Step number={2} title="Extract the text">

```bash
npx intlayer extract
```

Pick the components to convert. Start with one page and check that it still renders before doing the rest.

</Step>
<Step number={3} title="Translate">

```bash
npx intlayer fill
```

![The npx intlayer fill command translating a title into English, French and Spanish](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

The command translates the missing content and keeps existing translations. You pay your AI provider for the tokens, or run a local model with Ollama.

</Step>
<Step number={4} title="Check the result">

```bash
npx intlayer test
```

Ask a native speaker to read the pages that matter most: home, pricing, checkout and legal. Look for buttons that overflow too, since German or French text is often longer than English.

</Step>
<Step number={5} title="Let users and search engines find each language">

Add a language switcher, give each language its own URL and declare `hreflang` links. The guide for your framework covers the code.

- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [Vite and React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack.md)
- [Vite and Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_svelte_kit.md)
- [Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_angular_21.md)
- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_astro.md)
- [hreflang guide](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/hreflang_guide_multilingual_seo.md)

</Step>
</Steps>

## Frequently asked questions

<FAQ>

<Question title="How can I translate my app for free?">

Use an open-source i18n library and write the translations yourself, or have them written by a coding agent you already pay for or a local model. Intlayer's library and CLI are free under Apache 2.0, and `intlayer fill` works with Ollama, so you can translate without paying for an API.

</Question>
<Question title="Can I translate my app without rewriting the code?">

Yes. A compiler extracts the text at build time while you keep plain text in your components. A widget goes further and leaves the code almost untouched, but your translations then depend on an external service.

</Question>
<Question title="Can ChatGPT or Claude translate my app?">

Yes, both can translate your translation files. Give the model the purpose of the app and a list of words to keep, then run a check such as `intlayer test`, because models can skip strings in large files.

</Question>
<Question title="Should I build my own translation system or use a library?">

Use a library for anything you ship. A lookup function is quick to write, but locale URLs, cookies, plurals, server rendering and SEO are where the issues appear, and existing libraries already handle them.

</Question>
<Question title="Can I use Intlayer with next-intl or i18next?">

Yes. Intlayer can complete your existing message files while your library keeps rendering them, or replace the engine behind the same API with a compat adapter. Your translation calls stay the same in both cases.

</Question>
<Question title="Which languages should I translate my app into first?">

Look at the countries and browser languages in your analytics, and start with the one or two that already bring users. Adding a language later takes one line in the config and a new run of `intlayer fill`.

</Question>

</FAQ>
