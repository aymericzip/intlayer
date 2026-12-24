---
createdAt: 2025-09-04
updatedAt: 2026-12-23
priority: 10
title: "React Router v7 i18n - Complete guide to translate your app"
description: "Set up Intlayer in React Router v7: localised route segments, translated loaders and components, hreflang and a multilingual sitemap."
keywords:
  - Internationalisation
  - Documentation
  - Intlayer
  - React Router v7
  - React
  - i18n
  - TypeScript
  - Locale Routing
slugs:
  - doc
  - environment
  - vite-and-react
  - react-router-v7
applicationTemplate: https://github.com/aymericzip/intlayer-react-router-v7-template
applicationShowcase: https://react-router-v7.intlayer.org
youtubeVideo: https://www.youtube.com/watch?v=dS9L7uJeak4
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Use content rules instead of `contentDir` and `compiler.output`"
  - version: 9.12.0
    date: 2026-12-11
    changes: "Use `localize` for localised links and navigation"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Update Solid useIntlayer API usage to direct property access"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Add init command"
  - version: 7.5.6
    date: 2025-12-27
    changes: "Update Layout and handle 404"
  - version: 6.1.5
    date: 2025-10-03
    changes: "Update documentation"
  - version: 5.8.2
    date: 2025-09-04
    changes: "Added for React Router v7"
author: aymericzip
---

# Translate your React Router v7 website using Intlayer

Add Intlayer to a React Router v7 app: one URL per language (`/about`, `/fr/about`), translated pages and metadata, and a language switcher.

Each step covers config-based routing (`routes.ts`) and file-system routing (`@react-router/fs-routes`).

## Table of Contents

<TOC/>

## Why Intlayer over alternatives?

What Intlayer does differently from `react-i18next` and `i18next`:

<AccordionGroup>
<Accordion header="Full React Router coverage">

React Router handles the URLs, not the text: for that, you add an i18n library. With Intlayer, the locale is a plain `/:locale?` segment, and the same functions localise your links, your `meta` and your sitemap. The text of a route sits in a file next to it, so you move or delete both together.

</Accordion>
<Accordion header="Bundle size">

A page loads only the content its components use, not a whole JSON file.

</Accordion>
<Accordion header="Maintainability">

Each feature keeps its content in its own folder. Duplicate or delete the folder, and the translations follow. Content is typed, so a wrong key shows up as a type error.

</Accordion>
<Accordion header="AI Agent">

Your agent finds a component and its text side by side, so it needs less context. The CLI checks for missing translations, and these tools give the agent the docs and the commands:

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)

</Accordion>
<Accordion header="Automation">

`intlayer fill` translates the missing content, in your CI/CD too, with the LLM of your choice: you only pay your AI provider. The compiler extracts the text of your components, and Intlayer Studio translates in the background:

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Accordion>
<Accordion header="Performance">

Large JSON files connected to components can slow down loading and re-renders. Intlayer prepares the content at build time.

</Accordion>
<Accordion header="Scaling with none-dev">

Translators and copywriters edit the text in the visual editor, which you can host yourself, or in Intlayer Studio. Content can be stored in your repository, remotely, or both.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Accordion>
</AccordionGroup>

![Library size on TanStack Start (React), gzipped: 4.8 KiB for react-intlayer, 3.7 for lingui, 13.0 for use-intl and 20.0 for react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

Measured on TanStack Start, with the same `react-intlayer` package ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)). For a feature by feature comparison, see [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md).

## Step-by-Step Guide to Set Up Intlayer in a React Router v7 Application

<Tabs defaultTab="video">
  <Tab label="Video" value="video">

<iframe title="How to translate a React Router v7 app using Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

  </Tab>
  <Tab label="Code (Config-based)" value="code-config">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (Config-based)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Code (File-System Routes)" value="code-fs">

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-react-router-v7-fs-routes-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer (File-System Routes)"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
  <Tab label="Demo (Config-based)" value="demo">

