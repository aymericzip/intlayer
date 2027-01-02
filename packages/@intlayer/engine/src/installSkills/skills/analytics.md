---
name: intlayer-analytics
description: Tracks page views, content exposure and A/B test conversions with Intlayer Analytics (`@intlayer/analytics`). Use when the user asks to "add analytics", "identify signed-in users", "build a funnel", "A/B test a translation / copy", "track a conversion", "see which locale or content performs", "turn tracking off", or uses `useTracker` or the `analytics` config block.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: MIT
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

## Signed-in users

`identify()` counts a signed-in user once a day across devices. The token is the JWT of the app's auth provider, verified by the Intlayer server. Declare its issuer, then run `npx intlayer config push`. Skip this when `database.auth.jwt` is already set.

```ts fileName="intlayer.config.ts"
analytics: {
  auth: {
    jwt: {
      jwksURL: 'https://auth.example.com/.well-known/jwks.json',
      issuer: 'https://auth.example.com',
      audience: 'my-app',
    },
  },
},
```

```tsx
const { identify } = useTracker();

useEffect(() => {
  // Runs again on sign-in, sign-out and token renewal
  identify(token ? { token, session: { plan: user?.plan } } : null);
}, [token, user]);
```

- `session` takes up to 20 attributes (text, number or boolean) to compare groups of users. Never send a name, an email or an id.
- Visits of project members are left out of the reports and experiments: test with another browser and network, or select the `team` profile.
- `analytics.deviceSignature: true` tells members and visitors apart more precisely, but it is fingerprinting: in the EU, pass `isCookieEnabled={false}` to the provider until the visitor consents.

## Funnels

Funnels are built in the **Analytics** page of Studio, from pages and `track()` goals: there is nothing to declare in the code. Call `track()` at each step that is not a page view, with stable goal names. Locale prefixes are ignored (`/fr/pricing` counts as `/pricing`), but translated paths are not: accept both in the same step. With the MCP server, use `intlayer-funnel-create` and `intlayer-funnel-report`.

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
