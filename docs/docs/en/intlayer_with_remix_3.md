---
createdAt: 2026-09-09
updatedAt: 2026-12-26
priority: 9
title: "Remix 3 i18n - Complete guide to translate your app"
description: "Set up Intlayer in Remix 3: locale detection in router middleware, translated route handlers and views, and localized URLs."
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Remix 3
  - Remix
  - JavaScript
  - TypeScript
  - Web Standards
slugs:
  - doc
  - environment
  - remix-3
applicationTemplate: https://github.com/aymericzip/intlayer-remix-3-template
applicationShowcase: https://remix-3.intlayer.org
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Add the visual editor: `IntlayerEditor` and `getEditorProps`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Add localized links: `localizeHref`, `localize(redirect)` and the `remix-intlayer` JSX runtime"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Use the remix-intlayer middleware and hooks"
  - version: 9.5.0
    date: 2026-09-09
    changes: "Initial documentation for Remix 3"
author: aymericzip
---

# Translate your Remix 3 website using Intlayer

Set up i18n in a **Remix 3** app with **Intlayer**: locale-aware routing, type-safe content declarations and server-rendered JSX components, on Node.js, Bun, Deno and Cloudflare Workers.

## What is Remix 3?

**Remix 3** is a **composable, runtime-agnostic web framework built entirely on web standards**. It is not tied to a bundler or a proprietary server API, and ships as single-purpose packages:

- **`remix/fetch-router`** (or `remix/router`): Lightweight, standard-compliant routing built on the Fetch API (`Request` and `Response`).
- **`remix/component`**: A JSX component model (`jsxImportSource: "remix/component"`). A component is a setup function that returns a render function, so it looks like React but keeps state in plain JavaScript closures.
- **`remix/middleware/render`**: Installs `context.render(<Page />)` on every request, streaming the JSX tree to an HTML `Response`.
- **`remix/node-fetch-server`**: Server adapters for Node.js, while natively supporting Bun, Deno, and edge runtimes.
- **`remix/cookie`**: Cryptographically secure cookie parsing and serialization.

**`remix-intlayer`** adds a locale middleware and the `useIntlayer` / `useDictionary` / `useLocale` hooks of `react-intlayer`, bound to the Remix request context. With **Intlayer**, you get compile-time safety, automated AI translations, zero-overhead server rendering and locale routing.

## Table of Contents

<TOC/>

## Why Intlayer over alternatives?

Compared to `i18next` or custom translation loaders, Intlayer offers:

<AccordionGroup>
<Accordion header="Full Remix 3 & Web Standards Coverage">

`remix-intlayer` plugs into Remix 3's Fetch router as a middleware built on web standards (`Request`, `Response`, `Headers`, `URL`). It reads the locale from the URL path, cookies or the `Accept-Language` header and exposes it to handlers, views and `remix/component` components, without passing it around or locking you into a runtime.

</Accordion>
<Accordion header="Type-Safe Content Declarations">

No loose JSON keys or missing-key crashes at runtime. TypeScript checks every declared locale and warns you at build time when a translation is missing or invalid.

