---
name: intlayer-ab-testing
description: Sets up A/B tests on content or code with Intlayer, from the `experiments` block of `intlayer.config.ts` to the results in Studio. Use when the user asks to "A/B test a page / copy / layout", "run an experiment", "split the traffic", "roll out to 10 % of the visitors", "end an A/B test", or uses `experiments`, `arms`, `allocation`, `getFlagDecision` or `?intlayer_force=`.
metadata:
  author: Intlayer
  url: https://intlayer.org
  license: MIT
  category: productivity
  tags: [ab-testing, experiments, feature-flags, variants, analytics]
  documentation: https://intlayer.org/doc/concept/ab-testing
  support: contact@intlayer.org
---

# Intlayer A/B Testing

An experiment is a rule of a feature flag: the flag splits the visitors into arms, and each arm can serve its own variant of a dictionary. A/B tests are in preview: their API can still change.

## Run it from Studio or from the code

Ask the user which one they want: both use a flag declared in `intlayer.config.ts`.

|                       | From Studio                                                  | From the code                                       |
| --------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| Arms and audience     | Created on the **A/B tests** page                            | `rules` of `experiments`                            |
| Start, stop or change | In Studio, through Live Content or the next `intlayer build` | With a rebuild                                      |
| Results               | **A/B tests** page: conversion per arm and winner            | Analytics reports only: the page does not list them |

From Studio, declare the flag and an experiment with `dictionaries` but without `rules`, write the variants, then run `npx intlayer config push`. The user creates and starts the test on the flag. An agent connected to the [MCP server](https://intlayer.org/doc/mcp-server.md) can create the draft with `intlayer-experiment-create`.

## 1. Declare the flag and its experiment

```ts fileName="intlayer.config.ts"
flags: {
  "cta-copy": {
    type: "string",
    values: ["default", "urgent"], // one value per arm
    default: "default",
  },
},
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"], // their variant follows the flag
    // database: ["blog"], // tables whose record variant follows the flag
    rules: [
      {
        kind: "experiment",
        arms: [{ value: "default" }, { value: "urgent" }], // the first arm is the control
      },
    ],
  },
},
```

Run `npx intlayer build` after the change, then `npx intlayer config push`. The push sends the flags and the content that follows them, never the `rules`.

## 2. Write one variant per arm

The entry without `variant` serves the `"default"` arm. Every other arm reads the variant named exactly like its value.

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta", // same key as the default entry
  variant: "urgent",
  content: {
    label: t({
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Components do not change: `useIntlayer("cta")` returns the variant of the visitor's arm. Do not pass `variant` by hand.

To test code instead of content, leave out `dictionaries` and read the flag:

```tsx
import { useFlag } from "react-intlayer/flags";

const layout = useFlag("pricing-layout");
return layout === "list" ? <PricingList /> : <PricingGrid />;
```

## 3. Choose who takes part

Rules apply in order, and the first one that applies decides. A `target` or `rollout` rule placed before the experiment takes its visitors out of the test.

| Rule         | Applies to                                                                         |
| ------------ | ---------------------------------------------------------------------------------- |
| `target`     | Every visitor matching `when`, who gets `value`                                    |
| `rollout`    | `percentage` % of them, who get `value`                                            |
| `experiment` | `allocation` % of them (100 by default), split between `arms` by optional `weight` |

`when` accepts `locales`, `countries`, `urlPatterns` (`"/blog/*"`) and `devices` (`"mobile"`, `"tablet"`, `"desktop"`). Every field set must match.

```ts
{
  kind: "experiment",
  allocation: 20,
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

## 4. Measure a goal

Install `@intlayer/analytics` and set `auth.clientId`: each page view then records the arm served. Call `track()` where the visitor reaches the goal:

```tsx
import { useTracker } from "react-intlayer/analytics";

const { track } = useTracker();
<button onClick={() => track("cta_click")}>{label}</button>;
```

For a test created in Studio, use the same goal key there. Its goal can also be a page (`/thank-you`), with no `track()` call. Results count each visitor once.

For a test declared in the code, read the results with the MCP tool `intlayer-analytics-run-report`, by `experimentKey`, `variant` and `goal`.

With another analytics tool, send the arm yourself:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

const { value, experiment, isForced } = getFlagDecision("cta-copy");
// Leave the visitor out of the results when `experiment` is unset or `isForced` is true
```

## 5. Check each arm

Open the page with `?intlayer_force=cta-copy:urgent` (comma-separated for several flags). The arm stays forced for the rest of the visit and is not counted in the results. Check every arm in every locale before deploying.

## Server-side rendering

The server renders the value served without a visitor, and the arm applies right after hydration. For `getFlag` to return the visitor's arm on the server, give it the visitor:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

// readCookie and readHeader: the request helpers of your framework
setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"), // needed by `when.countries`
}));
```

## Change or end a running test

- Raising `allocation` keeps the visitors already included. Changing the weights moves some of them. Renaming the experiment draws every arm again.
- An experiment started in Studio reaches the app through Live Content, or with the next `intlayer build` that has an access key. It applies before the rules of `intlayer.config.ts`.
- To end a test, in this order:
  1. Set the `default` of the flag to the winner. A value set in Studio overrides it: update it there too.
  2. Remove the experiment from `experiments`, then deploy.
  3. Move the winning content into the default entry, delete the other variants, then remove the flag.

## References

- [A/B testing](https://intlayer.org/doc/concept/ab-testing.md)
- [Feature flags](https://intlayer.org/doc/concept/feature-flags.md)
- [Variants](https://intlayer.org/doc/concept/variants.md)
- [Intlayer Analytics](https://intlayer.org/doc/concept/analytics.md)
- [Live Content](https://intlayer.org/doc/concept/live-sync.md)
