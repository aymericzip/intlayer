---
createdAt: 2024-03-07
updatedAt: 2026-12-29
priority: 8
title: "Make an Existing Vite + React App Multilingual"
description: "Add i18n to an existing Vite and React app without rewriting it: extract hardcoded strings automatically, translate them with AI and keep bundles small."
keywords:
  - Vite i18n
  - React i18n
  - Internationalization
  - Translate existing Vite app
  - Translate existing React app
  - Intlayer
  - Multilingual
  - Compiler
  - AI translation
  - SEO
slugs:
  - blog
  - transform-existing-react-app-into-multilingual-app
applicationTemplate: https://github.com/aymericzip/intlayer-vite-react-template
applicationShowcase: https://vite-react.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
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

# How to make multilingual (i18n) an existing Vite and React application afterward (i18n guide 2027)

Adding i18n to a new Vite and React project is straightforward. It is harder when you already have a single-language app in production and need to make it multilingual **afterward**.

With libraries like `react-i18next` or `react-intl`, that means:

- Hunting down hardcoded strings across hundreds of JSX and TSX files.
- Writing nested JSON files by hand and inventing translation keys (`components.header.title`, etc.).
- Replacing JSX text with translation calls (`t('...')`).
- Reworking client-side routing, state management and locale switching.

You do not have to rewrite your codebase for that. **Intlayer** adds i18n to an existing app in minutes, with automated extraction, AI translation and routing that leaves your components alone.

> For the step-by-step technical guide, see [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md).

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)

## Table of Contents

<TOC/>

## The Retrofit Dilemma: Why Making an Existing Vite and React App Multilingual Is Hard

Retrofitting i18n runs into three problems:

1. **Codebase disruption**: moving strings to JSON by hand touches almost every component. You get huge git diffs, merge conflicts and possible layout regressions.
2. **Key maintenance**: inventing a key like `dashboard.hero.ctaButton` for every snippet slows you down each time UI copy changes.
3. **Translation grunt work**: filling dictionaries in 5, 10 or 20 languages means endless copy-pasting or a paid translation service.

Intlayer addresses them with **compiler-assisted extraction**, **per-component dictionaries** and a **Vite plugin**.

## Automated Content Extraction (No Manual String Hunting)

You have two ways to get hardcoded strings out of your JSX without doing it by hand:

### Option A: The CLI Extractor (`npx intlayer extract`)

Run the extraction tool on your codebase:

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

It parses your React components, extracts user-facing strings and creates a `.content.ts` declaration file next to each component. You write no translation key, and the content is typed.

### Option B: The Intlayer Compiler (Build-Time Extraction)

With the Intlayer Compiler enabled in your configuration, you keep writing plain text in your default language. At build time, the compiler extracts it and injects the localized content:

```tsx fileName="src/App.tsx"
// Write normal React code. The compiler extracts the text automatically
export default function App() {
  return (
    <section>
      <h1>Welcome to our platform</h1>
      <p>Start exploring our modern features today.</p>
    </section>
  );
}
```

Intlayer builds the dictionary and links the component to it, with no manual refactoring.

Here it generates a `src/App.content.ts` declaration file like this:

```typescript fileName="src/App.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "app",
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

Intlayer includes an AI translation CLI that works with OpenAI, Anthropic, DeepSeek or Mistral, using your own API keys:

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

Configure your locales and AI provider in `intlayer.config.ts`:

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
      "Modern SaaS application and dashboard built with Vite and React",
  },
};

export default config;
```

`npx intlayer fill` then adds the translations for your configured locales to your content declarations:

```typescript fileName="src/App.content.ts"
import { t, type Dictionary } from "intlayer";

const content = {
  key: "app",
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

The LLM receives your `applicationContext`, so translations keep technical nuance, brand tone and grammatical context better than generic translation tools.

To check for missing translations before deploying:

```bash
npx intlayer test
```

## Vite Integration and Provider Setup

Add the plugin to `vite.config.ts` and wrap your root component with `IntlayerProvider`:

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [react(), intlayer()],
});
```

