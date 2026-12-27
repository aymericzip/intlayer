---
createdAt: 2025-11-01
updatedAt: 2026-12-25
priority: 9
title: "next-intl in Next.js 16: App Router Setup Guide"
description: "Set up next-intl in Next.js 16 with next/root-params and proxy.ts, see what changes on Next.js 14 and 15, then automate the translations with Intlayer."
keywords:
  - next-intl
  - next-intl Next.js 16
  - next-intl proxy.ts
  - next/root-params
  - setRequestLocale
  - NextIntlClientProvider
  - useTranslations
  - getTranslations
  - Next.js i18n
  - Internationalisation
slugs:
  - blog
  - nextjs-internationalization-using-next-intl
applicationTemplate: https://github.com/aymericzip/next-intl-template
history:
  - version: 7.0.0
    date: 2025-11-01
    changes: Initial version
author: aymericzip
---

# How to set up next-intl in Next.js 16 (App Router)

Since Next.js 16.3, next-intl reads the locale from `next/root-params`. Your pages stay static without `setRequestLocale`. The first part sets that up, the second lets Intlayer extract and translate the content of the same app.

## Table of Contents

<TOC/>

## What changes with your Next.js version

| Next.js      | Locale file     | How next-intl reads the locale      | To keep pages static                                                    |
| :----------- | :-------------- | :---------------------------------- | :---------------------------------------------------------------------- |
| 16.3+        | `proxy.ts`      | `next/root-params`                  | `generateStaticParams` in the root layout                               |
| 16.0 to 16.2 | `proxy.ts`      | `next/root-params`, behind a flag   | `generateStaticParams` in the root layout                               |
| 15.5         | `middleware.ts` | `next/root-params`, behind a flag   | `generateStaticParams` in the root layout                               |
| Up to 15.4   | `middleware.ts` | `requestLocale`, sent by middleware | `generateStaticParams`, and `setRequestLocale` in every layout and page |

The flag is `experimental: { rootParams: true }` in `next.config.ts`. `requestLocale` and `setRequestLocale` still work on recent versions, but next-intl now calls them legacy.

## Part 1: Set up next-intl

If a coding agent writes the setup, give it this prompt and use the steps below to review the result:

```text
Set up next-intl in this Next.js App Router project.
- Locales: en, fr, es. Default: en, without a prefix in the URL.
- Check the installed Next.js version first. From 16.3, read the locale with
  next/root-params in src/i18n/request.ts and do not use setRequestLocale.
- Put the routing config in src/i18n/routing.ts, the middleware in src/proxy.ts
  (src/middleware.ts before Next.js 16) and the messages in messages/{locale}.json.
- Move the routes under src/app/[locale] and add generateStaticParams to its layout.
- Run the build: every page under [locale] must be static.
```

<Steps>
<Step number={1} title="Install next-intl">

```bash packageManager="npm"
npm install next-intl
```

```bash packageManager="pnpm"
pnpm add next-intl
```

```bash packageManager="yarn"
yarn add next-intl
```

Then register its plugin. It finds `src/i18n/request.ts` by itself.

```ts fileName="next.config.ts"
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

export default withNextIntl({});
```

</Step>
<Step number={2} title="Declare the locales and proxy.ts">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed", // /about, /fr/about
});
```

The proxy picks the locale from the URL, then the `NEXT_LOCALE` cookie, then the browser language.

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
```

</Step>
<Step number={3} title="Load the messages with getRequestConfig">

Create one JSON file per locale. The first level of keys is the namespace.

```json fileName="messages/en.json"
{
  "about": {
    "title": "About"
  }
}
```

The request config loads them. It is the file that depends on your Next.js version.

<Tabs>
 <Tab value='root-params' label='Next.js 15.5 and later'>

```ts fileName="src/i18n/request.ts"
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  const requested = locale ?? (await rootParams.locale());

  if (!hasLocale(routing.locales, requested)) notFound();

  return {
    locale: requested,
    messages: (await import(`../../messages/${requested}.json`)).default,
  };
});
```

