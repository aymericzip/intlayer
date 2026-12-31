---
createdAt: 2026-12-17
updatedAt: 2026-12-31
priority: 8
title: "A/B Testing: feature flags से कंटेंट पर प्रयोग"
description: "Intlayer से अपने कंटेंट पर A/B टेस्ट चलाएँ: intlayer.config.ts में एक प्रयोग घोषित करें और React, Next.js, Vue, Svelte, Solid, Preact, Angular, Lit या vanilla JS में हर arm के लिए dictionary का एक variant दें, बिना flicker या hydration mismatch के।"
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
    changes: "नियम का `experiment` default रूप से उसके प्रयोग की key होता है; नतीजे हर विज़िटर को एक बार गिनते हैं"
author: aymericzip
---

# Intlayer के साथ A/B Testing

Intlayer में प्रयोग किसी [feature flag](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md) का एक नियम है: flag आपके विज़िटर्स को arms में बाँटता है, और हर arm किसी dictionary का अपना variant दे सकता है। आपके कॉम्पोनेंट अपना कंटेंट हमेशा की तरह पढ़ते रहते हैं।

> A/B टेस्ट preview में हैं: इनका API अभी बदल सकता है।

## विषय-सूची

<TOC />

## यह कैसे काम करता है

<AccordionGroup>
<Accordion header="ब्राउज़र में तय, बिना किसी request के">

हर विज़िटर को एक अनाम id मिलती है, जो `INTLAYER_VISITOR` cookie में रखी जाती है। arm इसी id और प्रयोग के नाम से निकाला जाता है: न सर्वर कॉल, न हर प्रयोग के लिए storage, और हर विज़िट पर वही arm। Analytics यह id exposures और goals के साथ भेजता है, ताकि हर विज़िटर एक ही बार गिना जाए। Backend केवल इसका SHA-256 hash स्टोर करता है।

</Accordion>
<Accordion header="Typed और अनूदित">

Arms एक typed flag के मान हैं, इसलिए गलत लिखा गया arm आपके कोड के type check में error देता है, और configuration की जाँच ऐसे rule मान को रिपोर्ट करती है जो `values` में नहीं है। हर arm dictionary का एक variant हो सकता है, जो आपके बाकी कंटेंट की तरह हर locale में अनूदित होता है।

</Accordion>
<Accordion header="इस्तेमाल न हो तो कोई लागत नहीं">

जिस प्रोजेक्ट में प्रयोग नहीं हैं, उसके bundle में यह कोड बिल्कुल नहीं आता। एक प्रयोग लगभग 2 KB gzip जोड़ता है।

</Accordion>
</AccordionGroup>

## सेटअप

<Steps>
<Step number={1} title="प्रयोग घोषित करें">

एक string flag घोषित करें जिसके मान आपके arms हों, फिर उस पर एक प्रयोग। `dictionaries` और `database` उन dictionaries और tables की सूची हैं जिनका variant flag के अनुसार चलता है।

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... अन्य configuration सेटिंग्स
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
      dictionaries: ["cta"], // flag के अनुसार चलने वाली dictionaries
      database: ["blog"], // flag के अनुसार चलने वाली database tables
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

पहला arm control है। `weight` के बिना arms विज़िटर्स को बराबर बाँटते हैं।

नतीजे प्रयोग की key (`cta-copy`) के नाम से दर्ज होते हैं। कोई दूसरा नाम इस्तेमाल करने के लिए नियम में `experiment` सेट करें, जैसे एक ही बँटवारा कई flags में साझा करने के लिए।

</Step>
<Step number={2} title="हर arm के लिए एक variant लिखें">

Default entry `"default"` arm को परोसती है। बाकी हर arm अपने मान के नाम वाला variant पढ़ता है।

```ts fileName="cta.content.ts"
import { type Dictionary, t } from "intlayer";

export default {
  key: "cta",
  content: {
    label: t({
      hi: "अपना मुफ़्त ट्रायल शुरू करें",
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
      hi: "सिर्फ़ 3 जगहें बची हैं, अभी शुरू करें",
      en: "Only 3 spots left, start now",
      fr: "Plus que 3 places, commencez",
    }),
  },
} satisfies Dictionary;
```

Variants कैसे घोषित होते हैं, यह जानने के लिए [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) देखें।

`database` में दी गई tables भी इसी तरह काम करती हैं: `db.<table>.get()` और `list()` arm के नाम वाला record variant लौटाते हैं, या `"default"` के लिए मूल record। कॉल में दिया गया `variant` हमेशा प्राथमिकता पाता है।

</Step>
<Step number={3} title="कंटेंट पढ़ें">

आपके कॉम्पोनेंट में कुछ नहीं बदलता: हर विज़िटर को उसके arm का variant मिलता है।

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

