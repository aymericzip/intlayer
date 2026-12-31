---
createdAt: 2026-07-08
updatedAt: 2026-12-31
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
  - version: 10.1.0
    date: 2026-12-30
    changes: "`identify()` के साथ साइन इन किए हुए उपयोगकर्ता और उनके attributes, Studio में भाषा, पहचान और attribute के फ़िल्टर, टीम की विज़िट रिपोर्ट से बाहर, `analytics.deviceSignature`"
  - version: 10.0.0
    date: 2026-12-18
    changes: "`useTracker()` अब `useConversion()` और `useExperiment()` की जगह लेता है: प्रयोग flags से आते हैं, लक्ष्य अपने-आप attribute होते हैं। Analytics एक्सपोर्ट `/analytics` एंट्री पॉइंट पर ले जाए गए (जैसे `react-intlayer/analytics`) और पैकेज रूट से हटा दिए गए"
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

घटनाएँ मेमोरी में एकत्रित की जाती हैं और **लगभग हर 20 सेकंड में एक एकल बैच अनुरोध** के रूप में भेजी जाती हैं, प्रत्येक कीस्ट्रोक या रेंडर पर कभी नहीं, इसलिए एनालिटिक्स कभी भी पहले रेंडर के समय को प्रभावित नहीं करता है। अपवाद `track()` goal है: वह तुरंत भेजा जाता है।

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

क्लाइंट का साइज़ **gzip के बाद लगभग 4 KB** है, यह आपके अपने bundle से lazy लोड होता है और **लगभग हर 20 सेकंड में सिर्फ़ एक batched request** भेजता है। Google Analytics `gtag.js` को एक थर्ड-पार्टी डोमेन से लोड करता है: लगभग 150 KB कंप्रेस्ड, और parse करने के लिए 450 KB JavaScript (दिसंबर 2026 में मापा गया)।

</Accordion>
<Accordion header="ऑल-इन-वन प्लेटफ़ॉर्म">

कंटेंट, अनुवाद, variants, A/B टेस्ट, conversions और analytics **एक ही dashboard और एक ही API** में रहते हैं। सितंबर 2023 में Google Optimize बंद होने के बाद से Google Analytics में A/B टेस्टिंग नहीं है, इसलिए आपको एक दूसरा टूल और दोनों को जोड़ने वाला कोड चाहिए।

</Accordion>
<Accordion header="बहुभाषी ऐप्स के लिए बना">

Intlayer **वह locale रिकॉर्ड करता है जो आपके ऐप ने वास्तव में सर्व किया**, जबकि Google Analytics का Language डाइमेंशन ब्राउज़र की सेटिंग दिखाता है। Locale और देश अलग-अलग रिपोर्ट हैं, क्योंकि सभी फ़्रेंच बोलने वाले फ़्रांस में नहीं रहते। हर exposure डिक्शनरी key, locale और दिखाया गया variant बताता है, ताकि आप देख सकें कि कौन सा अनुवाद अच्छा परफ़ॉर्म करता है।

</Accordion>
<Accordion header="प्राइवेसी">

