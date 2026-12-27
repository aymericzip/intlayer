---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: i18n बंडल साइज़ और परफॉरमेंस ऑप्टिमाइज़ेशन
description: अंतर्राष्ट्रीयकरण (i18n) कंटेंट को ऑप्टिमाइज़ करके अपने एप्लिकेशन के बंडल साइज़ को कम करें। जानें कि Intlayer के साथ डिक्शनरी के लिए ट्री शेकिंग (tree shaking) और लेज़ी लोडिंग (lazy loading) का उपयोग कैसे करें।
keywords:
  - Bundle Optimisation
  - Content Automation
  - Dynamic Content
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Components के बाहर पढ़े गए content पर भी import mode लागू करने के लिए `getIntlayer` को await करें"
  - version: 9.10.0
    date: 2026-12-03
    changes: "डायनेमिक मोड वाले भाग में लोड ऑप्टिमाइज़ेशन दस्तावेज़ का लिंक जोड़ा"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` और `minify` अब `@intlayer/swc` के माध्यम से Next.js पर काम करते हैं, `babel.config.js` की आवश्यकता नहीं"
  - version: 8.12.0
    date: 2026-06-24
    changes: "संदर्भ तालिकाओं में Babel प्लगइन्स को आवश्यक पाइपलाइन क्रम में सूचीबद्ध करें (extract → purge → minify → optimize)। Babel/Webpack के लिए `intlayerPurgeBabelPlugin` और `intlayerMinifyBabelPlugin` जोड़ा गया; प्लगइन पाइपलाइन को स्पष्ट किया गया"
  - version: 8.7.0
    date: 2026-04-08
    changes: "बिल्ड कॉन्फ़िगरेशन में `minify` और `purge` विकल्प जोड़े गए"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# i18n बंडल साइज़ और परफॉरमेंस ऑप्टिमाइज़ेशन

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

JSON फ़ाइलों पर निर्भर i18n लाइब्रेरी में, जब तक आप सामग्री को हाथ से namespaces में नहीं बाँटते, उपयोगकर्ता एक पेज देखने के लिए अक्सर सभी पेजों, और संभवतः सभी भाषाओं के अनुवाद डाउनलोड करते हैं।

**Intlayer इसे बिल्ड-टाइम पर हल करता है।** यह पता लगाता है कि हर कंपोनेंट कौन-सी डिक्शनरी उपयोग करता है और केवल वही सामग्री आपके बंडल में जोड़ता है।

## विषय सूची

<TOC />

## ध्यान में रखने योग्य समस्याएं

एक i18n समाधान आपके बंडल में पाँच तरीकों से भार जोड़ता है। Intlayer इनमें से प्रत्येक का समाधान करता है:

1. **लाइब्रेरी कोड।** Intlayer के फ़ंक्शन छोटे हैं, लॉजिक साझा करते हैं और tree-shakable हैं: जिन्हें आप उपयोग नहीं करते, उन्हें आपका बंडलर हटा देता है।

2. **अन्य पेजों और भाषाओं से कंटेंट।** एक औसत i18n लाइब्रेरी का वजन 5 KB से 25 KB होता है, जबकि JS चंक में एक पेज का टेक्स्ट कंटेंट 20 KB से 60 KB तक होता है। वास्तविक लागत कंटेंट लीकेज (content leakage) से आती है: 10 भाषाओं में 10 पेजों वाला एक ऐप 100 पेजों का कंटेंट भेज सकता है, जबकि केवल **एक** की आवश्यकता होती है। बिल्ड के समय (Babel / SWC / Vite प्लगइन), Intlayer केवल वर्तमान पेज की सामग्री लोड करता है, और `dynamic` इम्पोर्ट मोड के साथ केवल वर्तमान लोकेल।

   ![आर्किटेक्चर के अनुसार सैद्धांतिक कंटेंट लीकेज](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   यह ग्राफ़ प्रति पेज लगभग 30 KB टेक्स्ट के साथ 1 से 10 लोकेल में 1 से 10 पेजों के लिए उस लागत का अनुमान लगाता है। डायनेमिक इम्पोर्ट्स लोकेल अक्ष को हटाते हैं, प्रति-कंपोनेंट कंटेंट पेज अक्ष को हटाता है, और केवल इनका संयोजन पेलोड को स्थिर रखता है।

3. **अप्रयुक्त फ़ीचर।** Cookies, local storage, URL प्रीफ़िक्स, कंटेंट फ़ॉलबैक, ICU मैसेज फ़ॉर्मेट: हर एक लॉजिक जोड़ता है। आपके codebase में कोड जनरेट करने के बजाय (जैसा Paraglide करता है), Intlayer बिल्ड के समय आपके कॉन्फ़िगरेशन से environment variables इंजेक्ट करता है, ताकि बंडलर अप्रयुक्त फ़ीचर हटा दे।

4. **अप्रयुक्त और भारी सामग्री।** Vite और Next.js पर, Intlayer उन डिक्शनरी फ़ील्ड को [purge](#purging-अप्रयुक्त-फ़ील्ड-हटाना) कर सकता है जिन्हें आपका कोड कभी नहीं पढ़ता और बाकी keys को [minify](#minification-फ़ील्ड-की-का-नाम-बदलना) कर सकता है।

5. **डुप्लिकेट कंटेंट।** एक ही की साझा करने वाली डिक्शनरी, चाहे वे कई `.content` फ़ाइलों से आई हों या स्थानीय और रिमोट ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)) स्रोतों से, एक एकल डिक्शनरी में मर्ज हो जाती हैं।

## यह कैसे काम करता है

Intlayer एक **प्रति-कंपोनेंट (per-component) दृष्टिकोण** का उपयोग करता है। वैश्विक (global) JSON फ़ाइलों के विपरीत, आपका कंटेंट आपके कंपोनेंट के साथ या उसके भीतर परिभाषित किया जाता है। बिल्ड प्रक्रिया के दौरान, Intlayer यह करेगा:

1. `useIntlayer` कॉल खोजने के लिए आपके कोड का **विश्लेषण** करेगा।
2. संबंधित डिक्शनरी कंटेंट **बनाएगा** (Build)।
3. आपके कॉन्फ़िगरेशन के आधार पर ऑप्टिमाइज़ किए गए कोड के साथ `useIntlayer` कॉल को **बदलेगा**।

यह सुनिश्चित करता है कि:

- यदि कोई कंपोनेंट आयात (import) नहीं किया गया है, तो उसका कंटेंट बंडल में शामिल नहीं होता है (Dead Code Elimination)।
- यदि कोई कंपोनेंट लेज़ी-लोडेड (lazy-loaded) है, तो उसका कंटेंट भी लेज़ी-लोडेड हो जाता है।

## प्लेटफ़ॉर्म के अनुसार सेटअप

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js को `@intlayer/swc` प्लगइन चाहिए, क्योंकि Next.js बिल्ड के लिए SWC का उपयोग करता है। **v9.2.1** से यह अकेला पैकेज पूरी पाइपलाइन को कवर करता है, ऑप्टिमाइज़ (import पुनर्लेखन), purge और minify।

> यह प्लगइन डिफ़ॉल्ट रूप से इंस्टॉल नहीं होता है क्योंकि SWC प्लगइन्स अभी भी Next.js के लिए प्रायोगिक (experimental) हैं। भविष्य में यह बदल सकता है।

> **Next.js 14.2.x, या 15.2.0 और उसके बाद का संस्करण आवश्यक है।** Wasm प्लगइन केवल उसी Next.js संस्करण में लोड होता है जिसका SWC उसका फ़ॉर्मेट समझता है, इसलिए `@intlayer/swc` हर संस्करण सीमा के लिए एक बिल्ड देता है और `withIntlayer` सही बिल्ड चुनता है। अन्य संस्करणों (14.2 से नीचे, 15.0 और 15.1) पर प्लगइन पंजीकृत नहीं होता। वे बिल्ड फिर भी सफल होते हैं, बस बंडल ऑप्टिमाइज़ेशन के बिना।

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

एक बार इंस्टॉल हो जाने पर, Intlayer स्वचालित रूप से प्लगइन का पता लगाएगा और उसका उपयोग करेगा।

**Purge और minify** चरणों (फ़ील्ड हटाना और फ़ील्ड का नाम बदलना) के लिए किसी अतिरिक्त पैकेज या `babel.config.js` की आवश्यकता नहीं है। अपने कॉन्फ़िग को `withIntlayer` से लपेटें और `intlayer.config.ts` में फ़्लैग्स चालू करें:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* आपका कॉन्फ़िग */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // बंडल किए गए JSON से अप्रयुक्त कंटेंट फ़ील्ड हटाता है
    minify: true, // कंटेंट फ़ील्ड कुंजियों का नाम छोटे उपनामों में बदलता है
  },
};

export default config;
```

