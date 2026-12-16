---
name: intlayer-analytics
description: Tracks page views, content exposure and A/B test conversions with Intlayer Analytics (`@intlayer/analytics`). Use when the user asks to "add analytics", "A/B test a translation / copy", "track a conversion", "see which locale or content performs", "turn tracking off", or uses `useExperiment`, `useConversion` or the `analytics` config block.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: Apache-2.0
  category: productivity
  tags: [i18n, analytics, ab-testing, conversions, privacy]
  documentation: https://intlayer.org/doc/concept/analytics
  support: contact@intlayer.org
---

# Intlayer Analytics

Installing `@intlayer/analytics` turns analytics on, with no tracking code to write:

- the Intlayer provider records a `page_view` on load, route change and locale switch;
- `useIntlayer` records a `content_exposure` per dictionary key, key path, locale and variant displayed;
- `useConversion()` records a goal reached, for A/B tests.

Events are batched into one request about every 20 seconds. No cookies, no IP stored, country only.

## Enable and configure

`@intlayer/analytics` is an optional dependency of every framework package: add it explicitly if the install skips optional dependencies. It reuses the `editor` block.

```ts fileName="intlayer.config.ts"
editor: {
  clientId: process.env.INTLAYER_CLIENT_ID, // public project key: analytics stays off without it
  // backendURL: ingestion endpoint, already points at a self-hosted instance
},
analytics: {
  enabled: process.env.NODE_ENV === 'production', // default true; false removes it from the bundle
  flushInterval: 20_000, // ms between two batched requests
  sampleRate: 1, // fraction of sessions recorded, 0 to 1
},
```

- Analytics is off, and dead-code eliminated, when the package is missing, `enabled` is `false` or `clientId` is unset. Sessions inside the visual editor are never counted.
- Analytics never uses `editor.clientSecret`. Never expose it to the browser.

## A/B test content

1. Declare the alternatives as dictionary [variants](https://intlayer.org/doc/concept/variants.md) (`variant: "black_friday"`).
2. `useExperiment(experimentKey, variants, weights?)` assigns the session to a variant, with no server round-trip, and records the exposure used as the denominator. The first variant is the control.
3. Render the variant in a child that mounts once `isAssigned` is true.
4. `useConversion()` attributes a goal to that variant.

```tsx fileName="Hero.tsx"
import { useIntlayer } from "react-intlayer";
import { useConversion, useExperiment } from "react-intlayer/analytics";

export const Hero = () => {
  const { variant, isAssigned } = useExperiment(
    "homepage-hero",
    ["default", "black_friday"],
    [9, 1] // optional weights
  );

  if (!isAssigned) return null; // no flash of the control

  return <HeroBanner variant={variant} />;
};

const HeroBanner = ({ variant }: { variant: string }) => {
  const { headline, cta } = useIntlayer("hero-banner", { variant });
  const trackConversion = useConversion();

  return (
    <section>
      <h1>{headline}</h1>
      <button
        onClick={() =>
          trackConversion({
            experimentKey: "homepage-hero", // same key as useExperiment
            variant,
            goal: "cta_click",
            // value: 49, optional (revenue)
          })
        }
      >
        {cta}
      </button>
    </section>
  );
};
```

## Rules

- Import the hooks from the `/analytics` entry point (`react-intlayer/analytics`, `next-intlayer/analytics`, `vue-intlayer/analytics`, `svelte-intlayer/analytics`, `preact-intlayer/analytics`, `solid-intlayer/analytics`, `angular-intlayer/analytics`), never from the package root.
- Next.js: both hooks are client hooks, mark the component `"use client"`.
- `useExperiment` returns plain values in React, Preact and Next.js, `Ref`s in Vue, stores in Svelte (`$variant`), accessors in Solid (`variant()`) and signals in Angular (`variant()`).
- Read the variant in a child component: in Vue, Svelte, Solid and Angular the `useIntlayer` selector is captured at setup.
- For an experiment covering a whole page, set `variant` on the provider ([ambient variant](https://intlayer.org/doc/concept/variants.md)) instead of passing it to each `useIntlayer`.
- `getGlobalAnalyticsClient()?.getVariant(...)` from `@intlayer/analytics/client` only assigns a variant and records no exposure. Prefer `useExperiment`.
- Never call `useConversion` with a variant the session was not assigned: results compare exposures and conversions per variant.

## Read the results

The **Analytics** page of the dashboard shows visitors, page views, locales and countries. Results are also available from code, server-side only (the CMS client signs in with `clientSecret`):

```ts fileName="scripts/analytics.ts"
import { createIntlayerCMS } from "@intlayer/api";
import { analyticsEndpoint } from "@intlayer/api/analytics";

const analytics = analyticsEndpoint(createIntlayerCMS());

const { data: audience } = await analytics.getAudience(30); // visitors, page views, locales, countries
const { data: exposures } = await analytics.getContentStats(); // per dictionary key / key path / locale
const { data: results } = await analytics.getExperimentResults("homepage-hero"); // conversion rate + significance per variant
```

With an access key, the [MCP server](https://intlayer.org/doc/mcp-server.md) gives an AI agent the same analytics alongside the dictionaries.

## References

- [Intlayer Analytics](https://intlayer.org/doc/concept/analytics.md)
- [Variants](https://intlayer.org/doc/concept/variants.md)
- [Configuration](https://intlayer.org/doc/concept/configuration.md)
- [CMS](https://intlayer.org/doc/concept/cms.md)
- [MCP Server](https://intlayer.org/doc/mcp-server.md)
