---
createdAt: 2026-07-08
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Analytics: Content Exposure and A/B Tests"
description: Discover how @intlayer/analytics tracks page/locale views and content exposure, and how to use it to run A/B tests on your Intlayer content.
keywords:
  - Analytics
  - A/B Testing
  - Audience
  - Internationalization
  - Documentation
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.1.0
    date: 2026-12-30
    changes: "Signed-in users and their attributes with `identify()`, filters by language, identity and attribute in Studio, team visits left out of the reports, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` replaces `useConversion()` and `useExperiment()`: experiments come from flags, goals are attributed automatically. Analytics exports moved to the `/analytics` entry point (e.g. `react-intlayer/analytics`) and removed from the package root"
  - version: 9.3.3
    date: 2026-08-22
    changes: "Enable analytics by default - active as soon as `@intlayer/analytics` is installed"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc - @intlayer/analytics package, provider/node-level tracking, A/B testing, dashboard"
author: aymericzip
---

# Intlayer Analytics Documentation

`@intlayer/analytics` is an optional package that tells you **which content is actually shown** to your visitors (page, locale and piece of translated content), to understand your audience and run **A/B tests on content**.

## Table of Contents

<TOC/>

## What it tracks

`@intlayer/analytics` batches three kinds of anonymous events:

| Event              | Captured where                                   | What it tells you                                                                                                         |
| ------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | Provider level (the Intlayer provider)           | Which page and locale a session viewed, on first load, route change, or locale switch.                                    |
| `content_exposure` | Node level (`useIntlayer` / interpreter plugins) | Which dictionary key / key path was actually resolved and displayed - and, when part of an experiment, which **variant**. |
| `conversion`       | Wherever you call `track()`                      | A goal reached (sign-up, click, purchase…), also counted for the arm of each running experiment.                          |

Events are buffered in memory and sent as a **single batched request roughly every 20 seconds**, not on each keystroke or render, so analytics does not delay the first render. A `track()` goal is the exception: it is sent at once.

## How it powers A/B testing on content

[Experiments](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md) decide which value of a flag, and so which [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/variants.md) of your content, each visitor gets. Analytics closes the loop with no extra code:

1. Every page view records the arm of each experiment the visitor takes part in.
2. Each visitor who reaches a `track()` goal counts once for those arms, whatever the page.
3. The experiment page of the dashboard compares the arms and tells you when one wins.

- [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md)

## Why use Intlayer Analytics instead of Google Analytics?

Google Analytics counts traffic. Intlayer Analytics also tells you which content and which translation each visitor saw, in the platform where you edit that content.

<AccordionGroup>
<Accordion header="Lightweight">

The client weighs **about 4 KB gzipped**, is loaded lazily from your own bundle, and sends **one batched request every ~20 seconds**. Google Analytics loads `gtag.js` from a third-party domain: about 150 KB compressed, 450 KB of JavaScript to parse (measured in December 2026).

</Accordion>
<Accordion header="All-in-one platform">

Content, translations, variants, A/B tests, conversions and analytics live in **one dashboard and one API**. Google Analytics has had no A/B testing since Google Optimize shut down in September 2023, so it needs a second tool and the code that connects both.

</Accordion>
<Accordion header="Built for multilingual apps">

Intlayer records **the locale your app actually served**, while the Language dimension of Google Analytics reports the browser setting. Locale and country are separate reports, since French speakers do not all live in France. Each exposure names the dictionary key, locale and variant displayed, so you see which translation performs.

</Accordion>
<Accordion header="Privacy">