> Since Intlayer v9, the compiler is bundled directly into the `intlayer()` plugin and activates automatically once `compiler.enabled` is configured in `intlayer.config.ts`.

Wrap your application with `IntlayerProvider` in your root component:

```tsx fileName="src/App.tsx"
import { FC } from "react";
import { IntlayerProvider } from "react-intlayer";
import { MainContent } from "./MainContent";

const App: FC = () => {
  return (
    <IntlayerProvider>
      <MainContent />
    </IntlayerProvider>
  );
};

export default App;
```

### Changing Locales Dynamically

Switch languages anywhere in your app with the `useLocale` hook:

```tsx fileName="src/components/LocaleSwitcher.tsx"
import { FC } from "react";
import { Locales } from "intlayer";
import { useLocale } from "react-intlayer";

export const LocaleSwitcher: FC = () => {
  const { locale, setLocale, availableLocales } = useLocale();

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locales)}
    >
      {availableLocales.map((loc) => (
        <option key={loc} value={loc}>
          {loc}
        </option>
      ))}
    </select>
  );
};
```

## Multilingual SEO (Sitemap and Robots.txt)

`generateSitemap` and `getMultilingualUrls` produce a multilingual `sitemap.xml` and `robots.txt` for static Vite deployments:

```javascript fileName="generate-seo.mjs"
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { generateSitemap, getMultilingualUrls } from "intlayer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITE_URL = (process.env.SITE_URL || "https://example.com").replace(
  /\/$/,
  ""
);

const pathList = [
  { path: "/", changefreq: "daily", priority: 1.0 },
  { path: "/about", changefreq: "monthly", priority: 0.7 },
];

const sitemapXml = generateSitemap(pathList, {
  siteUrl: "https://example.com",
});
fs.writeFileSync(path.join(__dirname, "public", "sitemap.xml"), sitemapXml);

const getAllMultilingualUrls = (urls) =>
  urls.flatMap((url) => Object.values(getMultilingualUrls(url)));

const disallowedPaths = getAllMultilingualUrls(["/admin", "/private"]);

const robotsTxt = [
  "User-agent: *",
  "Allow: /",
  ...disallowedPaths.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: https://example.com/sitemap.xml`,
].join("\n");

fs.writeFileSync(path.join(__dirname, "public", "robots.txt"), robotsTxt);
console.log("SEO files generated successfully.");
```

Add a `prebuild` hook to your `package.json` to run this script before `vite build`:

```json fileName="package.json"
{
  "scripts": {
    "dev": "vite",
    "prebuild": "node generate-seo.mjs",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

## Deep-Dive: Ready for the Step-by-Step Implementation?

That is the overview of adding i18n to an existing Vite and React app.

For every step, including configuration options, TypeScript type safety, dynamic dictionaries and visual editing, see the documentation:

👉 **[Complete Guide to Translating Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)**

- [Complete Guide to Translating Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_vite+react.md)
- [How to translate your app into multiple languages](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/how_to_translate_an_app.md)

## Frequently Asked Questions (FAQ)

<FAQ>

<Question title="Can I make my Vite and React app multilingual without manually refactoring all strings?">

Yes. `npx intlayer extract` detects hardcoded strings and moves them into content declarations. The Intlayer Compiler does it at build time, so you keep writing standard JSX.

</Question>
<Question title="How does Intlayer reduce Vite bundle size compared to react-i18next or react-intl?">

Intlayer defines dictionaries per component and optimizes them at build time. Bundles only get the fields needed by the rendered components, instead of whole namespace JSON files. Dynamic dictionaries can also lazy-load languages on demand.

</Question>
<Question title="Can I use AI to translate my existing components into multiple languages?">

Yes. `npx intlayer fill` connects to your AI provider (OpenAI, Anthropic, Mistral, DeepSeek) and generates contextual translations for missing locales across the project.

</Question>
<Question title="Can I migrate from react-i18next or react-intl without rewriting my components?">

Yes. Intlayer has compatibility adapters for `react-i18next` and `react-intl`, and content rules that read your existing JSON translation files.

</Question>

</FAQ>