`next build` के दौरान, `withIntlayer` आपके स्रोतों का विश्लेषण करता है, संकलित शब्दकोशों को पुनः लिखता है, और परिणामी फ़ील्ड-पुनर्नामकरण तालिकाएँ `@intlayer/swc` को भेजता है, जो आपके कोड में संबंधित प्रॉपर्टी एक्सेस को अपडेट करता है।

> `withIntlayerSync` नहीं, बल्कि एसिंक्रोनस `withIntlayer` का उपयोग करें। सिंक्रोनस संस्करण विश्लेषण पाइपलाइन नहीं चलाता, इसलिए उसके साथ purge और minify का कोई प्रभाव नहीं होता।

> Purge और minify केवल `next build` पर चलते हैं, ऑप्टिमाइज़ पाइपलाइन `next dev` के दौरान बंद रहती है।

**पुराने संस्करणों (9.2.1 से पहले)** में `@intlayer/babel` और एक `babel.config.js` की आवश्यकता होती थी जो `intlayerPurgeBabelPlugin` और `intlayerMinifyBabelPlugin` घोषित करे। अब उस फ़ाइल की आवश्यकता नहीं है और उसे हटाया जा सकता है।

 </Tab>
 <Tab value="vite">

### Vite

Vite `@intlayer/babel` का उपयोग करता है, जो `vite-intlayer` की डिपेंडेंसी है, इसलिए कोई प्लगइन रजिस्टर नहीं करना पड़ता। इम्पोर्ट रीराइट प्रोडक्शन बिल्ड पर डिफ़ॉल्ट रूप से चलता है। purge और minify तब तक बंद रहते हैं जब तक आप उन्हें चालू न करें।