![TypeScript error in home.content.ts: the en translation is missing](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

</Accordion>
<Accordion header="Zero Bundle Overhead on the Server">

Remix 3 renders JSX on the server and streams the HTML, so only the text of the requested locale reaches the output. No hydration bundle or translation catalog is needed unless a component is marked as a `clientEntry`.

</Accordion>
<Accordion header="AI Agent & Automation Ready">

Content declarations (`.content.ts`) sit next to your route logic, which reduces the context a Large Language Model (LLM) needs. `intlayer fill` and `intlayer test` automate translations in CI/CD, at the cost of your own AI provider.

</Accordion>
<Accordion header="Visual Editor & Intlayer Studio">

The self-hosted [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) and [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) let non-technical editors, translators and copywriters update content without redeploying code.

![Visual editor: a text selected in the app, with its English, French and Spanish values in a side panel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md)

</Accordion>
</AccordionGroup>

## Step-by-Step Guide

<Tabs defaultTab="code">
  <Tab label="Code" value="code">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-remix-3-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo" value="demo">

<iframe
  src="https://remix-3.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer Remix 3 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

See the [Application Template](https://github.com/aymericzip/intlayer-remix-3-template) on GitHub.

<Steps>
<Step number={1} title="Install Dependencies">

Install `intlayer`, `remix-intlayer` and `remix` (version 3) using your preferred package manager:

```bash packageManager="npm"
npm install intlayer remix-intlayer remix
```

```bash packageManager="pnpm"
pnpm add intlayer remix-intlayer remix
```

```bash packageManager="yarn"
yarn add intlayer remix-intlayer remix
```

```bash packageManager="bun"
bun add intlayer remix-intlayer remix
```

- **`intlayer`**: Core internationalization engine providing configuration management, dictionary declaration (`t()`, `Dictionary`), CLI tools, and runtime interpreter.
- **`remix-intlayer`**: The Remix 3 integration: the `intlayer()` router middleware that resolves the locale of each request, and the `useIntlayer`, `useDictionary` and `useLocale` hooks that read it anywhere downstream.
- **`remix`**: The unified Remix 3 framework package exporting `remix/router`, `remix/routes`, `remix/component`, `remix/middleware/render`, and `remix/node-fetch-server`.

</Step>
<Step number={2} title="Configure Intlayer">

### Architecture

`intlayer()` is registered in `createRouter()` before `render()`. It strips the locale prefix before the router matches, so `src/routes.ts` declares each route once, without a `:locale` segment. The rest of the request runs in an `AsyncLocalStorage` scope, so `useIntlayer` / `useLocale` read the locale with no argument. Content declarations sit next to your views in `src/`:

```bash
.
├── src
│   ├── home.content.ts               # Home page content declaration
│   ├── router.tsx                    # createRouter() with the intlayer() and render() middleware
│   ├── routes.ts                     # Type-safe routes, declared once without locale segment
│   ├── server.ts                     # fetch handler (Node.js, Bun, Deno, Cloudflare Workers)
│   └── views
│       ├── document.tsx              # HTML shell setting <html lang dir> from the locale
│       └── home.tsx                  # Localized page using useIntlayer / useLocale
├── intlayer.config.ts
├── package.json
└── tsconfig.json
```

### Configuration

Create an `intlayer.config.ts` in the root of your project to declare your supported languages and internationalization settings:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.mjs" codeFormat="esm"
import { Locales } from "intlayer";

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

```javascript fileName="intlayer.config.cjs" codeFormat="commonjs"
const { Locales } = require("intlayer");

/** @type {import('intlayer').IntlayerConfig} */
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
};

module.exports = config;
```

> For additional configuration settings (such as strict mode or routing storage preferences), refer to the [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md).

- [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)

</Step>
<Step number={3} title="Declare Your Multilingual Content">

Declare your localized content in a `.content.ts` file:

```typescript fileName="src/home.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Welcome to Remix 3",
      fr: "Bienvenue sur Remix 3",
      es: "Bienvenido a Remix 3",
    }),
    description: t({
      en: "A composable, web-standard application with native i18n.",
      fr: "Une application composable basée sur les standards web avec i18n native.",
      es: "Una aplicación componible basada en estándares web con i18n nativa.",
    }),
    switchLanguage: t({
      en: "Switch language:",
      fr: "Changer de langue :",
      es: "Cambiar idioma:",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

> Intlayer also supports JSON, YAML, and CommonJS declaration formats. See the [Content Declaration Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md).

- [Content Declaration Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dictionary/content_file.md)

![F12 on useIntlayer in Home.tsx opens the content file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

</Step>
<Step number={4} title="Build Intlayer Dictionaries">

Compile the dictionary definitions to generate TypeScript types and runtime registries:

```bash packageManager="npm"
npx intlayer build
```

```bash packageManager="pnpm"
pnpm dlx intlayer build
```

```bash packageManager="yarn"
yarn dlx intlayer build
```

```bash packageManager="bun"
bun x intlayer build
```

This compiles your content into the `.intlayer` artifact directory, enabling full TypeScript autocompletion and rapid dictionary lookup.

</Step>
<Step number={5} title="Add the Intlayer Middleware">

Remix 3 provides a composable middleware pipeline via `createRouter({ middleware: [...] })`.

`remix-intlayer` ships the `intlayer()` middleware, the Remix counterpart of the `next-intlayer` and `vite-intlayer` proxies. For each incoming request it:

1. **Routes the locale**, following `routing.mode` (`prefix-no-default` by default). A URL without a locale prefix is redirected to the localized URL of the detected locale (the storage cookie `INTLAYER_LOCALE` or custom header `x-intlayer-locale`, then standard `Accept-Language` negotiation, then your `defaultLocale`) unless that locale needs no prefix. A prefixed URL such as `/fr/about` is served **from the `/about` route** as French, `/en/about` is redirected to `/about`, and `routing.rewrite` rules are applied both ways (`/fr/about` → `/fr/a-propos`). In `search-params` mode, the URL carries the locale as `?locale=`. Static assets and, in `routing.domains` setups, locale domains are handled as in the other integrations.
2. **Resolves the locale** into the Remix request context, as `context.intlayer` (or `context.get(Intlayer)`), with `locale`, `defaultLocale` and `availableLocales`.
3. **Persists the locale** through the configured cookie / header, so the follow-up requests resolve the same locale.

Routes are therefore declared once, without a `:locale` segment, in every routing mode. The rest of the request runs in an `AsyncLocalStorage` scope bound to the request context, so the hooks read the locale with no argument in route handlers, views and `remix/component` components:

```typescript
import { useIntlayer, useLocale } from "remix-intlayer";

// Anywhere downstream of the middleware
const { locale, availableLocales } = useLocale();
const { title } = useIntlayer("home");
```

`useIntlayer("home", "fr")` or `useIntlayer("faq", { item: 2 })` override the request locale for one call, and `useDictionary(homeContent)` reads an imported dictionary instead of a key. Outside of a request the hooks fall back to the default locale.

> The middleware also prepares the Intlayer dictionaries when the server starts, so a missing `intlayer build` does not leave the registry empty.

> Set `routing.enableProxy: false` in `intlayer.config.ts` to keep the locale resolution only and handle the routing yourself. `intlayer({ ignore })` leaves the matching requests untouched (an API prefix, for instance), and `intlayer({ isDevServer })` controls whether the stored locale drives redirects in the default `enableProxy` auto mode.

</Step>
<Step number={6} title="Define Type-Safe Routes">

Define your application routes using `route()` from `remix/routes`. Declare them once, without a locale segment. The middleware serves every locale from them:

```typescript fileName="src/routes.ts" codeFormat={["typescript", "esm"]}
import { route } from "remix/routes";

export const routes = route({
  home: "/",
});
```

Using `route()` gives you type-safe URL generation across your application, and `getLocalizedPath` applies the routing mode to it:

```typescript
import { getLocalizedPath } from "intlayer";

routes.home.href(); // "/"
getLocalizedPath(routes.home.href(), "fr"); // "/fr"
getLocalizedPath(routes.home.href(), "en"); // "/" (default locale)
```

</Step>
<Step number={7} title="Render Localized Pages with JSX">

Remix 3 renders UI with JSX components from `remix/component`. A component is a **setup function** that receives a `Handle` and returns a **render function**. Setup runs once per instance, render runs on every update, and props are read through `handle.props`.

Start with a shared `Document` shell that sets the `<html lang="..." dir="...">` attributes from the locale resolved by the middleware:

```tsx fileName="src/views/document.tsx" codeFormat={["typescript", "esm"]}
import { getHTMLTextDir } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, RemixNode } from "remix/component";

type DocumentProps = {
  title: string;
  children?: RemixNode;
};

export const Document = (handle: Handle<DocumentProps>) => () => {
  const { title, children } = handle.props;
  const { locale } = useLocale();

  return (
    <html lang={locale} dir={getHTMLTextDir(locale)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
      </head>
      <body>{children}</body>
    </html>
  );
};
```

Then create the home page. It reads the localized dictionary with `useIntlayer` and renders a language switcher from the `pathname` prop, which the router passes in step 8:

```tsx fileName="src/views/home.tsx" codeFormat={["typescript", "esm"]}
import { getLocaleName, getLocalizedUrl, getPathWithoutLocale } from "intlayer";
import { useIntlayer, useLocale } from "remix-intlayer";
import type { Handle } from "remix/component";
import { Document } from "./document";

export const HomePage = (handle: Handle<{ pathname: string }>) => () => {
  const { locale, availableLocales } = useLocale();
  const home = useIntlayer("home");
  const pathWithoutLocale = getPathWithoutLocale(handle.props.pathname);

  return (
    <Document title={home.title}>
      <header>
        <nav aria-label="Languages">
          <span>{home.switchLanguage}</span>
          <ul>
            {availableLocales.map((localeItem) => {
              const isActive = localeItem === locale;

              return (
                <li key={localeItem} class="p-1">
                  <a
                    href={getLocalizedUrl(pathWithoutLocale, localeItem)}
                    hreflang={localeItem}
                    class={isActive ? "active" : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {getLocaleName(localeItem, locale)}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>
      <main>
        <h1>{home.title}</h1>
        <p>{home.description}</p>
      </main>
    </Document>
  );
};
```

> Remix JSX is not React: `class` is written as-is (`className` is also accepted), and re-renders are triggered explicitly with `handle.update()`. Interpolated values are escaped automatically. The Intlayer hooks are plain functions reading the request scope, so they can be called from the setup function or the render function alike.

</Step>
<Step number={8} title="Wire Up the Router and Server">

Add the `render()` middleware from `remix/middleware/render` next to the Intlayer middleware. It installs `context.render(node, init)` on every request, which streams the JSX tree into an HTML `Response` (prepending `<!DOCTYPE html>` and setting the `Content-Type` header):

```tsx fileName="src/router.tsx" codeFormat={["typescript", "esm"]}
import { intlayer } from "remix-intlayer";
import { render } from "remix/middleware/render";
import { createRouter } from "remix/router";
import { routes } from "./routes";
import { HomePage } from "./views/home";

// 1. Initialize router with Intlayer + render middleware
export const router = createRouter({
  middleware: [intlayer(), render()],
});

// 2. Map route handlers: `/`, `/fr`, `/es`… all reach `home`
router.map(routes, {
  actions: {
    home(context) {
      return context.render(<HomePage pathname={context.url.pathname} />);
    },
  },
});
```

> `context.render` accepts an optional `ResponseInit` as second argument, e.g. `context.render(<NotFoundPage />, { status: 404 })`. The resolved locale stays reachable from the handler as `context.intlayer.locale`, for instance to build a `Response.json` payload.

Finally, expose the router through a standard `fetch` handler. The same router runs on Node.js, Bun, Deno, and Cloudflare Workers:

```typescript fileName="src/server.ts" codeFormat={["typescript", "esm"]}
import * as http from "node:http";
import { createRequestListener } from "remix/node-fetch-server";
import { router } from "./router";

const PORT = Number(process.env.PORT || 3000);

// Node.js
if (!process.versions.bun) {
  const server = http.createServer(
    createRequestListener((request) => router.fetch(request))
  );

  server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

// Bun / Deno / Cloudflare Workers
export default {
  port: PORT,
  fetch(request: Request) {
    return router.fetch(request);
  },
};
```

</Step>
<Step number={9} title="Internationalized Links" isOptional={true}>

The middleware redirects `/about` to `/fr/about` for French visitors. Link to the localized URL directly: it saves the redirect and search engines get the right URL. This component localizes its `href` for the request locale:

```tsx fileName="src/views/localized-link.tsx" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import type { Handle, Props } from "remix/component";

export const LocalizedLink =
  (handle: Handle<Props<"a"> & { href: string }>) => () => {
    const { locale } = useLocale();

    return (
      <a {...handle.props} href={localizeHref(handle.props.href, locale)} />
    );
  };
```

External links, relative paths (`#faq`, `../`) and files (`/logo.png`) are kept as is.

<Tabs group="localized-link">
  <Tab label="Component" value="component">

In a route handler, localize the redirect the same way. With the function below, `localizedRedirect("/about")` redirects to `/fr/about`:

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localizeHref } from "intlayer";
import { useLocale } from "remix-intlayer";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = (
  location: string,
  init?: ResponseInit | number
) => {
  const { locale } = useLocale();

  return redirect(localizeHref(location, locale), init);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

In a route handler, wrap `redirect` (`remix/response/redirect`) with `localize`: `localizedRedirect("/about")` redirects to `/fr/about`.

```ts fileName="src/localized-redirect.ts" codeFormat={["typescript", "esm"]}
import { localize } from "remix-intlayer/navigation";
import { redirect } from "remix/response/redirect";

export const localizedRedirect = localize(redirect);
```

- Pass `locale` to redirect to another locale: `localize(redirect, { locale: "es" })("/about")` redirects to `/es/about`.

  </Tab>
  <Tab label="Plugin" value="plugin">

Use `remix-intlayer` as JSX import source instead of `remix/component`: the `<a>` elements of your views are localized when they render, without `LocalizedLink`, and `<a href="/about">` goes to `/fr/about`.

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "remix-intlayer"
  }
}
```

With the plugin, links follow the request locale. A link to another locale, as in a locale switcher, names it with `hreflang`: `<a href="/about" hreflang="es">` goes to `/es/about`. For redirects, use `localize(redirect)` (previous tab).

  </Tab>
</Tabs>

</Step>
<Step number={10} title="Connect the Visual Editor" isOptional={true}>

The [Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_visual_editor.md) and [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md) show your app in a frame, where you select a text to edit it. Add `IntlayerEditor` once in your document:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

Then enable the editor:

```ts fileName="intlayer.config.ts"
export default {
  editor: {
    enabled: true,
  },
};
```

Texts rendered as children (`<h1>{title}</h1>`) are selectable. For `md()` and `html()` nodes, insert `toHTML()` instead of `.value`:

```tsx
<div innerHTML={unsafeHTML(content.article.toHTML())} />
```

> The editor client and its markup are only sent when the page is loaded in a frame. The asset server must serve the client entry: add `remix-intlayer` to its `allowPackages`.

</Step>
<Step number={11} title="Audit and Auto-Fill Translations">

Intlayer provides a CLI to audit for missing translations and automatically fill them using AI:

```bash packageManager="npm"
# Audit missing translations
npx intlayer test

# Fill missing translations using AI
npx intlayer fill
```

```bash packageManager="pnpm"
# Audit missing translations
pnpm dlx intlayer test

# Fill missing translations using AI
pnpm dlx intlayer fill
```

```bash packageManager="yarn"
# Audit missing translations
yarn dlx intlayer test

# Fill missing translations using AI
yarn dlx intlayer fill
```

```bash packageManager="bun"
# Audit missing translations
bun x intlayer test

# Fill missing translations using AI
bun x intlayer fill
```

</Step>
</Steps>

## TypeScript Configuration

Point JSX at the `remix/component` runtime and ensure that your `tsconfig.json` includes the generated `.intlayer` types:

```json fileName="tsconfig.json"
{
  "compilerOptions": {
    "moduleResolution": "Bundler",
    "module": "ESNext",
    "target": "ESNext",
    "jsx": "react-jsx",
    "jsxImportSource": "remix/component",
    "skipLibCheck": true,
    "strict": true
  },
  "include": ["src/**/*", ".intlayer/**/*.ts"]
}
```

> `jsxImportSource: "remix/component"` is what makes `<HomePage />` resolve to Remix's `createElement` instead of React's.

## Conclusion

Remix 3 and Intlayer give you a lean, fully typed, runtime-portable stack built on open web standards, from localized marketing pages to globally distributed, edge-rendered services.

## Frequently Asked Questions

<FAQ>

<Question title="How do I detect the user's language in Remix 3?">

Register `intlayer()` in `createRouter()`, before `render()`. In the default routing mode, it uses the URL prefix first. Without one, it reads the stored locale (the `INTLAYER_LOCALE` cookie or `x-intlayer-locale` header), then `Accept-Language`, then your `defaultLocale`. Read the result with `useLocale()` anywhere in the request, or as `context.intlayer.locale` in a handler.

</Question>

<Question title="How do I add hreflang tags to a Remix 3 app?">

Render one `<link rel="alternate">` per locale in the `<head>` of your document component. `getMultilingualUrls` from `intlayer` returns the localized URL of a path for every declared locale:

```tsx
{
  Object.entries(getMultilingualUrls(pathWithoutLocale)).map(([lang, url]) => (
    <link rel="alternate" hreflang={lang} href={url} />
  ));
}
```

Prefix each URL with your site origin, since search engines expect absolute `hreflang` links.

</Question>

<Question title="Does Intlayer work with Remix 3 on Cloudflare Workers or Bun?">

Yes. `remix-intlayer` is a Fetch router middleware, so the same router runs on Node.js, Bun, Deno and Cloudflare Workers. It keeps the request locale in `AsyncLocalStorage` from `node:async_hooks`. On Cloudflare Workers, enable the `nodejs_compat` compatibility flag in your Wrangler configuration so that this module is available.

</Question>

</FAQ>
