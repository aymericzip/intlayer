---
createdAt: 2026-07-08
updatedAt: 2026-12-20
priority: 8
title: "Intlayer Analytics: कंटेंट एक्सपोज़र और A/B टेस्ट"
description: जानें कि @intlayer/analytics कैसे पेज/लोकेल व्यू और सामग्री के प्रदर्शन को ट्रैक करता है, और अपने Intlayer सामग्री पर A/B परीक्षण चलाने के लिए इसका उपयोग कैसे करें।
keywords:
  - Analytics (एनालिटिक्स)
  - A/B Testing (A/B परीक्षण)
  - Audience (दर्शक)
  - Internationalization (अंतर्राष्ट्रीयकरण)
  - Documentation (दस्तावेज़ीकरण)
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - analytics
history:
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` अब `useConversion()` और `useExperiment()` की जगह लेता है: प्रयोग flags से आते हैं, लक्ष्य अपने-आप attribute होते हैं"
  - version: 10.0.0
    date: 2026-12-13
    changes: "Analytics एक्सपोर्ट `/analytics` एंट्री पॉइंट पर ले जाए गए (जैसे `react-intlayer/analytics`) और पैकेज रूट से हटा दिए गए"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` इंस्टॉल होने पर एनालिटिक्स डिफ़ॉल्ट रूप से सक्षम किया गया"
  - version: 9.0.0
    date: 2026-07-08
    changes: "Init doc, @intlayer/analytics पैकेज, प्रोवाइडर/नोड-लेवल ट्रैकिंग, A/B परीक्षण, डैशबोर्ड"
author: aymericzip
---

# Intlayer Analytics दस्तावेज़ीकरण

`@intlayer/analytics` एक वैकल्पिक सहयोगी पैकेज है जो आपको बताता है कि आपके आगंतुकों को **वास्तव में कौन सी सामग्री दिखाई जा रही है** (कौन सा पृष्ठ, किस लोकेल में, और अनुवादित सामग्री का कौन सा विशिष्ट हिस्सा) ताकि आप अपने दर्शकों को समझ सकें और **सामग्री पर A/B परीक्षण चला सकें**।

## विषय-सूची (Table of Contents)

<TOC/>

## यह क्या ट्रैक करता है

`@intlayer/analytics` तीन प्रकार की अनाम घटनाओं को बैच में एकत्रित करता है:

