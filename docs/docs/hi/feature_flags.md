---
createdAt: 2026-12-16
updatedAt: 2026-12-20
priority: 8
title: "Feature flags: Studio से बिना rebuild बदले जाने वाले टाइप्ड flags"
description: "intlayer.config.ts में boolean और टाइप्ड string feature flags घोषित करें, उन्हें React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit या vanilla JS में useFlag से पढ़ें, और Intlayer Studio से बिना rebuild के बदलें।"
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
    changes: "नियम का `experiment` default रूप से उसके प्रयोग की key होता है; access key होने पर `intlayer build` CMS के मान और नियम शामिल करता है"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`experiments` जोड़ा गया: flag पर टारगेटिंग नियम, क्रमिक rollouts और A/B टेस्ट, साथ ही वे dictionaries और tables जिनका variant उसके अनुसार चलता है"
  - version: 10.0.0
    date: 2026-12-17
    changes: "Next.js, Vue, Svelte, Solid, Preact, Angular, Lit और vanilla JS के लिए useFlag जोड़ा गया; मान JS मॉड्यूल में लिखे जाते हैं; flags.json में केवल वही मान होते हैं जो आप सेट करते हैं"
  - version: 10.0.0
    date: 2026-12-16
    changes: "शुरुआती इतिहास"
author: aymericzip
---

# Intlayer Feature Flags

Feature flags आपको कोड बदले बिना किसी फ़ीचर को चालू या बंद करने, या कोई variant चुनने देते हैं। आप हर flag को `intlayer.config.ts` में घोषित करते हैं, `useFlag` से पढ़ते हैं, और [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) से बदलते हैं। चल रहे ऐप [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) के ज़रिए कुछ सेकंड में नया मान पा लेते हैं।

> Feature flags प्रीव्यू में हैं: उनका API अभी बदल सकता है।

## विषय-सूची

<TOC />

## Intlayer feature flags क्यों इस्तेमाल करें?

<AccordionGroup>
<Accordion header="आपके कॉन्फ़िगरेशन से टाइप्ड">

boolean flag `boolean` लौटाता है। string flag अपने घोषित मानों का union लौटाता है, इसलिए `useFlag("pricing-layout")` का टाइप `"grid" | "list"` है। गलत लिखी key या value कंपाइल के समय फ़ेल हो जाती है।

</Accordion>
<Accordion header="बिना rebuild के बदले जाते हैं">

Studio में कोई मान बदलें और `intlayer live` के साथ चल रहा हर ऐप उसे कुछ सेकंड में लागू कर लेता है। इसका उपयोग किसी फ़ीचर को धीरे-धीरे रोलआउट करने, या production में किसी ख़राब फ़ीचर को बंद करने के लिए करें।

</Accordion>
<Accordion header="Studio के बिना भी काम करते हैं">

मान आपके प्रोजेक्ट की एक JSON फ़ाइल में रहते हैं। access key के बिना उस फ़ाइल को एडिट करें और आपका ऐप उसे पढ़ लेता है। Studio केवल रिमोट एडिटिंग और लाइव अपडेट जोड़ता है।

</Accordion>
</AccordionGroup>

## सेटअप

<Steps>
<Step number={1} title="अपने flags घोषित करें">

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

अपना dev सर्वर रीस्टार्ट करें, या `npx intlayer build` चलाएँ। Intlayer flag के टाइप जनरेट करता है और एक खाली `.intlayer/flag/flags.json` बनाता है, जहाँ आप किसी मान को स्थानीय रूप से override कर सकते हैं।

</Step>
<Step number={2} title="किसी flag को पढ़ें">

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

`useFlag` को injection context में कॉल करें: फ़ील्ड initializer या constructor।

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

किसी island में उसके framework का `useFlag` इस्तेमाल करें।

  </Tab>
</Tabs>

`useFlag` इस्तेमाल करने वाले कॉम्पोनेंट मान बदलने पर दोबारा render होते हैं।

</Step>
<Step number={3} title="flags को Studio पर push करें">