**कोई cookies नहीं**, जबकि Google Analytics दो साल तक चलने वाली `_ga` cookies सेट करता है। Session ID हर टैब के लिए अलग और rotating होता है; backend सिर्फ़ उसका SHA-256 hash स्टोर करता है, IP एड्रेस कभी नहीं। दैनिक आँकड़ों में सिर्फ़ देश रहता है, जबकि live view शहर और लगभग 1 km तक round किए गए coordinates भी एक घंटे तक रखता है। Google के साथ कुछ भी शेयर नहीं होता, और डेटा को अपने इंफ्रास्ट्रक्चर पर रखने के लिए आप backend को [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) कर सकते हैं। Flag rollouts और experiments एक ही anonymous cookie, `INTLAYER_VISITOR`, जोड़ते हैं, जो हर विज़िटर को उसी arm में रखती है। डिफ़ॉल्ट रूप से बंद [`crossDomain`](#subdomains-के-बीच-visits) विकल्प `INTLAYER_SESSION` cookie जोड़ता है।

</Accordion>
<Accordion header="Plug and play">

न script टैग, न tag manager, न इवेंट कोड। `@intlayer/analytics` इंस्टॉल करें: आप जो Intlayer provider पहले से माउंट करते हैं, वही आपकी मौजूदा `auth` और `studio` कॉन्फ़िगरेशन के साथ पेज व्यूज़, locale बदलाव और कंटेंट exposure रिकॉर्ड करता है।

</Accordion>
<Accordion header="लंबी अवधि का इतिहास">

पेज व्यूज़, कंटेंट exposure और conversions के दैनिक टोटल **कभी एक्सपायर नहीं होते**, ताकि आप साल-दर-साल तुलना कर सकें। एक्टिव यूज़र्स पिछले 400 दिनों को कवर करते हैं। स्टैंडर्ड Google Analytics 4 प्रॉपर्टीज़ में, explorations में इस्तेमाल होने वाला इवेंट-लेवल डेटा अधिकतम 14 महीने तक रखा जाता है।

</Accordion>
<Accordion header="AI एजेंट">

एक्सेस key के साथ, [Intlayer MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) आपके AI एजेंट को analytics और डिक्शनरी दोनों देता है। एजेंट कमज़ोर परफ़ॉर्म करने वाला locale ढूँढ सकता है, उसका अनुवाद या call to action दोबारा लिख सकता है, और फिर A/B टेस्ट के नतीजे पढ़ सकता है।

</Accordion>
</AccordionGroup>

## इंस्टालेशन (Installation)

`@intlayer/analytics` हर फ्रेमवर्क पैकेज (`react-intlayer`, `next-intlayer`, `vue-intlayer`, …) की एक **वैकल्पिक निर्भरता (optional dependency)** है, इसलिए अधिकांश प्रोजेक्ट्स में यह पहले से मौजूद होती है। यदि आपका सेटअप वैकल्पिक निर्भरताओं को छोड़ देता है (`npm install --no-optional`, कुछ package managers के `NODE_ENV=production` installs, …), तो इसे स्पष्ट रूप से इंस्टॉल करें:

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

`auth.clientId` सेट होने पर पैकेज इंस्टॉल करते ही एनालिटिक्स चालू हो जाता है: `analytics.enabled` का डिफ़ॉल्ट `true` है, और जब पैकेज आपके प्रोजेक्ट में नहीं मिलता तो `@intlayer/config` इसे `false` कर देता है। यदि आप इसे स्थापित नहीं करते हैं, तो प्रत्येक एकीकरण बिंदु (integration point) एक नो-ऑप (no-op) के रूप में हल हो जाता है, नीचे [स्थापित न होने पर शून्य लागत](<#स्थापित-न-होने-पर-शून्य-लागत-(zero-cost-when-not-installed)>) देखें।

## कॉन्फ़िगरेशन (Configuration)

शुरू करने के लिए एनालिटिक्स को किसी कॉन्फ़िगरेशन की आवश्यकता नहीं है: यह **डिफ़ॉल्ट रूप से सक्षम** है और अपने एंडपॉइंट तथा प्रोजेक्ट कुंजी के लिए **मौजूदा `auth` और `studio` कॉन्फ़िगरेशन ब्लॉक का ही पुनः उपयोग करता है**।

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    applicationURL: "https://example.com", // केवल प्रोजेक्ट के डोमेन events भेज सकते हैं
    clientId: "your-client-id", // एनालिटिक्स प्रोजेक्ट कुंजी के रूप में भी उपयोग किया जाता है
    clientSecret: "your-client-secret",
    backendURL: "https://back.intlayer.org", // एनालिटिक्स घटनाओं के लिए अंतर्ग्रहण (ingestion) एंडपॉइंट के रूप में भी उपयोग किया जाता है
  },
};

export default config;
```

- `auth.backendURL`: वह बेस URL जहाँ एनालिटिक्स घटनाएँ भेजी जाती हैं (`POST {backendURL}/api/public/events`)।
- `auth.clientId`: **सार्वजनिक** project key। जब SDK ingest token माँगता है तो यह project की पहचान करती है, और **enable switch** का काम करती है: `clientId` कॉन्फ़िगर होने तक एनालिटिक्स पूरी तरह बंद रहता है (और tree-shake हो जाता है, नीचे देखें)।
- `auth.clientSecret`: **एनालिटिक्स इसे कभी उपयोग नहीं करता और यह कभी browser को नहीं भेजा जाता।** यह केवल server का credential है।

Events भेजने के लिए access key को किसी विशेष अधिकार की ज़रूरत नहीं है। `analytics:read` अधिकार सिर्फ़ reports पढ़ने पर लागू होता है, जैसे MCP server से।

`auth.applicationURL` आवश्यक है, और `npx intlayer config push` से प्रोजेक्ट में भेजा जाता है। केवल इसके डोमेन और सबडोमेन से, या [प्रोजेक्ट के दूसरे डोमेन](#कई-domains-पर-चलने-वाली-साइटें) से भेजे गए events रिकॉर्ड होते हैं। `https://example.com` के साथ `www.example.com` और `fr.example.com` स्वीकार किए जाते हैं। `localhost` और दूसरे डोमेन के preview deployments के events, और बिना `Origin` header वाली requests, जैसे native apps की, अनदेखी की जाती हैं। अगर staging में app दूसरे डोमेन पर चलता है, तो एक [environment](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#use-environments) बनाएँ और `npx intlayer config push --env staging` से उसका URL भेजें। तब उसके events स्वीकार किए जाते हैं और उन्हीं रिपोर्ट में गिने जाते हैं।