<iframe
  src="https://react-router-v7.intlayer.org"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo Intlayer React Router v7 Template"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

  </Tab>
</Tabs>

See the [Config-Based Routing Template](https://github.com/aymericzip/intlayer-react-router-v7-template) or [File-System Routes Template](https://github.com/aymericzip/intlayer-react-router-v7-fs-routes-template) on GitHub.

<Steps>
<Step number={1} title="Quick Setup with `intlayer init`">

Run the `init` command at the root of your project:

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

It detects your framework and package manager, then:

- installs the Intlayer packages for your stack
- creates the `intlayer.config.ts` configuration file
- adds the Intlayer types to `tsconfig.json` and `.intlayer` to `.gitignore`
- adds the `intlayer()` plugin to `vite.config.ts`
- registers the Intlayer lint and Prettier plugins if your project uses ESLint, oxlint or Prettier

With `--interactive`, it also asks how the locale appears in your URLs and how you declare your content, then lets you add optional tools: AI translation, GitHub Actions workflows, agent skills, MCP server, VS Code extension and Studio.

> AI agents and CI jobs cannot answer prompts: run `npx intlayer init` without `--interactive`.

The command skips what is already set up, so it is safe to run again. See the [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md) for every option and sub-command.

- [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/init.md)

If you ran `init`, steps 2 to 4 are done: review the generated files and add your locales to `intlayer.config.ts`, then continue with step 5.

</Step>
<Step number={2} title="Install Intlayer Packages">

Install the packages with your package manager:

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

- **intlayer**

  Configuration, [content files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md), translation and [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/index.md).

- **react-intlayer**
  The provider and the hooks for React.

- **vite-intlayer**
  The Vite plugin, which also detects the visitor's language and redirects.

</Step>
<Step number={3} title="Configure Your Project">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

### Architecture

Routes are declared in `app/routes.ts`, with an optional `/:locale?` segment:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── about
│   │   │   ├── page.content.ts
│   │   │   └── page.tsx
│   │   ├── page.content.ts
│   │   └── page.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Declare the languages of your app:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

### Architecture

`flatRoutes` reads the routes from the file names: a dot separates two URL segments, and `($locale)` is the optional locale:

```bash
.
├── app
│   ├── components
│   │   ├── locale-switcher.content.ts
│   │   ├── locale-switcher.tsx
│   │   ├── localized-link.tsx
│   │   ├── navbar.content.ts
│   │   └── navbar.tsx
│   ├── hooks
│   │   ├── useI18nHTMLAttributes.tsx
│   │   └── useLocalizedNavigate.ts
│   ├── routes
│   │   ├── ($locale)._index.content.ts
│   │   ├── ($locale)._index.tsx
│   │   ├── ($locale).about.content.ts
│   │   └── ($locale).about.tsx
│   ├── root.tsx                      # Root layout for IntlayerProvider
│   └── routes.ts                     # Route definition file using flatRoutes
├── intlayer.config.ts
├── package.json
├── react-router.config.ts
├── tsconfig.json
└── vite.config.ts
```

### Configuration

Declare the languages of your app:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    defaultLocale: Locales.ENGLISH,
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
  },
};

export default config;
```

</Tab>
</Tabs>

> The same file sets the routing mode, translated URLs, the cookie name and the other options:

- [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

</Step>
<Step number={4} title="Integrate Intlayer in Your Vite Configuration">

Add the `intlayer()` plugin:

```typescript fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [reactRouter(), intlayer()],
});
```

> It compiles your content files, and watches them during development.

</Step>
<Step number={5} title="Configure React Router v7 Routes">

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

Start each route with the optional `/:locale?` segment:

```typescript fileName="app/routes.ts"
import { route, type RouteConfig } from "@react-router/dev/routes";

export default [
  route("/:locale?", "routes/page.tsx"), // Localised home page
  route("/:locale?/about", "routes/about/page.tsx"), // Localised about page
] satisfies RouteConfig;
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

