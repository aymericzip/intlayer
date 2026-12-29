---
createdAt: 2026-01-10
updatedAt: 2026-12-29
priority: 8
title: "Make an Existing Next.js App Multilingual"
description: "Add i18n to an existing Next.js app without rewriting it: extract hardcoded strings automatically, translate them with AI and set up localized routing."
keywords:
  - Next.js i18n
  - Internationalization
  - Translate existing Next.js app
  - Next.js 16
  - Intlayer
  - Multilingual
  - React i18n
  - Compiler
  - AI translation
  - SEO
slugs:
  - blog
  - transform-existing-nextjs-app-into-multilingual-app
applicationTemplate: https://github.com/aymericzip/intlayer-next-no-lolale-path-template
youtubeVideo: https://www.youtube.com/watch?v=e_PPG7PTqGU
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Update to Next.js >= 9.4.0 architecture"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Update Solid useIntlayer API usage to direct property access"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.6
    date: 2026-02-23
    changes: "Initial release"
author: aymericzip
---

# How to make multilingual (i18n) an existing Next.js application afterward (i18n guide 2027)

Adding internationalization (i18n) to a new Next.js project is fairly easy. It gets harder when your production app exists in one language and you need to make it multilingual **afterward**.

With `next-intl` or `next-i18next`, that usually means:

- Hunting down hardcoded strings across hundreds of JSX/TSX files.
- Manually creating nested JSON files and inventing arbitrarily named translation keys (`pages.dashboard.header.title`, etc.).
- Replacing JSX text with cumbersome translation hook calls (`t('...')`).
- Re-architecting your entire `app/` folder into `app/[locale]/...`, breaking existing routes, bookmarks, and search indexing.

With **Intlayer**, you can add i18n to an existing Next.js app in minutes, without rewriting it: automated extraction, AI translation and routing that leaves your folders alone.

> For the step-by-step guide for Next.js 16 App Router, see: [Translate Next.js 16 with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md).

- [Translate Next.js 16 with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)

## Table of Contents

<TOC/>

## The Retrofit Dilemma: Why Making an Existing Next.js App Multilingual Is Hard

Three obstacles come up:

1. **Codebase Disruption**: Extracting strings into JSON by hand touches almost every component file: huge git diffs, merge conflicts and possible regressions.
2. **Routing Lock-in**: Traditional i18n libraries usually force your root layout and pages into a dynamic `[locale]` segment (e.g., `/app/[locale]/page.tsx`). This can break existing middleware, relative paths and third-party integrations.
3. **Translation Grunt Work**: Filling dictionaries in 5, 10 or 20 languages means endless copy-pasting or expensive localization services.

Intlayer addresses them with **compiler-assisted extraction**, **declarative dictionaries** and **flexible routing**.

## Automated Content Extraction (No Manual String Hunting)

Instead of extracting every hardcoded string by hand, you have two options:

### Option A: The CLI Extractor (`npx intlayer extract`)

Run the extractor on your codebase:

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm dlx intlayer extract
```

```bash packageManager="yarn"
yarn dlx intlayer extract
```

```bash packageManager="bun"
bunx intlayer extract
```

It parses your React components, extracts user-facing strings and creates a `.content.ts` file next to each component. Your components stay type-safe, and you write no translation keys.

### Option B: The Intlayer Compiler (Build-Time Extraction)

With the Intlayer Compiler enabled in your configuration, keep writing plain text in your default language. At build time, the compiler extracts it and injects the localized content:

```tsx fileName="src/app/page.tsx"
// Write normal React code. The compiler extracts the text automatically
export default function HomePage() {
  return (
    <section>
      <h1>Welcome to our platform</h1>
      <p>Start exploring our modern features today.</p>
    </section>
  );
}
```

Intlayer builds the dictionary and links the component to it, with no manual refactoring.

Here it generates `src/app/page.content.ts`:

```typescript fileName="src/app/page.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home-page",
  content: {
    welcomeToOurPlatform: t({ en: "Welcome to our platform" }),
    startExploringOurModernFeaturesToday: t({
      en: "Start exploring our modern features today.",
    }),
  },
};

export default content;
```

## AI-Powered Translation with Your Favorite LLM

Intlayer's CLI translates the extracted content with OpenAI, Anthropic, DeepSeek or Mistral, using your own API keys:

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
yarn dlx intlayer fill
```

