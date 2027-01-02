---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Custom Domains: One Domain per Locale"
description: Learn how to configure domain-based locale routing in Intlayer to serve different locales from dedicated hostnames.
keywords:
  - Custom Domains
  - Domain Routing
  - Routing
  - Internationalisation
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "Narrow the return type of getLocalizedUrl and getLocalizedPath from routing.domains, and emit domain-aware sitemap alternates."
  - version: 8.7.0
    date: 2026-04-03
    changes: "Add domain-based locale routing via routing.domains configuration."
author: aymericzip
---

# Custom Domains

Intlayer supports domain-based locale routing, allowing you to serve specific locales from dedicated hostnames. For example, Chinese visitors can be directed to `intlayer.cn` instead of `intlayer.org/zh`.

## How It Works

The `domains` map in `routing` associates each locale with a hostname. Intlayer uses this map in two places:

1. **URL generation** (`getLocalizedUrl`): when the target locale lives on a _different_ domain than the current page, an absolute URL is returned (e.g. `https://intlayer.cn/about`). When both domains match, a relative URL is returned (e.g. `/fr/about`).
2. **Server proxy** (Next.js & Vite): incoming requests are redirected or rewritten based on the domain they arrive on.

### Exclusive vs. shared domains

- **Exclusive domain** - only one locale maps to that hostname (e.g. `zh → intlayer.cn`). The domain itself identifies the locale, so no locale prefix is added to the path. `https://intlayer.cn/about` serves Chinese content.
- **Shared domain** - multiple locales map to the same hostname (e.g. `en` and `fr` both map to `intlayer.org`). Normal prefix-based routing applies. `intlayer.org/fr/about` serves French content.

## Configuration

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalisation: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Shared domain - en and fr use prefix routing on intlayer.org
      en: "intlayer.org",
      // Exclusive domain - zh has its own hostname, no /zh/ prefix needed
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

Locales that are not listed in `domains` continue to use the standard prefix routing without any domain override.

## URL Generation

### Same-domain locale (relative URL)

```ts
// Current page: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (default locale, no prefix)
```

### Cross-domain locale (absolute URL)

```ts
// Current page: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (exclusive domain, no /zh/ prefix)
```

### Serving from the locale's own domain

```ts
// Current page: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (already on the correct domain - relative URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (cross-domain link back to intlayer.org)
```

### Current domain auto-detection

`currentDomain` is optional. When omitted, `getLocalizedUrl` resolves it in this order:

1. The hostname of an absolute input URL (e.g. `https://intlayer.org/about` → `intlayer.org`).
2. `window.location.hostname` in browser environments.
3. If neither is available (SSR, static generation), the absolute URL on the locale's domain is returned - this is the safe fallback. A relative URL could not be trusted there: the prefix of an exclusive-domain locale is already stripped, so it would resolve to the wrong locale on whichever domain happens to serve the page.

```ts
// Browser - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (auto-detected from window)

// From an absolute URL - domain detected automatically
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### `getMultilingualUrls` with domains

`getMultilingualUrls` calls `getLocalizedUrl` for every locale, so it produces a mix of relative and absolute URLs depending on the caller's domain:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

These absolute URLs are ready to use in `<link rel="alternate" hreflang="...">` tags for SEO.

## Type Inference

`routing.domains` is serialized into the generated module augmentation, so
`getLocalizedUrl` and `getLocalizedPath` narrow their return type to the exact
URL a domain-routed locale resolves to, the prefix suppression included.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (never an origin, and no /zh/ prefix)
```

The URL type is the **union** of the two values the function can return: the
absolute URL on the locale's domain, and the relative one it returns when the
page being rendered already lives on that domain. `getLocalizedPath` has no such
ambiguity - it never emits an origin - so it stays a single literal.

Locales that share a domain keep their normal prefix in the type as well:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> Regenerate the types (`npx intlayer build`, or any dev server run) after
> changing `routing.domains` - the narrowing comes from the generated
> `__RoutingRegistry`, not from the config file itself.

