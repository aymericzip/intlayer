---
createdAt: 2026-12-17
updatedAt: 2027-01-01
priority: 8
title: "A/B Testing: Run Content Experiments with Feature Flags"
description: "Run A/B tests on your content with Intlayer: declare an experiment in intlayer.config.ts, serve a dictionary variant per arm in React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit or vanilla JS, without flicker or hydration mismatch."
keywords:
  - A/B Testing
  - Experiments
  - Split Testing
  - Feature Flags
  - Progressive Rollout
  - Content Variants
  - useFlag
  - React
  - Next.js
  - Vue
  - Svelte
  - Intlayer
slugs:
  - doc
  - concept
  - ab-testing
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`experiment` of a rule defaults to the key of its experiment. Results count each visitor once. Where to read the results of an experiment declared in `intlayer.config.ts`"
author: aymericzip
---

# A/B Testing with Intlayer

With Intlayer, an experiment is a rule of a [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md): the flag splits your visitors into arms, and each arm can serve its own variant of a dictionary. Your components keep reading their content as usual.

> A/B tests are in preview: their API can still change.

## Table of Contents

<TOC />

## How it works

<AccordionGroup>
<Accordion header="Assigned in the browser, without a request">

Each visitor gets an anonymous id, stored in the `INTLAYER_VISITOR` cookie. The arm is computed from this id and the name of the experiment: no server call, no storage per experiment, and the same arm on every visit. Analytics sends this id with exposures and goals, so each visitor counts once. The backend stores only its SHA-256 hash.

</Accordion>
<Accordion header="Typed and translated">

Arms are values of a typed flag, so a misspelled arm fails type checking in your code, and the configuration check reports a rule value missing from `values`. Each arm can be a dictionary variant, translated in every locale like the rest of your content.

</Accordion>
<Accordion header="Free when unused">

A project without experiments bundles none of this code. One experiment adds about 2 KB gzip.

</Accordion>
</AccordionGroup>

## Setup

<Steps>
<Step number={1} title="Declare the experiment">

Declare a string flag whose values are your arms, then an experiment on it. `dictionaries` and `database` list the dictionaries and tables whose variant follows the flag.

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... other configuration settings
  flags: {
    "cta-copy": {
      type: "string",
      values: ["default", "urgent"],
      default: "default",
    },
  },
  experiments: {
    "cta-copy": {
      flag: "cta-copy",
      dictionaries: ["cta"], // dictionaries that follow the flag
      database: ["blog"], // database tables that follow the flag
      rules: [
        {
          kind: "experiment",
          arms: [{ value: "default" }, { value: "urgent" }],
        },
      ],
    },
  },
};

export default config;
```

The first arm is the control. Without `weight`, arms share the visitors equally.

Results are reported under the key of the experiment (`cta-copy`). Set `experiment` on the rule to use another name, for instance to share one split between several flags.

</Step>
<Step number={2} title="Write one variant per arm">

The default entry serves the `"default"` arm. Every other arm reads the variant named like its value.

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      en: "Start your free trial",
      fr: "Commencez votre essai gratuit",
    }),
  },
} satisfies Dictionary;
```

```ts fileName="cta.urgent.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  variant: "urgent",
  content: {
    label: t({
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

See [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/dynamic_dictionaries/index.md) for how variants are declared.

The tables listed in `database` work the same way: `db.<table>.get()` and `list()` return the record variant named like the arm, or the base record for `"default"`. A `variant` passed to the call always wins.

</Step>
<Step number={3} title="Read the content">

Nothing changes in your components: each visitor gets the variant of their arm.

<Tabs group="framework">
  <Tab label="React" value="react">

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";

export const Cta = () => {
  const { label } = useIntlayer("cta");

  return <button>{label}</button>;
};
```

  </Tab>
  <Tab label="Vue" value="vue">

```vue fileName="src/Cta.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const { label } = useIntlayer("cta");
</script>

<template>
  <button>{{ label }}</button>
</template>
```

  </Tab>
  <Tab label="Svelte" value="svelte">

```svelte fileName="src/Cta.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const cta = useIntlayer("cta");
</script>

<button>{$cta.label}</button>
```

  </Tab>
</Tabs>

The same applies to every framework package, Next.js, Solid, Preact, Angular, Lit and vanilla JS included.

</Step>
</Steps>

## Testing code instead of content

When the arms change behavior rather than text, leave out `dictionaries` and read the flag:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

