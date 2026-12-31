---
createdAt: 2026-12-16
updatedAt: 2026-12-24
priority: 8
title: "Feature Flags: Typed Flags You Switch from Studio, No Rebuild"
description: "Declare boolean and typed string feature flags in intlayer.config.ts, read them with useFlag in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit or vanilla JS, and switch them from Intlayer Studio without a rebuild."
keywords:
  - Feature Flags
  - Feature Toggles
  - useFlag
  - Kill Switch
  - A/B Testing
  - Progressive Rollout
  - Live Content
  - Studio
  - React
  - Next.js
  - Vue
  - Svelte
  - Angular
  - Intlayer
slugs:
  - doc
  - concept
  - feature-flags
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` of a rule defaults to the key of its experiment. `intlayer build` includes the values and rules of the CMS when it has an access key. Add `experiments`: targeting rules, progressive rollouts and A/B tests on a flag, and the dictionaries and tables whose variant follows it. Add useFlag for Next.js, Vue, Svelte, Solid, Preact, Angular, Lit and vanilla JS; values written in a JS module; flags.json only holds the values you set"
author: aymericzip
---

# Intlayer Feature Flags

Turn a feature on or off, or pick a variant, without changing your code: declare the flag in `intlayer.config.ts`, read it with `useFlag`, and switch it in [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/intlayer_studio.md). [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) sends the new value to running apps within seconds.

> Feature flags are in preview: their API can still change.

## Table of Contents

<TOC />

## Why use Intlayer feature flags?

<AccordionGroup>
<Accordion header="Typed from your configuration">

A boolean flag returns a `boolean`. A string flag returns the union of its declared values, so `useFlag("pricing-layout")` is typed `"grid" | "list"`. A misspelled key or value fails at compile time.

</Accordion>
<Accordion header="Switched without a rebuild">

Change a value in Studio and every app running `intlayer live` applies it within seconds. Use it to roll out a feature, or to turn off a broken one in production.

</Accordion>
<Accordion header="Works without Studio">

Values live in a JSON file of your project. Without an access key, edit that file and your app reads it. Studio only adds remote editing and live updates.

</Accordion>
</AccordionGroup>

## Setup

<Steps>
<Step number={1} title="Declare your flags">

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "pricing-layout": {
      type: "string",
      values: ["grid", "list"],
      default: "grid",
      description: "Layout of the pricing page",
    },
  },
};

export default config;
```

Restart your dev server, or run `npx intlayer build`. Intlayer generates the flag types and creates an empty `.intlayer/flag/flags.json`, where you can override a value locally.

</Step>
<Step number={2} title="Read a flag">

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "react-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Next.js" value="nextjs">

```tsx fileName="src/app/checkout/page.tsx"
import { getFlag } from "next-intlayer/flags";

// Server component: read the value once per render
const CheckoutPage = () =>
  getFlag("new-checkout") ? <NewCheckout /> : <LegacyCheckout />;

export default CheckoutPage;
```

```tsx fileName="src/components/CheckoutButton.tsx"
"use client";

import { useFlag } from "next-intlayer/flags";

export const CheckoutButton = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return <button>{isNewCheckout ? "Pay now" : "Checkout"}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/components/Checkout.vue"
<script setup lang="ts">
import { useFlag } from "vue-intlayer/flags";

const isNewCheckout = useFlag("new-checkout"); // Ref<boolean>
</script>

<template>
  <NewCheckout v-if="isNewCheckout" />
  <LegacyCheckout v-else />
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/lib/Checkout.svelte"
<script lang="ts">
  import { useFlag } from "svelte-intlayer/flags";

  const isNewCheckout = useFlag("new-checkout"); // store of a boolean
</script>

{#if $isNewCheckout}
  <NewCheckout />
{:else}
  <LegacyCheckout />
{/if}
```

  </Tab>
  <Tab label="Solid" value="solid">