## Proxy Behaviour

### Next.js

The `intlayerProxy` middleware handles domain routing automatically. Add it to your `middleware.ts`:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Redirect** - request arrives on the wrong domain for a given locale prefix:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Rewrite** - request arrives on the locale's exclusive domain without a prefix:

```
GET intlayer.cn/about
→ rewrite to /zh/about  (internal Next.js routing only, URL stays clean)
```

### Vite

The `intlayerProxy` Vite plugin applies the same logic during development:

> Since Intlayer v9, `intlayerProxy()` is bundled directly into the `intlayer()` plugin and enabled by default through the `routing.enableProxy` option (`true` by default). Registering it separately as shown below is now optional. It is kept for backward compatibility and for setups that need to control plugin order. Set `routing.enableProxy: false` to opt out.

- [v9 release notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Note**: in local development you are typically on `localhost`, so cross-domain redirects will point to the live domains rather than another local port. Use a hosts-file override (e.g. `127.0.0.1 intlayer.cn`) or a reverse proxy if you need to test multi-domain routing locally.

## Locale Switcher

The `useLocale` hook from `next-intlayer` handles domain-aware navigation automatically. When a user switches to a locale on a different domain the hook performs a full-page navigation (`window.location.href`) instead of a client-side router push, because the Next.js router cannot cross origins.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((l) => (
        <li key={l}>
          <button
            onClick={() => setLocale(l)}
            aria-current={l === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

No extra configuration is required - `useLocale` detects `window.location.hostname` internally and decides between `router.replace` (same domain) and `window.location.href` (cross-domain).

## SEO: `hreflang` Alternate Links

Domain-based routing is commonly used together with `hreflang` to tell search engines which URL to index for each language. Use `getMultilingualUrls` to generate the full set of alternate URLs:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // e.g. "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

This produces:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Core Utilities

| Utility                                           | Description                                                                                       |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `getLocalizedUrl(url, locale, { currentDomain })` | Returns relative or absolute URL depending on whether the target locale is on the current domain. |
| `getMultilingualUrls(url, { currentDomain })`     | Returns a locale-keyed map of localised URLs, mixing relative and absolute as needed.             |
| `getPrefix(locale, { domains })`                  | Returns an empty prefix for exclusive-domain locales, normal prefix otherwise.                    |
| `getLocalizedPath(path, locale, { domains })`     | Returns the path served on the locale's domain, without its prefix - never an origin.             |
| `generateSitemap(entries, { domains })`           | Emits `hreflang` alternates pointing at each locale's own domain.                                 |

## Frequently Asked Questions

<FAQ>

<Question title="Can I use subdomains like fr.example.com for each language in Intlayer?">

Yes. Each value of `routing.domains` is a hostname, so a subdomain works like a separate domain. With `{ en: "example.com", fr: "fr.example.com" }`, French pages are served from `fr.example.com` without a `/fr` prefix, because that hostname belongs to a single locale. Point each subdomain at the same application, and the Intlayer proxy reads the locale from the request hostname.

</Question>

<Question title="Should I use separate domains, subdomains or subfolders for a multilingual site?">

Intlayer supports all three. Subfolders (`/fr/about`) are the default and need one hostname. Subdomains (`fr.example.com`) and country domains (`example.fr`) go through `routing.domains`, and need DNS and hosting setup for each hostname. Search engines accept each layout when pages declare `hreflang` alternates. You can also mix them: give one locale its own domain and keep the others on prefixes. See [routing configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md).

</Question>

<Question title="Does the language a user picked carry over between locale domains?">

With prefix routing, a domain mapped to a single locale decides on its own: `intlayer.cn/about` serves Chinese whatever locale was stored before. Browsers also scope cookies and `localStorage` to their host, so a choice saved on `intlayer.org` is not readable on `intlayer.cn`. Use a locale switcher that links to the target domain, which `useLocale` from `next-intlayer` does for you.

</Question>

</FAQ>