`intlayer.config.ts` में संगत फ़्लैग सेट करके purge और minify को सक्षम करें:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // बंडल किए गए JSON से अप्रयुक्त (unused) कंटेंट फ़ील्ड हटाएँ
    minify: true, // कंटेंट फ़ील्ड कीज़ का नाम बदलकर छोटे उपनाम (aliases) करें
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (और Babel के साथ Next.js)

`@intlayer/babel` इंस्टॉल करें:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

सभी चार प्लगइन्स को सही क्रम में `babel.config.js` में जोड़ें:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: hardcoded सामग्री को डिक्शनरी में ले जाएँ (यदि compiler.enabled)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: .intlayer/**/*.json से अप्रयुक्त (unused) फ़ील्ड हटाएँ
    //    (intlayer.config.ts में मौजूद build.purge फ़्लैग को पढ़ता है)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: JSON + स्रोत कोड में फ़ील्ड कीज़ का नाम बदलें
    //    (intlayer.config.ts में मौजूद build.minify फ़्लैग को पढ़ता है)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: useIntlayer('key') → useDictionary(hash) को फिर से लिखें
    //    इसे अंत में आना चाहिए क्योंकि यह डिक्शनरी की (key) को मिटा देता है।
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## प्लगइन संदर्भ (Plugin Reference)

Intlayer का बिल्ड ऑप्टिमाइज़ेशन कई अलग-अलग प्लगइन्स में विभाजित है, जिनमें से प्रत्येक की एक ही ज़िम्मेदारी है। यह समझने से कि प्रत्येक प्लगइन क्या करता है, उन्हें कॉन्फ़िगर करते समय भ्रम से बचा जा सकता है।

### Babel प्लगइन्स (`@intlayer/babel`)

इनका उपयोग सीधे तौर पर Webpack-आधारित सेटअप (Babel के साथ Next.js, CRA, कस्टम Webpack, आदि) के लिए `babel.config.js` में किया जाता है।

नीचे दी गई तालिका उन्हें आवश्यक पाइपलाइन क्रम में सूचीबद्ध करती है (वही क्रम जिसमें उन्हें `babel.config.js` में आना चाहिए):

| प्लगइन                         | यह क्या करता है                                                                                                                  |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `intlayerExtractBabelPlugin`  | Compiler: आपके कंपोनेंट की hardcoded सामग्री को डिक्शनरी में निकालता है (केवल जब `compiler.enabled` सेट हो)                               |
| `intlayerPurgeBabelPlugin`    | सभी स्रोत (source) फ़ाइलों को स्कैन करता है, संकलित (compiled) `.intlayer/**/*.json` डिक्शनरी फ़ाइलों से **अप्रयुक्त कंटेंट फ़ील्ड** को हटा देता है |
| `intlayerMinifyBabelPlugin`   | सोर्स कोड में **कंटेंट फ़ील्ड keys का नाम बदलकर** छोटे अक्षर वाले alias (`title` → `a`) करता है (JSON फ़ाइलों में यह काम purge पास करता है)     |
| `intlayerOptimizeBabelPlugin` | `useIntlayer('key')` को `useDictionary(hash)` में फिर से लिखता है (rewrite) और मिलान वाली डिक्शनरी का `import` इंजेक्ट करता है          |