```tsx fileName="src/Checkout.tsx"
import { Show } from "solid-js";
import { useFlag } from "solid-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // Accessor<boolean>

  return (
    <Show when={isNewCheckout()} fallback={<LegacyCheckout />}>
      <NewCheckout />
    </Show>
  );
};
```

  </Tab>
  <Tab label="Preact" value="preact">

```tsx fileName="src/Checkout.tsx"
import { useFlag } from "preact-intlayer/flags";

export const Checkout = () => {
  const isNewCheckout = useFlag("new-checkout"); // boolean

  return isNewCheckout ? <NewCheckout /> : <LegacyCheckout />;
};
```

  </Tab>
  <Tab label="Angular" value="angular">

```ts fileName="src/app/checkout.component.ts"
import { Component } from "@angular/core";
import { useFlag } from "angular-intlayer/flags";

@Component({
  selector: "app-checkout",
  template: `
    @if (isNewCheckout()) {
      <p>New checkout</p>
    } @else {
      <p>Legacy checkout</p>
    }
  `,
})
export class CheckoutComponent {
  isNewCheckout = useFlag("new-checkout"); // Signal<boolean>
}
```

Call `useFlag` in an injection context: a field initializer or the constructor.

  </Tab>
  <Tab label="Lit" value="lit">

```ts fileName="src/checkout-page.ts"
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import { useFlag } from "lit-intlayer/flags";

@customElement("checkout-page")
export class CheckoutPage extends LitElement {
  private newCheckout = useFlag(this, "new-checkout"); // .value: boolean

  render() {
    return this.newCheckout.value
      ? html`<new-checkout></new-checkout>`
      : html`<legacy-checkout></legacy-checkout>`;
  }
}
```

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

```ts fileName="src/main.ts"
import { useFlag } from "vanilla-intlayer/flags";

const newCheckout = useFlag("new-checkout");
const checkout = document.querySelector("#checkout");

const render = (isNewCheckout: boolean) => {
  checkout?.classList.toggle("checkout--new", isNewCheckout);
};

render(newCheckout.value);
newCheckout.subscribe(render);
```

  </Tab>
  <Tab label="Astro" value="astro">

```astro fileName="src/pages/checkout.astro"
---
import { getFlag } from "intlayer/flags";

const isNewCheckout = getFlag("new-checkout"); // boolean
---

{isNewCheckout ? <NewCheckout /> : <LegacyCheckout />}
```

In an island, use the `useFlag` of its framework.

  </Tab>
</Tabs>

Components using `useFlag` render again when the value changes.

</Step>
<Step number={3} title="Push the flags to Studio">