Let `flatRoutes` read the file names:

```typescript fileName="app/routes.ts"
import type { RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";

const routes: RouteConfig = flatRoutes({
  // Ignore content declaration files from being treated as routes
  ignoredRouteFiles: ["**/*.content.*"],
});

export default routes;
```

> `ignoredRouteFiles` keeps the content files out of the routes.

</Tab>
</Tabs>

</Step>
<Step number={6} title="Create Layout Components">

The root loader reads the locale from the URL, and `Layout` passes it to `IntlayerProvider`.

#### Root Layout

```tsx fileName="app/root.tsx"
import { getLocaleFromPath } from "intlayer";
import { IntlayerProvider } from "react-intlayer";
import {
  data,
  Links,
  Meta,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/root";

// ... Unchanged App, links and ErrorBoundary code

export async function loader({ request }: Route.LoaderArgs) {
  const locale = getLocaleFromPath(request.url);

  if (!locale) {
    throw data("Language not supported", { status: 404 });
  }

  return { locale };
}

export function Layout({
  children,
}: { children: React.ReactNode } & Route.ComponentProps) {
  const data = useLoaderData<typeof loader>();
  const { locale } = data ?? {};

  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}
```

</Step>
<Step number={7} title="Declare Your Content">

Declare the text of the page in a file next to it, in every language:

```tsx fileName="app/routes/page.content.ts"
import { t, type Dictionary } from "intlayer";

const pageContent = {
  key: "page",
  content: {
    title: t({
      en: "Welcome to React Router v7 + Intlayer",
      es: "Bienvenido a React Router v7 + Intlayer",
      fr: "Bienvenue sur React Router v7 + Intlayer",
    }),
    description: t({
      en: "Build multilingual applications with ease using React Router v7 and Intlayer.",
      es: "Cree aplicaciones multilingües fácilmente usando React Router v7 y Intlayer.",
      fr: "Créez des applications multilingues facilement avec React Router v7 et Intlayer.",
    }),
    aboutLink: t({
      en: "Learn About Us",
      es: "Aprender Sobre Nosotros",
      fr: "En savoir plus sur nous",
    }),
    homeLink: t({
      en: "Home",
      es: "Inicio",
      fr: "Accueil",
    }),
  },
} satisfies Dictionary;

export default pageContent;
```

> Content files can live anywhere in the project: [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) set where Intlayer looks for them.

> With file-system routing, name this file `app/routes/($locale)._index.content.ts`.

> For more details, refer to the [content declaration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md).

- [content declaration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)

</Step>
<Step number={8} title="Create Locale-Aware Components">