`rootParams.locale` takes its name from the `[locale]` folder. Before 16.3, turn on the `rootParams` flag, or the build fails on this import.

 </Tab>
 <Tab value='request-locale' label='Next.js 15.4 and earlier'>

```ts fileName="src/i18n/request.ts"
import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
```

Call `setRequestLocale(locale)` in every layout and page, before any other next-intl function. A page that misses it is rendered on each request.

 </Tab>
</Tabs>

</Step>
<Step number={4} title="Move your routes under app/[locale]">

`[locale]/layout.tsx` has to be the root layout, the one that renders `<html>`. Otherwise `locale` is not a root param.

```tsx fileName="src/app/[locale]/layout.tsx"
import type { ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";

export const generateStaticParams = () =>
  routing.locales.map((locale) => ({ locale }));

const LocaleLayout = async ({ children }: { children: ReactNode }) => (
  <html lang={await getLocale()}>
    <body>
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </body>
  </html>
);

export default LocaleLayout;
```

`NextIntlClientProvider` sends every message to the browser, including those of other pages. On a large app, give it a `messages` prop with only the namespaces the page needs.

</Step>
<Step number={5} title="Read your messages: useTranslations vs getTranslations">

| Where                                          | API                                                     |
| :--------------------------------------------- | :------------------------------------------------------ |
| Async Server Components, `generateMetadata`    | `await getTranslations("about")`                        |
| Client Components, Server Components not async | `useTranslations("about")`                              |
| Server Actions, Route Handlers                 | `await getTranslations({ locale, namespace: "about" })` |

Root params do not exist in Server Actions and Route Handlers, so pass the locale yourself there.

```tsx fileName="src/app/[locale]/about/page.tsx"
import { getTranslations } from "next-intl/server";

const AboutPage = async () => {
  const t = await getTranslations("about");

  return <h1>{t("title")}</h1>;
};

export default AboutPage;
```

</Step>
</Steps>

Run `next build` to check the result. Each page must be listed once per locale with a `●`. A `ƒ` means it is rendered on each request.

For `hreflang`, the sitemap and `robots.txt`, see [Internationalisation and SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md).

- [Internationalisation and SEO](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/internationalization_and_SEO.md)

## Part 2: Automate the content with Intlayer

next-intl displays your messages. You still write the keys, move the strings to JSON and translate each file. Intlayer can take over that work without replacing your `useTranslations` calls.

<Steps>
<Step number={1} title="Run intlayer init">

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

It detects next-intl and changes four things:

| What                 | Change                                                                                                 |
| :------------------- | :----------------------------------------------------------------------------------------------------- |
| Packages             | Adds `intlayer`, `next-intlayer` and `@intlayer/next-intl`, and moves `next-intl` to `devDependencies` |
| `next.config.ts`     | Imports the plugin from `@intlayer/next-intl/plugin`                                                   |
| `intlayer.config.ts` | New file, with your locales and the path of your JSON messages                                         |
| Types, `.gitignore`  | Adds the generated `.intlayer` folder                                                                  |

Your components, routes and JSON files stay as they are.

</Step>
<Step number={2} title="Check the routing">

The [`@intlayer/next-intl` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md) answers the `next-intl` imports of your code. Two points to check after `init`:

- In `intlayer.config.ts`, set `routing.enableProxy` to `true`. Your `proxy.ts` goes through Intlayer now, and does nothing while it is `false`.
- The adapter does not read `next/root-params` yet. Call `setRequestLocale` in your layouts and pages to keep them static, as on Next.js 15.4.

- [`@intlayer/next-intl` adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/next-intl.md)

</Step>
<Step number={3} title="Extract hard-coded text">

Write your component in plain English, then run:

```bash
npx intlayer extract -f src/components/Promo.tsx
```

The text goes to a content file, and the component reads it from there:

```tsx
// Before
<h2>Free shipping</h2>

// After
<h2>{content.freeShipping}</h2>
```

By default, the text goes to a `.content.ts` file next to the component. To keep everything in your next-intl JSON files, add a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md):