| घटना (Event)       | कहाँ कैप्चर होता है                          | यह आपको क्या बताता है                                                                                                                         |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_view`        | प्रोवाइडर स्तर (`IntlayerProvider`)        | प्रारंभिक लोड, मार्ग (route) परिवर्तन, या लोकेल स्विच पर एक सत्र (session) ने कौन सा पृष्ठ और लोकेल देखा।                                               |
| `content_exposure` | नोड स्तर (`useIntlayer` / इंटरप्रेटर प्लगइन्स) | कौन सी डिक्शनरी कुंजी (dictionary key) / कुंजी पथ वास्तव में हल (resolved) और प्रदर्शित किया गया था, और यदि एक प्रयोग का हिस्सा है, तो कौन सा **वेरिएंट**। |
| `conversion`       | जहाँ भी आप `track()` कॉल करते हैं            | पूरा हुआ लक्ष्य (साइन-अप, क्लिक, खरीदारी…), जो हर चल रहे प्रयोग के arm में भी गिना जाता है।                                                            |

घटनाएँ मेमोरी में एकत्रित की जाती हैं और **लगभग हर 20 सेकंड में एक एकल बैच अनुरोध** के रूप में भेजी जाती हैं, प्रत्येक कीस्ट्रोक या रेंडर पर कभी नहीं, इसलिए एनालिटिक्स कभी भी पहले रेंडर के समय को प्रभावित नहीं करता है या प्रति इंटरैक्शन एक अनुरोध नहीं जोड़ता है।

## यह सामग्री पर A/B परीक्षण को कैसे सशक्त बनाता है

[प्रयोग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md) तय करते हैं कि हर विज़िटर को flag की कौन-सी value, यानी कंटेंट का कौन-सा [variant](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md), मिलेगा। Analytics बिना अतिरिक्त कोड के यह चक्र पूरा करता है:

1. हर page view उन सभी प्रयोगों का arm दर्ज करता है जिनमें विज़िटर शामिल है।
2. `track()` लक्ष्य तक पहुँचने वाला हर विज़िटर उन arms के लिए एक बार गिना जाता है, पेज कोई भी हो।
3. डैशबोर्ड का प्रयोग पेज arms की तुलना करता है और बताता है कि कब कोई जीतता है।

- [A/B टेस्टिंग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)

## Google Analytics के बजाय Intlayer Analytics क्यों इस्तेमाल करें?

Google Analytics ट्रैफ़िक गिनता है। Intlayer Analytics यह भी बताता है कि हर विज़िटर ने कौन सा कंटेंट और कौन सा अनुवाद देखा, उसी प्लेटफ़ॉर्म में जहाँ आप वह कंटेंट एडिट करते हैं।

<AccordionGroup>
<Accordion header="हल्का (Lightweight)">

क्लाइंट का साइज़ **gzip के बाद लगभग 3.5 KB** है, यह आपके अपने bundle से lazy लोड होता है और **लगभग हर 20 सेकंड में सिर्फ़ एक batched request** भेजता है। Google Analytics `gtag.js` को एक थर्ड-पार्टी डोमेन से लोड करता है: लगभग 150 KB कंप्रेस्ड, और parse करने के लिए 450 KB JavaScript (दिसंबर 2026 में मापा गया)।

</Accordion>
<Accordion header="ऑल-इन-वन प्लेटफ़ॉर्म">

कंटेंट, अनुवाद, variants, A/B टेस्ट, conversions और analytics **एक ही dashboard और एक ही API** में रहते हैं। सितंबर 2023 में Google Optimize बंद होने के बाद से Google Analytics में A/B टेस्टिंग नहीं है, इसलिए आपको एक दूसरा टूल और दोनों को जोड़ने वाला कोड चाहिए।

</Accordion>
<Accordion header="बहुभाषी ऐप्स के लिए बना">

Intlayer **वह locale रिकॉर्ड करता है जो आपके ऐप ने वास्तव में सर्व किया**, जबकि Google Analytics का Language डाइमेंशन ब्राउज़र की सेटिंग दिखाता है। Locale और देश अलग-अलग रिपोर्ट हैं, क्योंकि सभी फ़्रेंच बोलने वाले फ़्रांस में नहीं रहते। हर exposure डिक्शनरी key, locale और दिखाया गया variant बताता है, ताकि आप देख सकें कि कौन सा अनुवाद अच्छा परफ़ॉर्म करता है।

</Accordion>
<Accordion header="प्राइवेसी">

**कोई cookies नहीं**, जबकि Google Analytics दो साल तक चलने वाली `_ga` cookies सेट करता है। Session ID हर टैब के लिए अलग और rotating होता है; backend सिर्फ़ उसका SHA-256 hash स्टोर करता है, कभी IP एड्रेस नहीं, और विज़िटर्स की लोकेशन सिर्फ़ देश के स्तर पर दर्ज करता है। Google के साथ कुछ भी शेयर नहीं होता, और डेटा को अपने इंफ्रास्ट्रक्चर पर रखने के लिए आप backend को [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) कर सकते हैं। Flag rollouts और experiments एक ही anonymous cookie, `INTLAYER_VISITOR`, जोड़ते हैं, जो हर विज़िटर को उसी arm में रखती है।

</Accordion>
<Accordion header="Plug and play">

न script टैग, न tag manager, न इवेंट कोड। `@intlayer/analytics` इंस्टॉल करें: आप जो Intlayer provider पहले से माउंट करते हैं, वही आपकी मौजूदा `editor` कॉन्फ़िगरेशन के साथ पेज व्यूज़, locale बदलाव और कंटेंट exposure रिकॉर्ड करता है।

</Accordion>
<Accordion header="लंबी अवधि का इतिहास">

पेज व्यूज़, कंटेंट exposure और conversions के दैनिक टोटल **कभी एक्सपायर नहीं होते**, ताकि आप साल-दर-साल तुलना कर सकें। एक्टिव यूज़र्स पिछले 400 दिनों को कवर करते हैं। स्टैंडर्ड Google Analytics 4 प्रॉपर्टीज़ में, explorations में इस्तेमाल होने वाला इवेंट-लेवल डेटा अधिकतम 14 महीने तक रखा जाता है।

</Accordion>
<Accordion header="AI एजेंट">

एक्सेस key के साथ, [Intlayer MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) आपके AI एजेंट को analytics और डिक्शनरी दोनों देता है। एजेंट कमज़ोर परफ़ॉर्म करने वाला locale ढूँढ सकता है, उसका अनुवाद या call to action दोबारा लिख सकता है, और फिर A/B टेस्ट के नतीजे पढ़ सकता है।

</Accordion>
</AccordionGroup>

## इंस्टालेशन (Installation)

`@intlayer/analytics` हर फ्रेमवर्क पैकेज (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) की एक **वैकल्पिक निर्भरता (optional dependency)** है, इसलिए अधिकांश प्रोजेक्ट्स में यह पहले से मौजूद होती है। यदि आपका सेटअप वैकल्पिक निर्भरताओं को छोड़ देता है (`npm install --no-optional`, …), तो इसे स्पष्ट रूप से इंस्टॉल करें:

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

एनालिटिक्स चालू करने के लिए पैकेज इंस्टॉल करना ही पर्याप्त है: `analytics.enabled` का डिफ़ॉल्ट `true` है, और जब पैकेज आपके प्रोजेक्ट में नहीं मिलता तो `@intlayer/config` इसे `false` कर देता है। यदि आप इसे स्थापित नहीं करते हैं, तो प्रत्येक एकीकरण बिंदु (integration point) एक नो-ऑप (no-op) के रूप में हल हो जाता है, नीचे [स्थापित न होने पर शून्य लागत](#स्थापित-न-होने-पर-शून्य-लागत) देखें।

## कॉन्फ़िगरेशन (Configuration)

शुरू करने के लिए एनालिटिक्स को किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है: यह **डिफ़ॉल्ट रूप से सक्षम** है और अपने एंडपॉइंट तथा प्रोजेक्ट कुंजी के लिए **मौजूदा `editor` कॉन्फ़िगरेशन ब्लॉक का ही पुनः उपयोग करता है**।

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: "your-client-id", // एनालिटिक्स प्रोजेक्ट कुंजी के रूप में भी उपयोग किया जाता है
    clientSecret: "your-client-secret",
  },
  studio: {
    backendURL: "https://back.intlayer.org", // एनालिटिक्स घटनाओं के लिए अंतर्ग्रहण (ingestion) एंडपॉइंट के रूप में भी उपयोग किया जाता है
  },
};

export default config;
```

