---
createdAt: 2026-09-19
updatedAt: 2026-12-25
priority: 5
title: remix-intlayer Package Documentation
description: Remix 3 integration for Intlayer, providing middleware, context, hooks, and formatters for locale-based routing and content management.
keywords:
  - remix-intlayer
  - remix
  - remix-3
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - remix-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Add `getEditorProps` and the `remix-intlayer/editor` subpath"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Add `setVariant`, `serializeLocaleCookies`, the `remix-intlayer/flags` and `remix-intlayer/analytics` subpaths, and document the return value of `useIntl`"
  - version: 9.12.0
    date: 2026-12-12
    changes: "Add the `remix-intlayer/navigation` and `remix-intlayer/jsx-runtime` subpaths"
  - version: 9.5.5
    date: 2026-09-19
    changes: "Unified documentation for all exports"
author: aymericzip
---

# remix-intlayer Package

The `remix-intlayer` package provides the necessary tools to integrate Intlayer into Remix 3 applications. Built entirely on web standards (`Request`, `Response`, `Headers`, and `URL`), it offers a router middleware for locale-based routing and internal rewrites, context storage, hooks, and formatting utilities for seamless multilingual content management.

## Installation

```bash
npm install remix-intlayer
```

## Exports

### Middleware

Import:

```tsx
import { intlayer } from "remix-intlayer";
```

| Function   | Description                                                                                                                                                                                            | Related Doc                                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `intlayer` | Remix 3 router middleware that handles locale-based routing (redirects and internal rewrites), resolves the request locale, persists it in cookies/headers, and establishes the request context scope. | [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/remix-intlayer/intlayerMiddleware.md) |

### Context

Import:

```tsx
import { Intlayer, INTLAYER_CONTEXT_PROPERTY } from "remix-intlayer";
```

| Export                      | Type         | Description                                                                                                                                        | Related Doc                                                                                                   |
| --------------------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Intlayer`                  | `ContextKey` | RequestContext key holding the `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) for the current request.                            | [Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/remix-intlayer/Intlayer.md) |
| `INTLAYER_CONTEXT_PROPERTY` | `string`     | Property name (`'intlayer'`) installed directly on the request context, allowing access via `context.intlayer` as well as `context.get(Intlayer)`. | -                                                                                                             |

### Hooks

Import:

```tsx
import { useIntlayer, useDictionary, useLocale } from "remix-intlayer";
```