> **प्लगइन का क्रम महत्वपूर्ण है।** आपके `babel.config.js` में purge और minify प्लगइन ऑप्टिमाइज़ (optimize) प्लगइन से **पहले** आने चाहिए। ऑप्टिमाइज़ पास `useIntlayer('key')` को एक अपारदर्शी (opaque) `useDictionary(hash)` कॉल से बदल देता है, जिससे डिक्शनरी की-की (key) जानकारी मिट जाती है, जिसकी आवश्यकता purge और minify पास को यह पहचानने के लिए होती है कि किन फ़ील्ड्स का उपयोग किया जा रहा है।

प्रत्येक Babel प्लगइन में एक संगत (corresponding) विकल्प सहायक (options helper) होता है जो कॉन्फ़िग लोड के समय एक बार आपके `intlayer.config.ts` को पढ़ता है और पहले से हल (pre-resolved) किए गए मान लौटाता है:

| Options helper               | किसके साथ उपयोग किया जाता है    |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite प्लगइन्स (`vite-intlayer`)

Vite उपयोगकर्ता **इन्हें कभी भी सीधे कॉन्फ़िगर नहीं करते हैं**। जब आप `vite.config.ts` में `intlayer()` कॉल करते हैं तो वे स्वचालित रूप से जुड़ जाते हैं। `intlayer.config.ts` में `build.purge` और `build.minify` फ़्लैग किसी अतिरिक्त प्लगइन पंजीकरण (registration) के बिना संगत (corresponding) व्यवहार को टॉगल करते हैं।

| इंटरनल Vite प्लगइन  | समकक्ष व्यवहार (Equivalent behaviour)                                                        |
| :---------------- | :----------------------------------------------------------------------------------------- |
| Usage analyzer    | `intlayerPurgeBabelPlugin` के एनालाइज़ (analyse) पास के समान                                  |
| Dictionary prune  | `intlayerPurgeBabelPlugin` के JSON राइट पास के समान                                          |
| Dictionary minify | `intlayerPurgeBabelPlugin` के JSON rename पास जैसा                                           |
| Babel transform   | `intlayerMinifyBabelPlugin` के स्रोत कोड का नाम बदलने और `intlayerOptimizeBabelPlugin` के समान |

### SWC प्लगइन (`@intlayer/swc`)

Next.js उपयोगकर्ता भी **इन्हें कभी सीधे कॉन्फ़िगर नहीं करते**। **v9.2.1** से, `next.config.ts` में `withIntlayer()` केवल `build.purge` और `build.minify` फ़्लैग्स के आधार पर पूरी पाइपलाइन चलाता है, purge, minify और import पुनर्लेखन।

काम दो हिस्सों में बँटा है, क्योंकि एक SWC Wasm प्लगइन एक बार में एक ही फ़ाइल रूपांतरित करता है और उसके पास फ़ाइल सिस्टम तक पहुँच नहीं होती:

| चरण                                  | कहाँ चलता है                    | क्या करता है                                                                                    |
| :----------------------------------- | :---------------------------- | :-------------------------------------------------------------------------------------------- |
| उपयोग विश्लेषण + JSON purge/minify     | Node, `withIntlayer()` के भीतर | हर कंपोनेंट स्रोत फ़ाइल पढ़ता है, `.intlayer/**/*.json` को पुनः लिखता है, और पुनर्नामकरण तालिकाएँ बनाता है |
| स्रोत पुनर्लेखन (`content.title` → `.a`) | `@intlayer/swc` (Wasm)        | पुनर्नामकरण तालिकाओं को आपके कोड में संबंधित प्रॉपर्टी एक्सेस पर लागू करता है                               |
| Import पुनर्लेखन (`useIntlayer` → dict) | `@intlayer/swc` (Wasm)        | `intlayerOptimizeBabelPlugin` के समान                                                          |

यह तय करना कि _कौन-से_ फ़ील्ड अप्रयुक्त हैं और प्रत्येक को _कौन-सा_ उपनाम मिलेगा, इसके लिए फ़ाइलों के बीच स्थिति और फ़ाइल I/O चाहिए; इसलिए वह आधा हिस्सा Node में चलता है और SWC प्लगइन को केवल परिणामी तालिकाएँ मिलती हैं।

## कॉन्फ़िगरेशन