- `studio.backendURL`: वह बेस URL जहाँ एनालिटिक्स घटनाएँ भेजी जाती हैं (`POST {backendURL}/api/analytics/events`)।
- `auth.clientId`: प्रत्येक अंतर्ग्रहण घटना के लिए जिम्मेदार सार्वजनिक प्रोजेक्ट कुंजी। यह **सक्षम स्विच (enable switch)** के रूप में भी कार्य करता है: जब तक `clientId` कॉन्फ़िगर नहीं किया जाता है, तब तक एनालिटिक्स पूरी तरह से अक्षम (और ट्री-शेक (tree-shaken), नीचे देखें) रहता है।

यदि आप Intlayer को सेल्फ-होस्ट करते हैं, तो एनालिटिक्स स्वचालित रूप से आपके स्वयं के इंस्टेंस को इंगित करता है क्योंकि यह `studio.backendURL` साझा करता है।

### ऑप्ट-आउट कैसे करें

वैकल्पिक `analytics` ब्लॉक संग्रहण को समायोजित करता है, या बंद कर देता है:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    enabled: false, // डिफ़ॉल्ट: true, संपूर्ण इंटीग्रेशन को बंडल से बाहर कर देता है
    flushInterval: 20_000, // दो बैच फ़्लश के बीच मिलीसेकंड
    sampleRate: 1, // रिकॉर्ड की जाने वाली सत्रों का अंश, 0 (कोई नहीं) से 1 (सभी) तक
  },
};