**No cookies**, where Google Analytics sets `_ga` cookies that last two years. The session id is per tab and rotating; the backend stores only its SHA-256 hash and never an IP address. Daily statistics keep the country only, while the live view also keeps the city and coordinates rounded to about 1 km, for one hour. Nothing is shared with Google, and you can [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md) the backend to keep the data on your own infrastructure. Flag rollouts and experiments add a single anonymous cookie, `INTLAYER_VISITOR`, which keeps each visitor in the same arm. The [`crossDomain`](#visits-across-subdomains) option, off by default, adds the `INTLAYER_SESSION` cookie.

</Accordion>
<Accordion header="Plug and play">

No script tag, no tag manager, no event code. Install `@intlayer/analytics`: the Intlayer provider you already mount records page views, locale switches and content exposure, using your existing `auth` and `studio` configuration.

</Accordion>
<Accordion header="Long-term history">

Daily totals of page views, content exposure and conversions **never expire**, so you can compare year over year. Active users cover the last 400 days. On standard Google Analytics 4 properties, event-level data used in explorations is kept 14 months at most.

</Accordion>
<Accordion header="AI agents">

With an access key, the [Intlayer MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/mcp_server.md) gives your AI agent both the analytics and the dictionaries. It can spot the locale that underperforms, rewrite its translation or call to action, then read the A/B test results.

</Accordion>
</AccordionGroup>

## Installation

`@intlayer/analytics` is an **optional dependency** of every framework package (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …), so most projects already have it. Install it explicitly if your setup skips optional dependencies (`npm install --no-optional`, `NODE_ENV=production` installs of some package managers, …):

```bash packageManager="npm"
npm install @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/analytics
```

Installing the package turns analytics on, once `auth.clientId` is set: `analytics.enabled` defaults to `true`, and Intlayer resolves it to `false` whenever the package cannot be found in your project. If you don't install it, every integration point resolves to a no-op. See [Zero-cost when not installed](#zero-cost-when-not-installed) below.

## Configuration

Analytics needs no configuration to start: it is **enabled by default** and **reuses the existing `auth` and `studio` configuration blocks** for its endpoint and project key.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // Only the domains of the project can send events
    clientId: "your-client-id", // Also used as the analytics project key
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // Also used as the analytics ingestion endpoint
  },
};

export default config;
```

- `auth.backendURL` - the base URL analytics events are sent to (`POST {backendURL}/api/public/events`).
- `auth.clientId` - the **public** project key. It identifies the project when the SDK requests an ingest token, and acts as an **enable switch**: analytics stays fully disabled (and tree-shaken, see below) until `clientId` is configured.
- `auth.clientSecret` - **never used by analytics, and never sent to the browser.** It is a server-only credential.

The access key needs no specific right to send events. The `analytics:read` right only covers reading the reports, for example from the MCP server.

`auth.applicationURL` is required, and pushed to the project with `npx intlayer config push`. Only events sent from its domain and subdomains, or from [the other domains of the project](#sites-on-several-domains), are recorded. With `https://example.com`, `www.example.com` and `fr.example.com` are accepted. Events from `localhost`, preview deployments on another domain, and requests without an `Origin` header, such as those of native apps, are ignored. If the app runs on another domain in staging, create an [environment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/studio/projects.md#use-environments) and push its URL with `npx intlayer config push --env staging`. Its events are then accepted, and count in the same reports.

Use one project per app: the reports of a project then describe a single audience, and its flags and access keys only affect this app. Projects can [share dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dictionary/content_file.md#projectids-string), so several apps can use the same content.

If the access key is refused, the SDK logs an error in the browser console. Either the key does not exist, so check `auth.clientId`, or the page is not on a [domain of the project](#sites-on-several-domains).

If you self-host Intlayer, analytics automatically points at your own instance since it shares `auth.backendURL`.

### Opting out

The optional `analytics` block tunes - or turns off - the collection:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // Default: true - opts the whole integration out of the bundle
    flushInterval: 20_000, // Milliseconds between two batched flushes
    sampleRate: 1, // Fraction of sessions to record, from 0 (none) to 1 (all)
  },
};