आप अपने `intlayer.config.ts` में `build` प्रॉपर्टी के ज़रिए यह नियंत्रित कर सकते हैं कि Intlayer आपके बंडल को कैसे ऑप्टिमाइज़ करे।

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.HINDI],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // बिल्ड-टाइम पर useIntlayer() कॉल को सीधे डिक्शनरी आयात (imports) से बदलें।
    // undefined = ऑटो (प्रोडक्शन में सक्षम), true = हमेशा, false = कभी नहीं।
    optimize: undefined,

    // संकलित डिक्शनरी में कंटेंट फ़ील्ड कीज़ का नाम छोटे अल्फाबेटिकल
    // उपनामों (aliases) (जैसे title → a) में बदलें। JSON साइज़ कम करता है; optimize की आवश्यकता है।
    minify: true,

    // ऐसे कंटेंट फ़ील्ड हटाएँ जिन्हें स्रोत कोड में कभी एक्सेस नहीं किया जाता है।
    // optimize की आवश्यकता है।
    purge: true,
  },
};

export default config;
```

> ज़्यादातर मामलों में `optimize` के लिए डिफ़ॉल्ट मान (`undefined`) रखने की अनुशंसा की जाती है।

> सभी विकल्पों के लिए कॉन्फ़िगरेशन संदर्भ देखें: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

### बिल्ड विकल्प

| प्रॉपर्टी        | प्रकार                 | डिफ़ॉल्ट      | विवरण                                                                                                                                                                                             |
| :------------- | :-------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`optimize`** | `boolean / undefined` | `undefined` | इम्पोर्ट रीराइट (import rewrite) पास को सक्षम करता है। `undefined` = केवल प्रोडक्शन बिल्ड में सक्रिय। `false` पर्ज (purge) और मिनिफ़ाई (minify) को भी अक्षम कर देता है।                                           |
| **`minify`**   | `boolean`             | `false`     | संकलित JSON फ़ाइलों में कंटेंट फ़ील्ड कीज़ का नाम छोटे अल्फाबेटिकल उपनामों (aliases) में बदल देता है। स्रोत कोड में मेल खाने वाले प्रॉपर्टी एक्सेस को भी फिर से लिखता है। जब `optimize` `false` हो तो इसका कोई प्रभाव नहीं होता है। |
| **`purge`**    | `boolean`             | `false`     | संकलित JSON फ़ाइलों से उन कंटेंट फ़ील्ड्स को हटा देता है जिन्हें स्रोत कोड में कभी भी स्थिर (statically) रूप से एक्सेस नहीं किया जाता है। जब `optimize` `false` हो तो इसका कोई प्रभाव नहीं होता है।                           |

### Minification (फ़ील्ड की का नाम बदलना)

`build.minify` आपके JavaScript बंडल को **मिनिफ़ाई नहीं करता है**, आपका बंडलर वह काम संभालता है। इसके बजाय, यह उपयोगकर्ता द्वारा परिभाषित प्रत्येक कंटेंट फ़ील्ड की (key) को एक छोटे अल्फाबेटिकल उपनाम (alias) से बदलकर संकलित डिक्शनरी JSON फ़ाइलों को सिकोड़ता है:

```
// मिनिफिकेशन से पहले
{ "title": "हैलो", "subtitle": "दुनिया" }

