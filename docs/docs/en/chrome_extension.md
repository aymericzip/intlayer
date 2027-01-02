---
createdAt: 2026-09-22
updatedAt: 2026-12-27
priority: 6
title: Chrome & Firefox Extension, i18n & SEO Scanner
description: Inspect the i18n setup of any website with the Intlayer Chrome extension. Detect the framework, i18n library, locales, hreflang and SEO tags, and run a full i18n SEO audit.
keywords:
  - Chrome Extension
  - i18n Scanner
  - hreflang Checker
  - Multilingual SEO
  - Intlayer
  - Localization
  - Development Tools
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "Test the Intlayer features of a site (analytics, live content, feature flags, A/B tests, database), change its feature flags, connect to a self-hosted Studio"
  - version: 9.5.13
    date: 2026-09-30
    changes: "Add WebMCP support for browser AI agents"
  - version: 9.5.6
    date: 2026-09-22
    changes: "Init history"
author: aymericzip
---

# Chrome & Firefox Extension: i18n & SEO Scanner

## Overview

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) is the official Chrome extension for **Intlayer**. Open it on any website to see how the site handles internationalization: which framework and i18n library it uses, which locales it exposes, and whether its multilingual SEO tags are set up correctly.

It works on every website, whether or not it uses Intlayer.

![Intlayer Chrome Extension](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.webp?raw=true)

[Chrome extension link](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox add-on link](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## Features

- **Technology detection**: identifies the framework (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) and the i18n library (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang). Each detection shows the evidence that triggered it, such as a global variable, a cookie or a DOM marker.
- **Locales**: lists the locales found in the `lang` attribute, hreflang and `og:locale` tags, the URL locale prefix, and locale cookies or storage entries.
- **SEO i18n tags**: checks `html lang`, `html dir`, the canonical link, hreflang tags, `x-default`, `og:locale` and the ratio of localized internal links.
- **Navigate across locales**: switches the current page to any of its localized versions in one click, based on its hreflang tags.
- **Search in sitemap**: searches every page listed in the site's sitemap and opens it in the current tab.
- **Full audit**: runs the same audit as the [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) and shows a live score.
- **Intlayer features**: on your site built with Intlayer, tests its analytics and live content, changes its feature flags, previews its A/B tests and lists its database tables.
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

![Intlayer Chrome Extension navigation](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.webp?raw=true)

The **Navigate** section lists the **Localized versions** of the current page, read from its hreflang tags. Click a locale to open that version in the current tab.

Under **Sitemap pages**, type to search the URLs of the site's sitemap, then click a result to open it.

### Run a full audit

![Intlayer Chrome Extension audit score](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.webp?raw=true)

Scroll to the **Full audit** section and click **Run full i18n audit**. Results stream in as each check completes, grouped into:

- **Page**: `html lang` and `dir` attributes, current locale, hreflang tags, `x-default`, canonical link, localized internal links, language selector, flag icons, and unused locale content shipped in the JavaScript bundle.
- **Robots.txt**: presence, and whether locale paths stay crawlable.
- **Sitemap**: presence, every locale listed, alternate links and `x-default`.
- **Domain**: number of locales discovered across the site.

Each check is marked as passed, warning or failed, and the score summarizes the overall i18n SEO health of the page.

### Test the Intlayer features of your site

When Intlayer is detected on the page, an **Intlayer features** section appears under **Detected technologies**.

1. Click **Sign in to Studio** if you are signed out. For a self-hosted Studio, [set its address](#connect-to-a-self-hosted-studio) first.
2. Return to the panel. It selects the project on its own: it reads the public access key (`auth.clientId`) in the code of the site and finds the project that owns it. Without a key, it looks for your projects whose `auth.applicationURL` covers the site. It then lists the features the project uses.
3. Pick the project and the environment if you have several, to see another one.

**Show unused features** lists the others, with a link to their documentation. If a feature you use is listed there, run `npx intlayer config push` again: the extension reads the configuration stored in Studio.

#### Analytics

The panel shows the statistics of the page you are viewing over the last 30 days: its views per day and per language, its visits, and those of the last 30 minutes. Every language of the page is counted together, and the visits of your team are left out.

Click **Check analytics**. The Intlayer server visits your `auth.applicationURL` to see whether the SDK is there and which access key it uses. The check can take up to a minute, and the visit is not counted in your statistics. The panel shows when Studio last received a page view, or what to fix. See [Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/analytics.md#checking-that-it-works).

#### Live content

Click **Test live server**. Studio sends a test to your [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) server, and the panel shows whether each link works: from Studio to `intlayer live`, between `intlayer live` and your web server, then to the page. It works in proxy mode and on its own port.

The panel then lists the feature flags the site receives. Change a flag or a content in Studio: its name appears when the change reaches the site.

#### Feature flags

The panel lists the [flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md) of the environment, and changes their value as in Studio. A change applies to every visitor of the environment, and asks for a confirmation in production. A flag with rules shows how many apply before its value.

Choose **This tab** to try a value without changing it for your visitors: the page reloads with the flag forced, and **Stop the preview** removes it. It is the only choice when your role does not allow writing flags: the panel then says why. It also works on a static site, which no `intlayer live` server updates.

#### A/B tests

The panel lists the [experiments](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/ab_testing.md) and their arms. Click an arm to see it in the current tab. Only this tab changes, and these visits do not count in the results. **Stop the preview** goes back to the arm you were assigned.

#### Database

The panel lists the tables of [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_database.md), with their number of records and whether visitors can read them.

### Connect to a self-hosted Studio

Open the account menu, expand **Studio instance**, then enter the `STUDIO_URL` and `BACKEND_URL` of your [self-hosted instance](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/self_hosting.md) and click **Connect**. The browser asks for access to the API host. The account and the Intlayer features then use your instance; full audits still run on `back.intlayer.org`.

### Use with an AI agent (WebMCP)

The extension supports [WebMCP](https://webmachinelearning.github.io/webmcp/), the browser standard that lets websites and extensions expose tools to AI agents running in the browser. While the popup is open, an agent can use the extension the same way you do, for example to:

- Explain how the current website handles internationalization, and which Intlayer migration guide fits its i18n library.
- Browse the site: switch to a localized version of the page, or find and open a page listed in the sitemap.
- Run a full audit, summarize the failing checks and suggest how to fix them.
- Answer questions about Intlayer from its documentation.

## Privacy and permissions

The extension requests minimal permissions:

- **activeTab** and **scripting**: the detector runs only on the tab you are viewing, and only when you open the popup.
- **back.intlayer.org**: receives the URL of the inspected page with the technologies detected on it, the URL to scan when you run a full audit, and, when you test the Intlayer features of a site, its origin, its public access key and the path of the page, without its query. It also reads your Studio session, and changes a feature flag when you ask for it. A self-hosted instance replaces it for the session and the Intlayer features.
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

Most checks map to a routing or metadata setting. With Intlayer, hreflang, canonical, `x-default`, localized links, sitemap and robots.txt are generated from your [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md). See the integration guide for your framework, for example [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nuxt.md) or [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_tanstack.md).

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_with_tanstack.md)

</Question>

</FAQ>

## Related tools

- [VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/vs_code_extension.md)
- [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md)
- [LSP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/lsp.md)