Create an access key in [Intlayer Studio](https://studio.intlayer.org/projects#access-keys) (new keys can read and write flags by default), add it to your `.env`, then push the configuration:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="bun"
bun intlayer config push
```

The flags appear on the **Feature flags** page of Studio, with their default value. Each Studio environment has its own values.

</Step>
<Step number={4} title="Apply changes live">

Enable Live Content, then start your app next to `intlayer live`:

```ts fileName="intlayer.config.ts"
const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  // ... flags
};
```

```json5 fileName="package.json"
{
  "scripts": {
    "dev": "npx intlayer live 5173:5174 --with 'vite dev --port 5174 --strictPort'",
    "start": "npx intlayer live 3000:4143 --with 'vite preview --port 4143 --strictPort'",
  },
}
```

Switch a flag in Studio: the page updates without a reload.

`intlayer live 3000:4143` serves your app on port `3000` and the live routes under `/_intlayer`. See [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) for Next.js and other servers.

</Step>
</Steps>

## Declaring flags

Each key of `flags` is a flag. A key starts with a letter or a digit, then takes letters, digits, `.`, `_` and `-`, up to 100 characters.

| Field         | Type                    | Description                                                                            |
| ------------- | ----------------------- | -------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | Required.                                                                              |
| `values`      | `string[]`              | Required for a `string` flag: the values it can take, at least one, no duplicate.      |
| `default`     | `boolean \| string`     | Value used until someone changes it. Defaults to `false`, or to the first of `values`. |
| `description` | `string`                | Shown in Studio.                                                                       |

A string flag only accepts its declared values (no free text), so your code knows every value in advance.

## Reading flags

Outside a component (server components, loaders, middleware, API routes, Astro pages, Node scripts), read the current value with `getFlag`:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

Every framework package re-exports `getFlag`, `getFlags` and `subscribeFlags`. `subscribeFlags` calls you back on every change.

## Targeting and experiments

By default, every visitor gets the value of the environment. `experiments` serve another value to some visitors, and can pick the content that follows the flag. A flag only declares its values: everything else lives in its experiments.

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // Every French-speaking visitor
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // Then 10 % of the mobile visitors
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % of the visitors take part
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| Field          | Description                                                                                           |
| -------------- | ----------------------------------------------------------------------------------------------------- |
| `flag`         | Required. Key of the flag the experiment serves.                                                      |
| `rules`        | Rules deciding which visitor gets which value.                                                        |
| `dictionaries` | Dictionaries whose variant follows the flag. See [Flags that pick content](#flags-that-pick-content). |
| `database`     | Database tables whose variant follows the flag.                                                       |
| `description`  | Purpose of the experiment.                                                                            |

Intlayer reads the rules in order, those of the first experiment of a flag before those of the next one. The first rule that applies decides, and a visitor no rule applies to gets the value of the environment.

| Rule         | Applies to                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `target`     | Every visitor matching `when`.                                                                                                   |
| `rollout`    | `percentage` % of the visitors matching `when`. Raising the percentage keeps the visitors already included.                      |
| `experiment` | `allocation` % of the visitors matching `when` (all by default), split between `arms` by `weight`. The first arm is the control. |

`when` narrows a rule to an audience. Every field you set must match:

| Field         | Matches                                                              |
| ------------- | -------------------------------------------------------------------- |
| `locales`     | The locale of the visitor. `"fr"` also matches `"fr-CA"`.            |
| `countries`   | The country of the visitor (ISO code), when your server provides it. |
| `urlPatterns` | The pathname of the page. `*` matches any characters: `"/blog/*"`.   |
| `devices`     | `"mobile"`, `"tablet"` or `"desktop"`.                               |

A visitor keeps the same value on every visit. Intlayer stores an anonymous id in the `INTLAYER_VISITOR` cookie and derives the value from it: no request and no storage per flag. Rollouts and experiments need this id, so a read without a visitor (a build, a script) only applies `target` rules.

To check a value, force it with the URL. It stays forced for the rest of the visit:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` and `getFlag` return the value served to the visitor. `getFlagDecision` also tells which rule or experiment chose it:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

For a step-by-step A/B test, from the declaration to the results, see [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/ab_testing.md).

> Rules set in Studio apply before those of `intlayer.config.ts`. They reach your app through `intlayer live`, or with the next `intlayer build` that has an access key.

## Flags that pick content