export default config;
```

Uninstalling `@intlayer/analytics` has the same effect as `enabled: false`. See the [Configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md#analytics-configuration) for the full field list.

- [Configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md#analytics-configuration)

## Usage

### Automatic provider-level tracking

No code changes are required. Once `@intlayer/analytics` is installed and `auth.clientId` is configured, the Intlayer provider you already mount automatically:

- initializes the analytics client on mount,
- records a `page_view` on initial load,
- records a `page_view` on every route or locale change,
- starts the ~20s flush loop and flushes any remaining events on unmount / tab close (via `fetch(..., { keepalive: true })`, falling back to `navigator.sendBeacon`).

The entry point differs per framework - but in every case it is the same one you already use to set Intlayer up, so there is nothing extra to add:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` mounts the analytics provider internally.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "react-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    `next-intlayer` re-exports React's `IntlayerProvider`, so analytics is wired the same way.

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    The `intlayer` plugin registers the analytics hooks on the root component's lifecycle.

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > With Nuxt, `nuxt-intlayer` installs the plugin for you - nothing to do.

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` starts analytics from the component that sets Intlayer up.

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Keep the locale in sync when navigating between locales
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` mounts the analytics provider internally.

    ```tsx fileName="app.tsx"
    import { IntlayerProvider } from "preact-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    `IntlayerProvider` lazily mounts the analytics provider, so the chunk stays off the critical path.

    ```tsx fileName="App.tsx"
    import { IntlayerProvider } from "solid-intlayer";

    const App = () => (
      <IntlayerProvider>
        <Router />
      </IntlayerProvider>
    );
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    `provideIntlayer()` already includes `provideIntlayerAnalytics()`.

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > Use `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) on its own only if you manage providers individually.

  </Tab>
</Tabs>

### Automatic node-level tracking

Every time `useIntlayer` resolves a piece of content for display, the interpreter reports a `content_exposure` event for that exact `dictionaryKey` + key path + locale, with no code changes. Each node is counted once per page view, so a list re-rendering 50 times sends one event, not 50.

### Tracking goals

Call `track()` where a visitor reaches a goal: a sign-up, a click on a call to action, a purchase. `useTracker()` has the same signature in each of these framework packages:

<Tabs group="framework">
  <Tab label="React" value="react">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "react-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Next.js" value="nextjs">

    ```tsx fileName="CTAButton.tsx"
    "use client";

    import { useTracker } from "next-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    ```vue fileName="CTAButton.vue"
    <script setup lang="ts">
    import { useTracker } from "vue-intlayer/analytics";

    const { track } = useTracker();
    </script>

    <template>
      <button @click="track('cta_click')">Get started</button>
    </template>
    ```

  </Tab>
  <Tab label="Svelte" value="svelte">

    ```svelte fileName="CTAButton.svelte"
    <script lang="ts">
      import { useTracker } from "svelte-intlayer/analytics";

      const { track } = useTracker();
    </script>

    <button onclick={() => track("cta_click")}>Get started</button>
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "preact-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Solid" value="solid">

    ```tsx fileName="CTAButton.tsx"
    import { useTracker } from "solid-intlayer/analytics";

    export const CTAButton = () => {
      const { track } = useTracker();

      return <button onClick={() => track("cta_click")}>Get started</button>;
    };
    ```

  </Tab>
  <Tab label="Angular" value="angular">

    ```typescript fileName="cta-button.component.ts"
    import { Component } from "@angular/core";
    import { useTracker } from "angular-intlayer/analytics";

    @Component({
      selector: "app-cta-button",
      template: `<button (click)="tracker.track('cta_click')">Get started</button>`,
    })
    export class CTAButtonComponent {
      tracker = useTracker();
    }
    ```

  </Tab>
</Tabs>

Pass a value to sum it per goal, such as revenue: `track("purchase", { value: 49 })`.

Each goal appears in the **Signals** section of the Analytics page. When the visitor takes part in an [experiment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md), the goal is also counted for the arm they were served: there is nothing to pass.

- [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/ab_testing.md)

### Signed-in users

`identify()` tells Intlayer which user is visiting, with the JWT your app already gives them. A user then counts once a day, even on several devices. You can also describe the user, to compare groups in the reports.

Declare who signs the tokens, then run `npx intlayer config push`. Skip this step if you already set `database.auth.jwt` for [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_database.md): analytics uses the same issuers by default.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    auth: {
      jwt: {
        jwksURL: "https://auth.example.com/.well-known/jwks.json",
        issuer: "https://auth.example.com",
        audience: "my-app",
      },
    },
  },
};

export default config;
```

Call `identify()` when a user signs in, and `identify(null)` when they sign out:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // Your authentication library

  const token: string = getToken(); // The JWT of the user

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // Optional: what you know about the user
      session: {
        age: user.age, // 34
        gender: user.gender, // "female"
        region: user.region, // "Brittany"
      },
    });
  }, [token, user]);

  return null;
};
```