export default config;
```

`@intlayer/analytics` को अनइंस्टॉल करने का प्रभाव `enabled: false` के समान ही है। पूरी फ़ील्ड सूची के लिए [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#analytics-configuration) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#analytics-configuration)

## उपयोग (Usage)

### स्वचालित प्रोवाइडर-स्तर ट्रैकिंग (Automatic provider-level tracking)

कोड में कोई परिवर्तन आवश्यक नहीं है। एक बार जब `@intlayer/analytics` स्थापित हो जाता है और `auth.clientId` कॉन्फ़िगर हो जाता है, तो `IntlayerProvider` स्वचालित रूप से:

- माउंट होने पर एनालिटिक्स क्लाइंट को इनिशियलाइज़ करता है,
- प्रारंभिक लोड पर एक `page_view` रिकॉर्ड करता है,
- हर लोकेल परिवर्तन पर एक `page_view` रिकॉर्ड करता है,
- ~20 सेकंड का फ्लश लूप शुरू करता है और अनमाउंट/टैब बंद होने पर किसी भी शेष घटनाओं को फ्लश करता है (`navigator.sendBeacon` के माध्यम से, `fetch(..., { keepalive: true })` पर फ़ॉलबैक करते हुए)।

एंट्री पॉइंट हर फ्रेमवर्क में अलग होता है, लेकिन हर मामले में यह वही जगह है जिसे आप पहले से ही Intlayer सेट करने के लिए उपयोग कर रहे हैं, इसलिए जोड़ने के लिए कुछ भी अतिरिक्त नहीं है:

<Tabs group="framework">
  <Tab label="React" value="react">

    `IntlayerProvider` आंतरिक रूप से एनालिटिक्स प्रोवाइडर को माउंट करता है।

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

    `next-intlayer`, React के `IntlayerProvider` को फिर से एक्सपोर्ट करता है, इसलिए एनालिटिक्स भी उसी तरह जुड़ता है।

    ```tsx fileName="app/[locale]/layout.tsx"
    import { IntlayerProvider } from "next-intlayer";

    const LocaleLayout = ({ children }) => (
      <IntlayerProvider>{children}</IntlayerProvider>
    );

    export default LocaleLayout;
    ```

  </Tab>
  <Tab label="Vue" value="vue">

    `intlayer` प्लगइन रूट कंपोनेंट के लाइफसाइकल में एनालिटिक्स हुक्स को रजिस्टर करता है।

    ```javascript fileName="main.js"
    import { createApp } from "vue";
    import { intlayer } from "vue-intlayer";
    import App from "./App.vue";

    const app = createApp(App);

    app.use(intlayer);

    app.mount("#app");
    ```

    > Nuxt के साथ, `nuxt-intlayer` आपके लिए प्लगइन इंस्टॉल कर देता है, कुछ भी करने की आवश्यकता नहीं है।

  </Tab>
  <Tab label="Svelte" value="svelte">

    `setupIntlayer()` उस कंपोनेंट से एनालिटिक्स शुरू करता है जो Intlayer को सेट करता है।

    ```svelte fileName="src/routes/[[locale=locale]]/+layout.svelte"
    <script lang="ts">
      import { setupIntlayer } from "svelte-intlayer";
      import type { Snippet } from "svelte";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      $effect(() => {
        setupIntlayer(data.locale);
      });
    </script>

    {@render children()}
    ```

  </Tab>
  <Tab label="Preact" value="preact">

    `IntlayerProvider` आंतरिक रूप से एनालिटिक्स प्रोवाइडर को माउंट करता है।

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

    `IntlayerProvider` एनालिटिक्स प्रोवाइडर को लेज़ी (lazy) तरीके से माउंट करता है, ताकि यह चंक क्रिटिकल पाथ से बाहर रहे।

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

    `provideIntlayer()` में पहले से ही `provideIntlayerAnalytics()` शामिल है।

    ```ts fileName="app.config.ts"
    import { provideIntlayer } from "angular-intlayer";
    import type { ApplicationConfig } from "@angular/core";

    export const appConfig: ApplicationConfig = {
      providers: [provideIntlayer()],
    };
    ```

    > `provideIntlayerAnalytics()` (`angular-intlayer/analytics`) का अकेले उपयोग केवल तभी करें जब आप प्रोवाइडर्स को अलग-अलग प्रबंधित करते हों।

  </Tab>
</Tabs>

### स्वचालित नोड-स्तर ट्रैकिंग (Automatic node-level tracking)

हर बार जब `useIntlayer` प्रदर्शन के लिए सामग्री के एक टुकड़े को हल करता है, तो इंटरप्रेटर उस सटीक `dictionaryKey` + कुंजी पथ + लोकेल के लिए एक `content_exposure` घटना की रिपोर्ट करता है, फिर से, कोई कोड परिवर्तन आवश्यक नहीं है। फ्लश विंडो (लगभग 20 सेकंड) के भीतर एक ही नोड के दोहराए गए एक्सपोज़र को `count` के साथ एक ही घटना में मिला दिया जाता है (coalesced), इसलिए 50 बार फिर से रेंडर होने वाली सूची 50 घटनाएँ नहीं भेजती है।

### लक्ष्य ट्रैक करना

जहाँ विज़िटर किसी लक्ष्य तक पहुँचे, वहाँ `track()` कॉल करें: साइन-अप, call to action पर क्लिक, खरीदारी। `useTracker()` हर framework package से एक ही signature के साथ export होता है:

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

हर लक्ष्य के लिए जोड़ने हेतु एक value पास करें, जैसे revenue: `track("purchase", { value: 49 })`।

हर लक्ष्य Analytics पेज के **सिग्नल** सेक्शन में दिखता है। जब विज़िटर किसी [प्रयोग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md) में शामिल होता है, तो लक्ष्य उसे मिले arm के लिए भी गिना जाता है: कुछ पास करने की ज़रूरत नहीं।

- [A/B टेस्टिंग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)

## गोपनीयता और प्रदर्शन (Privacy & performance)

- **डिज़ाइन द्वारा अनाम (Anonymous by design)**: सत्र (sessions) एक घूर्णन आईडी (rotating id) द्वारा पहचाने जाते हैं; बैकएंड कभी भी केवल उस आईडी का **SHA-256 हैश** संग्रहीत करता है, कच्चा आईडी (raw id) कभी नहीं, और आईपी (IP) पता कभी नहीं।
- **Experiments**: `INTLAYER_VISITOR` id केवल experiment के exposures और goals के साथ भेजा जाता है, ताकि हर विज़िटर एक ही बार गिना जाए।
- **स्थान अनुमानित है (Location is coarse)**: केवल एक देश कोड, जिसे CDN जियोलोकेशन हेडर (`cf-ipcountry`, `x-vercel-ip-country`, ...) से प्राप्त किया जाता है, कोई IP पढ़ा या संग्रहीत नहीं किया जाता है।
- **URL खोज मापदंडों (search params) को बाहर करते हैं** डिफ़ॉल्ट रूप से, इसलिए क्वेरी स्ट्रिंग कभी भी कैप्चर नहीं की जाती हैं।
- **सैंपलिंग (Sampling)**: `sampleRate` आपको उच्च-ट्रैफ़िक ऐप्स पर सामग्री-एक्सपोज़र घटनाओं का केवल एक अंश (fraction) रखने की अनुमति देता है।
- **बैचिंग (Batched)**: लगभग हर 20 सेकंड में एक अनुरोध (`flushInterval`), या यदि बफ़र भर जाता है तो पहले (`maxBufferSize`), प्रति घटना कभी भी एक अनुरोध नहीं।

### स्थापित न होने पर शून्य लागत (Zero-cost when not installed)

`@intlayer/analytics` इंस्टॉल न होने पर, `analytics.enabled: false` होने पर, या `auth.clientId` न होने पर, integration build के समय bundle से हटा दिया जाता है: न अतिरिक्त कोड, न request, न error।

Intlayer visual editor के अंदर के sessions कभी नहीं गिने जाते।

## डैशबोर्ड: एनालिटिक्स पृष्ठ (Dashboard: Analytics page)

एक बार जब आपका प्रोजेक्ट घटनाओं को एकत्र कर लेता है, तो [Intlayer Studio](https://studio.intlayer.org/analytics) में **Analytics** पृष्ठ (प्रोजेक्ट का चयन करने के बाद साइडबार में दिखाई देता है) दिखाता है:

- **सक्रिय उपयोगकर्ता (Active users)**: चयनित रोलिंग विंडो (7 / 30 / 90 दिन) में विशिष्ट आगंतुक (distinct visitors)।
- **आज के उपयोगकर्ता** और **पिछले 7 दिनों में उपयोगकर्ता**।
- चयनित विंडो के दौरान **पेज व्यू (Page views)**।
- दैनिक विशिष्ट आगंतुकों का **विकास ग्राफ (Evolution graph)**।
- **लोकेल्स (Locales)** और **स्थान (Location)** ब्रेकडाउन टैब, जो आपके दर्शकों को लोकेल और देश के अनुसार रैंक करते हैं।
- **सिग्नल**: `track()` से भेजा गया हर लक्ष्य, प्रति दिन, और वे प्रयोग जिन्होंने उसे गिना।

## उपयोगी कड़ियाँ (Useful links)

- [डायनामिक डिक्शनरीज़ - कलेक्शंस और वेरिएंट्स (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer विज़ुअल एडिटर (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [कॉन्फ़िगरेशन संदर्भ (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [सेल्फ-होस्टिंग गाइड (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