```bash packageManager="bun"
bunx intlayer fill
```

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH, Locales.GERMAN],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    provider: "openai",
    model: "gpt-5.6-terra",
    apiKey: process.env.OPENAI_API_KEY,
    applicationContext:
      "SaaS dashboard for productivity and team collaboration",
  },
};

export default config;
```

Running `npx intlayer fill` populates your `.content.ts` declarations with translations for your configured locales:

```typescript fileName="src/app/page.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "home-page",
  content: {
    welcomeToOurPlatform: t({
      en: "Welcome to our platform",
      fr: "Bienvenue sur notre plateforme",
      es: "Bienvenido a nuestra plataforma",
      de: "Willkommen auf unserer Plattform",
    }),
    startExploringOurModernFeaturesToday: t({
      en: "Start exploring our modern features today.",
      fr: "Découvrez nos fonctionnalités modernes dès aujourd'hui.",
      es: "Comience a explorar nuestras funciones modernas hoy.",
      de: "Entdecken Sie noch heute unsere modernen Funktionen.",
    }),
  },
};

export default content;
```

Intlayer passes your `applicationContext` to the LLM, so translations keep technical nuance, brand voice and grammatical context better than traditional automated tools.

To check that no translation is missing before shipping:

```bash
npx intlayer test
```

## Add Multilingual Routing Without Breaking Existing URLs

Nobody wants to rewrite routing. Intlayer has several routing strategies:

- **Search Params / Cookie Mode (`search-params`)**: Keep your folder structure (`/app/page.tsx`, `/app/dashboard/page.tsx`) without moving anything to `[locale]`. The language is switched via query parameter (e.g., `?locale=fr`) or saved in cookies.
- **Prefix / Path-based Mode (`prefix-no-default` / `prefix-all`)**: When you want SEO-friendly URLs (`/fr/dashboard`, `/es/dashboard`), Intlayer supports path routing with a Next.js proxy.

Configure the Next.js integration:

```typescript fileName="next.config.ts"
import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {/* Your existing Next.js config */};

export default withIntlayer(nextConfig);
```

Wrap your root layout with `IntlayerProvider`:

```tsx fileName="src/app/layout.tsx"
import type { ReactNode } from "react";
import { IntlayerProvider } from "next-intlayer";
import { getLocale } from "next-intlayer/server";
import { getHTMLTextDir } from "intlayer";

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
      </body>
    </html>
  );
}
```

## Multilingual SEO

Generate localized metadata, OpenGraph tags and canonical `hreflang` headers so your pages are found in each language:

```tsx fileName="src/app/page.tsx"
import type { Metadata } from "next";
import { getLocale } from "next-intlayer/server";
import { getIntlayer } from "intlayer";

export const generateMetadata = async (): Promise<Metadata> => {
  const locale = await getLocale();
  const content = getIntlayer("home-page-metadata", locale);

  return {
    title: content.title,
    description: content.description,
  };
};
```

## Deep-Dive: Ready for the Step-by-Step Implementation?

This was the overview of adding i18n to an existing Next.js app in 2027.

For middleware setup, static generation (`generateStaticParams`), localized sitemaps and advanced Server Component patterns, follow the documentation guide:

👉 **[Complete Guide to Translating Next.js 16 with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)**

- [Complete Guide to Translating Next.js 16 with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)
- [How to translate your app into multiple languages](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/how_to_translate_an_app.md)

## Frequently Asked Questions (FAQ)

<FAQ>

<Question title="Can I make my Next.js app multilingual without moving files into app/[locale]?">

Yes. Intlayer supports `routing.mode: "search-params"` as well as cookie- and header-based locale detection. Your `app/` folder structure and existing URLs stay as they are.

</Question>
<Question title="Do I have to manually replace all hardcoded strings in my existing codebase?">

No. `npx intlayer extract` moves hardcoded strings into content declarations, or the Intlayer Compiler transforms components at build time so you keep writing standard JSX.

</Question>
<Question title="How does Intlayer reduce Next.js bundle size compared to next-intl or next-i18next?">

Intlayer uses per-component dictionaries and build-time optimization. Client bundles only get the fields used by the components on the page, instead of whole namespace JSON files. React Server Components render content on the server with no client overhead.

</Question>
<Question title="Can I use AI to translate my existing components into multiple languages?">

Yes. Intlayer's CLI includes the `npx intlayer fill` command, which uses your AI provider (OpenAI, Anthropic, Mistral, DeepSeek) to generate contextual translations for missing locales across the project.

</Question>

</FAQ>