Pick one of three approaches: a small component (the lightest), `localize()` (keeps the router's types) or the `navigation` option of the plugin (no import to change, for existing apps).

<Tabs group="localized-link">
  <Tab label="Component" value="component">

A component that localizes its destination with `localizeHref`:

```tsx fileName="app/components/localized-link.tsx"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { Link, type LinkProps } from "react-router";

export const LocalizedLink = ({ to, ...props }: LinkProps) => {
  const { locale } = useLocale();

  return <Link {...props} to={localizeHref(to, locale)} />;
};
```

- External links, relative paths (`#faq`, `../`) and files (`/logo.png`) are kept as is.

From code, localise the destination the same way. With the hook below, `navigate("/about")` goes to `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localizeHref } from "intlayer";
import { useLocale } from "react-intlayer";
import { type NavigateOptions, type To, useNavigate } from "react-router";

export const useLocalizedNavigate = () => {
  const navigate = useNavigate();
  const { locale } = useLocale();

  return (to: To, options?: NavigateOptions) =>
    navigate(localizeHref(to, locale), options);
};
```

  </Tab>
  <Tab label="localize()" value="localize">

Wrap `Link` (`react-router`) with `localize`: it keeps its props and types, and localises internal URLs for the current locale. A French user clicking `/about` lands on `/fr/about`.

```tsx fileName="app/components/localized-link.tsx"
import { localize } from "react-intlayer/navigation";
import { Link } from "react-router";

export const LocalizedLink = localize(Link);
```

- External links, relative paths (`#faq`, `../`) and files (`/logo.png`) are kept as is.
- Pass `locale` to link to another locale: `<LocalizedLink to="/about" locale="es">` links to `/es/about`.

`localize` also wraps navigation hooks. With the hook below, `navigate("/about")` goes to `/fr/about`:

```tsx fileName="app/hooks/useLocalizedNavigate.ts"
import { localize } from "react-intlayer/navigation";
import { useNavigate } from "react-router";

export const useLocalizedNavigate = localize(useNavigate);
```

  </Tab>
  <Tab label="Plugin" value="plugin">

The `navigation` option localizes `Link`, `NavLink`, `Navigate`, `useNavigate` (`react-router`) at build time, in your code only: imports stay unchanged and `<Link to="/about">` goes to `/fr/about`.

```ts fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";
import { reactRouterNavigation } from "vite-intlayer/navigation";

export default defineConfig({
  plugins: [reactRouter(), intlayer({ navigation: reactRouterNavigation() })],
});
```

With the plugin, links follow the current locale. For a link to another locale, as in a locale switcher, use `localize()` and its `locale` prop (previous tab).

  </Tab>
</Tabs>

</Step>
<Step number={9} title="Utilize Intlayer in Your Pages">

Read the content with `useIntlayer` in the component, and with `getIntlayer` in `meta`. Thanks to `validatePrefix`, the loader returns a 404 for a language you do not support, such as `/xx`.

#### Localised Home Page

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/routes/page.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/page";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/routes/($locale)._index.tsx"
import { getIntlayer, validatePrefix } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { data } from "react-router";

import { LocalizedLink } from "~/components/localized-link";
import type { Route } from "./+types/($locale)._index";

export const loader = ({ params }: Route.LoaderArgs) => {
  const { locale } = params;

  const { isValid } = validatePrefix(locale);

  if (!isValid) {
    throw data("Locale not supported", { status: 404 });
  }
};

export const meta: Route.MetaFunction = ({ params }) => {
  const content = getIntlayer("page", params.locale);

  return [
    { title: content.title },
    { content: content.description, name: "description" },
  ];
};

export default function Page() {
  const { title, description, aboutLink } = useIntlayer("page");

  return (
    <div>
      <h1>{title}</h1>
      <p>{description}</p>
      <nav>
        <LocalizedLink to="/about">{aboutLink}</LocalizedLink>
      </nav>
    </div>
  );
}
```

</Tab>
</Tabs>

> To Learn more about the `useIntlayer` hook, refer to the [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useIntlayer.md).

- [useIntlayer Hook Documentation | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useIntlayer.md)

> If your app already exists, the compiler and the `extract` command pull the text out of your components (step 13):

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md)

</Step>
<Step number={10} title="Create a Locale Switcher Component">

Each link opens the current page in another language, and `setLocale` saves the choice for the next visit. The component reads a `locale-switcher` content file with one field, `localeSwitcherLabel`:

<Tabs group="routing-type">
<Tab label="Config-based routing" value="config-based">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - e.g. FR */}
              {localeItem}
            </span>
            <span>
              {/* Language in current Locale - e.g. Francés with current locale set to Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Language in its own Locale - e.g. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Language in English - e.g. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
<Tab label="File-system routes" value="fs-routes">

```tsx fileName="app/components/locale-switcher.tsx"
import type { FC } from "react";

import {
  getHTMLTextDir,
  getLocaleName,
  getLocalizedUrl,
  getPathWithoutLocale,
  defaultLocale,
} from "intlayer";
import { useIntlayer, useLocale } from "react-intlayer";
import { Link, useLocation } from "react-router";

export const LocaleSwitcher: FC = () => {
  const { localeSwitcherLabel } = useIntlayer("locale-switcher");
  const { pathname } = useLocation();

  const { availableLocales, locale, setLocale } = useLocale();

  const pathWithoutLocale = getPathWithoutLocale(pathname);

  return (
    <ol>
      {availableLocales.map((localeItem) => (
        <li key={localeItem}>
          <Link
            aria-current={localeItem === locale ? "page" : undefined}
            aria-label={`${localeSwitcherLabel.value} ${getLocaleName(localeItem)}`}
            onClick={() => setLocale(localeItem)}
            reloadDocument // Reload the page to apply the new locale
            to={getLocalizedUrl(pathWithoutLocale, localeItem)}
          >
            <span>
              {/* Locale - e.g. FR */}
              {localeItem}
            </span>
            <span>
              {/* Language in current Locale - e.g. Francés with current locale set to Locales.SPANISH */}
              {getLocaleName(localeItem, locale)}
            </span>
            <span dir={getHTMLTextDir(localeItem)} lang={localeItem}>
              {/* Language in its own Locale - e.g. Français */}
              {getLocaleName(localeItem)}
            </span>
            <span dir="ltr" lang={defaultLocale}>
              {/* Language in English - e.g. French */}
              {getLocaleName(localeItem, defaultLocale)}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
};
```

</Tab>
</Tabs>

> To Learn more about the `useLocale` hook, refer to the [documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useLocale.md).

- [useLocale Hook Documentation | react-intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useLocale.md)

</Step>
<Step number={11} title="Add HTML Attributes Management">

This hook updates `lang` and `dir` on the `<html>` tag when the language changes. `dir` matters for right-to-left languages such as Arabic:

```tsx fileName="app/hooks/useI18nHTMLAttributes.tsx"
import { getHTMLTextDir } from "intlayer";
import { useEffect } from "react";
import { useLocale } from "react-intlayer";

export const useI18nHTMLAttributes = () => {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getHTMLTextDir(locale);
  }, [locale]);
};
```

Call it in the `App` component of `app/root.tsx`:

```tsx fileName="app/root.tsx"
import { Outlet } from "react-router";
import { useI18nHTMLAttributes } from "./hooks/useI18nHTMLAttributes";

export default function App() {
  useI18nHTMLAttributes();

  return <Outlet />;
}
```

</Step>
<Step number={12} title="Add middleware">

Since v9, the `intlayer()` plugin includes a proxy. On a URL without a locale, it reads the locale cookie, then the browser's languages, and redirects to the right language. Use `ignore` to leave your API routes alone.

> `react-router-serve` does not run the proxy: localised URLs still work, but visitors are not redirected. To redirect visitors in production too, use a Nitro build, which includes the proxy. On your own Node.js server, mount [`createIntlayerProxyHandler()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/vite-intlayer/intlayerProxy.md) from `vite-intlayer` as a middleware, and move the package to `dependencies`.

> To turn it off, set `routing.enableProxy` to `false` in `intlayer.config.ts`.

- [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v9.md)

```typescript {9,10,11} fileName="vite.config.ts"
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    reactRouter(),
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

</Step>
<Step number={13} title="Extract the content of your components" isOptional={true}>

In an existing app, you do not have to move the text by hand.

`intlayer extract` pulls it out of your components and writes a `.content` file next to each one. The compiler does the same at every build.

- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)
- [extractor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md)

The options are in the `compiler` section of `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... Rest of your config
  compiler: {
    /**
     * Indicates if the compiler should be enabled.
     */
    enabled: true,

    /**
     * Indicates if the components should be saved after being transformed.
     *
     * - If `true`, the compiler will rewrite the component file in the disk. So the transformation will be permanent, and the compiler will skip the transformation for the next process. That way, the compiler can transform the app, and then it can be removed.
     *
     * - If `false`, the compiler will inject the `useIntlayer()` function call into the code in the build output only, and keep the base codebase intact. The transformation will be done only in memory.
     */
    saveComponents: false,
  },
};

export default config;
```

<Tabs>
 <Tab value='Extract command'>

Run the extractor to transform your components and extract the content

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

 </Tab>
 <Tab value='Babel compiler'>

 <Tabs>
 <Tab value='intlayer >= 9'>

> The compiler is part of the `intlayer()` plugin: there is nothing to add.

 </Tab>
 <Tab value='intlayer < 9'>

Update your `vite.config.ts` to include the `intlayerCompiler` plugin:

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer, intlayerCompiler } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer(),
    intlayerCompiler(), // Adds the compiler plugin
  ],
});
```

 </Tab>
 </Tabs>

Then build the app, or start it in development:

```bash packageManager="npm"
npm run build # Or npm run dev
```

```bash packageManager="pnpm"
pnpm run build # Or pnpm run dev
```

```bash packageManager="yarn"
yarn build # Or yarn dev
```

```bash packageManager="bun"
bun run build # Or bun run dev
```

 </Tab>
</Tabs>

</Step>

</Steps>

## Configure TypeScript

Include the generated types to get autocompletion and type errors on your content.

`intlayer init` does it for you:

```json5 fileName="tsconfig.json"
{
  // ... your existing configurations
  include: [
    // ... your existing includes
    ".intlayer/**/*.ts", // Include the auto-generated types
  ],
}
```

## Git Configuration

The `.intlayer` folder is generated from your content files, so keep it out of Git.

`intlayer init` does it for you:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## VS Code Extension

Install the Intlayer extension for VS Code:

- [Install from the VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

![F12 on useIntlayer in Home.tsx opens the content file home.content.ts](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)

This extension provides:

- **Autocompletion** for translation keys.
- **Real-time error detection** for missing translations.
- **Inline previews** of translated content.
- **Quick actions** to easily create and update translations.

The extension also extracts the text of a component, and runs `build`, `fill` and `test` from its own tab. In other editors, the [LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md) adds navigation and autocompletion.

- [Intlayer VS Code Extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)

## Go Further

Translators can edit the text in the running app, or outside the code in Intlayer Studio:

![Visual editor: a text selected in the app, with its English, French and Spanish values in a side panel](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

## Documentation References

- [Intlayer Documentation](https://intlayer.org)
- [React Router v7 Documentation](https://reactrouter.com/)
- [useIntlayer hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useIntlayer.md)
- [useLocale hook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/packages/react-intlayer/useLocale.md)
- [Content Declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md)
- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

Your React Router v7 app now has one URL per language, typed content and a language switcher.

## Frequently Asked Questions

<FAQ>

<Question title="What are the different solutions available to internationalize a React Router v7 app?">

React Router v7 ships no message layer, so you pair it with an i18n library:

- **`react-i18next` / `i18next`**: Mature, but untyped by default and loaded by whole namespace.
- **`react-intl`** and **`Lingui`**: Lighter bundles and some typing, but catalogs stay centralised.
- **`Intlayer`**: Typing, tree shaking and editing tools rely on the same content files.

See [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md) and the [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md).

- [why Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/interest_of_intlayer.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)

</Question>
<Question title="How much does i18n add to my React Router bundle size?">

On TanStack Start, the library weighs 4.8 KB gzipped, against 13.0 KB for `use-intl` and 20.0 KB for `react-i18next` ([TanStack Start benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/tanstack.md)). The rest is your text: load one language at a time with [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md), and remove unused fields with the `purge` option ([bundle optimisation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)).

- [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md)
- [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/bundle_optimization.md)
- [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/benchmark/index.md)

</Question>
<Question title="Can I migrate from `react-i18next` or `react-intl` without rewriting my components?">

Yes. The [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md) expose the same API as `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` and `Lingui`, but read Intlayer dictionaries. Your components stay as they are. To switch to `useIntlayer` progressively, follow the [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration.md).

- [react-i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_react-i18next_to_intlayer.md)
- [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/migration_from_i18next_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compat/index.md)

</Question>
<Question title="Can I keep my existing JSON translation files?">

Yes. Point a [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/content_rules.md) at your JSON or gettext PO files, and Intlayer reads and writes them in place. On v9, use the [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md) and [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md) plugins. `.content` files can also be split [by language](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md).

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/per_locale_file.md)

</Question>
<Question title="Do I have to move my content key by key?">

No. [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md) pulls the text out of your components and writes a `.content` file next to each one.

The [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md) does the same at every build.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/compiler.md)

Text that only exists at runtime, such as API messages, still has to be declared.

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/extract.md)

</Question>
<Question title="What editor and AI agent tooling is available?">

Five pieces, all optional:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)**: opens the content file of a `useIntlayer` key, extracts the text of a component, and runs `build`, `fill` and `test`.
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)**: the same navigation in other editors, with previews and autocompletion of keys.
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)**: lets your AI assistant read the current docs and run commands such as `intlayer fill`.
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/agent_skills.md)**: teach your AI agent your routing setup and the content types.
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/eslint.md)**: the `no-raw-text` rule flags hardcoded text.