See [Reading flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md#reading-flags) for every framework.

## Choosing who takes part

| Field        | Effect                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| `allocation` | Percentage of the visitors that take part (100 by default). Others get the value of the environment.       |
| `arms`       | The values to compare, with an optional `weight` each. `[{ weight: 1 }, { weight: 3 }]` sends 25 % / 75 %. |
| `when`       | Restrict the experiment to some `locales`, `countries`, `urlPatterns` or `devices`.                        |

These fields belong to a rule of kind `experiment`, in the `rules` of the experiment:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // 20 % of the mobile visitors in France
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

Rules apply in order: a `target` or `rollout` rule placed before it takes its visitors out of the test. See [Targeting and experiments](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md#targeting-and-experiments) for every rule.

## Checking each arm

Force an arm with the URL. It stays forced for the rest of the visit:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

Several flags are separated by a comma: `?intlayer_force=cta-copy:urgent,new-checkout:true`.

The [Intlayer browser extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/chrome_extension.md#a/b-tests) lists the arms of your experiments and forces one in a click.

## Measuring results

With [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/analytics.md), each page view records the arm the visitor was served. Call `track()` where the visitor reaches the goal:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

Results count visitors, not page views: a visitor who sees five pages or clicks twice counts once. A goal counts for every experiment the visitor entered before reaching it, on any page. Forced arms and visitors outside the experiment are left out.
Where to read them depends on where the experiment was created:

- **In Studio**: on the page of the experiment, in **A/B tests**.
- **In `intlayer.config.ts`**: in the [analytics reports of the MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/mcp_server.md), by `experimentKey`, `variant` and `goal`. `intlayer config push` does not send the rules to Studio, so **A/B tests** does not list this experiment.

To get the results page, declare only the flag, its `dictionaries` and its variants in the code, without `rules`. Push them with `npx intlayer config push`, then create the experiment in Studio.

<StudioView page="experiments" />

To use another analytics tool, read the arm with `getFlagDecision` and send it with your events:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

A visitor outside the experiment has no `experiment` field, a forced arm has `isForced: true`: leave both out of your results.

## Changing a running experiment

A visitor keeps their arm as long as the experiment keeps its name, its arms and their weights.

- **Raising `allocation`** keeps the visitors already in the experiment and adds new ones.
- **Changing the weights** moves some visitors to another arm.
- **Renaming `experiment`** draws every arm again: do it only to restart from scratch.
- **Two flags with the same `experiment` name** and the same arms put a visitor in the same arm for both. Use it to test a change that spans several flags.

Experiments declared in `intlayer.config.ts` change with a rebuild. Experiments run from the dashboard reach your app through [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) without a rebuild, and the next `intlayer build` with an access key includes them.

To start counting again from zero, a project admin can click **Delete the data** at the bottom of the **Setup** tab. It deletes the participants and conversions in every environment where the experiment key is used, and cannot be undone.

## Ending an experiment

1. Set the `default` of the flag to the winning value (a value set in Studio or `flags.json` overrides it: update it there too). Every visitor outside the test gets it.
2. Remove the experiment from `experiments`. Every visitor now gets the winner.
3. Once deployed, move the winning content into the default entry of the dictionary, delete the other variants, then remove the flag.

## Server-side rendering

The server does not know the visitor yet. It renders the value of the environment, the browser hydrates with the same output, and the visitor's arm applies right after hydration. A single-page app shows the right arm from the first render.

To read the visitor's arm on the server (`getFlag`, server components), tell Intlayer who sent the request. Client components still render the value of the environment until hydration. See [Server-side rendering](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/feature_flags.md#server-side-rendering).

## FAQ

<FAQ>

<Question title="Does a visitor see the control before their arm?">

In a single-page app, no: the arm is known before the first render. With server-side rendering, client components render the value of the environment until hydration. Server reads get the visitor's arm once you provide the visitor with `setFlagContextResolver`.

</Question>
<Question title="What happens when cookies are cleared?">

The visitor gets a new id, so they can land in another arm. The same applies across browsers and devices.

</Question>
<Question title="Can I run several experiments at the same time?">

Yes. Each experiment splits the visitors on its own, so being in an arm of one experiment says nothing about the arm of another.

</Question>
<Question title="Can I start or stop an experiment from Studio?">

Yes, from the **A/B tests** page of the dashboard. Your app receives the change through [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/live-sync.md) (`intlayer live`), with no rebuild. A dashboard experiment is applied before the rules of `intlayer.config.ts`. Without `intlayer live`, the next `intlayer build` with an access key applies it.

</Question>
<Question title="Can a goal be a page instead of a click?">

Yes. In the dashboard, choose a **page** goal and give its path, such as `/thank-you` or `/checkout/*`. Each view of a matching page counts for the arm of the visitor, with no `track()` call.

</Question>
<Question title="How do I measure a goal?">

Call `track("goal")` from `useTracker()`. Intlayer counts it for the arm of every running experiment the visitor takes part in. See [Tracking goals](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/analytics.md#tracking-goals).

</Question>

</FAQ>