[Intlayer Studio](https://studio.intlayer.org/projects#access-keys) में एक access key बनाएँ (नई keys डिफ़ॉल्ट रूप से flags पढ़ और लिख सकती हैं), उसे अपनी `.env` में जोड़ें, फिर कॉन्फ़िगरेशन push करें:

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

flags Studio के **Feature flags** पेज पर उनके डिफ़ॉल्ट मान के साथ दिखते हैं। हर Studio environment के अपने मान होते हैं।

</Step>
<Step number={4} title="बदलाव लाइव लागू करें">

Live Content चालू करें, फिर अपने ऐप को `intlayer live` के साथ शुरू करें:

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

Studio में कोई flag बदलें: पेज बिना reload के अपडेट हो जाता है।

`intlayer live 3000:4143` आपके ऐप को port `3000` पर और live routes को `/_intlayer` के अंतर्गत परोसता है। Next.js और अन्य सर्वरों के लिए [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) देखें।

</Step>
</Steps>

## flags घोषित करना

`flags` की हर key एक flag है। keys में अक्षर, अंक, `.`, `_` और `-` हो सकते हैं, अधिकतम 100 वर्ण।

| फ़ील्ड          | टाइप                    | विवरण                                                                                    |
| ------------- | ----------------------- | ---------------------------------------------------------------------------------------- |
| `type`        | `"boolean" \| "string"` | ज़रूरी।                                                                                    |
| `values`      | `string[]`              | `string` flag के लिए ज़रूरी: वे मान जो वह ले सकता है, कम से कम एक, कोई दोहराव नहीं।              |
| `default`     | `boolean \| string`     | जब तक कोई बदलता नहीं, तब तक इस्तेमाल होने वाला मान। डिफ़ॉल्ट `false`, या `values` का पहला मान। |
| `description` | `string`                | Studio में दिखाया जाता है।                                                                  |

string flag केवल अपने घोषित मान स्वीकार करता है: free text समर्थित नहीं है, इसलिए आपका कोड जो भी मान संभालता है वह पहले से ज्ञात होता है।

## flags पढ़ना

कॉम्पोनेंट के बाहर (server components, loaders, middleware, API routes, Astro पेज, Node scripts) मौजूदा मान `getFlag` से पढ़ें:

```ts
import { getFlag, getFlags, subscribeFlags } from "intlayer/flags";

const layout = getFlag("pricing-layout"); // "grid" | "list"

const unsubscribe = subscribeFlags((flags) => {
  console.log(flags["pricing-layout"]);
});
```

हर framework पैकेज `getFlag`, `getFlags` और `subscribeFlags` को दोबारा export करता है। `subscribeFlags` हर बदलाव पर आपको कॉल करता है।

## टारगेटिंग और प्रयोग

डिफ़ॉल्ट रूप से हर विज़िटर को environment का मान मिलता है। `experiments` कुछ विज़िटर्स को दूसरा मान देते हैं, और flag के अनुसार चलने वाला कंटेंट चुन सकते हैं। Flag सिर्फ़ अपने मान घोषित करता है: बाकी सब उसके प्रयोगों में रहता है।

```ts fileName="intlayer.config.ts"
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"], default: "grid" },
},
experiments: {
  "new-checkout": {
    flag: "new-checkout",
    rules: [
      // सभी फ़्रेंच-भाषी विज़िटर
      { kind: "target", when: { locales: ["fr"] }, value: true },
      // फिर 10 % मोबाइल विज़िटर
      { kind: "rollout", percentage: 10, value: true, when: { devices: ["mobile"] } },
    ],
  },
  "pricing-layout": {
    flag: "pricing-layout",
    rules: [
      {
        kind: "experiment",
        allocation: 20, // 20 % विज़िटर हिस्सा लेते हैं
        arms: [{ value: "grid" }, { value: "list", weight: 1 }],
      },
    ],
  },
},
```

| फ़ील्ड           | विवरण                                                                                         |
| -------------- | --------------------------------------------------------------------------------------------- |
| `flag`         | आवश्यक। उस flag की key जिसे प्रयोग परोसता है।                                                     |
| `rules`        | नियम जो तय करते हैं कि किस विज़िटर को कौन-सा मान मिलेगा।                                           |
| `dictionaries` | वे dictionaries जिनका variant flag के अनुसार चलता है। [कंटेंट चुनने वाले flags](#कंटेंट-चुनने-वाले-flags) देखें। |
| `database`     | वे database tables जिनका variant flag के अनुसार चलता है।                                          |
| `description`  | प्रयोग का उद्देश्य।                                                                               |

Intlayer नियमों को क्रम से पढ़ता है, flag के पहले प्रयोग के नियम अगले प्रयोग के नियमों से पहले। लागू होने वाला पहला नियम फ़ैसला करता है, और जिस विज़िटर पर कोई नियम लागू नहीं होता, उसे environment का मान मिलता है।

| नियम         | किस पर लागू                                                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `target`     | `when` से मेल खाने वाले सभी विज़िटर।                                                                                               |
| `rollout`    | `when` से मेल खाने वाले विज़िटर्स में से `percentage` %। प्रतिशत बढ़ाने पर पहले से शामिल विज़िटर बने रहते हैं।                                   |
| `experiment` | `when` से मेल खाने वाले विज़िटर्स में से `allocation` % (डिफ़ॉल्ट रूप से सभी), जो `weight` के अनुसार `arms` में बाँटे जाते हैं। पहला arm control है। |

`when` नियम को किसी audience तक सीमित करता है। आपके सेट किए गए सभी फ़ील्ड मेल खाने चाहिए:

| फ़ील्ड          | किससे मेल खाता है                                             |
| ------------- | ---------------------------------------------------------- |
| `locales`     | विज़िटर का locale। `"fr"`, `"fr-CA"` से भी मेल खाता है।        |
| `countries`   | विज़िटर का देश (ISO कोड), जब आपका सर्वर इसे देता है।             |
| `urlPatterns` | पेज का pathname। `*` किसी भी अक्षर से मेल खाता है: `"/blog/*"`। |
| `devices`     | `"mobile"`, `"tablet"` या `"desktop"`।                     |

विज़िटर को हर विज़िट पर वही मान मिलता है। Intlayer `INTLAYER_VISITOR` cookie में एक अनाम id रखता है और उसी से मान निकालता है: न कोई request, न हर flag के लिए storage। Rollouts और प्रयोगों को यह id चाहिए, इसलिए बिना विज़िटर वाली read (build, script) सिर्फ़ `target` नियम लागू करती है।

किसी मान की जाँच के लिए उसे URL से force करें। वह बाकी विज़िट के लिए force रहता है:

```
https://example.com/?intlayer_force=pricing-layout:list,new-checkout:true
```

`useFlag` और `getFlag` विज़िटर को परोसा गया मान लौटाते हैं। `getFlagDecision` यह भी बताता है कि उसे किस नियम या प्रयोग ने चुना:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("pricing-layout");
// { value: "list", ruleIndex: 0, experiment: "pricing-layout", isControl: false }
```

घोषणा से नतीजों तक, चरण-दर-चरण A/B टेस्ट के लिए [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md) देखें।

> Studio में सेट किए गए नियम `intlayer.config.ts` के नियमों से पहले लागू होते हैं। ये `intlayer live` के ज़रिए, या access key वाले अगले `intlayer build` के साथ आपके ऐप तक पहुँचते हैं।

## कंटेंट चुनने वाले flags

प्रयोग किसी dictionary को अपने flag के अनुसार चला सकता है। आपके कॉम्पोनेंट dictionary को हमेशा की तरह पढ़ते हैं: वे flag कभी नहीं पढ़ते।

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
    label: t({
      hi: "सिर्फ़ 3 जगहें बची हैं",
      en: "Only 3 spots left",
      fr: "Plus que 3 places",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="Cta.tsx"
const { label } = useIntlayer("cta"); // विज़िटर के arm का variant
```

- String flag अपने मान के नाम वाला variant परोसता है। `"default"` default entry परोसता है, इसलिए कंटेंट चुनने वाले flag को अपने `values` में `"default"` घोषित करना होगा।
- Boolean flag `true` होने पर flag के नाम वाला variant और `false` होने पर default entry परोसता है।
- अगर dictionary कोई variant घोषित नहीं करती, तो provider का variant और फिर default entry इस्तेमाल होती है।
- कॉल में दिया गया variant (`useIntlayer("cta", { variant: "urgent" })`) हमेशा प्राथमिकता पाता है।
- एक dictionary सिर्फ़ एक flag के अनुसार चल सकती है।
- जब किसी dictionary में उसके flag के किसी मान का variant नहीं होता, तो `intlayer build` चेतावनी देता है: उस मान वाले विज़िटर default entry देखेंगे।

### सर्वर-साइड रेंडरिंग

सर्वर अभी विज़िटर को नहीं जानता: वह वही मान render करता है जो बिना id वाले विज़िटर को मिलता है, और ब्राउज़र उसी आउटपुट से hydrate होता है। विज़िटर का मान hydration के ठीक बाद लागू होता है। Single-page app इसे पहले render से ही दिखाता है।

सर्वर पर विज़िटर का मान render करने के लिए Intlayer को बताएँ कि request का विज़िटर कौन है:

```ts
import { setFlagContextResolver } from "@intlayer/core/flags";

setFlagContextResolver(() => ({
  visitorId: readCookie("INTLAYER_VISITOR"),
  country: readHeader("cf-ipcountry"),
}));
```

आपका ऐप इन सुविधाओं की लागत तभी उठाता है जब वह इनका उपयोग करता है: जिस प्रोजेक्ट में `experiments` नहीं हैं, उसके bundle में यह कोड नहीं आता।

## मान कहाँ से आते हैं

Intlayer इस क्रम में पहला मान्य मान चुनता है:

1. environment का Studio मान, जब तक `intlayer live` किसी access key के साथ चल रहा हो, या access key के साथ `intlayer build` द्वारा लाया गया मान।
2. `.intlayer/flag/flags.json`, जिसे आप हाथ से एडिट कर सकते हैं।
3. घोषणा का `default`।

`flags.json` में केवल वही मान होते हैं जो आप सेट करते हैं। Intlayer उसमें कभी कोई मान नहीं लिखता, इसलिए `intlayer.config.ts` में बदला गया `default` हर उस flag पर लागू होता है जिसे फ़ाइल सेट नहीं करती। डिफ़ॉल्ट पर लौटने के लिए फ़ाइल से कोई key हटा दें:

```json fileName=".intlayer/flag/flags.json"
{
  "pricing-layout": "list"
}
```

Access key के बिना `intlayer build` सिर्फ़ फ़ाइल और default मान पढ़ता है। Access key होने पर यह Studio में सेट किए गए मान और नियम भी लाता है और उन्हें build में लिखता है, `flags.json` में कभी नहीं। जो मान अपनी घोषणा से मेल नहीं खाता (JSON में टाइपो, हटाया गया string मान), उसे टर्मिनल में चेतावनी के साथ अनदेखा किया जाता है और default लागू होता है। फ़ाइल वैसी ही रहती है जैसी आपने लिखी थी।

अगर आपकी टीम को वही स्थानीय मान साझा करने हैं तो `flags.json` को commit करें, या उसे ignore करें ताकि हर डेवलपर अपने मान रखे। `npx intlayer build --clean` उसे सुरक्षित रखता है।

## Production में

build के समय Intlayer मानों को `.intlayer/main/flags.mjs` में लिखता है, जो आपके ऐप के साथ bundle होने वाला एक सादा JavaScript मॉड्यूल है। `flags.json` कभी import नहीं होता, और deploy किए गए ऐप को `.intlayer` फ़ोल्डर की ज़रूरत नहीं होती।

> आपका ऐप build होने तक `.intlayer` को जस का तस रखें: bundler flags को उसी के ज़रिए resolve करता है। `intlayer build` और अपने ऐप के build के बीच उसे न हटाएँ, न build context (`.dockerignore`, CI cache) से बाहर रखें।

bundle किया गया ऐप अपने build के मान रखता है। बिना rebuild के flags बदलने के लिए उसे `intlayer live` और चालू Live Content के साथ चलाएँ ([चरण 4](#सेटअप)):

- **ब्राउज़र** `intlayer live` को सुनते हैं और खुले पेज अपडेट करते हैं।
- **आपका सर्वर** (server rendering, API routes) मानों को बैकग्राउंड में, प्रति सेकंड अधिकतम एक बार रीफ़्रेश करता है।
- **सादा Node सर्वर** (बिना bundler) `.intlayer/main` में जनरेट हुए मान पढ़ता है: उस फ़ोल्डर को उसके साथ deploy करें।

proxy मोड (`intlayer live 3000:4143`) में आपका ऐप और Live Content एक ही port साझा करते हैं: न subdomain चाहिए, न अतिरिक्त route। [Live Content को deploy करना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md#live-content-को-deploy-करना) देखें।

## Studio से flags बदलना

Studio का **Feature flags** पेज चुने गए environment के flags सूचीबद्ध करता है। environment ऊपर की बार से बदलें।

- एक switch boolean flag बदलता है, एक सूची string flag बदलती है।
- production में बदलाव पहले पुष्टि माँगता है।
- **डिफ़ॉल्ट पर रीसेट करें** तब दिखता है जब कोई मान अपने डिफ़ॉल्ट से अलग हो।
- `intlayer.config.ts` से हटाया गया flag **अब घोषित नहीं** में चला जाता है। आपका ऐप उसे अनदेखा करता है। जब कोई branch उसका उपयोग न करे तब उसे हटा दें।

प्रोजेक्ट के admins और members flags बदल सकते हैं। reviewers केवल उन्हें देख सकते हैं।

## FAQ

<FAQ>

<Question title="क्या मुझे Intlayer Studio की ज़रूरत है?">

नहीं। access key के बिना `.intlayer/flag/flags.json` को एडिट करें और आपका ऐप उसे पढ़ लेता है। Live Content चालू होने और `npx intlayer live` चलने पर फ़ाइल एडिट करने से खुले पेज भी अपडेट होते हैं।

</Question>
<Question title="क्या मैं किसी यूज़र, locale या विज़िटर्स के प्रतिशत को टार्गेट कर सकता हूँ?">

हाँ, `experiments` के साथ: locale, देश, URL, डिवाइस, विज़िटर्स का प्रतिशत या A/B टेस्ट। [टारगेटिंग और प्रयोग](#टारगेटिंग-और-प्रयोग) देखें। आप Studio से भी A/B test शुरू कर सकते हैं: देखें [A/B Testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)।

</Question>
<Question title="क्या flag का बदलाव पहले से deploy किए गए ऐप पर लागू होता है?">

हाँ, अगर ऐप `intlayer live` के साथ चल रहा है और Live Content चालू है: खुले पेज और server rendering दोनों बदलाव का पालन करते हैं। उसके बिना शुरू किया गया ऐप अगले build तक अपने build के मान रखता है। [Production में](#production-में) देखें।

</Question>
<Question title="क्या flags मेरे bundle को भारी बनाते हैं?">

लगभग नहीं। मान एक जनरेट किए गए मॉड्यूल में लिखा एक छोटा ऑब्जेक्ट हैं। live कनेक्शन तभी खुलता है जब कोई कॉम्पोनेंट flag पढ़े और Live Content चालू हो।

</Question>
<Question title="server-side rendering में क्या होता है?">

कॉम्पोनेंट बिना hydration mismatch के render होते हैं। Next.js में सर्वर live मानों को render करके HTML के साथ भेजता है। अन्य frameworks में कॉम्पोनेंट सर्वर पर और hydrate होते समय build के मान render करते हैं, फिर live मान दिखाते हैं। कॉम्पोनेंट के बाहर `getFlag` हमेशा live मान लौटाता है।

</Question>

</FAQ>