</Question>
<Question title="How do I add a locale segment to my routes?">

Start the route with `/:locale?`, or name the file `($locale).about.tsx` with file-system routing (step 5). In the loader, `validatePrefix` lets you return a 404 for a language you do not support (step 9).

</Question>
<Question title="Do I have to put the locale in the URL?">

No. `routing.mode` accepts `"prefix-no-default"` (the default: `/about` and `/fr/about`), `"prefix-all"`, `"no-prefix"` and `"search-params"`. Each language can also have [its own domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/custom_domains.md). In every case, `getMultilingualUrls` builds the `hreflang` links. See the [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)

</Question>
<Question title="Does it work with React Router in framework mode, with SSR and loaders?">

Yes. The content is in the HTML sent by the server. In a loader or an action, pass `params.locale` to `getIntlayer`, as `meta` does in step 9. On client navigation, `LocalizedLink` keeps the language.

</Question>
<Question title="How do I add hreflang tags for SEO?">

Build the URLs with `getMultilingualUrls`, and return them from the `meta` function of the route with an `x-default` entry. For the sitemap, `generateSitemap` writes the same links. Declare its route with `route("/sitemap.xml", "routes/sitemap.ts")`.

</Question>
<Question title="How do I build a language switcher that stays on the current page?">

Remove the locale from the current path with `getPathWithoutLocale`, then pass the path to `getLocalizedUrl` (step 10). To keep the query string, add `search` from `useLocation` to the path. To keep the scroll position, add `preventScrollReset` to the `Link`.