// मिनिफिकेशन के बाद
{ "a": "हैलो", "b": "दुनिया" }
```

यही नाम बदलना आपके स्रोत कोड में सभी प्रॉपर्टी एक्सेस पर लागू होता है, इसलिए संकलित आउटपुट में `content.title`, `content.a` बन जाता है। रनटाइम व्यवहार पूरी तरह समान रहता है।

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> जब `optimize` `false` होता है तो मिनिफिकेशन छोड़ दिया जाता है (skipped)। जब `editor.enabled` `true` होता है तो यह फिर भी चलता है, लेकिन फ़ील्ड का नाम बदलने वाला चरण छोड़ दिया जाता है, विज़ुअल एडिटर संपादनों को `keyPath` के माध्यम से हल करता है, इसलिए मूल फ़ील्ड नामों का बने रहना ज़रूरी है।

> Next.js पर, minification तब भी छोड़ दिया जाता है जब `@intlayer/swc` इंस्टॉल न हो या लोड न हो सके (Next.js < 14.2, 15.0, 15.1)। स्रोत एक्सेस को पुनः लिखने वाला आधा हिस्सा यही प्लगइन है, इसलिए इसके बिना शब्दकोशों का नाम बदलने पर आपका कोड ऐसे फ़ील्ड नाम पढ़ता रह जाएगा जो अब मौजूद नहीं हैं।

> `importMode: 'fetch'` के माध्यम से लोड की गई डिक्शनरी के लिए भी मिनिफिकेशन छोड़ दिया जाता है क्योंकि उनका JSON मूल फ़ील्ड नामों का उपयोग करके रिमोट API से परोसा (served) जाता है, क्लाइंट-साइड कीज़ का नाम बदलने से सर्वर/क्लाइंट अनुबंध (contract) टूट जाएगा।

### Purging (अप्रयुक्त फ़ील्ड हटाना)

`build.purge` विश्लेषण करता है कि आपके स्रोत कोड में वास्तव में किन कंटेंट फ़ील्ड्स को एक्सेस किया गया है और संकलित JSON फ़ाइलों से अन्य सभी को हटा देता है।

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**उदाहरण:** पाँच फ़ील्ड वाली डिक्शनरी जहाँ केवल दो का उपयोग किया जाता है:

```
// पर्ज (purge) से पहले
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// पर्ज (purge) के बाद (स्रोत में केवल title + subtitle एक्सेस किए गए)
{ "title": "…", "subtitle": "…" }
```

> जब `optimize` `false` होता है तो पर्ज (Purge) छोड़ दिया जाता है (skipped)। जब `editor.enabled` `true` होता है तब भी यह सक्रिय रहता है, क्योंकि हटाए गए फ़ील्ड को कोई भी कंपोनेंट नहीं पढ़ता, इसलिए एडिटर उसे कभी रेंडर नहीं करता। Next.js पर, `@intlayer/swc` उपलब्ध न होने पर भी इसे छोड़ दिया जाता है। compat adapter के callers इसे बंद नहीं करते।

> पर्ज (Purge) को उस समय भी सुरक्षित (conservatively) रूप से छोड़ दिया जाता है जब किसी स्रोत फ़ाइल को पार्स (parse) नहीं किया जा सकता है, या जब `useIntlayer` के परिणाम को किसी वेरिएबल को सौंपा (assigned) जाता है और उन तरीकों से पास किया जाता है जिन्हें स्टेटिक एनालाइज़र ट्रैक नहीं कर सकता है (जैसे किसी ऑब्जेक्ट में स्प्रेड (spread) करना, डिस्ट्रक्चरिंग के बिना प्रोप (prop) के रूप में पास करना)। उन मामलों में, पूरी डिक्शनरी सुरक्षित (preserved) रखी जाती है।

### इम्पोर्ट मोड (Import Mode)

कई पेज और लोकेल होने पर JSON आपके बंडल का बड़ा हिस्सा हो सकता है। `importMode` विकल्प तय करता है कि डिक्शनरी कैसे लोड हों।

### ग्लोबल परिभाषा (Global definition)

इम्पोर्ट मोड को आपके `intlayer.config.ts` फ़ाइल में विश्व स्तर पर (globally) परिभाषित किया जा सकता है।

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // डिफ़ॉल्ट 'static' है
  },
};

export default config;
```

### प्रति-डिक्शनरी (Per-dictionary) परिभाषा

आप अलग-अलग डिक्शनरी के लिए उनके `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` फ़ाइलों में इम्पोर्ट मोड को ओवरराइड कर सकते हैं।

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // डिफ़ॉल्ट इम्पोर्ट मोड को ओवरराइड करें
  content: {
    // ...
  },
};

export default appContent;
```

| प्रॉपर्टी          | प्रकार                              | डिफ़ॉल्ट     | विवरण                                                    |
| :--------------- | :--------------------------------- | :--------- | :------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | यह निर्धारित करता है कि डिक्शनरी कैसे लोड की जाती हैं (नीचे देखें)। |

`importMode` तय करता है कि डिक्शनरी की सामग्री आपके कंपोनेंट तक कैसे पहुँचे। इसे `intlayer.config.ts` में `dictionary` के अंतर्गत ग्लोबल रूप से, या हर डिक्शनरी की `.content` फ़ाइल में सेट करें।

### 1. स्टेटिक मोड (Static Mode - `default`)

स्टेटिक मोड में, Intlayer `useIntlayer` को `useDictionary` से बदल देता है और डिक्शनरी को सीधे JavaScript बंडल में इंजेक्ट कर देता है।

- **फ़ायदे:** तुरंत प्रतिपादन (synchronous), हाइड्रेशन (hydration) के दौरान कोई अतिरिक्त नेटवर्क अनुरोध (requests) नहीं।
- **नुकसान:** बंडल में उस विशिष्ट कंपोनेंट के लिए उपलब्ध **सभी** भाषाओं के अनुवाद शामिल होते हैं।
- **इसके लिए सर्वोत्तम:** सिंगल पेज एप्लिकेशन (SPA)।

**रूपांतरित कोड उदाहरण (Transformed code example):**

```tsx
// आपका कोड
const content = useIntlayer("my-key");

