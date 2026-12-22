---
name: intlayer-analytics
description: Tracks page views, content exposure and A/B test conversions with Intlayer Analytics (`@intlayer/analytics`). Use when the user asks to "add analytics", "A/B test a translation / copy", "track a conversion", "see which locale or content performs", "turn tracking off", or uses `useTracker` or the `analytics` config block.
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
- `useTracker()` gives `track(goal)`, which records a goal reached, counted for every running experiment.

Events are batched into one request about every 20 seconds. No cookies, no IP stored, country only.

## Enable and configure

`@intlayer/analytics` is an optional dependency of every framework package: add it explicitly if the install skips optional dependencies. It reuses the `auth` and `studio` blocks.

```ts fileName="intlayer.config.ts"
auth: {
  clientId: process.env.INTLAYER_CLIENT_ID, // public project key: analytics stays off without it
},
studio: {
  // backendURL: ingestion endpoint, already points at a self-hosted instance
},
analytics: {
  enabled: process.env.NODE_ENV === 'production', // default true; false removes it from the bundle
  flushInterval: 20_000, // ms between two batched requests
  sampleRate: 1, // fraction of sessions recorded, 0 to 1
},
```

- Analytics is off, and dead-code eliminated, when the package is missing, `enabled` is `false` or `clientId` is unset. Sessions inside the visual editor are never counted.
- Analytics never uses `auth.clientSecret`. Never expose it to the browser.

## Track goals and A/B test content

Experiments are declared in `intlayer.config.ts` (`experiments`, see the [A/B testing](https://intlayer.org/doc/concept/ab-testing.md) doc): the flag decides each visitor's arm and the dictionary variant served. Analytics records that arm on every page view. Nothing to pass by hand.

```tsx fileName="Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

## Rules

- Import `useTracker` from the `/analytics` entry point (`react-intlayer/analytics`, `next-intlayer/analytics`, `vue-intlayer/analytics`, `svelte-intlayer/analytics`, `preact-intlayer/analytics`, `solid-intlayer/analytics`, `angular-intlayer/analytics`), never from the package root.
- Next.js: `useTracker` is a client hook, mark the component `"use client"`.
- `track(goal, { value })` sums `value` per goal (revenue). Use the same goal key as the experiment's goal in the dashboard.
- Goals are sent at once, never sampled out. Bots are ignored. Forced arms (`?intlayer_force=`) and visitors outside an experiment are not counted in its results.
- Each goal shows in the **Signals** section of the dashboard Analytics page, with the experiments that counted it.

## Read the results

The **Analytics** page of the dashboard shows visitors, page views, locales and countries. Results are also available from code, server-side only (Studio client signs in with `clientSecret`):

```ts fileName="scripts/analytics.ts"
import { createIntlayerCMS } from "@intlayer/api";
import { analyticsEndpoint } from "@intlayer/api/analytics";

const analytics = analyticsEndpoint(createIntlayerCMS());

const { data: audience } = await analytics.getAudience(30); // visitors, page views, locales, countries
const { data: exposures } = await analytics.getContentStats(); // per dictionary key / key path / locale
```

With an access key, the [MCP server](https://intlayer.org/doc/mcp-server.md) gives an AI agent the same analytics alongside the dictionaries.

## References

- [Intlayer Analytics](https://intlayer.org/doc/concept/analytics.md)
- [Variants](https://intlayer.org/doc/concept/variants.md)
- [Configuration](https://intlayer.org/doc/concept/configuration.md)
- [Studio](https://intlayer.org/doc/concept/studio.md)
- [MCP Server](https://intlayer.org/doc/mcp-server.md)