An experiment can make a dictionary follow its flag. Your components read the dictionary as usual: they never read the flag.

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": { type: "string", values: ["default", "urgent"], default: "default" },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }],
      },
    ],
  },
},
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({ en: "Only 3 spots left", fr: "Plus que 3 places" }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // the variant of the visitor's arm
```

- A string flag serves the variant named like its value. `"default"` serves the default entry, so a flag that picks content must declare `"default"` among its `values`.
- A boolean flag serves the variant named like the flag when `true`, the default entry when `false`.
- A variant the dictionary does not declare falls back to the variant of the provider, then to the default entry.
- A variant passed to the call (`useIntlayer("cta", { variant: "urgent" })`) always wins.
- A dictionary can follow one flag only.
- `intlayer build` warns when a dictionary lacks the variant of a value of its flag: visitors given that value would see the default entry.

### Server-side rendering

The server does not know the visitor yet: it renders the value a visitor without an id gets, and the browser hydrates with the same output. The value of the visitor applies right after hydration. A single-page app shows it from the first render.

To get the value of the visitor on the server with `getFlag`, tell Intlayer who sent the request. `useFlag` still renders the value without an id until hydration.

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

Your app only pays for these features when it uses them: a project without `experiments` bundles none of this code.

## Where values come from

Intlayer picks the first valid value, in this order:

1. Studio value of the environment, while `intlayer live` runs with an access key, or as fetched by `intlayer build` with an access key.
2. `.intlayer/flag/flags.json`, which you can edit by hand.
3. The `default` of the declaration.

`flags.json` only holds the values you set. Intlayer never writes a value into it, so a `default` changed in `intlayer.config.ts` applies to every flag the file does not set. Remove a key from the file to go back to the default:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Without an access key, `intlayer build` reads the file and the defaults only. With one, it also fetches the values and rules set in Studio and writes them into the build, never into `flags.json`. A value that does not match its declaration (a typo in the JSON, a removed string value) is ignored with a warning in the terminal, and the default applies. The file itself is left as you wrote it.

Commit `flags.json` if your team should share the same local values, or ignore it to let each developer keep their own. `npx intlayer build --clean` keeps it.

## In production

At build time, Intlayer writes the values into `.intlayer/main/flags.mjs`, a plain JavaScript module bundled with your app. `flags.json` is never imported, and the deployed app does not need the `.intlayer` folder.

> Keep `.intlayer` intact until your app is built: the bundler resolves the flags through it. Do not delete it, or exclude it from the build context (`.dockerignore`, CI cache), between `intlayer build` and the build of your app.

A bundled app keeps the values of its build. To switch flags without rebuilding, run it with `intlayer live` and Live Content enabled ([step 4](#setup)):

- **Browsers** listen to `intlayer live` and update open pages.
- **Your server** (server rendering, API routes) refreshes the values in the background, at most once per second.
- **A plain Node server** (no bundler) reads the values generated in `.intlayer/main`: deploy that folder with it.

In proxy mode (`intlayer live 3000:4143`), your app and Live Content share one port: no subdomain or extra route is needed. See [Deploying Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md#deploying-live-content).

## Switching flags from Studio

The **Feature flags** page of Studio lists the flags of the selected environment. Change the environment from the top bar.

- A switch changes a boolean flag, a list changes a string flag.
- A change in production asks for a confirmation first.
- **Reset to default** appears once a value differs from its default.
- A flag created from a dictionary or a table is listed under **Content flags**. Delete it to go back to the default variant.
- A flag declared in `intlayer.config.ts` cannot be deleted from Studio. Remove it from the file, then run `npx intlayer config push`: it moves to **No longer declared**, and your app ignores it. Delete it once no branch uses it anymore.
- A flag with a running experiment cannot be deleted. Pause or complete the experiment first.

Project admins and members can switch flags. Reviewers can only see them.

The [Intlayer browser extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/chrome_extension.md#feature-flags) lists the same flags while you visit your site, and switches them from there.

<StudioView page="flags" />

## FAQ

<FAQ>

<Question title="Do I need Intlayer Studio?">

No. Without an access key, edit `.intlayer/flag/flags.json` and your app reads it. With Live Content enabled and `npx intlayer live` running, editing the file also updates open pages.

</Question>
<Question title="Can I target a user, a locale or a percentage of visitors?">

Yes, with `experiments`: a locale, a country, a URL, a device, a percentage of visitors, or an A/B test. See [Targeting and experiments](#targeting-and-experiments). You can also start an A/B test from Studio: see [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/ab_testing.md).

</Question>
<Question title="Does a flag change apply to an app that is already deployed?">

Yes, if the app runs with `intlayer live` and Live Content is enabled: open pages and server rendering both follow the change. An app started without it keeps the values it was built with until the next build. See [In production](#in-production).

</Question>
<Question title="Do flags make my bundle heavier?">

Barely. The values are a small object written in a generated module. The live connection only opens when a component reads a flag and Live Content is enabled.

</Question>
<Question title="What happens with server-side rendering?">

Components render without hydration mismatch. With Next.js, TanStack Start and React Router, the server renders the live values and sends them with the HTML. With other frameworks, components render the values of the build on the server and while hydrating, then show the live values. `getFlag` outside components always returns the live value.

</Question>

</FAQ>