`useTracker()` returns `identify` in every framework package. Call it again when your authentication library renews the token, as the effect above does. With an expired token, the next events are counted without a user.

- The Intlayer server verifies the signature of the token. A refused token does not block anything: the visit is counted as anonymous.
- `session` takes any attribute your app knows, such as `plan` or `company_size`. None is required: leave out the ones you do not have, even for some users only.
- It keeps 20 attributes at most, 2 KB in total. A name starts with a letter and holds letters, digits, `_` or `-`. The values are text, numbers or booleans. Names and values have 64 characters at most. The others are ignored.
- The server turns `age` into a bracket, such as `25-34`, and does not keep the exact age.
- A `company_size` given as a number becomes a bracket too, such as `11-50`. Give `country` as an ISO code, such as `FR`: Studio shows its name.
- The attributes appear in the audience, under **Signed-in users**, in the **Compare** section of the [funnels](#funnels), and in the [filters](#filter-the-visitors).
- They apply to new visits only. Past statistics do not change.

> Never send an attribute that identifies a person, such as an email or a name. Age and gender are personal data: tell your visitors that you collect them.

### Your team

The visits of the members of your project have the `team` profile, which the reports leave out unless you select it. They are also left out of the results of experiments. A visit belongs to the team in either of these cases:

- **Same device as Studio**: a member opened Studio with the same network and the same browser in the last 30 days.
- **Same email**: the JWT given to `identify()` holds the email of a member, with the `email_verified` claim set to `true`.

A member who visits your site from a network they never opened Studio on is counted as a visitor. Conversely, a visitor who shares the network and the exact browser version of a member, for example in the same office, is taken for the team. Turn on `deviceSignature` to tell them apart:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // Default: false
  },
};

export default config;
```

The SDK then also compares the screen size, the number of processor cores, the platform, the touch points, the time zone and the languages of the device. The report also counts the screen sizes of the visitors, and tells iPads from Macs.

> Reading these traits is a form of fingerprinting, which requires the consent of the visitor in the European Union. The SDK does not read them while the `isCookieEnabled` option of the Intlayer provider is `false`. This option is `true` by default: if your site has a consent banner, pass `false` until the visitor accepts.

## Sites on several domains

An app can serve its languages from subdomains (`fr.example.com`) or from other domains (`example.cn`). Use the same access key everywhere: the visits then count in the same reports.

- **Subdomains** of `auth.applicationURL` are always accepted.
- **Domains of the locales**, set in [`routing.domains`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md#routing-configuration), are accepted too.
- **Any other domain**, such as a mirror of your site, goes in `auth.applicationURL`, which accepts a list. Studio and the visual editor open the first URL by default. Switch to another one from the top bar.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: ["https://example.com", "https://example.app"],
  },
  routing: {
    domains: {
      en: "example.com",
      fr: "fr.example.com",
      zh: "example.cn",
    },
  },
};

export default config;
```

Run `npx intlayer config push` after changing these domains: the backend reads them from the project. Each domain also accepts its subdomains. The visits of any other domain are refused, even with your access key.

To read the visits of one domain, [filter the reports](#filter-the-visitors) by domain. The domain is recorded for new visits only.

## Visits across subdomains

By default, a visitor going from `example.com` to `app.example.com` starts a new visit. Turn on `crossDomain` in the configuration of each application to keep the same visit id:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // Default: false
  },
};