यही बात Next.js, Solid, Preact, Angular, Lit और vanilla JS समेत हर framework पैकेज पर लागू होती है।

</Step>
</Steps>

## कंटेंट के बजाय कोड टेस्ट करना

जब arms टेक्स्ट के बजाय व्यवहार बदलते हों, तो `dictionaries` हटा दें और flag पढ़ें:

```tsx fileName="src/Pricing.tsx"
import { useFlag } from "react-intlayer/flags";

export const Pricing = () => {
  const layout = useFlag("pricing-layout"); // "grid" | "list"

  return layout === "list" ? <PricingList /> : <PricingGrid />;
};
```

हर framework के लिए [flags पढ़ना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md#flags-पढ़ना) देखें।

## कौन हिस्सा लेगा, यह चुनना

| फ़ील्ड         | असर                                                                                                        |
| ------------ | ---------------------------------------------------------------------------------------------------------- |
| `allocation` | हिस्सा लेने वाले विज़िटर्स का प्रतिशत (डिफ़ॉल्ट 100)। बाकी को environment का मान मिलता है।                           |
| `arms`       | तुलना किए जाने वाले मान, हर एक के साथ वैकल्पिक `weight`। `[{ weight: 1 }, { weight: 3 }]` 25 % / 75 % में बाँटता है। |
| `when`       | प्रयोग को कुछ `locales`, `countries`, `urlPatterns` या `devices` तक सीमित करता है।                            |

ये फ़ील्ड प्रयोग के `rules` में मौजूद `experiment` प्रकार के नियम के हैं:

```ts fileName="intlayer.config.ts"
{
  kind: "experiment",
  allocation: 20, // फ़्रांस के 20 % मोबाइल विज़िटर्स
  when: { countries: ["FR"], devices: ["mobile"] },
  arms: [{ value: "grid" }, { value: "list" }],
}
```

नियम क्रम से लागू होते हैं: पहले रखा गया `target` या `rollout` नियम अपने विज़िटर्स को टेस्ट से बाहर कर देता है। सभी नियमों के लिए [टारगेटिंग और प्रयोग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md#टारगेटिंग-और-प्रयोग) देखें।

## हर arm की जाँच करना

URL से किसी arm को force करें। वह बाकी विज़िट के लिए force रहता है:

```
https://example.com/?intlayer_force=cta-copy:urgent
```

एक से ज़्यादा flags को कॉमा से अलग करें: `?intlayer_force=cta-copy:urgent,new-checkout:true`।

[Intlayer ब्राउज़र एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/chrome_extension.md#a/b-टेस्ट) आपके प्रयोगों के arms दिखाता है और एक क्लिक में किसी एक को लागू करता है।

## नतीजे मापना

[Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md) के साथ हर page view विज़िटर को परोसा गया arm दर्ज करता है। जहाँ विज़िटर लक्ष्य तक पहुँचता है, वहाँ `track()` कॉल करें:

```tsx fileName="src/Cta.tsx"
import { useIntlayer } from "react-intlayer";
import { useTracker } from "react-intlayer/analytics";

export const Cta = () => {
  const { label } = useIntlayer("cta");
  const { track } = useTracker();

  return <button onClick={() => track("cta_click")}>{label}</button>;
};
```

नतीजे विज़िटर गिनते हैं, पेज व्यू नहीं: पाँच पेज देखने या दो बार क्लिक करने वाला विज़िटर एक बार गिना जाता है। लक्ष्य हर उस प्रयोग के लिए गिना जाता है जिसमें विज़िटर उस तक पहुँचने से पहले शामिल हुआ, किसी भी पेज पर। Force किए गए arms और प्रयोग से बाहर के विज़िटर नहीं गिने जाते। नतीजे डैशबोर्ड के प्रयोग पेज पर दिखते हैं।

<StudioView page="experiments" />

कोई दूसरा analytics टूल इस्तेमाल करने के लिए `getFlagDecision` से arm पढ़ें और उसे अपने events के साथ भेजें:

```ts
import { getFlagDecision } from "@intlayer/core/flags";

getFlagDecision("cta-copy");
// { value: "urgent", ruleIndex: 0, experiment: "cta-copy", isControl: false }
```

प्रयोग से बाहर के विज़िटर में `experiment` फ़ील्ड नहीं होता, और force किए गए arm में `isForced: true` होता है: दोनों को अपने नतीजों से बाहर रखें।

## चल रहे प्रयोग को बदलना

जब तक प्रयोग का नाम, उसके arms और उनके weights वही रहते हैं, विज़िटर अपने arm में बना रहता है।

- **`allocation` बढ़ाना** प्रयोग में पहले से मौजूद विज़िटर्स को बनाए रखता है और नए जोड़ता है।
- **Weights बदलना** कुछ विज़िटर्स को दूसरे arm में भेज देता है।
- **`experiment` का नाम बदलना** सभी arms को फिर से बाँटता है: ऐसा सिर्फ़ शुरू से दोबारा शुरू करने के लिए करें।
- **एक ही `experiment` नाम वाले दो flags**, जिनके arms भी वही हों, विज़िटर को दोनों में एक ही arm में रखते हैं। कई flags में फैले बदलाव को टेस्ट करने के लिए इसका उपयोग करें।

`intlayer.config.ts` में घोषित प्रयोग rebuild से बदलते हैं। डैशबोर्ड से चलाए गए प्रयोग [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) के ज़रिए बिना rebuild के आपके ऐप तक पहुँचते हैं, और access key वाला अगला `intlayer build` उन्हें शामिल करता है।

शून्य से दोबारा गिनती शुरू करने के लिए, प्रोजेक्ट admin **सेटअप** टैब के नीचे **डेटा हटाएं** पर क्लिक कर सकता है। यह उन सभी एनवायरनमेंट में प्रतिभागी और कन्वर्ज़न हटा देता है जहाँ प्रयोग की key इस्तेमाल होती है, और इसे वापस नहीं लिया जा सकता।

## प्रयोग समाप्त करना

1. Flag के `default` को जीतने वाले मान पर सेट करें (Studio या `flags.json` में सेट किया गया मान इसे override करता है: उसे वहाँ भी अपडेट करें)। टेस्ट से बाहर के हर विज़िटर को यही मिलता है।
2. प्रयोग को `experiments` से हटा दें। अब हर विज़िटर को जीतने वाला मान मिलता है।
3. Deploy के बाद जीतने वाला कंटेंट dictionary की default entry में ले जाएँ, बाकी variants हटाएँ, फिर flag हटा दें।

## सर्वर-साइड रेंडरिंग

सर्वर अभी विज़िटर को नहीं जानता। वह environment का मान render करता है, ब्राउज़र उसी आउटपुट से hydrate होता है, और hydration के ठीक बाद विज़िटर का arm लागू होता है। Single-page app पहले render से ही सही arm दिखाता है।

सर्वर पर विज़िटर का arm पढ़ने के लिए (`getFlag`, server components) Intlayer को बताएँ कि request किसने भेजी है। Client components hydration तक environment का मान ही render करते हैं। [सर्वर-साइड रेंडरिंग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md#सर्वर-साइड-रेंडरिंग) देखें।

## FAQ

<FAQ>

<Question title="क्या विज़िटर को अपने arm से पहले control दिखता है?">

Single-page app में नहीं: arm पहले render से पहले ही पता होता है। सर्वर-साइड रेंडरिंग में client components hydration तक environment का मान render करते हैं। जब आप `setFlagContextResolver` से विज़िटर बताते हैं, तो सर्वर पर होने वाले reads को विज़िटर का arm मिलता है।

</Question>
<Question title="Cookies मिटाने पर क्या होता है?">

विज़िटर को नई id मिलती है, इसलिए वह दूसरे arm में जा सकता है। अलग-अलग ब्राउज़र और डिवाइस पर भी यही होता है।

</Question>
<Question title="क्या कई प्रयोग एक साथ चलाए जा सकते हैं?">

हाँ। हर प्रयोग विज़िटर्स को अपने हिसाब से बाँटता है, इसलिए एक प्रयोग का arm दूसरे प्रयोग के arm के बारे में कुछ नहीं बताता।

</Question>
<Question title="क्या Studio से प्रयोग शुरू या बंद किया जा सकता है?">

हाँ, डैशबोर्ड के **A/B टेस्ट** पेज से। आपके ऐप को बदलाव [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) (`intlayer live`) से मिलता है, बिना rebuild के। डैशबोर्ड का प्रयोग `intlayer.config.ts` के नियमों से पहले लागू होता है। `intlayer live` के बिना, access key वाला अगला `intlayer build` इसे लागू करता है।

</Question>
<Question title="क्या क्लिक के बजाय कोई पेज लक्ष्य हो सकता है?">

हाँ। डैशबोर्ड में **page** लक्ष्य चुनें और उसका path दें, जैसे `/thank-you` या `/checkout/*`। मेल खाने वाले पेज का हर view विज़िटर के arm के लिए गिना जाता है, बिना `track()` कॉल के।

</Question>
<Question title="लक्ष्य को कैसे मापें?">

`useTracker()` से `track("goal")` कॉल करें। Intlayer इसे हर उस चल रहे प्रयोग के arm के लिए गिनता है जिसमें विज़िटर शामिल है। [लक्ष्य ट्रैक करना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md#लक्ष्य-ट्रैक-करना) देखें।

</Question>

</FAQ>