हर ऐप के लिए एक प्रोजेक्ट का उपयोग करें: तब प्रोजेक्ट की रिपोर्ट एक ही audience को दर्शाती है, और उसके flags और access keys केवल इसी ऐप को प्रभावित करते हैं। प्रोजेक्ट [डिक्शनरी साझा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#projectids-string) कर सकते हैं, इसलिए कई ऐप एक ही कंटेंट का उपयोग कर सकते हैं।

अगर access key अस्वीकार हो जाए, तो SDK browser console में एक error लॉग करता है। या तो key मौजूद नहीं है (`auth.clientId` जाँचें), या page [प्रोजेक्ट के किसी डोमेन](#कई-domains-पर-चलने-वाली-साइटें) पर नहीं है।

यदि आप Intlayer को सेल्फ-होस्ट करते हैं, तो एनालिटिक्स स्वचालित रूप से आपके स्वयं के इंस्टेंस को इंगित करता है क्योंकि यह `auth.backendURL` साझा करता है।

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

`@intlayer/analytics` को अनइंस्टॉल करने का प्रभाव `enabled: false` के समान ही है। पूरी फ़ील्ड सूची के लिए [कॉन्फ़िगरेशन संदर्भ](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#एनालिटिक्स-कॉन्फ़िगरेशन-(analytics)>) देखें।

- [कॉन्फ़िगरेशन संदर्भ](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#एनालिटिक्स-कॉन्फ़िगरेशन-(analytics)>)

## उपयोग (Usage)

### स्वचालित प्रोवाइडर-स्तर ट्रैकिंग (Automatic provider-level tracking)

कोड में कोई परिवर्तन आवश्यक नहीं है। एक बार जब `@intlayer/analytics` स्थापित हो जाता है और `auth.clientId` कॉन्फ़िगर हो जाता है, तो `IntlayerProvider` स्वचालित रूप से:

- माउंट होने पर एनालिटिक्स क्लाइंट को इनिशियलाइज़ करता है,
- प्रारंभिक लोड पर एक `page_view` रिकॉर्ड करता है,
- हर route या locale परिवर्तन पर एक `page_view` रिकॉर्ड करता है,
- ~20 सेकंड का फ्लश लूप शुरू करता है और अनमाउंट/टैब बंद होने पर किसी भी शेष घटनाओं को फ्लश करता है (`fetch(..., { keepalive: true })` के माध्यम से, `navigator.sendBeacon` पर फ़ॉलबैक करते हुए)।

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
      import { type Snippet, untrack } from "svelte";
      import type { LayoutData } from "./$types";

      let { children, data }: { children: Snippet, data: LayoutData } = $props();

      const intlayer = setupIntlayer(untrack(() => data.locale));

      // Locales के बीच navigate करते समय locale sync रखें
      $effect.pre(() => {
        intlayer.setLocale(data.locale);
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

हर बार जब `useIntlayer` प्रदर्शन के लिए सामग्री के एक टुकड़े को हल करता है, तो इंटरप्रेटर उस सटीक `dictionaryKey` + कुंजी पथ + लोकेल के लिए एक `content_exposure` घटना की रिपोर्ट करता है, फिर से, कोई कोड परिवर्तन आवश्यक नहीं है। हर node प्रति page view एक बार गिना जाता है, इसलिए 50 बार re-render होने वाली सूची 50 नहीं, एक ही event भेजती है।

### लक्ष्य ट्रैक करना

जहाँ विज़िटर किसी लक्ष्य तक पहुँचे, वहाँ `track()` कॉल करें: साइन-अप, call to action पर क्लिक, खरीदारी। इन सभी framework packages में `useTracker()` का signature एक जैसा है:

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

### साइन इन किए हुए उपयोगकर्ता

`identify()` Intlayer को बताता है कि कौन सा उपयोगकर्ता विज़िट कर रहा है, उस JWT से जो आपका app उसे पहले से देता है। तब एक उपयोगकर्ता दिन में एक बार गिना जाता है, चाहे वह कई डिवाइस पर हो। रिपोर्ट में समूहों की तुलना के लिए आप उपयोगकर्ता का विवरण भी दे सकते हैं।

बताएँ कि tokens पर हस्ताक्षर कौन करता है, फिर `npx intlayer config push` चलाएँ। अगर आपने [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md) के लिए `database.auth.jwt` पहले से सेट किया है, तो यह चरण छोड़ दें: analytics डिफ़ॉल्ट रूप से वही issuers इस्तेमाल करता है।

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

उपयोगकर्ता के साइन इन करने पर `identify()` और साइन आउट करने पर `identify(null)` कॉल करें:

```tsx fileName="AnalyticsUser.tsx"
import { useEffect } from "react";
import { useTracker } from "react-intlayer/analytics";

export const AnalyticsUser = () => {
  const { identify } = useTracker();
  const { user, getToken } = useAuth(); // आपकी authentication library

  const token: string = getToken(); // उपयोगकर्ता का JWT

  useEffect(() => {
    if (!user) {
      identify(null);
      return;
    }

    identify({
      token,
      // वैकल्पिक: उपयोगकर्ता के बारे में आप जो जानते हैं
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

`useTracker()` हर framework के package में `identify` लौटाता है। जब आपकी authentication library token को रिन्यू करे, तो इसे फिर से कॉल करें, जैसा ऊपर वाला effect करता है। समाप्त हो चुके token के साथ, अगले events बिना उपयोगकर्ता के गिने जाते हैं।

- Intlayer server token के हस्ताक्षर की जाँच करता है। अस्वीकार किया गया token कुछ भी नहीं रोकता: विज़िट अनाम के रूप में गिनी जाती है।
- `session` आपके app को पता कोई भी attribute लेता है, जैसे `plan` या `company_size`। कोई भी आवश्यक नहीं है: जो आपके पास नहीं हैं उन्हें छोड़ दें, चाहे केवल कुछ उपयोगकर्ताओं के लिए ही।
- अधिकतम 20 attributes रखे जाते हैं, कुल 2 KB। नाम एक अक्षर से शुरू होता है और उसमें अक्षर, अंक, `_` या `-` होते हैं। मान text, number या boolean होते हैं। नाम और मान अधिकतम 64 वर्णों के होते हैं। बाकी को अनदेखा किया जाता है।
- Server `age` को `25-34` जैसे आयु वर्ग में बदल देता है और सटीक आयु नहीं रखता।
- संख्या के रूप में दिया गया `company_size` भी `11-50` जैसे वर्ग में बदल जाता है। `country` को `FR` जैसे ISO कोड के रूप में दें: Studio देश का नाम दिखाता है।
- Attributes ऑडियंस में **साइन इन किए हुए उपयोगकर्ता** के नीचे, [फ़नल](#फ़नल) के **तुलना** सेक्शन में और [फ़िल्टर](#आगंतुकों-को-फ़िल्टर-करें) में दिखते हैं।
- ये केवल नई विज़िट पर लागू होते हैं। पिछले आँकड़े नहीं बदलते।

> ऐसा attribute कभी न भेजें जो किसी व्यक्ति की पहचान बताए, जैसे email या नाम। आयु और लिंग व्यक्तिगत डेटा हैं: अपने आगंतुकों को बताएँ कि आप इन्हें एकत्र करते हैं।

### आपकी टीम

आपके प्रोजेक्ट के सदस्यों की विज़िट का प्रोफ़ाइल `team` होता है, जिसे रिपोर्ट तब तक बाहर रखती हैं जब तक आप उसे न चुनें। इन्हें experiments के नतीजों से भी बाहर रखा जाता है। इनमें से किसी भी स्थिति में विज़िट टीम की मानी जाती है:

- **Studio वाला ही डिवाइस**: किसी सदस्य ने पिछले 30 दिनों में उसी network और उसी browser से Studio खोला।
- **वही email**: `identify()` को दिए गए JWT में किसी सदस्य का email है, और `email_verified` claim `true` है।

जो सदस्य आपकी साइट ऐसे network से देखता है जिस पर उसने कभी Studio नहीं खोला, वह आगंतुक गिना जाता है। इसके उलट, जो आगंतुक किसी सदस्य का network और browser का ठीक वही version साझा करता है, जैसे एक ही दफ़्तर में, उसे टीम मान लिया जाता है। उनमें फ़र्क करने के लिए `deviceSignature` चालू करें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    deviceSignature: true, // डिफ़ॉल्ट: false
  },
};

export default config;
```

तब SDK डिवाइस की स्क्रीन का आकार, processor cores की संख्या, platform, touch points, time zone और भाषाओं की भी तुलना करता है। तब रिपोर्ट विज़िटर की स्क्रीन के आकार भी गिनती है, और iPad को Mac से अलग पहचानती है।

> इन विशेषताओं को पढ़ना fingerprinting का एक रूप है, जिसके लिए यूरोपीय संघ में आगंतुक की सहमति चाहिए। जब तक Intlayer provider का `isCookieEnabled` विकल्प `false` है, SDK इन्हें नहीं पढ़ता। यह विकल्प डिफ़ॉल्ट रूप से `true` है: अगर आपकी साइट पर consent banner है, तो आगंतुक के स्वीकार करने तक `false` पास करें।

## कई domains पर चलने वाली साइटें

एक app अपनी भाषाएँ सबडोमेन (`fr.example.com`) या दूसरे डोमेन (`example.cn`) से दे सकता है। हर जगह वही access key इस्तेमाल करें: तब विज़िट उन्हीं रिपोर्ट में गिनी जाती हैं।

- `auth.applicationURL` के **सबडोमेन** हमेशा स्वीकार किए जाते हैं।
- [`routing.domains`](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#राउटींग-कॉन्फ़िगरेशन-(routing)>) में सेट किए गए **locales के डोमेन** भी स्वीकार किए जाते हैं।
- **कोई भी दूसरा डोमेन**, जैसे आपकी साइट का mirror, `auth.applicationURL` में जाता है, जो सूची स्वीकार करता है। Studio और विज़ुअल एडिटर डिफ़ॉल्ट रूप से पहला URL खोलते हैं। ऊपरी बार से दूसरे URL पर जाएँ।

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

इन डोमेन को बदलने के बाद `npx intlayer config push` चलाएँ: backend इन्हें प्रोजेक्ट से पढ़ता है। हर डोमेन अपने सबडोमेन भी स्वीकार करता है। किसी भी अन्य डोमेन की विज़िट अस्वीकार की जाती हैं, भले ही आपकी एक्सेस कुंजी का उपयोग हो।

किसी एक डोमेन की विज़िट देखने के लिए, डोमेन के अनुसार [रिपोर्ट फ़िल्टर करें](#आगंतुकों-को-फ़िल्टर-करें)। डोमेन केवल नई विज़िट के लिए दर्ज होता है।

## Subdomains के बीच visits

डिफ़ॉल्ट रूप से, `example.com` से `app.example.com` पर जाने वाला visitor एक नई visit शुरू करता है। वही visit id बनाए रखने के लिए हर application के configuration में `crossDomain` चालू करें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  analytics: {
    crossDomain: true, // डिफ़ॉल्ट: false
  },
};

export default config;
```

SDK visit id को `INTLAYER_SESSION` cookie में, browser द्वारा स्वीकार किए गए सबसे व्यापक domain पर रखता है, इसलिए कोई domain भरने की ज़रूरत नहीं है। बिना किसी page view या लक्ष्य के 30 मिनट बीतने पर cookie हटा दी जाती है। तब site पर खुले tabs एक ही visit गिने जाते हैं।

- अलग-अलग domains (`example.com` और `example.app`) की visits अलग रहती हैं।
- Reports और funnels अब भी एक बार में एक ही project पढ़ते हैं।

> इस cookie के लिए visitor की सहमति ज़रूरी हो सकती है, ख़ासकर यूरोपीय संघ में। जब तक Intlayer provider का `isCookieEnabled` विकल्प `false` है, SDK इसे नहीं लिखता और हटा देता है।

## गोपनीयता और प्रदर्शन (Privacy & performance)

- **डिज़ाइन द्वारा अनाम (Anonymous by design)**: सत्र (sessions) एक घूर्णन आईडी (rotating id) द्वारा पहचाने जाते हैं; बैकएंड कभी भी केवल उस आईडी का **SHA-256 हैश** संग्रहीत करता है, कच्चा आईडी (raw id) कभी नहीं, और आईपी (IP) पता कभी नहीं।
- **साइन इन किए हुए उपयोगकर्ता**: [`identify()`](#साइन-इन-किए-हुए-उपयोगकर्ता) के साथ डेटा छद्मनाम (pseudonymous) हो जाता है। Backend उपयोगकर्ता id का keyed hash, जो हर प्रोजेक्ट में अलग होता है, और `session` के attributes रखता है। वह token या email कभी नहीं रखता। अपनी privacy policy में इसका उल्लेख करें।
- **टीम के डिवाइस**: केवल Studio खोलने वाले सदस्यों के डिवाइस, keyed hash के रूप में, 30 दिनों तक रखे जाते हैं। आगंतुक के hash की इनसे तुलना की जाती है, फिर उसे हटा दिया जाता है।
- **Experiments**: `INTLAYER_VISITOR` id केवल experiment के exposures और goals के साथ भेजा जाता है, ताकि हर विज़िटर एक ही बार गिना जाए।
- **विज़िट**: [फ़नल](#फ़नल) की गणना के लिए हर session के पेज और goals क्रम में 91 दिन तक रखे जाते हैं, साथ में hash किया हुआ session id, locale और country code।
- **लोकेशन**: दैनिक आँकड़ों और विज़िट में सिर्फ़ country code रहता है। Live view शहर और लगभग 1 km तक round किए गए coordinates भी एक घंटे तक रखता है। दोनों CDN geolocation headers (`cf-ipcountry`, `x-vercel-ip-country`, …) से आते हैं। अगर headers में coordinates न हों, तो backend IP को एक local database में खोजता है और फिर उसे हटा देता है (self-hosting में `GEOIP_DISABLED=true` इसे बंद करता है)।
- **डिवाइस**: दैनिक आँकड़ों में डिवाइस का प्रकार, ऑपरेटिंग सिस्टम और ब्राउज़र रहते हैं, उनके version के बिना। Backend इन्हें `User-Agent` header से पढ़ता है और उस header को store नहीं करता। स्क्रीन का आकार सिर्फ़ `deviceSignature` के साथ जुड़ता है।
- **URL खोज मापदंडों (search params) को बाहर करते हैं** डिफ़ॉल्ट रूप से, इसलिए क्वेरी स्ट्रिंग कभी भी कैप्चर नहीं की जाती हैं।
- **सैंपलिंग (Sampling)**: `sampleRate` अधिक ट्रैफ़िक वाले apps पर sessions का सिर्फ़ एक हिस्सा रिकॉर्ड करता है। Goals और experiment exposures हमेशा रिकॉर्ड होते हैं। `1` से कम मान पर, पेज और goals दोनों वाले फ़नल में छोड़ी गई विज़िट शामिल नहीं होतीं।
- **बैचिंग (Batched)**: लगभग हर 20 सेकंड में एक अनुरोध (`flushInterval`), या buffer में 500 events जमा होने पर पहले। केवल `track()` goal तुरंत भेजा जाता है।

### स्थापित न होने पर शून्य लागत (Zero-cost when not installed)

`@intlayer/analytics` इंस्टॉल न होने पर, `analytics.enabled: false` होने पर, या `auth.clientId` न होने पर, integration build के समय bundle से हटा दिया जाता है: न अतिरिक्त कोड, न request, न error।

Intlayer visual editor के अंदर के sessions कभी नहीं गिने जाते।

## जाँचें कि यह काम कर रहा है

नए इवेंट को Studio में दिखने में थोड़ा समय लगता है। बिना इंतज़ार किए सेटअप जाँचने के लिए, इनमें से कोई एक तरीका अपनाएँ:

- **Studio से**: जब तक **Analytics** पृष्ठ पर कोई डेटा नहीं होता, वह सेटअप जाँचने वाला एक बटन दिखाता है।
- **अपनी साइट से**: [Intlayer एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/chrome_extension.md#अपनी-साइट-की-intlayer-सुविधाएँ-जाँचें) खोलें, **Intlayer की सुविधाएँ जाँचें** पर क्लिक करें, साइन इन करें, फिर **एनालिटिक्स जाँचें** पर क्लिक करें।

दोनों में से किसी के लिए भी आपके ऐप में route की ज़रूरत नहीं है। Intlayer सर्वर एक विज़िटर की तरह आपके `auth.applicationURL` पर जाता है और देखता है कि SDK क्या भेजता है। वह जाँचता है कि:

1. SDK पेज में मौजूद है: `@intlayer/analytics` इंस्टॉल है और build के समय `auth.clientId` सेट था।
2. एक्सेस कुंजी मौजूद है और आपके प्रोजेक्ट की है।
3. पेज [प्रोजेक्ट के किसी डोमेन](#कई-domains-पर-चलने-वाली-साइटें) पर है।

यह विज़िट आपके आँकड़ों में नहीं गिनी जाती। साइट सार्वजनिक होनी चाहिए: `localhost` की जाँच नहीं की जा सकती।

## डैशबोर्ड: एनालिटिक्स पृष्ठ (Dashboard: Analytics page)

एक बार जब आपका प्रोजेक्ट घटनाओं को एकत्र कर लेता है, तो [Intlayer Studio](https://studio.intlayer.org/analytics) में **Analytics** पृष्ठ (प्रोजेक्ट का चयन करने के बाद साइडबार में दिखाई देता है) दिखाता है:

- **सक्रिय उपयोगकर्ता (Active users)**: चुनी गई विंडो के विशिष्ट visitors, live view और पिछले एक घंटे से लेकर 3 साल तक, या पूरी अवधि। 30 दिन से लंबी विंडो पर्याप्त history होने पर दिखती हैं।
- **आज के उपयोगकर्ता** और **पिछले 7 दिनों में उपयोगकर्ता**।
- चयनित विंडो के दौरान **पेज व्यू (Page views)**।
- दैनिक विशिष्ट आगंतुकों का **विकास ग्राफ (Evolution graph)**।
- **लोकेल्स (Locales)**, **स्थान (Location)** और **पेज** ब्रेकडाउन टैब, जो आपके दर्शकों को locale, देश और page के अनुसार रैंक करते हैं।
- **डिवाइस**: डिवाइस के प्रकार (डेस्कटॉप, मोबाइल, टैबलेट, टीवी), ऑपरेटिंग सिस्टम, ब्राउज़र और स्क्रीन के आकार के अनुसार विज़िटर। स्क्रीन के आकार के लिए `deviceSignature` ज़रूरी है। सिर्फ़ नई विज़िट गिनी जाती हैं।
- **सिग्नल**: `track()` से भेजे गए हर लक्ष्य का एक ग्राफ़, प्रति दिन, और वे प्रयोग जिन्होंने उसे गिना।
- **फ़नल**: एक चरण से अगले चरण तक जाने वाली विज़िट का हिस्सा, locale और देश के अनुसार।

डिफ़ॉल्ट रूप से, [आपकी टीम](#आपकी-टीम) को छोड़कर हर आगंतुक गिना जाता है।

<StudioView page="analytics" />

### आगंतुकों को फ़िल्टर करें

ऑडियंस, सिग्नल और फ़नल एक ही फ़िल्टर साझा करते हैं: एक में आप जो चुनते हैं वह बाकी दोनों पर भी लागू होता है, और Studio उसे हर प्रोजेक्ट के लिए याद रखता है। चुनें कि किन आगंतुकों को गिनना है:

- **भाषा**: आपके प्रोजेक्ट की भाषाएँ। फ़नल वे विज़िट रखता है जिनका पहला चरण इनमें से किसी भाषा में है।
- **डोमेन**: तब दिखता है जब आपका ऐप कई डोमेन पर देखा जाता है। पहचान की तरह, यह फ़िल्टर अधिकतम पिछले 90 दिनों को कवर करता है।
- **पहचान**: सभी आगंतुक, [साइन इन किए हुए उपयोगकर्ता](#साइन-इन-किए-हुए-उपयोगकर्ता) या अनाम आगंतुक।
- **मेरी टीम**: [आपकी टीम](#आपकी-टीम) डिफ़ॉल्ट रूप से शामिल नहीं होती। उसे दूसरे आगंतुकों के साथ शामिल करें, या केवल अपनी टीम दिखाएँ।
- **Attributes**: पिछले 90 दिनों में आपके app ने `identify()` को जो भी attribute भेजा, उसके लिए एक सेक्शन, उसके 50 सबसे आम मानों के साथ। **उपलब्ध नहीं** इस attribute के बिना साइन इन किए हुए उपयोगकर्ताओं को चुनता है। `age` और `company_size` को न्यूनतम और अधिकतम के बीच फ़िल्टर किया जाता है।

एक ही attribute के कई मान जुड़ जाते हैं। कई attributes चयन को सीमित करते हैं: `plan: pro` और `region: Brittany` उन उपयोगकर्ताओं को रखते हैं जो दोनों से मेल खाते हैं।

केवल भाषा चुनने पर सभी अवधियाँ उपलब्ध रहती हैं, लेकिन उपयोगकर्ता प्रवाह तब अधिकतम पिछले 90 दिन दिखाता है। पहचान या attribute से फ़िल्टर की गई रिपोर्ट विज़िट से निकाली जाती है, जो 91 दिनों तक रखी जाती हैं:

- 90 दिनों से लंबी अवधियाँ उपलब्ध नहीं हैं।
- `/fr/pricing` को `/pricing` गिना जाता है, और लगातार रीलोड किया गया पेज एक बार गिना जाता है, इसलिए पेज व्यू बिना फ़िल्टर के मुकाबले कम हो सकते हैं।
- सिग्नल उन experiments को नहीं दिखाते जिन्होंने उन्हें गिना।

### फ़नल

फ़नल चरणों की एक क्रमबद्ध सूची है, जैसे होम पेज, pricing, साइन-अप, खरीदारी। [फ़नल सेक्शन](https://studio.intlayer.org/analytics#funnels) खोलें, जहाँ आपके सभी फ़नल एक ग्रिड में दिखते हैं। नया जोड़ने के लिए **बनाएं** पर क्लिक करें।

- फ़नल को उसके नाम से, या उसके चरणों के किसी पेज या लक्ष्य से खोजें। फ़िल्टर में **सिग्नल** और **पेज** केवल वे फ़नल रखते हैं जो चुने गए आइटम का उपयोग करते हैं।
- ग्रिड को व्यवस्थित करने के लिए कार्ड को उसके हैंडल से खींचें, या हैंडल पर फ़ोकस करके तीर कुंजियाँ दबाएँ। क्रम आपके ब्राउज़र में सहेजा जाता है।
- विवरण देखने के लिए कार्ड पर **बड़ा करें** पर क्लिक करें, या हर फ़नल को पूरी चौड़ाई में दिखाने के लिए सूची पर जाएँ।

खुला फ़नल **परिणाम** और **संपादित करें** के बीच बदलता है। उसका नाम **संपादित करें** में बदलें। बिना नाम वाला फ़नल अपने पहले और आख़िरी चरण का नाम लेता है, जैसे `/pricing → signup`।

**संपादित करें** में चरण बनाएँ:

- किसी पेज या लक्ष्य को दो चरणों के बीच drag करके डालें, या अंत में जोड़ने के लिए उस पर क्लिक करें।
- दोनों में से किसी एक को स्वीकार करने के लिए उसे किसी चरण पर drop करें। इसे अनुवादित paths के लिए इस्तेमाल करें, जैसे `/pricing` या `/tarifs`।
- क्रम बदलने के लिए चरण को drag करें, या उसके handle पर focus करके ऊपर और नीचे की arrow keys दबाएँ।
- कई पेज match करने के लिए search फ़ील्ड में `*` वाला path लिखें, जैसे `/blog/*`।

**परिणाम** फ़नल का चित्र बनाता है: विज़िट कम होने के साथ वह संकरा होता जाता है। हर चरण के नीचे देखें कि कितनी विज़िट छूटीं, वे आगे कहाँ गईं और अगले चरण तक का median समय कितना रहा। हर locale, देश या अपने [साइन इन किए हुए उपयोगकर्ताओं](#साइन-इन-किए-हुए-उपयोगकर्ता) के attribute की रैंकिंग के लिए **तुलना** खोलें, और वे चरण देखें जहाँ कोई एक बाकी से स्पष्ट रूप से कम है।

विज़िट कैसे गिनी जाती हैं:

- एक विज़िट यानी एक browser tab। विज़िटर दो चरणों के बीच दूसरे पेज खोल सकते हैं।
- Locale prefix को अनदेखा किया जाता है: `/fr/pricing` को `/pricing` गिना जाता है।
- अवधि 7, 30 या 90 दिन की होती है। फ़नल के रिलीज़ से पहले की विज़िट शामिल नहीं हैं।

प्रोजेक्ट के सदस्य फ़नल सहेज सकते हैं। Reviewers फ़नल बना और देख सकते हैं, लेकिन सहेज नहीं सकते।

### डेटा हटाएं

प्रोजेक्ट के एडमिन [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) में एकत्र किया गया डेटा हटा सकते हैं, उदाहरण के लिए किसी परीक्षण अवधि की विज़िट हटाने के लिए:

- **ऑडिएंस डेटा हटाएं**: पेज व्यू, आगंतुक, स्थान और नेविगेशन। फ़नल फिर से शून्य से शुरू होते हैं।
- **सिग्नल डेटा हटाएं**: `track()` से भेजे गए लक्ष्य।
- **कंटेंट एक्सपोज़र डेटा हटाएं**: हर कंटेंट कितनी बार दिखाया गया।
- **सभी प्रयोगों के परिणाम हटाएं**: A/B टेस्ट के प्रतिभागी और कन्वर्ज़न।
- **सारा एनालिटिक्स डेटा हटाएं**: ऊपर दिया गया सब कुछ।

हटाना प्रोजेक्ट के सभी environments पर लागू होता है और इसे पूर्ववत नहीं किया जा सकता। आपके सहेजे गए फ़नल, प्रयोग और कंटेंट बने रहते हैं, और नई विज़िट दर्ज होती रहती हैं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="localhost पर Intlayer Analytics कोई data क्यों नहीं दिखाता?">

Events तभी record होते हैं जब वे `auth.applicationURL` के domain, उसके किसी subdomain या [प्रोजेक्ट के किसी दूसरे domain](#कई-domains-पर-चलने-वाली-साइटें) से आते हैं। Intlayer `localhost` से, किसी दूसरे domain पर मौजूद preview deployments से, और बिना `Origin` header वाली requests के events को ignore करता है। staging domain के लिए, एक environment बनाएँ और `npx intlayer config push --env staging` से उसका URL push करें। किसी public site को check करने के लिए, Studio या Intlayer browser extension में setup test का इस्तेमाल करें।

</Question>

<Question title="मेरे React या Next.js app के visitors कौन सी भाषाएँ इस्तेमाल करते हैं, यह कैसे देखें?">

`@intlayer/analytics` install करें, `auth.clientId` set करें, और अपना `IntlayerProvider` mounted रखें। हर page view में वह locale record होता है जो आपके app ने serve किया था, first load, route change और locale switch पर। Intlayer Studio में Analytics page खोलें, फिर अपने audience को भाषा के हिसाब से rank करने के लिए **Locales** tab खोलें। **Location** एक अलग tab है, इसलिए आप serve की गई भाषा की तुलना visitor के देश से कर सकते हैं।

</Question>

<Question title="क्या event code जोड़े बिना track किया जा सकता है कि users को कौन से translations दिखाए गए?">

हाँ। जब `useIntlayer` display के लिए content resolve करता है, तो interpreter dictionary key, key path और locale के साथ एक `content_exposure` event भेजता है। content किसी experiment का हिस्सा होने पर यह variant भी जोड़ता है। हर node प्रति page view एक बार गिना जाता है, इसलिए re-renders से संख्याएँ बढ़ती नहीं हैं। आपको `track()` calls सिर्फ़ sign-up या purchase जैसे goals के लिए लिखनी होती हैं।

</Question>

</FAQ>

## उपयोगी कड़ियाँ (Useful links)

- [डायनामिक डिक्शनरीज़ - कलेक्शंस और वेरिएंट्स (Dynamic Dictionaries)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [Intlayer Studio SDK](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer विज़ुअल एडिटर (Visual Editor)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [कॉन्फ़िगरेशन संदर्भ (Configuration Reference)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [सेल्फ-होस्टिंग गाइड (Self-Hosting Guide)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
