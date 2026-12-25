---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Chrome & Firefox Extension, i18n & SEO Scanner
description: Inspect the i18n setup of any website with the Intlayer Chrome extension. Detect the framework, i18n library, locales, hreflang and SEO tags, and run a full i18n SEO audit.
keywords:
  - Chrome Extension
  - i18n Scanner
  - hreflang Checker
  - Multilingual SEO
  - Intlayer
  - Localisation
  - Development Tools
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Check the analytics of a site, connect to a self-hosted Studio, test the live server"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Add WebMCP support for browser AI agents"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Initial history"
author: aymericzip
---

# Chrome & Firefox Extension: i18n & SEO Scanner

## Overview

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) is the official Chrome extension for **Intlayer**. Open it on any website to see how the site handles internationalisation: which framework and i18n library it uses, which locales it exposes, and whether its multilingual SEO tags are set up correctly.

It works on every website, whether or not it uses Intlayer.

![Intlayer Chrome Extension](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Chrome extension link](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox add-on link](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Features

- **Technology detection**: identifies the framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) and the i18n library (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Each detection shows the evidence that triggered it, such as a global variable, a cookie or a DOM marker.
- **Locales**: lists the locales found in the `lang` attribute, hreflang and `og:locale` tags, the URL locale prefix, and locale cookies or storage entries.
- **SEO i18n tags**: checks `html lang`, `html dir`, the canonical link, hreflang tags, `x-default`, `og:locale` and the ratio of localised internal links.
- **Navigate across locales**: switches the current page to any of its localised versions in one click, based on its hreflang tags.
- **Search in sitemap**: searches every page listed in the site's sitemap and opens it in the current tab.
- **Full audit**: runs the same audit as the [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) and shows a live score.
- **Analytics check**: on a site built with Intlayer, checks that its analytics reach your project in Studio.
- **Live server test**: on a site built with Intlayer, shows the feature flags its live server sends, and each change made in Studio as it arrives.
- **AI agent tools (WebMCP)**: lets an AI agent running in the browser inspect, navigate and audit the current website for you.

## Installation

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Install [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) from the Chrome Web Store, then pin it to your toolbar.

The extension works in Chrome and in any Chromium based browser that supports Chrome Web Store extensions (Edge, Brave, Arc, Opera).

  </Tab>
  <Tab label="Firefox" value="firefox">

Install [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) from Firefox Add-ons, then pin it to your toolbar.

  </Tab>
</Tabs>

## Usage

### Inspect a page

1. Open the website you want to inspect.
2. Click the **Intlayer i18n Scanner** icon in the toolbar.
3. The popup shows the **Detected technologies**, **Locales** and **SEO i18n tags** sections for the current page.

Detection runs locally in your browser, on the current tab only.

### Navigate between locales

![Intlayer Chrome Extension navigation](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

The **Navigate** section lists the **Localised versions** of the current page, read from its hreflang tags. Click a locale to open that version in the current tab.

Under **Sitemap pages**, type to search the URLs of the site's sitemap, then click a result to open it.

### Run a full audit

![Intlayer Chrome Extension audit score](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

Scroll to the **Full audit** section and click **Run full i18n audit**. Results stream in as each check completes, grouped into:

- **Page**: `html lang` and `dir` attributes, current locale, hreflang tags, `x-default`, canonical link, localised internal links, language selector, flag icons, and unused locale content shipped in the JavaScript bundle.
- **Robots.txt**: presence, and whether locale paths stay crawlable.
- **Sitemap**: presence, every locale listed, alternate links and `x-default`.
- **Domain**: number of locales discovered across the site.

Each check is marked as passed, warning or failed, and the score summarises the overall i18n SEO health of the page.

### Check the analytics of your site

1. Open your site. When Intlayer is detected, an **Analytics** line appears under **Detected technologies**.
2. Click **Sign in to Studio** if you are signed out, then return to the panel.
3. Click **Check analytics**. The check can take up to a minute.

Intlayer looks for a project of yours whose `auth.applicationURL` covers the site, then visits that URL from its server to see which access key the site uses. The panel shows when Studio last received a page view, or what to fix. The visit is not counted in your statistics.

### Test the live server

Click **Test live server** on the **Live content** line, shown when Intlayer is detected. No sign-in is needed. The panel lists the feature flags the site receives from [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/live-sync.md). Change a flag or a content in Studio: its name appears in the panel when the change reaches the site. If the test fails, the panel tells whether the live server is missing or its event stream is blocked, for example by a proxy that buffers responses.

### Connect to a self-hosted Studio

Open the account menu, expand **Studio instance**, then enter the `STUDIO_URL` and `BACKEND_URL` of your [self-hosted instance](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) and click **Connect**. The browser asks for access to the API host. The account and the analytics check then use your instance; full audits still run on `back.intlayer.org`.

### Use with an AI agent (WebMCP)

The extension supports [WebMCP](https://webmachinelearning.github.io/webmcp/), the browser standard that lets websites and extensions expose tools to AI agents running in the browser. While the popup is open, an agent can use the extension the same way you do, for example to:

- Explain how the current website handles internationalisation, and which Intlayer migration guide fits its i18n library.
- Browse the site: switch to a localised version of the page, or find and open a page listed in the sitemap.
- Run a full audit, summarise the failing checks and suggest how to fix them.
- Answer questions about Intlayer from its documentation.

## Privacy and permissions

The extension requests minimal permissions:

- **activeTab** and **scripting**: the detector runs only on the tab you are viewing, and only when you open the popup.
- **back.intlayer.org**: receives the URL of the inspected page with the technologies detected on it, the URL to scan when you run a full audit, and the origin of the site when you check its analytics. It also reads your Studio session. A self-hosted instance replaces it for the session and the analytics check.
- **mcp.intlayer.org**: contacted only when a WebMCP browser agent is available, to load the Intlayer documentation tools.

No browsing history is collected and nothing runs in the background.

## FAQ

<FAQ>

<Question title="Does the website need to use Intlayer?">

No. The extension inspects any website, whatever framework or i18n library it uses.

</Question>
<Question title="Why is a technology not detected?">

Detection relies on what the page exposes in the browser: global variables, cookies, meta tags and DOM markers. Some production builds strip these markers, so a library can be in use without leaving a visible trace.

</Question>
<Question title="How do I fix the issues found by the audit?">

Most checks map to a routing or metadata setting. With Intlayer, hreflang, canonical, `x-default`, localised links, sitemap and robots.txt are generated from your [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md). See the integration guide for your framework, for example [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md) or [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack.md).

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Related tools

- [VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/vs_code_extension.md)
- [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md)
- [LSP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/lsp.md)