// रूपांतरण के बाद अनुकूलित (Optimised) कोड चित्रण (स्टेटिक)
// यह केवल चित्रण के लिए है, वास्तविक कोड अनुकूलन (optimisation) कारणों से अलग होगा
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      hi: "मेरा शीर्षक",
    },
  },
});
```

### 2. डायनामिक मोड (Dynamic Mode)

डायनामिक मोड में, Intlayer `useIntlayer` को `useDictionaryDynamic` से बदल देता है। यह विशेष रूप से वर्तमान लोकेल (locale) के लिए JSON को लेज़ी-लोड करने के लिए `import()` (एक सस्पेंस (Suspense)-जैसा तंत्र) का उपयोग करता है।

- **फ़ायदे:** **लोकेल-स्तर ट्री शेकिंग (Locale-level tree shaking)।** अंग्रेजी संस्करण देखने वाला उपयोगकर्ता _केवल_ अंग्रेजी डिक्शनरी डाउनलोड करेगा। हिंदी डिक्शनरी कभी लोड नहीं होती है।
- **नुकसान:** hydration के दौरान हर डिक्शनरी के लिए एक नेटवर्क अनुरोध (Vite इन्हें पेज अनुभाग के अनुसार समूहित करता है)।
- **इसके लिए सर्वोत्तम:** बड़े टेक्स्ट ब्लॉक, लेख, या एप्लिकेशन जो कई भाषाओं का समर्थन करते हैं जहां बंडल का आकार महत्वपूर्ण होता है।

**रूपांतरित कोड उदाहरण (Transformed code example):**

```tsx
// आपका कोड
const content = useIntlayer("my-key");

// रूपांतरण के बाद अनुकूलित (Optimised) कोड चित्रण (डायनामिक)
// यह केवल चित्रण के लिए है, वास्तविक कोड अनुकूलन (optimisation) कारणों से अलग होगा
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    hi: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/hi.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> प्रोडक्शन बिल्ड में Intlayer ये डाउनलोड जल्दी शुरू करता है और पेज दिखाने से पहले इनके पूरा होने का इंतज़ार करता है। इसलिए डायनेमिक मोड में लोडिंग fallback के बिना रेंडर होता है। अपवाद हैं Next.js 14, और Turbopack के साथ Next.js 15। [लोड ऑप्टिमाइज़ेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/load_optimization.md) देखें।

> जब `importMode: 'dynamic'` का उपयोग किया जाता है, यदि आपके पास एक ही पेज पर `useIntlayer` का उपयोग करने वाले 100 कंपोनेंट हैं, तो ब्राउज़र 100 अलग-अलग फ़ेच (fetches) का प्रयास करेगा। अनुरोधों के इस "वाटरफ़ॉल (waterfall)" से बचने के लिए, सामग्री को प्रति एटम कंपोनेंट एक के बजाय कम `.content` फ़ाइलों (जैसे पेज अनुभाग (section) प्रति एक डिक्शनरी) में समूहित करें। आप कई `.content` फ़ाइलों का भी उपयोग कर सकते हैं जो समान की (key) का उपयोग करती हैं। Intlayer उन्हें एकल डिक्शनरी में मिला (merge) देगा।

### 3. फ़ेच मोड (Fetch Mode)

यह डायनामिक मोड के समान व्यवहार करता है लेकिन पहले Intlayer Live Content API से डिक्शनरी लाने (fetch) का प्रयास करता है। यदि API कॉल विफल हो जाता है या सामग्री को लाइव अपडेट के लिए चिह्नित नहीं किया गया है, तो यह डायनामिक इम्पोर्ट पर वापस आ जाता है (falls back)।

**रूपांतरित कोड उदाहरण (Transformed code example):**