| Hook            | Description                                                                                                                                                  | Related Doc                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`   | Picks one dictionary by its key and returns its content for the locale of the request being handled. Automatically reads from the request context / storage. | [useIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/remix-intlayer/useIntlayer.md)     |
| `useDictionary` | Transforms an imported dictionary object and returns its content for the current request locale. Supports selector overrides.                                | [useDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/remix-intlayer/useDictionary.md) |
| `useLocale`     | Returns the resolved locale of the current request, along with the configured `defaultLocale` and `availableLocales`.                                        | [useLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/packages/remix-intlayer/useLocale.md)         |

### Utilities

Import:

```tsx
import {
  createLocaleRouting,
  getAnalyticsProps,
  getIntlayerState,
  serializeLocaleCookies,
  setVariant,
} from "remix-intlayer";
```

| Function                 | Description                                                                                                                                                                         | Related Doc |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `createLocaleRouting`    | Pure function that computes locale routing decisions (`redirect`, `rewrite`, or `pass`) given a request, configuration, and options.                                                | -           |
| `getIntlayerState`       | Reads the current `IntlayerState` (`locale`, `defaultLocale`, `availableLocales`) from the `AsyncLocalStorage` request scope outside of React components.                           | -           |
| `setVariant`             | Sets the ambient variant of the request being handled: every later `useIntlayer` / `useDictionary` of that request reads it, as the `variant` prop of the React `IntlayerProvider`. | -           |
| `serializeLocaleCookies` | Returns the `document.cookie` strings that store a locale. Pass them to a client entry of a locale switcher, which writes them before it navigates.                                 | -           |
| `getAnalyticsProps`      | Props of the `IntlayerAnalytics` client entry for the request being handled: client settings of `intlayer.config.ts`, locale, visitor, and experiments.                             | -           |

### Formatters (remix-intlayer/format)

Import:

```tsx
import {
  useIntl,
  useDate,
  useNumber,
  useCurrency,
  usePercentage,
  useRelativeTime,
  useList,
  useUnit,
  useCompact,
} from "remix-intlayer/format";
```

| Hook              | Description                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| `useIntl`         | Returns `{ intl, subscribe }`: `intl` is the cached Intl bound to the request locale. See the note below. |
| `useDate`         | Returns a date formatting function pre-bound to the request locale (`Intl.DateTimeFormat`).               |
| `useNumber`       | Returns a number formatting function pre-bound to the request locale (`Intl.NumberFormat`).               |
| `useCurrency`     | Returns a currency formatting function pre-bound to the request locale.                                   |
| `usePercentage`   | Returns a percentage formatting function pre-bound to the request locale.                                 |
| `useRelativeTime` | Returns a relative time formatting function pre-bound to the request locale (`Intl.RelativeTimeFormat`).  |
| `useList`         | Returns a list formatting function pre-bound to the request locale (`Intl.ListFormat`).                   |
| `useUnit`         | Returns a unit formatting function pre-bound to the request locale.                                       |
| `useCompact`      | Returns a compact number formatting function pre-bound to the request locale (e.g. `1.5K`).               |

`useIntl()` returns `{ intl, subscribe }`, where `react-intlayer` returns the Intl object itself. Destructure it: `const { intl } = useIntl();`. `subscribe` calls back with a new `intl` when the locale changes in the browser. A server component renders once per request: read `intl` directly.

### HTML Utilities (remix-intlayer/html)

Import:

```tsx
import { renderHTML, useHTML, useHTMLRenderer } from "remix-intlayer/html";
```

| Export            | Type       | Description                                                     |
| ----------------- | ---------- | --------------------------------------------------------------- |
| `renderHTML`      | `Function` | Standalone utility function to render HTML nodes outside of UI. |
| `useHTML`         | `Hook`     | Hook to get the HTML provider context and configuration.        |
| `useHTMLRenderer` | `Hook`     | Hook to obtain a pre-configured HTML renderer function.         |

### Markdown Utilities (remix-intlayer/markdown)

Import:

```tsx
import {
  compileMarkdown,
  renderMarkdown,
  parseMarkdown,
  useMarkdown,
  useMarkdownRenderer,
} from "remix-intlayer/markdown";
```

| Export                | Type       | Description                                                 |
| --------------------- | ---------- | ----------------------------------------------------------- |
| `compileMarkdown`     | `Function` | Compiles markdown strings into structured representation.   |
| `renderMarkdown`      | `Function` | Renders markdown content into output nodes.                 |
| `parseMarkdown`       | `Function` | Parses raw markdown content into an AST.                    |
| `useMarkdown`         | `Hook`     | Hook to get the markdown provider context.                  |
| `useMarkdownRenderer` | `Hook`     | Hook to obtain a pre-configured Markdown renderer function. |

### Localized navigation

Localizes links and redirects for the locale of the request: `/about` goes to `/fr/about`. See [Internationalized Links](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_remix_3.md).

| Export (`remix-intlayer/navigation`) | Description                                                                                                             |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `localize`                           | Wraps a function, such as `redirect` (`remix/response/redirect`), so its destinations follow the locale of the request. |

```tsx
import { localize } from "remix-intlayer/navigation";
```

Set `"jsxImportSource": "remix-intlayer"` in `tsconfig.json` (`remix-intlayer/jsx-runtime`) to localize the `href` of your `<a>` elements when they render.

### Feature flags (remix-intlayer/flags)

```tsx
import { getFlag, getFlags, useFlag, useFlags } from "remix-intlayer/flags";
```

| Export                  | Description                                                                                                                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `useFlag` / `getFlag`   | Value of a flag of `intlayer.config.ts` for the visitor of the request: its `INTLAYER_VISITOR` cookie, locale, path, country, device, and the values forced with `?intlayer_force=`. |
| `useFlags` / `getFlags` | Values of every flag, by key, for the visitor of the request.                                                                                                                        |

The `intlayer()` middleware sets the visitor of each request. The `INTLAYER_VISITOR` cookie is written only when a flag or an experiment reads the visitor id.

### Analytics (remix-intlayer/analytics)

Install `@intlayer/analytics`, then render the client entry in the document with the props read on the server:

```tsx fileName="src/views/Document.tsx"
import { getAnalyticsProps } from "remix-intlayer";
import { IntlayerAnalytics } from "remix-intlayer/analytics";

<body>
  {children}
  <IntlayerAnalytics {...getAnalyticsProps()} />
</body>;
```

| Export              | Description                                                                                                                                   |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerAnalytics` | Client entry that starts the analytics client in the browser: page views, locale changes, and content exposures.                              |
| `useTracker`        | Returns `{ track }`, to record a goal from a client entry: `track('signup', { value: 49 })`. A no-op on the server and when analytics is off. |

The settings come from the server as props, so the browser never reads the configuration. Serve `remix-intlayer` with the asset server (`allowPackages`).

### Visual editor (remix-intlayer/editor)

Install `@intlayer/editor`, then render the client entry in the document with the props read on the server:

```tsx fileName="src/views/Document.tsx"
import { getEditorProps } from "remix-intlayer";
import { IntlayerEditor } from "remix-intlayer/editor";

<body>
  {children}
  <IntlayerEditor {...getEditorProps()} />
</body>;
```

| Export           | Description                                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `IntlayerEditor` | Client entry that connects the page to the visual editor and to Intlayer Studio. Loads nothing when the page is not in a frame. |

`getEditorProps` comes from `remix-intlayer`. Serve `remix-intlayer` with the asset server (`allowPackages`).

### Types

Import:

```tsx
import type {
  IntlayerState,
  IntlayerMiddlewareOptions,
  LocaleRoutingOptions,
  LocaleRoutingAction,
  LocaleRoutingRequest,
  UseLocaleResult,
} from "remix-intlayer";
```

| Type                        | Description                                                                                                     |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `IntlayerState`             | The state object holding `locale`, `defaultLocale`, and `availableLocales` stored in the Remix request context. |
| `IntlayerMiddlewareOptions` | Configuration options passed to the `intlayer()` middleware.                                                    |
| `LocaleRoutingOptions`      | Options customizing locale prefixing, detection, and redirects.                                                 |
| `LocaleRoutingAction`       | Discriminated union representing the routing decision: `redirect`, `rewrite`, or `pass`.                        |
| `LocaleRoutingRequest`      | Minimal request representation required by `createLocaleRouting`.                                               |
| `UseLocaleResult`           | Return type of `useLocale()`, containing `locale`, `defaultLocale`, and `availableLocales`.                     |