export default config;
```

The SDK stores the visit id in the `INTLAYER_SESSION` cookie, on the broadest domain the browser accepts, so there is no domain to fill in. The cookie is deleted after 30 minutes without a page view or a goal. The tabs opened on the site then count as one visit.

- Different domains (`example.com` and `example.app`) keep separate visits.
- Reports and funnels still read one project at a time.

> This cookie may require the consent of the visitor, notably in the European Union. The SDK does not write it, and deletes it, while the `isCookieEnabled` option of the Intlayer provider is `false`.

## Privacy & performance

- **Anonymous by design**: sessions are identified by a rotating id; the backend only ever stores a **SHA-256 hash** of that id - never the raw id, never an IP address.
- **Signed-in users**: with [`identify()`](#signed-in-users), the data becomes pseudonymous. The backend stores a keyed hash of the user id, different in each project, and the attributes of `session`. It never stores the token or the email. Mention it in your privacy policy.
- **Team devices**: only the devices of members who open Studio are stored, as keyed hashes, for 30 days. The hash of a visitor is compared with them, then discarded.
- **Experiments**: the `INTLAYER_VISITOR` id is sent only with experiment exposures and goals, so each visitor counts once.
- **Visits**: to compute [funnels](#funnels), the ordered pages and goals of each session are kept for 91 days, with the hashed session id, the locale and the country code.
- **Location**: daily statistics and visits keep a country code only. The live view also keeps the city and coordinates rounded to about 1 km, for one hour. Both come from CDN geolocation headers (`cf-ipcountry`, `x-vercel-ip-country`, …). Without coordinates in those headers, the backend looks the IP up in a local database, then discards it (`GEOIP_DISABLED=true` turns this off when self-hosting).
- **Devices**: daily statistics keep the type of device, the operating system and the browser, without their versions. The backend reads them from the `User-Agent` header, which it does not store. The screen size is added only with `deviceSignature`.
- **URLs exclude search params** by default, so query strings are never captured.
- **Sampling**: `sampleRate` records only a fraction of sessions on high-traffic apps. Goals and experiment exposures are always recorded. With a value below `1`, a funnel that mixes pages and goals misses the visits left out.
- **Batched**: one request roughly every 20 seconds (`flushInterval`), or earlier once 500 events are buffered. Only a `track()` goal is sent at once.

### Zero-cost when not installed

Without `@intlayer/analytics` installed, with `analytics.enabled: false`, or without `auth.clientId`, the integration is removed from your bundle at build time: no extra code, no request, no error.

Sessions inside the Intlayer visual editor are never counted.

## Checking that it works

New events take a moment to appear in Studio. To test the setup without waiting, use one of these:

- **From Studio**: while the **Analytics** page has no data yet, it shows a button that tests the setup.
- **From your site**: open the [Intlayer extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/chrome_extension.md#test-the-intlayer-features-of-your-site), click **Test Intlayer features**, sign in, then click **Check analytics**.

Neither needs a route in your app. The Intlayer server visits your `auth.applicationURL` like a visitor and looks at what the SDK sends. It checks that:

1. The SDK is in the page: `@intlayer/analytics` is installed and `auth.clientId` was set at build time.
2. The access key exists and belongs to your project.
3. The page is on a [domain of the project](#sites-on-several-domains).

The visit is not counted in your statistics. The site must be public: `localhost` cannot be tested.

## Dashboard: Analytics page

Once your project has collected events, the **Analytics** page in [Intlayer Studio](https://studio.intlayer.org/analytics) (visible in the sidebar once a project is selected) shows:

- **Active users**: distinct visitors over the selected window, from a live view and the last hour up to 3 years, or all time. Ranges longer than 30 days appear once there is enough history.
- **Users today** and **users over the last 7 days**.
- **Page views** over the selected window.
- An **evolution graph** of daily distinct visitors.
- **Locales**, **Location** and **Pages** breakdown tabs, ranking your audience by locale, by country and by page.
- **Devices**: visitors by type of device (desktop, mobile, tablet, TV), operating system, browser and screen size. The screen size requires `deviceSignature`. Only new visits are counted.
- **Signals**: one graph per goal sent with `track()`, by day, with the experiments that counted it.
- **Funnels**: the share of visits that go from one step to the next, by locale and country.

By default, every visitor is counted except [your team](#your-team).

<StudioView page="analytics" />

### Filter the visitors

The audience, the signals and the funnels share one filter: what you select in one applies to the other two, and Studio remembers it for each project. Choose which visitors to count:

- **Language**: the languages of your project. A funnel keeps the visits whose first step is in one of them.
- **Domain**: shown once your app is visited on several domains. Like the identity, this filter covers the last 90 days at most.
- **Identity**: all visitors, the [signed-in users](#signed-in-users), or the anonymous visitors.
- **My team**: [your team](#your-team) is excluded by default. Include it with the other visitors, or show only your team.
- **Attributes**: one section for each attribute your app sent to `identify()` in the last 90 days, with its 50 most frequent values. **Not provided** selects the signed-in users without this attribute. `age` and `company_size` are filtered between a minimum and a maximum.

Several values of one attribute add up. Several attributes narrow the selection: `plan: pro` and `region: Brittany` keep the users who match both.

The language alone keeps every range, but the user flow then covers the last 90 days at most. A report filtered by identity or attribute is computed from the visits, which are kept for 91 days:

- The ranges longer than 90 days are not available.
- `/fr/pricing` counts as `/pricing`, and a page reloaded in a row counts once, so page views can be lower than without a filter.
- The signals do not show the experiments that counted them.

### Funnels

A funnel is an ordered list of steps, such as home page, pricing, sign-up, purchase. Open the [Funnels section](https://studio.intlayer.org/analytics#funnels), which shows all your funnels in a grid. Click **Create** to add one.

- Search a funnel by its name, or by a page or goal of its steps. In the filters, **Signals** and **Pages** keep the funnels that use the selected ones.
- Drag a card by its handle to arrange the grid, or focus the handle and press the arrow keys. The order is saved in your browser.
- Click **Expand** on a card to see the details, or switch to the list to show every funnel at full width.

An open funnel switches between **Results** and **Edit**. Change its name in **Edit**. An unnamed funnel takes the name of its first and last steps, such as `/pricing → signup`.

In **Edit**, build the steps:

- Drag a page or a goal between two steps to insert it, or click it to add it at the end.
- Drop it on a step to accept either one. Use this for translated paths, such as `/pricing` or `/tarifs`.
- Drag a step to reorder it, or focus its handle and press the up and down arrow keys.
- Type a path with `*` in the search field to match several pages, such as `/blog/*`.

**Results** draws the funnel: it narrows as visits are lost. Below each step, read how many were lost, where they went next and the median time to the following step. Unfold **Compare** to rank each locale, country or attribute of your [signed-in users](#signed-in-users), and see the steps where one falls clearly below the others.

How visits are counted:

- One visit is one browser tab. Visitors can open other pages between two steps.
- Locale prefixes are ignored: `/fr/pricing` counts as `/pricing`.
- Ranges are 7, 30 or 90 days. Visits that took place before funnels were released are not included.

Project members can save funnels. Reviewers can build and explore one, but not save it.

### Delete the data

Project admins can delete the collected data in [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone), for example to remove the visits of a test period:

- **Delete the audience data**: page views, visitors, locations and navigation. The funnels start again from zero.
- **Delete the signal data**: the goals sent with `track()`.
- **Delete the content exposure data**: how many times each content was shown.
- **Delete the results of every experiment**: participants and conversions of the A/B tests.
- **Delete all the analytics data**: all of the above.

The deletion covers every environment of the project and cannot be undone. Your saved funnels, experiments and content are kept, and new visits are still recorded.

## Frequently Asked Questions

<FAQ>

<Question title="Why does Intlayer Analytics show no data on localhost?">

Events are only recorded when they come from the domain of `auth.applicationURL`, one of its subdomains, or [another domain of the project](#sites-on-several-domains). Intlayer ignores events from `localhost`, from preview deployments on another domain, and requests without an `Origin` header. For a staging domain, create an environment and push its URL with `npx intlayer config push --env staging`. To check a public site, use the setup test in Studio or in the Intlayer browser extension.

</Question>

<Question title="How do I see which languages the visitors of my React or Next.js app use?">

Install `@intlayer/analytics`, set `auth.clientId`, and keep your `IntlayerProvider` mounted. Each page view records the locale your app served, on first load, route change and locale switch. Open the Analytics page in Intlayer Studio, then the **Locales** tab to rank your audience by language. **Location** is a separate tab, so you can compare the language served with the visitor's country.

</Question>

<Question title="Can I track which translations are displayed to users without adding event code?">

Yes. When `useIntlayer` resolves content for display, the interpreter sends a `content_exposure` event with the dictionary key, the key path and the locale. It adds the variant when the content belongs to an experiment. Each node counts once per page view, so re-renders do not inflate the numbers. You only write `track()` calls for goals such as a sign-up or a purchase.

</Question>

</FAQ>

## Useful links

- [Dynamic Dictionaries - Collections & Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_studio.md)
- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/intlayer_visual_editor.md)
- [Configuration Reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/configuration.md)
- [Self-Hosting Guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en-GB/self_hosting.md)