</Question>
<Question title="How do I translate the app automatically with AI?">

Run [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md). It translates the missing content with your own AI provider and API key. In [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/CI_CD.md), add `--git-diff` to translate only what changed on the branch.

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/CI_CD.md)

</Question>
<Question title="Does Intlayer support plurals, gender and rich text?">

Yes: [plural forms](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md), [gender based content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md), conditions, [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md), [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md), and [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/formatters.md) for numbers, dates and currencies.

- [plural forms](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/plurial.md)
- [gender based content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/gender.md)
- [insertions](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/markdown.md)
- [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/formatters.md)

</Question>
<Question title="How can translators edit the content without touching the code?">

In the [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md), they click a text in the running app, and the change is written to your content files. In [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md), content is managed outside the code, and [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md) updates the app without a deployment.

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)

</Question>
<Question title="What is the cost of the visual editor? Is it overkill if I don't need it?">

Nothing if you do not enable the [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md).

- [Intlayer visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)

Once enabled, it adds about 5 KB, loaded only when the editor is active. The interface itself runs in a separate app.

</Question>
<Question title="Is Intlayer free and open source?">

Yes, under the Apache 2.0 licence, commercial projects included. This covers the library, the CLI, the compiler and the visual editor. Hosted Intlayer Studio is an optional paid service, and you can [host it yourself](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md).

- [self hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)

</Question>

</FAQ>