```ts fileName="intlayer.config.ts"
content: [
  { format: "next-intl", content: ({ locale }) => `/messages/${locale}.json` },
  { format: "next-intl", code: "src/**/*.tsx" },
],
```

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md)

</Step>
<Step number={4} title="Or let the compiler do it">

The [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) extracts the text while Next.js builds, and leaves your components untouched. Install `@intlayer/babel`, then turn it on:

```ts fileName="intlayer.config.ts"
compiler: {
  enabled: true,
  saveComponents: false, // true rewrites the components, like extract
},
```

| You want to                                     | Use                |
| :---------------------------------------------- | :----------------- |
| Review each change, or clean up an existing app | `intlayer extract` |
| Write plain text and never manage keys          | Compiler           |

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)

</Step>
<Step number={5} title="Translate what is missing">

```bash
npx intlayer fill
```

`fill` translates the missing locales with the AI provider and key set in `intlayer.config.ts`, and keeps your existing translations. Run it before a production build: a new content file has only your default locale, and TypeScript rejects it until the others are there. `npx intlayer test` lists what is missing, in your CI for example.

- [`fill` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md)
- [`test` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/test.md)

</Step>
<Step number={6} title="Set up your editor and your agent">

```bash
npx intlayer init vscode-extension
npx intlayer init skills
npx intlayer init mcp
```

The [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md) understands `useTranslations` and `getTranslations`. Hover a key to read its translations, click it to open the message, and extract a text from the hint at the end of its line.

The [skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md) and the [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) give your coding agent the Intlayer documentation and commands, so you can ask it to "extract and translate the pricing page".

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)

</Step>
</Steps>

The [next-intl template](https://github.com/aymericzip/next-intl-template) is a complete app that runs on the adapter.

## Bundle size: next-intl and the adapter

The [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md) builds the same 10-page, 10-locale app with each setup (`next-intl` 4.14.2) and measures what ships to the browser.

- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-intl,@intlayer/next-intl,next-intlayer" vertical/>

Key figures (gzip):

| Setup                             | Library size | Page JS avg | Other-locale leak | Other-page leak |
| :-------------------------------- | -----------: | ----------: | ----------------: | --------------: |
| Base (no i18n)                    |            - |    141.0 KB |              0.0% |            0.0% |
| `next-intl`                       |      14.7 KB |    153.6 KB |              4.2% |           89.8% |
| `@intlayer/next-intl` (compat)    |       8.0 KB |    148.7 KB |              0.0% |            0.0% |
| `next-intlayer` (native Intlayer) |       5.5 KB |    141.3 KB |              0.0% |            0.0% |

In the `next-intl` setup, all the messages load in a shared layout, which is why 89.8% of the text sent to a page belongs to other pages.

## Frequently Asked Questions

<FAQ>

<Question title="Do I still need setRequestLocale with next-intl?">

Not from Next.js 16.3, if `src/i18n/request.ts` reads the locale from `next/root-params`. From 15.5 to 16.2, turn on `experimental.rootParams` first. On older versions, call it in every layout and page you want static.

</Question>

<Question title="Does next-intl work with Next.js 16 and proxy.ts?">

Yes. Next.js 16 renames `middleware.ts` to `proxy.ts`. The content of the file does not change.

</Question>

<Question title="Do I need NextIntlClientProvider?">

Only for Client Components that call next-intl hooks. Server Components read the request config directly.

</Question>

<Question title="Do I have to rewrite my next-intl code to use Intlayer?">

No. `@intlayer/next-intl` has the same API, so your `useTranslations` and `getTranslations` calls stay. You can move to `useIntlayer` one component at a time, or never.

</Question>

<Question title="next-intl or next-i18next?">

Both work with the App Router. next-intl uses ICU messages, next-i18next uses the i18next format and plugins. See [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md).

</Question>

</FAQ>

## Going further

- [Migrate from next-intl to Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_next-intl_to_intlayer.md)
- [next-intl vs @intlayer/next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-intl_vs_intlayer-next-intl.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en-GB/next-i18next_vs_next-intl_vs_intlayer.md)
- [Intlayer with Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [`intlayer init` reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)
- [i18n benchmark suite](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)