```tsx
// आपका कोड
const content = useIntlayer("my-key");

// अनुकूलित (Optimised) कोड चित्रण (फ़ेच)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    hi: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/hi"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> अधिक विवरण के लिए Studio दस्तावेज़ देखें: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

> Fetch मोड रिमोट API से मिलने वाले JSON को न purge करता है, न rename; उसमें मूल फ़ील्ड नाम बने रहते हैं।

### कंपोनेंट्स के बाहर कंटेंट पढ़ना

Client-side functions द्वारा load किए गए content को optimize करने के लिए, `getIntlayer("my-key", locale)` को async call `await getIntlayer("my-key", locale)` में बदलें। `dynamic` और `fetch` modes में, तब केवल ज़रूरी content load होता है।

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getIntlayer.md#कंटेंट-को-await-करना)

## सारांश: स्टेटिक बनाम डायनामिक (Static vs Dynamic)

| फ़ीचर                    | स्टेटिक मोड                           | डायनामिक मोड                       |
| :---------------------- | :---------------------------------- | :--------------------------------- |
| **JS बंडल साइज़**         | बड़ा (कंपोनेंट के लिए सभी भाषाएँ शामिल हैं) | सबसे छोटा (केवल कोड, कोई सामग्री नहीं) |
| **प्रारंभिक लोड**         | त्वरित (सामग्री बंडल में है)              | मामूली देरी (JSON फ़ेच करता है)         |
| **नेटवर्क अनुरोध**         | 0 अतिरिक्त अनुरोध                     | 1 अनुरोध प्रति डिक्शनरी की (key)      |
| **ट्री शेकिंग**            | कंपोनेंट-स्तर                           | कंपोनेंट-स्तर + लोकेल-स्तर               |
| **सर्वोत्तम उपयोग मामला** | UI कंपोनेंट, छोटे ऐप्स                   | भारी पाठ वाले पृष्ठ, अनेक भाषाएँ        |

## अपने बंडल का विश्लेषण करें

बंडल एनालाइज़र आपके कंपाइल्ड कोड का treemap बनाता है। यह दिखाता है कि कौन-सी JSON फ़ाइलें भारी हैं, कौन-सी लाइब्रेरी सबसे अधिक जगह लेती हैं और कोड कहाँ स्प्लिट करना है।

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite हुड के नीचे (under the hood) Rollup का उपयोग करता है। `rollup-plugin-visualizer` एक इंटरैक्टिव HTML फ़ाइल जनरेट करता है जो आपके ग्राफ़ में प्रत्येक मॉड्यूल का आकार दिखाती है।

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // अपने ब्राउज़र में रिपोर्ट अपने आप खोलें
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

App Router और Turbopack का उपयोग करने वाले प्रोजेक्ट्स के लिए, Next.js एक अंतर्निहित, प्रायोगिक एनालाइज़र प्रदान करता है जिसके लिए किसी अतिरिक्त डिपेंडेंसी (dependency) की आवश्यकता नहीं होती।

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

यदि आप Next.js को Webpack से बिल्ड करते हैं, तो आधिकारिक बंडल एनालाइज़र उपयोग करें, जो बिल्ड के दौरान एक environment variable से चालू होता है।

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // आपका Next.js कॉन्फिग
});
```

**उपयोग:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standard Webpack

Create React App (ejected), Angular, या कस्टम Webpack सेटअप के लिए, उद्योग मानक (industry standard) `webpack-bundle-analyzer` का उपयोग करें।

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Translation JSON files को tree-shake कैसे करें?">

String lookups से पढ़ी जाने वाली JSON file से bundler unused keys नहीं हटा सकता। Intlayer इसकी जगह build time पर काम करता है: यह हर `useIntlayer('key')` call को सिर्फ़ उस dictionary के import से बदल देता है, इसलिए जिन components को आप import नहीं करते वे कोई content साथ नहीं लाते। unused fields भी हटाने के लिए `build.purge: true` set करें, और एक बार में एक locale load करने के लिए `dictionary.importMode: 'dynamic'`।

</Question>

<Question title="purge enable करने के बाद भी unused translation fields मेरे bundle में क्यों हैं?">

check करें कि आप production build देख रहे हैं और `build.optimize` `false` नहीं है। Next.js पर `@intlayer/swc` install करें और `withIntlayerSync` के बजाय `withIntlayer` इस्तेमाल करें। जब कोई source file parse नहीं हो पाती, या `useIntlayer` का result ऐसे तरीके से pass किया जाता है जिसे static analysis follow नहीं कर सकता, जैसे किसी object में spread करना, तब भी purge पूरी dictionary रखता है।

</Question>

<Question title="कैसे check करें कि मेरा bundle ऐसे translations तो नहीं भेज रहा जिनकी उसे ज़रूरत नहीं है?">

Production के लिए build करें, फिर एक bundle analyzer खोलें: Vite के लिए `rollup-plugin-visualizer`, Turbopack के लिए `next experimental-analyze`, या Webpack के लिए `@next/bundle-analyzer` और `webpack-bundle-analyzer`। फिर किसी एक page के load किए गए chunks में किसी दूसरे page का कोई वाक्य, और किसी दूसरी भाषा का translation search करें। दोनों में से कोई भी मिलने का मतलब है कि content leak हो रहा है।

</Question>

</FAQ>
