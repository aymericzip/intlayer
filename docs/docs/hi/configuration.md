---
createdAt: 2024-08-13
updatedAt: 2026-12-20
priority: 8
title: "Intlayer कॉन्फ़िगरेशन (intlayer.config.ts)"
description: जानें कि अपने एप्लिकेशन के लिए Intlayer को कैसे कॉन्फ़िगर करें। Intlayer को अपनी आवश्यकताओं के अनुसार अनुकूलित करने के लिए उपलब्ध विभिन्न सेटिंग्स और विकल्पों को समझें।
keywords:
  - कॉन्फ़िगरेशन
  - सेटिंग्स
  - अनुकूलन
  - Intlayer
  - विकल्प
slugs:
  - doc
  - concept
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`codeDir`, `excludedPath` और `outputFormat` को `system` में ले जाया गया, `liveSync` का नाम बदलकर `liveContent` किया गया। `excludedPath` डिफ़ॉल्ट रूप से `out` और अन्य build आउटपुट को बाहर रखता है, नामों को `.gitignore` की तरह पढ़ता है और extraction पर भी लागू होता है। `flags`, `experiments` और `database` का दस्तावेज़ीकरण जोड़ा गया"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`content.contentDir`, `content.fileExtensions`, `compiler.output`, `compiler.noMetadata`, `compiler.dictionaryKeyPrefix`, `dictionary.fill` और sync प्लगइन्स को content rules से बदला गया। `codeDir` और `excludedPath` `system` में, `watch` और `formatCommand` `build` में जाते हैं"
  - version: 10.0.0
    date: 2026-12-19
    changes: "`editor` को `auth`, `editor`, `studio` और `liveContent` में बाँटा गया: क्रेडेंशियल्स और `applicationURL` `auth` में, `cmsURL` और `backendURL` `studio` में, `liveSync*` फ़ील्ड `liveContent` में जाते हैं, और `editorURL` अब `editor.url` है। कॉन्फ़िगरेशन फ़ाइल अपडेट करने के लिए `npx intlayer config migrate` चलाएँ"
  - version: 10.0.0
    date: 2026-12-17
    changes: "`liveSyncURL` वैकल्पिक है और केवल origin लेता है: live routes `/_intlayer` के अंतर्गत होते हैं, और सेट न होने पर पेज के origin पर होते हैं। `liveSyncPort` डिफ़ॉल्ट रूप से `liveSyncURL` का port होता है"
  - version: 9.11.0
    date: 2026-12-08
    changes: "`excludedPath` में test और spec फ़ाइलों को डिफ़ॉल्ट रूप से बाहर रखें"
  - version: 9.10.0
    date: 2026-12-04
    changes: "कॉन्फ़िगरेशन फ़ाइलें इनहेरिट करने के लिए `preset` फ़ील्ड जोड़ा गया"
  - version: 9.9.7
    date: 2026-12-02
    changes: "डिफ़ॉल्ट रूप से `description` निकाला जाता है; `compiler.extractAttributes`, `compiler.extractComponentProps` और `compiler.cache` विकल्प जोड़े गए"
  - version: 9.3.3
    date: 2026-08-22
    changes: "`@intlayer/analytics` इंस्टॉल होने पर एनालिटिक्स डिफ़ॉल्ट रूप से सक्षम किया गया"
  - version: 9.1.3
    date: 2026-08-06
    changes: "`routing.enableProxy` को तीन-स्थिति बनाया गया: अनसेट (auto), `true`, `false`"
  - version: 9.0.0
    date: 2026-07-11
    changes: "`analytics` कॉन्फ़िगरेशन जोड़ा गया"
  - version: 9.0.0
    date: 2026-06-24
    changes: "Add `enableProxy` option to the routing configuration"
  - version: 8.10.0
    date: 2026-06-17
    changes: "शब्दकोश कॉन्फ़िगरेशन में `format` विकल्प जोड़ा गया"
  - version: 8.9.4
    date: 2026-05-12
    changes: "LM Studio प्रदाता के लिए समर्थन जोड़ें"
  - version: 8.7.0
    date: 2026-04-08
    changes: "बिल्ड कॉन्फ़िगरेशन में `prune` और `minify` विकल्प जोड़े गए"
  - version: 8.7.0
    date: 2026-04-03
    changes: "`currentDomain` विकल्प जोड़ा गया"
  - version: 8.4.0
    date: 2026-03-20
    changes: "'compiler.output' और 'dictionary.fill' के लिए प्रति लोकेल ऑब्जेक्ट नोटेशन जोड़ा गया"
  - version: 8.3.0
    date: 2026-03-11
    changes: "'baseDir' को 'content' कॉन्फ़िगरेशन से 'system' कॉन्फ़िगरेशन में स्थानांतरित किया गया"
  - version: 8.2.0
    date: 2026-03-09
    changes: "कंपाइलर विकल्पों को अपडेट किया गया, 'output' और 'noMetadata' के लिए समर्थन जोड़ा गया"
  - version: 8.1.7
    date: 2026-02-25
    changes: "कंपाइलर विकल्पों को अपडेट किया गया"
  - version: 8.1.5
    date: 2026-02-23
    changes: "'build-only' कंपाइलर विकल्प और डिक्शनरी प्रीफिक्स जोड़ा गया"
  - version: 8.0.6
    date: 2026-02-12
    changes: "ओपन राउटर, अलीबाबा, अमेज़ॅन, गूगल वर्टेक्स बेडरॉक, फायरवर्क्स, ग्रोक, हगिंग फेस और टुगेदर.एआई प्रदाताओं के लिए समर्थन जोड़ा गया"
  - version: 8.0.5
    date: 2026-02-06
    changes: "AI कॉन्फ़िगरेशन में `dataSerialization` जोड़ा गया"
  - version: 8.0.0
    date: 2026-01-24
    changes: "अंतर्निहित तंत्र को बेहतर ढंग से वर्णित करने के लिए `live` आयात मोड का नाम बदलकर `fetch` कर दिया गया।"
  - version: 8.0.0
    date: 2026-01-22
    changes: "बिल्ड कॉन्फ़िगरेशन `importMode` को `dictionary` कॉन्फ़िगरेशन में स्थानांतरित किया गया।"
  - version: 8.0.0
    date: 2026-01-22
    changes: "राउटींग कॉन्फ़िगरेशन में `rewrite` विकल्प जोड़ा गया"
  - version: 8.0.0
    date: 2026-01-18
    changes: "सिस्टम कॉन्फ़िगरेशन को कंटेंट कॉन्फ़िगरेशन से अलग किया गया। आंतरिक पथों को `system` प्रॉपर्टी में स्थानांतरित किया गया। कंटेंट फ़ाइलों को कोड ट्रांसफ़ॉर्मेशन से अलग करने के लिए `codeDir` जोड़ा गया।"
  - version: 8.0.0
    date: 2026-01-18
    changes: "डिक्शनरी विकल्प `location` और `schema` जोड़े गए"
  - version: 7.5.1
    date: 2026-01-10
    changes: "JSON5 और JSONC फ़ाइल स्वरूपों के लिए समर्थन जोड़ा गया"
  - version: 7.5.0
    date: 2025-12-17
    changes: "`buildMode` विकल्प जोड़ा गया"
  - version: 7.0.0
    date: 2025-10-25
    changes: "`dictionary` कॉन्फ़िगरेशन जोड़ा गया"
  - version: 7.0.0
    date: 2025-10-21
    changes: "`middleware` को `routing` कॉन्फ़िगरेशन से बदल दिया गया"
  - version: 7.0.0
    date: 2025-10-12
    changes: "`formatCommand` विकल्प जोड़ा गया"
  - version: 6.2.0
    date: 2025-10-12
    changes: "`excludedPath` विकल्प को अपडेट किया गया"
  - version: 6.0.2
    date: 2025-09-23
    changes: "`outputFormat` विकल्प जोड़ा गया"
  - version: 6.0.0
    date: 2025-09-21
    changes: "`dictionaryOutput` और `i18nextResourcesDir` फ़ील्ड हटा दिए गए"
  - version: 6.0.0
    date: 2025-09-16
    changes: "`live` आयात मोड जोड़ा गया"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` फ़ील्ड को `liveSync` से बदल दिया गया और `liveSyncPort`, `liveSyncURL` फ़ील्ड जोड़े गए"
  - version: 5.6.1
    date: 2025-07-25
    changes: "`activateDynamicImport` को `importMode` विकल्प से बदल दिया गया"
  - version: 5.6.0
    date: 2025-07-13
    changes: "डिफ़ॉल्ट `contentDir` को `['src']` से बदलकर `['.']` कर दिया गया"
  - version: 5.5.11
    date: 2025-06-29
    changes: "`docs` कमांड जोड़े गए"
author: aymericzip
---

# कॉन्फ़िगरेशन

## अवलोकन

Intlayer कॉन्फ़िगरेशन फ़ाइलें आपको प्लगइन के विभिन्न पहलुओं को अनुकूलित करने की अनुमति देती हैं, जैसे अंतर्राष्ट्रीयकरण, मिडलवेयर और कंटेंट प्रबंधन। यह दस्तावेज़ कॉन्फ़िगरेशन की प्रत्येक प्रॉपर्टी का विस्तृत विवरण प्रदान करता है।

## विषय सूची

<TOC/>

## कॉन्फ़िगरेशन फ़ाइल समर्थन

Intlayer JSON, JS, MJS और TS कॉन्फ़िगरेशन फ़ाइल स्वरूपों को स्वीकार करता है:

- `intlayer.config.ts`
- `intlayer.config.js`
- `intlayer.config.json`
- `intlayer.config.json5`
- `intlayer.config.jsonc`
- `intlayer.config.cjs`
- `intlayer.config.mjs`
- `.intlayerrc`

## कॉन्फ़िगरेशन फ़ाइल उदाहरण

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";
import { z } from "zod";

/**
 * सभी उपलब्ध विकल्पों के साथ Intlayer कॉन्फ़िगरेशन फ़ाइल का उदाहरण।
 */
const config: IntlayerConfig = {
  /**
   * किसी अन्य Intlayer कॉन्फ़िगरेशन फ़ाइल के आधार पर कॉन्फ़िगरेशन प्रीसेट करता है।
   * पाथ उस फ़ाइल से रिज़ॉल्व होते हैं जो उन्हें घोषित करती है
   */
  preset: "../../packages/i18n/intlayer.config.ts",
  /**
   * अंतर्राष्ट्रीयकरण सेटिंग्स कॉन्फ़िगरेशन।
   */
  internationalization: {
    /**
     * एप्लिकेशन में समर्थित लोकेल की सूची।
     * डिफ़ॉल्ट: [Locales.ENGLISH]
     */
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],

    /**
     * आवश्यक लोकेल की सूची जिन्हें प्रत्येक डिक्शनरी में परिभाषित किया जाना चाहिए।
     * यदि खाली है, तो `strict` मोड में सभी लोकेल आवश्यक हैं।
     * डिफ़ॉल्ट: []
     */
    requiredLocales: [Locales.ENGLISH],

    /**
     * अंतर्राष्ट्रीयकृत कंटेंट के लिए सख्ती का स्तर।
     * - "strict": यदि कोई घोषित लोकेल अनुपस्थित है या घोषित नहीं है, तो त्रुटि उत्पन्न करता है।
     * - "inclusive": यदि घोषित लोकेल अनुपस्थित है, तो चेतावनी देता है।
     * - "loose": किसी भी मौजूदा लोकेल को स्वीकार करता है।
     * डिफ़ॉल्ट: "inclusive"
     */
    strictMode: "inclusive",

    /**
     * अनुरोधित लोकेल नहीं मिलने की स्थिति में फ़ालबैक के रूप में उपयोग किया जाने वाला डिफ़ॉल्ट लोकेल।
     * डिफ़ॉल्ट: Locales.ENGLISH
     */
    defaultLocale: Locales.ENGLISH,
  },

  /**
   * डिक्शनरी संचालन और अनुपस्थित कंटेंट व्यवहार को नियंत्रित करने वाली सेटिंग्स।
   */
  dictionary: {
    /**
     * डिक्शनरी कैसे आयात की जाती है, इसे नियंत्रित करता है।
     * - "static": बिल्ड के दौरान स्थिर आयात।
     * - "dynamic": Suspense का उपयोग करके गतिशील आयात।
     * - "fetch": रनटाइम पर Live Content से fetch किया जाता है।
     * डिफ़ॉल्ट: "static"
     */
    importMode: "static",

    /**
     * डिक्शनरी का डिफ़ॉल्ट संदेश फ़ॉर्मैट।
     * - "intlayer": नेटिव Intlayer फ़ॉर्मैट।
     * - "icu": ICU संदेश फ़ॉर्मैट (next-intl, react-intl…)।
     * - "i18next": i18next interpolation फ़ॉर्मैट।
     * - "vue-i18n": vue-i18n फ़ॉर्मैट।
     * - "po": GNU gettext फ़ॉर्मैट।
     * डिफ़ॉल्ट: "intlayer"
     */
    format: "intlayer",

    /**
     * डिक्शनरी फ़ाइलों का भौतिक स्थान।
     * - "local": स्थानीय फ़ाइल सिस्टम पर संग्रहीत।
     * - "remote": Intlayer Studio में संग्रहीत।
     * - "hybrid": स्थानीय और Intlayer Studio दोनों में संग्रहीत।
     * - "plugin" (या कोई कस्टम स्ट्रिंग): प्लगइन या कस्टम स्रोत द्वारा प्रदान किया गया।
     * डिफ़ॉल्ट: "local"
     */
    location: "local",

    /**
     * कंटेंट को स्वचालित रूप से रूपांतरित करना है या नहीं (जैसे मार्कडाउन को HTML में)।
     * डिफ़ॉल्ट: false
     */
    contentAutoTransformation: false,
  },

  /**
   * राउटींग और मिडलवेयर कॉन्फ़िगरेशन।
   */
  routing: {
    /**
     * प्रति-लोकेल राउटींग रणनीति।
     * - "prefix-no-default": डिफ़ॉल्ट को छोड़कर सभी लोकेल के लिए प्रीफिक्स (जैसे /dashboard, /fr/dashboard)।
     * - "prefix-all": सभी लोकेल के लिए प्रीफिक्स (जैसे /en/dashboard, /fr/dashboard)।
     * - "no-prefix": URL में कोई लोकेल नहीं।
     * - "search-params": ?locale=... का उपयोग करें
     * डिफ़ॉल्ट: "prefix-no-default"
     */
    mode: "prefix-no-default",

    /**
     * Intlayer लोकेल-रूटिंग प्रॉक्सी (मिडलवेयर) को सक्षम करता है।
     * dev, preview और SSR में लोकेल पहचान, रीडायरेक्ट और रीराइट संभालता है।
     * - अनसेट (auto): dev और preview सर्वर कुकीज़ तथा हेडर में संग्रहित लोकेल को
     *   अनदेखा करके रूटिंग को URL-आधारित रखते हैं। प्रीफ़िक्स अब भी हल होते हैं,
     *   लोकेल अब भी सहेजा जाता है, और Accept-Language पहचान अब भी लागू होती है।
     *   प्रोडक्शन में यह `true` जैसा व्यवहार करता है।
     * - true: हर वातावरण में पूर्ण व्यवहार।
     * - false: कोई लोकेल रूटिंग नहीं।
     * डिफ़ॉल्ट: undefined (auto)
     */
    enableProxy: undefined,

    /**
     * उपयोगकर्ता द्वारा चुने गए लोकेल को कहाँ संग्रहीत करना है।
     * विकल्प: 'cookie', 'localStorage', 'sessionStorage', 'header' या इनका सरणी।
     * डिफ़ॉल्ट: ['cookie', 'header']
     */
    storage: ["cookie", "header"],

    /**
     * एप्लिकेशन URL का बेस पाथ।
     * डिफ़ॉल्ट: ""
     */
    basePath: "",

    /**
     * विशिष्ट लोकेल में पाथ के लिए कस्टम URL पुनर्लेखन नियम।
     */
    rewrite: nextjsRewrite({
      "/[locale]/about": {
        en: "/[locale]/about",
        fr: "/[locale]/a-propos",
      },
    }),

    /**
     * डोमेन-आधारित रूटिंग के लिए लोकेल को डोमेन होस्टनामों से मैप करता है।
     * इन लोकेल के लिए URL पूर्ण (absolute) होंगे (जैसे, https://intlayer.cn/)।
     * डोमेन लोकेल को दर्शाता है, इसलिए पाथ में कोई लोकेल प्रीफिक्स नहीं जोड़ा जाता है।
     * डिफ़ॉल्ट: undefined
     */
    domains: {
      en: "intlayer.org",
      zh: "intlayer.cn",
    },
  },

  /**
   * Content कहाँ है: `.content` फ़ाइलें, किसी लाइब्रेरी की message फ़ाइलें,
   * extraction targets और AI translation targets।
   * डिफ़ॉल्ट: प्रोजेक्ट की सभी `.content.*` फ़ाइलें।
   */
  content: [
    {
      // Components से extract किया गया content उनके बगल में जाता है
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // मौजूदा लाइब्रेरी की message फ़ाइलें
      format: "next-intl",
      content: ({ locale }) => `/messages/${locale}.json`,
      key: "common",
    },
  ],

  /**
   * प्रोजेक्ट को Intlayer प्लेटफ़ॉर्म से जोड़ने वाले क्रेडेंशियल्स।
   */
  auth: {
    /**
     * प्रोजेक्ट की access key, Intlayer Studio से।
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,

    /**
     * ओरिजिन सत्यापन के लिए आपके एप्लिकेशन का URL।
     * डिफ़ॉल्ट: ""
     */
    applicationURL: "http://localhost:3000",
  },

  /**
   * विजुअल एडिटर कॉन्फ़िगरेशन।
   */
  editor: {
    /**
     * विजुअल एडिटर सक्षम है या नहीं।
     * डिफ़ॉल्ट: false
     */
    enabled: true,

    /**
     * स्थानीय एडिटर सर्वर के लिए पोर्ट।
     * डिफ़ॉल्ट: 8000
     */
    port: 8000,

    /**
     * एडिटर के लिए सार्वजनिक URL।
     * डिफ़ॉल्ट: "http://localhost:8000"
     */
    url: "http://localhost:8000",
  },

  /**
   * Intlayer Studio कॉन्फ़िगरेशन।
   */
  studio: {
    /**
     * build के समय Intlayer Studio की डिक्शनरी लोड करता है।
     * डिफ़ॉल्ट: true
     */
    enabled: true,

    /**
     * Intlayer Studio का URL।
     * डिफ़ॉल्ट: "https://studio.intlayer.org"
     */
    url: "https://studio.intlayer.org",

    /**
     * बैकएंड API सर्वर का URL।
     * डिफ़ॉल्ट: "https://back.intlayer.org"
     */
    backendURL: "https://back.intlayer.org",

    /**
     * जब कोई डिक्शनरी स्थानीय रूप से और Studio में दोनों जगह हो तो कौन सा पक्ष जीतता है।
     * डिफ़ॉल्ट: "local_first"
     */
    dictionaryPriorityStrategy: "local_first",
  },

  /**
   * Live Content कॉन्फ़िगरेशन।
   *
   * अपने एप्लिकेशन का कंटेंट production में अपडेट करें,
   * बिना rebuild या redeploy किए।
   */
  liveContent: {
    /**
     * क्या रनटाइम पर कंटेंट अपडेट सक्षम करने हैं।
     * डिफ़ॉल्ट: false
     */
    enabled: true,
  },

  /**
   * एनालिटिक्स (analytics) कॉन्फ़िगरेशन।
   */
  analytics: {
    /**
     * क्या एनालिटिक्स संग्रहण सक्षम है (पेज व्यू, कंटेंट एक्सपोज़र, A/B इवेंट्स)।
     * `@intlayer/analytics` इंस्टॉल होना और एट्रिब्यूशन के लिए `auth.clientId` सेट होना आवश्यक है।
     * डिफ़ॉल्ट: true
     */
    enabled: true,

    /**
     * बैकएंड को स्वचालित बैच फ़्लश के बीच मिलीसेकंड।
     * डिफ़ॉल्ट: 20000
     */
    flushInterval: 20000,

    /**
     * रिकॉर्ड करने के लिए सत्रों (sessions) का अंश, 0 (कोई नहीं) से 1 (सभी) तक।
     * डिफ़ॉल्ट: 1
     */
    sampleRate: 1,
  },

  /**
   * AI का उपयोग करके अनुवाद और जनरेशन के लिए सेटिंग्स।
   */
  ai: {
    /**
     * उपयोग किया गया AI प्रदाता।
     * विकल्प: 'openai', 'anthropic', 'mistral', 'deepseek', 'gemini', 'ollama', 'openrouter', 'alibaba', 'fireworks', 'groq', 'huggingface', 'bedrock', 'googlevertex', 'togetherai', 'lmstudio', 'moonshotai'
     * डिफ़ॉल्ट: 'openai'
     */
    provider: "openai",

    /**
     * चुने गए प्रदाता का इस्तेमाल किया गया मॉडल।
     */
    model: "gpt-5.6-terra",

    /**
     * प्रदाता की API की।
     */
    apiKey: process.env.OPENAI_API_KEY,

    /**
     * अनुवाद उत्पन्न करते समय AI का मार्गदर्शन करने के लिए वैश्विक संदर्भ।
     */
    applicationContext: "यह यात्रा बुकिंग के लिए एक एप्लिकेशन है।",

    /**
     * AI API के लिए बेस URL।
     */
    baseURL: "http://localhost:3000",

    /**
     * डेटा सीरियलाइज़ेशन
     *
     * विकल्प:
     * - "json": डिफ़ॉल्ट, विश्वसनीय; अधिक टोकन का उपयोग करता है।
     * - "toon": कम टोकन, JSON की तुलना में कम स्थिर।
     *
     * डिफ़ॉल्ट: "json"
     */
    dataSerialization: "json",
  },

  /**
   * बिल्ड और ऑप्टिमाइज़ेशन सेटिंग्स।
   */
  build: {
    /**
     * बिल्ड निष्पादन मोड।
     * - "auto": एप्लिकेशन बिल्ड के दौरान स्वचालित बिल्ड।
     * - "manual": स्पष्ट बिल्ड कमांड की आवश्यकता होती है।
     * डिफ़ॉल्ट: "auto"
     */
    mode: "auto",

    /**
     * विकास के दौरान परिवर्तनों को ट्रैक करना और डिक्शनरी को पुन: उत्पन्न करना है या नहीं।
     * डिफ़ॉल्ट: डेवलपमेंट मोड में true
     */
    watch: true,

    /**
     * Intlayer द्वारा लिखी गई content फ़ाइलों को format करने का command।
     */
    formatCommand: 'npx prettier --write "{{file}}"',

    /**
     * अप्रयुक्त डिक्शनरी को हटाकर परिणामी बंडल को ऑप्टिमाइज़ करना है या नहीं।
     * डिफ़ॉल्ट: प्रोडक्शन में true
     */
    optimize: true,

    /**
     * बंडल आकार कम करने के लिए डिक्शनरी को मिनिअफ़ाइ (minify) करना है या नहीं।
     * डिफ़ॉल्ट: true
     */
    minify: true,

    /**
     * डिक्शनरी में अप्रयुक्त कीज़ (unused keys) को हटाना है या नहीं।
     * डिफ़ॉल्ट: true
     */
    prune: true,

    /**
     * प्रति-लोकेल डिक्शनरी चंक्स को उस कोड-स्प्लिट सीमा के अनुसार समूहित करें जो
     * उनका उपयोग करती है, ताकि आलसी रूप से लोड होने वाला पेज अपनी सामग्री एक ही
     * अनुरोध में प्राप्त करे।
     * डिफ़ॉल्ट: true
     *
     * नोट:
     * - केवल `importMode: 'dynamic'` का उपयोग करने वाली डिक्शनरियों पर लागू होता
     *   है।
     */
    chunkGrouping: true,

    /**
     * डिक्शनरी को उस चंक के साथ लोड करें जो उसका उपयोग करता है, बजाय उस चंक के
     * रेंडर होने के बाद उसे प्राप्त करने के। पठन सस्पेंड होने के बजाय समकालिक रूप
     * से रेंडर होते हैं, इसलिए नेविगेशन में अब लोडिंग स्थिति नहीं झलकती।
     * डिफ़ॉल्ट: true
     *
     * नोट:
     * - केवल हल की गई लोकेल की प्रतीक्षा की जाती है, इसलिए पेज केवल वही भाषा
     *   डाउनलोड करता है जो वह दिखाता है।
     */
    dictionariesPreload: true,

    /**
     * बिल्ड को TypeScript टाइप्स की जाँच करनी चाहिए या नहीं।
     * डिफ़ॉल्ट: false
     */
    checkTypes: false,
  },

  /**
   * लॉगर कॉन्फ़िगरेशन।
   */
  log: {
    /**
     * लॉग स्तर।
     * - "default": मानक लॉगिंग।
     * - "verbose": विस्तृत डिबग लॉगिंग।
     * - "disabled": कोई लॉगिंग नहीं।
     * डिफ़ॉल्ट: "default"
     */
    mode: "default",

    /**
     * लॉग में सभी संदेशों के लिए प्रीफिक्स।
     * डिफ़ॉल्ट: "[intlayer]"
     */
    prefix: "[intlayer]",
  },

  /**
   * सिस्टम कॉन्फ़िगरेशन (उन्नत उपयोग के मामले)
   */
  system: {
    /**
     * उस कोड की डायरेक्टरी जिसे optimize किया जाता है और जिससे कंटेंट extract किया जाता है।
     * प्रोजेक्ट के बाहर के कोड फ़ोल्डर जोड़ें, जैसे design system।
     * डिफ़ॉल्ट: ["."]
     */
    codeDir: ["src", "../../packages/design-system/src"],

    /**
     * कंटेंट खोज और extraction से बाहर रखे गए पैटर्न।
     * इसे सेट करने पर डिफ़ॉल्ट सूची बदल जाती है।
     * डिफ़ॉल्ट: ["**/node_modules/**", "**/dist/**", "**/.next/**", …]
     */
    excludedPath: ["**/node_modules/**", "**/dist/**", "**/*.stories.*"],

    /**
     * जनरेट किए गए डिक्शनरी एंट्री पॉइंट के फ़ॉर्मैट।
     * डिफ़ॉल्ट: ["esm", "cjs"]
     */
    outputFormat: ["esm", "cjs"],

    /**
     * स्थानीयकृत डिक्शनरी संग्रहीत करने के लिए निर्देशिका।
     */
    dictionariesDir: ".intlayer/dictionary",

    /**
     * मॉड्यूल ऑगमेंटेशन (module augmentation) के लिए निर्देशिका।
     */
    moduleAugmentationDir: ".intlayer/types",

    /**
     * बिना मर्ज किए गए डिक्शनरी संग्रहीत करने के लिए निर्देशिका।
     */
    unmergedDictionariesDir: ".intlayer/unmerged_dictionary",

    /**
     * डिक्शनरी टाइप्स संग्रहीत करने के लिए निर्देशिका।
     */
    typesDir: ".intlayer/types",

    /**
     * एप्लिकेशन की मुख्य फ़ाइलें जहाँ रखी जाती हैं।
     */
    mainDir: ".intlayer/main",

    /**
     * संकलित कॉन्फ़िगरेशन फ़ाइलें जहाँ रखी जाती हैं।
     */
    configDir: ".intlayer/config",

    /**
     * कैश फ़ाइलों के लिए निर्देशिका।
     */
    cacheDir: ".intlayer/cache",
  },

  /**
   * कंपाइलर कॉन्फ़िगरेशन (उन्नत उपयोग के मामले)
   */
  compiler: {
    /**
     * कंपाइलर सक्षम करना है या नहीं।
     *
     * - false: कंपाइलर अक्षम करें।
     * - true: कंपाइलर सक्षम करें।
     * - "build-only": तेज़ स्टार्टअप के लिए विकास के दौरान कंपाइलर को छोड़ दें।
     *
     * डिफ़ॉल्ट: false
     */
    enabled: true,

    /**
     * घटकों को उनके रूपांतरण के बाद सहेजना है या नहीं।
     * इस तरह, एप्लिकेशन रूपांतरण के लिए कंपाइलर को एक बार चलाया जा सकता है और फिर हटाया जा सकता है।
     */
    saveComponents: false,
  },

  /**
   * नाम के अनुसार Zod schemas।
   * - डिक्शनरी के कंटेंट को validate करते हैं (उसका `schema` फ़ील्ड)।
   * - Intlayer Database की tables परिभाषित करते हैं (`database` देखें)।
   */
  schemas: {
    "my-schema": z.object({
      title: z.string(),
    }),
    product: z.object({
      name: z.string(),
      price: z.number(),
    }),
  },

  /**
   * Intlayer Database: वे schemas जो tables बनते हैं, और उनके विकल्प।
   */
  database: {
    tables: {
      product: { indexes: [["price"]], autoFill: true, publicRead: true },
    },
  },

  /**
   * key के अनुसार feature flags। इन्हें `useFlag` या `getFlag` से पढ़ें।
   */
  flags: {
    "new-checkout": { type: "boolean", default: false },
    "cta-copy": { type: "string", values: ["default", "urgent"] },
  },

  /**
   * flags पर प्रयोग: किसे कौन सा मान मिलता है,
   * और वे डिक्शनरी व tables जो flag का अनुसरण करती हैं।
   */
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
};

export default config;
```

## कॉन्फ़िगरेशन संदर्भ गाइड

नीचे Intlayer में उपलब्ध विभिन्न कॉन्फ़िगरेशन मापदंडों का विवरण दिया गया है।

### अंतर्राष्ट्रीयकरण कॉन्फ़िगरेशन (Internationalization)

अंतर्राष्ट्रीयकरण से संबंधित सेटिंग्स को परिभाषित करता है, जिसमें उपलब्ध लोकेल और डिफ़ॉल्ट लोकेल शामिल हैं।

| फ़ील्ड              | विवरण                                                                          | टाइप       | डिफ़ॉल्ट              | उदाहरण               | टिप्पणी                                                                                                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------ | ---------- | ------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locales`         | एप्लिकेशन में समर्थित लोकेल की सूची।                                                  | `string[]` | `[Locales.ENGLISH]` | `['en', 'fr', 'es']` |                                                                                                                                                                                                                                                                                                         |
| `requiredLocales` | एप्लिकेशन में आवश्यक लोकेल की सूची।                                                   | `string[]` | `[]`                | `[]`                 | • यदि खाली है, तो `strict` मोड में सभी लोकेल आवश्यक हैं।<br/>• सुनिश्चित करें कि आवश्यक लोकेल भी `locales` फ़ील्ड में परिभाषित हैं।                                                                                                                                                                                        |
| `strictMode`      | TypeScript का उपयोग करके अंतर्राष्ट्रीयकृत कंटेंट का एक मजबूत कार्यान्वयन सुनिश्चित करता है।  | `string`   | `'inclusive'`       |                      | • यदि `"strict"`: `t` फ़ंक्शन को प्रत्येक घोषित लोकेल की परिभाषा की आवश्यकता होती है - यदि कोई अनुपस्थित है या घोषित नहीं है, तो त्रुटि उत्पन्न करता है।<br/>• यदि `"inclusive"`: अनुपस्थित लोकेल के लिए चेतावनी देता है लेकिन मौजूदा अघोषित लोकेल के उपयोग की अनुमति देता है।<br/>• यदि `"loose"`: किसी भी मौजूदा लोकेल को स्वीकार करता है। |
| `defaultLocale`   | अनुरोधित लोकेल नहीं मिलने की स्थिति में फ़ालबैक के रूप में उपयोग किया जाने वाला डिफ़ॉल्ट लोकेल। | `string`   | `Locales.ENGLISH`   | `'en'`               | लोकेल निर्धारित करने के लिए उपयोग किया जाता है जब इसे URL, कुकी या हेडर में निर्दिष्ट नहीं किया जाता है।                                                                                                                                                                                                              |

### ऑथ कॉन्फ़िगरेशन (Auth)

वे credentials परिभाषित करता है जो प्रोजेक्ट को Intlayer प्लेटफ़ॉर्म (Studio, Live Content, Intlayer Database, feature flags, analytics) से जोड़ते हैं, और एप्लिकेशन का URL।

| फ़ील्ड             | विवरण                                                                                                                                                                | टाइप                              | डिफ़ॉल्ट      | उदाहरण                                                                                          | टिप्पणी                                                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `clientId`       | intlayer पैकेजों को oAuth2 के माध्यम से बैकएंड पर प्रमाणित करने की अनुमति देता है। अपना एक्सेस टोकन प्राप्त करने के लिए [Intlayer Studio](https://studio.intlayer.org/projects) पर जाएँ। | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | इसे गुप्त रखा जाना चाहिए; पर्यावरण चरों (environment variables) का उपयोग करें।                                                           |
| `clientSecret`   | intlayer पैकेजों को oAuth2 के माध्यम से बैकएंड पर प्रमाणित करने की अनुमति देता है। अपना एक्सेस टोकन प्राप्त करने के लिए [Intlayer Studio](https://studio.intlayer.org/projects) पर जाएँ। | `string` &#124; <br/> `undefined` | `undefined` |                                                                                                 | इसे गुप्त रखा जाना चाहिए; पर्यावरण चरों (environment variables) का उपयोग करें।                                                           |
| `applicationURL` | एप्लिकेशन का URL।                                                                                                                                                      | `string`                          | `undefined` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • सुरक्षा कारणों से एडिटर के ओरिजिन को प्रतिबंधित करने के लिए उपयोग किया जाता है।<br/>• यदि `'*'` पर सेट है, तो एडिटर किसी भी ओरिजिन से सुलभ है। |

### एडिटर कॉन्फ़िगरेशन (Editor)

अंतर्निहित विजुअल एडिटर के लिए सेटिंग्स को परिभाषित करता है, जिसमें सर्वर पोर्ट और इनेबल स्टेटस शामिल है।

| फ़ील्ड      | विवरण                                                | टाइप      | डिफ़ॉल्ट                    | उदाहरण                                                                                          | टिप्पणी                                                                                                                                                                                                                                        |
| --------- | ---------------------------------------------------- | --------- | ------------------------- | ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled` | एप्लिकेशन को विजुअल एडिटर के साथ संवाद करना चाहिए या नहीं। | `boolean` | `false`                   | `process.env.NODE_ENV !== 'production'`                                                         | • यदि `false`, एडिटर एप्लिकेशन के साथ संवाद नहीं कर सकता।<br/>• कुछ परिवेशों के लिए अक्षम करना सुरक्षा बढ़ाता है।                                                                                                                                           |
| `port`    | विजुअल एडिटर सर्वर द्वारा उपयोग किया जाने वाला पोर्ट।     | `number`  | `8000`                    |                                                                                                 |                                                                                                                                                                                                                                               |
| `url`     | एडिटर सर्वर का URL।                                   | `string`  | `'http://localhost:8000'` | `'http://localhost:3000'` <br/> `'https://example.com'` <br/> `process.env.INTLAYER_EDITOR_URL` | • उन ओरिजिन को प्रतिबंधित करने के लिए उपयोग किया जाता है जो एप्लिकेशन के साथ संवाद कर सकते हैं।<br/>• यदि `'*'` पर सेट है, तो यह किसी भी ओरिजिन से सुलभ है।<br/>• यदि पोर्ट बदल दिया गया है या एडिटर किसी अन्य डोमेन पर होस्ट किया गया है, तो इसे सेट किया जाना चाहिए। |

### Studio कॉन्फ़िगरेशन (Studio)

परिभाषित करता है कि Intlayer Studio कहाँ चलता है और उसकी डिक्शनरी लोकल डिक्शनरी के साथ कैसे मर्ज होती हैं।

| फ़ील्ड                         | विवरण                                                            | टाइप      | डिफ़ॉल्ट                          | उदाहरण                          | टिप्पणी                                                                                                                                            |
| ---------------------------- | ---------------------------------------------------------------- | --------- | ------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`                    | build के समय Studio की डिक्शनरी लोड करता है।                        | `boolean` | `true`                          | `false`                         | `auth.clientId` और `auth.clientSecret` आवश्यक हैं।                                                                                                   |
| `url`                        | Intlayer Studio का URL।                                          | `string`  | `'https://studio.intlayer.org'` | `'https://studio.intlayer.org'` |                                                                                                                                                   |
| `backendURL`                 | बैकएंड सर्वर का URL।                                                | `string`  | `https://back.intlayer.org`     | `http://localhost:4000`         |                                                                                                                                                   |
| `dictionaryPriorityStrategy` | डिक्शनरी प्राथमिकता रणनीति जब स्थानीय और दूरस्थ डिक्शनरी दोनों मौजूद हों। | `string`  | `'local_first'`                 | `'distant_first'`               | • `'distant_first'`: स्थानीय डिक्शनरी पर दूरस्थ डिक्शनरी को प्राथमिकता देता है।<br/>• `'local_first'`: दूरस्थ डिक्शनरी पर स्थानीय डिक्शनरी को प्राथमिकता देता है। |

### Live Content कॉन्फ़िगरेशन (Live Content)

Live Content चल रहे एप्लिकेशन का कंटेंट, production में भी, बिना rebuild या redeploy के अपडेट करता है। Intlayer Studio या visual editor में किए गए बदलाव खुले पेजों तक पहुँचते हैं। [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) देखें।

| फ़ील्ड      | विवरण                                                                                | टाइप      | डिफ़ॉल्ट                      | उदाहरण                    | टिप्पणी                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------ | --------- | --------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `enabled` | जब Studio, visual editor या backend में कंटेंट बदलता है तो खुले पेजों को अपडेट करता है।          | `boolean` | `false`                     | `true`                    | • Live Content के बिना बना build उसका कोड bundle से हटा देता है।<br/>• पेज कंटेंट `intlayer live` से पढ़ते हैं: इसे एप्लिकेशन के पास होस्ट करें।   |
| `port`    | वह port जिस पर `intlayer live` बिना ports के शुरू होने पर (बिना proxy) सुनता है।           | `number`  | `url` का port, अन्यथा `4000` | `4000`                    |                                                                                                                                |
| `url`     | `intlayer live` का origin, बिना path के। live routes हमेशा `/_intlayer` के अंतर्गत होते हैं। | `string`  | `undefined` (पेज का origin)  | `'http://localhost:4000'` | • proxy मोड (`intlayer live 3000:4143`) में इसे सेट न करें।<br/>• जब `intlayer live` अपने port पर चले, और React Native के लिए इसे सेट करें। |

### एनालिटिक्स कॉन्फ़िगरेशन (Analytics)

Intlayer एनालिटिक्स से संबंधित सेटिंग्स को परिभाषित करता है: उपयोगकर्ताओं को वास्तव में दिखाए जाने वाले कंटेंट (पेज व्यू, कंटेंट एक्सपोज़र) को एकत्र करना और कंटेंट पर A/B परीक्षण को सक्षम बनाना।

एनालिटिक्स डिफ़ॉल्ट रूप से सक्षम है (ऑप्ट-आउट): [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md) पैकेज इंस्टॉल होते ही **और** एट्रिब्यूशन के लिए प्रोजेक्ट कुंजी (`auth.clientId`) कॉन्फ़िगर होते ही संग्रहण शुरू हो जाता है। `analytics.enabled` को `false` पर सेट करें, या पैकेज इंस्टॉल न करें, और संपूर्ण एनालिटिक्स इंटीग्रेशन आपके एप्लिकेशन बंडल से हटा दिया जाता है (dead-code elimination)।

- [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md)

| फ़ील्ड            | विवरण                                                       | प्रकार     | डिफ़ॉल्ट  | उदाहरण  | नोट                                                                                                                                           |
| --------------- | ----------------------------------------------------------- | --------- | ------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`       | एनालिटिक्स संग्रहण सक्षम करता है (पेज व्यू, कंटेंट एक्सपोज़र, A/B इवेंट्स)। | `boolean` | `true`  | `false` | `@intlayer/analytics` इंस्टॉल होना और एट्रिब्यूशन के लिए `auth.clientId` सेट होना आवश्यक है; अन्यथा `enabled` के `true` होने पर भी एनालिटिक्स अक्षम रहता है। |
| `flushInterval` | बैकएंड को स्वचालित बैच फ़्लश के बीच मिलीसेकंड।                       | `number`  | `20000` | `10000` |                                                                                                                                               |
| `sampleRate`    | रिकॉर्ड करने के लिए सत्रों का अंश, `0` (कोई नहीं) से `1` (सभी) तक।  | `number`  | `1`     | `0.5`   | सैंपलिंग प्रति सत्र निर्धारक (deterministic) है, इसलिए एक रिकॉर्ड किया गया सत्र अपने सभी इवेंट्स की रिपोर्ट करता है।                                         |

### राउटींग कॉन्फ़िगरेशन (Routing)

URL संरचना, लोकेल स्टोरेज और मिडलवेयर प्रबंधन सहित राउटींग व्यवहार को नियंत्रित करने वाली सेटिंग्स।

| फ़ील्ड          | विवरण                                                                                                                                                                        | टाइप                                                                                                                                                                                                         | डिफ़ॉल्ट                 | उदाहरण                                                                                                                                                                                            | टिप्पणी                                                                                                                                                                                                                                                                                                         |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`        | लोकेल प्रबंधन के लिए URL राउटींग मोड।                                                                                                                                             | `'prefix-no-default'` &#124; <br/> `'prefix-all'` &#124; <br/> `'no-prefix'` &#124; <br/> `'search-params'`                                                                                                  | `'prefix-no-default'`  | `'prefix-no-default'`: `/dashboard` (en) या `/fr/dashboard` (fr)। `'prefix-all'`: `/en/dashboard` । `'no-prefix'`: लोकेल अन्य तरीकों से प्रबंधित किया जाता है। `'search-params'`: `/dashboard?locale=fr` | कुकी प्रबंधन या लोकेल स्टोरेज को प्रभावित नहीं करता है।                                                                                                                                                                                                                                                                 |
| `enableProxy` | Intlayer लोकेल-रूटिंग प्रॉक्सी (मिडलवेयर) को सक्षम करता है।                                                                                                                          | `boolean` &#124; <br/> `undefined`                                                                                                                                                                           | `undefined` (auto)     | `true`                                                                                                                                                                                            | • अनसेट (auto): dev और preview सर्वर कुकीज़/हेडर में संग्रहित लोकेल को रीडायरेक्ट स्रोत के रूप में अनदेखा करते हैं; प्रीफ़िक्स, सहेजना और `Accept-Language` पहचान अब भी लागू होती है। प्रोडक्शन में `true` जैसा व्यवहार।<br/>• `true`: हर जगह पूर्ण व्यवहार।<br/>• `false`: कोई लोकेल रूटिंग नहीं। Next.js में `intlayerProxy` मिडलवेयर पास-थ्रू बन जाता है। |
| `storage`     | क्लाइंट पर लोकेल स्टोरेज का कॉन्फ़िगरेशन।                                                                                                                                            | `false` &#124; <br/> `'cookie'` &#124; <br/> `'localStorage'` &#124; <br/> `'sessionStorage'` &#124; <br/> `'header'` &#124; <br/> `CookiesAttributes` &#124; <br/> `StorageAttributes` &#124; <br/> `Array` | `['cookie', 'header']` | `'localStorage'` <br/> `[{ type: 'cookie', name: 'custom-locale', secure: true }]`                                                                                                                | नीचे स्टोरेज मापदंडों की तालिका देखें।                                                                                                                                                                                                                                                                                 |
| `basePath`    | एप्लिकेशन URL के लिए बेस पाथ।                                                                                                                                                    | `string`                                                                                                                                                                                                     | `''`                   | `'/my-app'`                                                                                                                                                                                       | यदि एप्लिकेशन `https://example.com/my-app` पते पर चलता है, तो basePath `'/my-app'` है और URL `https://example.com/my-app/en` बन जाते हैं।                                                                                                                                                                              |
| `rewrite`     | कस्टम URL पुनर्लेखन नियम जो विशिष्ट पाथ के लिए डिफ़ॉल्ट राउटींग मोड को ओवरराइड करते हैं। गतिशील मापदंडों `[param]` का समर्थन करता है।                                                        | `Record<string, StrictModeLocaleMap<string>>`                                                                                                                                                                | `undefined`            | नीचे उदाहरण देखें                                                                                                                                                                                     | • पुनर्लेखन नियमों को `mode` पर प्राथमिकता दी जाती है।<br/>• Next.js और Vite के साथ काम करता है।<br/>• `getLocalizedUrl()` स्वचालित रूप से उचित नियमों को लागू करता है।<br/>• [कस्टम URL पुनर्लेखन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md) देखें।                                    |
| `domains`     | डोमेन-आधारित रूटिंग के लिए लोकेल को डोमेन होस्टनामों से मैप करता है। सेट होने पर, उस लोकेल के लिए URL इस डोमेन को बेस (पूर्ण URL) के रूप में उपयोग करते हैं और पाथ में कोई लोकेल प्रीफिक्स नहीं जोड़ा जाता है। | `Partial<Record<Locale, string>>`                                                                                                                                                                            | `undefined`            | `{ zh: 'intlayer.zh', fr: 'intlayer.org' }`                                                                                                                                                       | • होस्टनाम में शामिल न होने पर डिफ़ॉल्ट प्रोटोकॉल `https://` है।<br/>• डोमेन स्वयं लोकेल की पहचान करता है, इसलिए `/zh/` प्रीफिक्स नहीं जोड़ा जाता है।<br/>• `getLocalizedUrl('/', 'zh')`, `https://intlayer.zh/` लौटाता है।                                                                                                       |

**`rewrite` उदाहरण**:

```typescript
routing: {
  mode: "prefix-no-default", // फ़ालबैक रणनीति
  rewrite: nextjsRewrite({
    "/about": {
      en: "/about",
      fr: "/a-propos",
    },
    "/product/[slug]": {
      en: "/product/[slug]",
      fr: "/produit/[slug]",
    },
    "/blog/[category]/[id]": {
      en: "/blog/[category]/[id]",
      fr: "/journal/[category]/[id]",
    },
  }),
}
```

#### स्टोरेज मापदंड (Storage)

| मान                | टिप्पणी                                                                                                                                                                                                  | विवरण                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `'cookie'`         | • GDPR अनुपालन के लिए समुचित उपयोगकर्ता सहमति सुनिश्चित करें।<br/>• `CookiesAttributes` (`{ type: 'cookie', name: 'custom-locale', secure: true, httpOnly: false }`) के माध्यम से कॉन्फ़िगर करने योग्य।                | लोकेल को कुकीज़ में संग्रहीत करता है - क्लाइंट और सर्वर दोनों पर सुलभ।            |
| `'localStorage'`   | • जब तक स्पष्ट रूप से हटाया न जाए, तब तक समाप्त नहीं होता।<br/>• Intlayer Proxy की इस तक पहुँच नहीं है।<br/>• `StorageAttributes` (`{ type: 'localStorage', name: 'custom-locale' }`) के माध्यम से कॉन्फ़िगर करने योग्य। | बिना किसी समय सीमा के ब्राउज़र में लोकेल संग्रहीत करता है - केवल क्लाइंट-साइड।   |
| `'sessionStorage'` | • टैब/विंडो बंद करने पर हटा दिया जाता है।<br/>• Intlayer Proxy की इस तक पहुँच नहीं है।<br/>• `StorageAttributes` (`{ type: 'sessionStorage', name: 'custom-locale' }`) के माध्यम से कॉन्फ़िगर करने योग्य।               | पेज सत्र की अवधि के लिए लोकेल संग्रहीत करता है - केवल क्लाइंट-साइड।            |
| `'header'`         | • API कॉल के लिए उपयोगी।<br/>• क्लाइंट-साइड की इस तक पहुँच नहीं है।<br/>• `StorageAttributes` (`{ type: 'header', name: 'custom-locale' }`) के माध्यम से कॉन्फ़िगर करने योग्य।                                        | HTTP हेडर के माध्यम से लोकेल संग्रहीत करता है या पास करता है - केवल सर्वर-साइड। |

#### कुकीज़ गुण (Cookies Attributes)

कुकीज़ में स्टोरेज का उपयोग करते समय, अतिरिक्त गुण सेट किए जा सकते हैं:

| फ़ील्ड       | विवरण                                                                                                      | टाइप                                                  |
| ---------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `name`     | कुकी का नाम। डिफ़ॉल्ट: `'INTLAYER_LOCALE'`                                                                    | `string`                                              |
| `domain`   | कुकी डोमेन। डिफ़ॉल्ट: `undefined`                                                                              | `string`                                              |
| `path`     | कुकी पाथ। डिफ़ॉल्ट: `undefined`                                                                               | `string`                                              |
| `secure`   | HTTPS की आवश्यकता। डिफ़ॉल्ट: `undefined`                                                                      | `boolean`                                             |
| `httpOnly` | HTTP-only फ़्लैग। डिफ़ॉल्ट: `undefined`                                                                         | `boolean`                                             |
| `sameSite` | SameSite पॉलिसी।                                                                                           | `'strict'` &#124; <br/> `'lax'` &#124; <br/> `'none'` |
| `expires`  | एक `number` निर्माण से दिनों को दर्शाता है; एक `Date` (या ISO दिनांक स्ट्रिंग) एक पूर्ण समाप्ति है। डिफ़ॉल्ट: `undefined` | `Date` &#124; <br/> `number` &#124; <br/> `string`    |
| `maxAge`   | निर्माण से सेकंड में जीवनकाल। यह `expires` पर प्राथमिकता लेता है। डिफ़ॉल्ट: `undefined`                               | `number`                                              |

#### स्टोरेज गुण (Storage Attributes)

localStorage या sessionStorage का उपयोग करते समय:

| फ़ील्ड   | विवरण                                                | टाइप                                             |
| ------ | ---------------------------------------------------- | ------------------------------------------------ |
| `type` | स्टोरेज का प्रकार।                                      | `'localStorage'` &#124; <br/> `'sessionStorage'` |
| `name` | स्टोरेज में की (key) का नाम। डिफ़ॉल्ट: `'INTLAYER_LOCALE'` | `string`                                         |

#### कॉन्फ़िगरेशन उदाहरण

यहाँ नए v7 राउटींग संरचना के लिए कुछ सामान्य कॉन्फ़िगरेशन उदाहरण दिए गए हैं:

**मूल कॉन्फ़िगरेशन (डिफ़ॉल्ट)**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**GDPR अनुपालन के साथ कॉन्फ़िगरेशन**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    storage: [
      {
        type: "localStorage",
        name: "user-locale",
      },
      {
        type: "cookie",
        name: "user-locale",
        secure: true,
        sameSite: "strict",
        httpOnly: false,
      },
    ],
    basePath: "",
  },
};

export default config;
```

**सर्च पैरामीटर्स (Search Params) मोड**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "search-params",
    storage: "localStorage",
    basePath: "",
  },
};

export default config;
```

**कस्टम स्टोरेज के साथ नो-प्रीफिक्स मोड**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "no-prefix",
    storage: {
      type: "sessionStorage",
      name: "app-locale",
    },
    basePath: "/my-app",
  },
};

export default config;
```

**गतिशील पाथ के साथ कस्टम URL पुनर्लेखन**:

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { nextjsRewrite } from "intlayer/routing";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // बिना पुनर्लेखन वाले पाथ के लिए फ़ालबैक
    storage: "cookie",
    rewrite: nextjsRewrite({
      "/about": {
        en: "/about",
        fr: "/a-propos",
      },
      "/product/[slug]": {
        en: "/product/[slug]",
        fr: "/produit/[slug]",
      },
      "/blog/[category]/[id]": {
        en: "/blog/[category]/[id]",
        fr: "/journal/[category]/[id]",
      },
    }),
  },
};

export default config;
```

### कंटेंट कॉन्फ़िगरेशन (Content)

`content` content rules की सूची देता है: आपकी `.content` फ़ाइलें और message फ़ाइलें कहाँ हैं, compiler extracted content कहाँ लिखता है, और AI अनुवाद कहाँ जाते हैं। इसके बिना, प्रोजेक्ट की सभी `.content.*` फ़ाइलें पढ़ी जाती हैं।

```ts
content: [
  { code: "src/**/*.tsx", content: ({ fileName }) => `./${fileName}.content.ts` },
  { format: "next-intl" },
],
```

सभी fields, path variables, formats और recipes के लिए [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) देखें।

### System Configuration

वे पाथ जिन्हें Intlayer पढ़ता और लिखता है। जब आपके कोड का हिस्सा प्रोजेक्ट के बाहर हो तो `codeDir` सेट करें, और फ़ोल्डर बाहर रखने के लिए `excludedPath`; बाकी फ़ील्ड आंतरिक हैं और शायद ही बदले जाते हैं।

| Field                     | Description                                                                       | Type                     | Default                                                                                                                                                                                                                      | Example                                    | Note                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------- | --------------------------------------------------------------------------------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baseDir`                 | प्रोजेक्ट के लिए बेस डायरेक्टरी।                                                         | `string`                 | `process.cwd()`                                                                                                                                                                                                              | `'/path/to/project'`                       | सभी Intlayer-संबंधित डायरेक्टरी को resolve करने के लिए उपयोग किया जाता है।                                                                                                                                                                                                                                                                                                                                                                           |
| `dictionariesDir`         | लोकलाइजेशन डिक्शनरी को स्टोर करने के लिए डायरेक्टरी पथ।                                  | `string`                 | `'.intlayer/dictionary'`                                                                                                                                                                                                     |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `moduleAugmentationDir`   | Module augmentation के लिए डायरेक्टरी, जो बेहतर IDE सुझाव और टाइप चेकिंग की अनुमति देती है। | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          | `'intlayer-types'`                         | सुनिश्चित करें कि यह `tsconfig.json` में शामिल है।                                                                                                                                                                                                                                                                                                                                                                                                   |
| `unmergedDictionariesDir` | अनमर्ज्ड डिक्शनरी को स्टोर करने के लिए डायरेक्टरी।                                        | `string`                 | `'.intlayer/unmerged_dictionary'`                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `typesDir`                | डिक्शनरी प्रकार को स्टोर करने के लिए डायरेक्टरी।                                         | `string`                 | `'.intlayer/types'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `mainDir`                 | डायरेक्टरी जहां मुख्य एप्लिकेशन फाइलें स्टोर की जाती हैं।                                     | `string`                 | `'.intlayer/main'`                                                                                                                                                                                                           |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `configDir`               | डायरेक्टरी जहां कॉन्फ़िगरेशन फाइलें स्टोर की जाती हैं।                                       | `string`                 | `'.intlayer/config'`                                                                                                                                                                                                         |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `cacheDir`                | डायरेक्टरी जहां कैश फाइलें स्टोर की जाती हैं।                                              | `string`                 | `'.intlayer/cache'`                                                                                                                                                                                                          |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `remoteDictionariesDir`   | वह डायरेक्टरी जहाँ Studio से लोड की गई डिक्शनरी संग्रहीत होती हैं।                         | `string`                 | `'.intlayer/remote_dictionary'`                                                                                                                                                                                              |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `dynamicDictionariesDir`  | `importMode: 'dynamic'` की प्रति-locale डिक्शनरी की डायरेक्टरी।                       | `string`                 | `'.intlayer/dynamic_dictionary'`                                                                                                                                                                                             |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `fetchDictionariesDir`    | `importMode: 'fetch'` की डिक्शनरी की डायरेक्टरी।                                     | `string`                 | `'.intlayer/fetch_dictionary'`                                                                                                                                                                                               |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tempDir`                 | अस्थायी फ़ाइलों की डायरेक्टरी।                                                         | `string`                 | `'.intlayer/tmp'`                                                                                                                                                                                                            |                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `flagsDir`                | वर्तमान feature flag मानों (`flags.json`) की डायरेक्टरी।                              | `string`                 | `'.intlayer/flag'`                                                                                                                                                                                                           |                                            | clean build में बनी रहती है: `flags.json` संपादन योग्य है।                                                                                                                                                                                                                                                                                                                                                                                          |
| `codeDir`                 | उस कोड की डायरेक्टरी जिसे optimize किया जाता है और जिससे कंटेंट extract किया जाता है।      | `string[]`               | `['.']`                                                                                                                                                                                                                      | `['src', '../../ui-library']`              | • प्रोजेक्ट के बाहर के कोड फ़ोल्डर जोड़ें, जैसे design system।<br/>• कौन से कंपोनेंट कहाँ extract होंगे, यह content rules का `code` तय करता है।                                                                                                                                                                                                                                                                                                                   |
| `excludedPath`            | कंटेंट सर्च और कोड स्कैनिंग से बाहर रखे गए glob पैटर्न।                                      | `string[]`               | `['**/node_modules/**', '**/dist/**', '**/build/**', '**/out/**', '**/.intlayer/**', '**/.next/**', '**/.nuxt/**', '**/.output/**', '**/.svelte-kit/**', '**/.angular/**', '**/.astro/**', …, '**/*.test.*', '**/*.spec.*']` | `['**/node_modules/**', '**/*.stories.*']` | • मेल खाने वाली फ़ाइलें content के रूप में नहीं पढ़ी जातीं, और न compiler, न `intlayer extract`, न VS Code extension उनसे content extract करते हैं।<br/>• `.gitignore` की तरह, कोई नाम (`generated`) या `**/generated/**` किसी भी गहराई पर लागू होता है, और कोई path (`src/legacy/**`) प्रोजेक्ट root से शुरू होता है।<br/>• Content rule या `codeDir` द्वारा बताया गया फ़ोल्डर बाहर रखे गए फ़ोल्डर के अंदर होने पर भी पढ़ा जाता है।<br/>• Value सेट करने पर डिफ़ॉल्ट सूची बदल जाती है। |
| `outputFormat`            | जनरेट किए गए डिक्शनरी एंट्री पॉइंट के फ़ॉर्मैट।                                            | `('esm' &#124; 'cjs')[]` | `['esm', 'cjs']`                                                                                                                                                                                                             | `['esm']`                                  | कम फ़ाइलें लिखने के लिए केवल वही फ़ॉर्मैट रखें जिसे आपका bundler पढ़ता है।                                                                                                                                                                                                                                                                                                                                                                                  |

### डिक्शनरी कॉन्फ़िगरेशन (Dictionary)

Dictionary operations और content generation को नियंत्रित करने वाली settings। AI अनुवाद कहाँ जाते हैं, यह [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के `fill` field से सेट होता है।

यह dictionary configuration दो मुख्य उद्देश्यों को पूरा करता है:

1. **Default Values**: content declaration files बनाते समय default values को define करें
2. **Fallback Behavior**: जब specific fields define नहीं हों तो fallback values प्रदान करें, जिससे आप dictionary operation behavior को globally define कर सकें

कंटेंट डिक्लेरेशन फ़ाइलों और कॉन्फ़िगरेशन वैल्यूज़ कैसे लागू की जाती हैं इसके बारे में अधिक जानकारी के लिए, [कंटेंट फ़ाइल डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) देखें।

- [कंटेंट फ़ाइल डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

| Field                       | विवरण                                                                                                                                      | टाइप                                                                                                     | डिफ़ॉल्ट       | उदाहरण                   | टिप्पणी                                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `description`               | एडिटर और Studio को डिक्शनरी के उद्देश्य को समझने में मदद करता है। AI का उपयोग करके अनुवाद उत्पन्न करने के लिए संदर्भ के रूप में भी उपयोग किया जाता है।           | `string`                                                                                                 | `undefined`  | `'User profile section'` |                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `locale`                    | डिक्शनरी को किसी विशिष्ट लोकेल के प्रारूप में बदल देता है। प्रत्येक घोषित फ़ील्ड एक अनुवाद नोड बन जाता है। यदि अनुपस्थित है, तो डिक्शनरी को बहुभाषी माना जाता है। | `LocalesValues`                                                                                          | `undefined`  | `'en'`                   | यदि डिक्शनरी कई अनुवादों के बजाय एक विशिष्ट लोकेल के लिए है, तो इसका उपयोग करें।                                                                                                                                                                                                                                                                                                                                                   |
| `contentAutoTransformation` | कंटेंट स्ट्रिंग्स को स्वचालित रूप से टाइप किए गए नोड्स (मार्कडाउन, HTML या सम्मिलन) में रूपांतरित करता है।                                                   | `boolean` &#124; <br/> `{ markdown?: boolean; html?: boolean; insertion?: boolean }`                     | `false`      | `true`                   | • मार्कडाउन : `### Title` → `md('### Title')` ।<br/>• HTML : `<div>Title</div>` → `html('<div>Title</div>')` ।<br/>• सम्मिलन : `Hello {{name}}` → `insert('Hello {{name}}')` ।                                                                                                                                                                                                                                             |
| `location`                  | इंगित करता है कि डिक्शनरी फ़ाइलें कहाँ संग्रहीत हैं और वे Studio के साथ कैसे सिंक की जाती हैं।                                                               | `'local'` &#124; <br/> `'remote'` &#124; <br/> `'hybrid'` &#124; <br/> `'plugin'` &#124; <br/> `string`  | `'hybrid'`   | `'local'`                | • `'local'`: केवल स्थानीय प्रबंधन।<br/>• `'remote'`: केवल दूरस्थ प्रबंधन (Studio)।<br/>• `'hybrid'`: स्थानीय और दूरस्थ प्रबंधन दोनों।<br/>• `'plugin'` या कस्टम स्ट्रिंग: प्लगइन या कस्टम स्रोत द्वारा प्रबंधन।                                                                                                                                                                                                                                   |
| `importMode`                | डिक्शनरी कैसे आयात की जाती है, इसे नियंत्रित करता है।                                                                                              | `'static'` &#124; <br/> `'dynamic'` &#124; <br/> `'fetch'`                                               | `'static'`   | `'dynamic'`              | • `'static'`: स्थिर आयात।<br/>• `'dynamic'`: Suspense के माध्यम से गतिशील आयात।<br/>• `'fetch'`: रनटाइम पर Live Content से fetch किया जाता है; विफल होने पर `'dynamic'` पर लौट आता है।<br/>• `@intlayer/babel` और `@intlayer/swc` प्लगइन्स की आवश्यकता होती है।<br/>• की (keys) को स्थिर रूप से घोषित किया जाना चाहिए।<br/>• यदि `optimize` बंद है, तो अनदेखा किया जाता है।<br/>• `getIntlayer`, `getDictionary` आदि को प्रभावित नहीं करता है। |
| `format`                    | प्रोजेक्ट में सभी शब्दकोशों के लिए डिफ़ॉल्ट संदेश प्रारूप।                                                                                               | `'intlayer'` &#124; <br/> `'icu'` &#124; <br/> `'i18next'` &#124; <br/> `'vue-i18n'` &#124; <br/> `'po'` | `'intlayer'` | `'icu'`                  | • `'intlayer'`: मूल intlayer प्रारूप।<br/>• `'icu'`: ICU संदेश प्रारूप।<br/>• `'i18next'`: i18next प्रारूप।<br/>• `'vue-i18n'`: Vue I18n प्रारूप।<br/>• `'po'`: GNU Gettext PO प्रारूप।                                                                                                                                                                                                                                               |
| `priority`                  | डिक्शनरी प्राथमिकता। डिक्शनरी के बीच संघर्षों को सुलझाने के दौरान उच्च मान निम्न मानों पर जीतते हैं।                                                       | `number`                                                                                                 | `undefined`  | `1`                      |                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `title`                     | एडिटर और Studio में डिक्शनरी की पहचान करने में मदद करता है।                                                                                       | `string`                                                                                                 | `undefined`  | `'User Profile'`         |                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `tags`                      | डिक्शनरी को श्रेणीबद्ध करता है और एडिटर और AI के लिए संदर्भ या निर्देश प्रदान करता है।                                                                 | `string[]`                                                                                               | `undefined`  | `['user', 'profile']`    |                                                                                                                                                                                                                                                                                                                                                                                                                          |

### लॉगर कॉन्फ़िगरेशन (Log)

Intlayer लॉग आउटपुट को अनुकूलित करने के लिए मापदंड।

| फ़ील्ड     | विवरण                         | टाइप                                                           | डिफ़ॉल्ट          | उदाहरण           | टिप्पणी                                                                                                  |
| -------- | ----------------------------- | -------------------------------------------------------------- | --------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| `mode`   | लॉगर मोड इंगित करता है।         | `'default'` &#124; <br/> `'verbose'` &#124; <br/> `'disabled'` | `'default'`     | `'verbose'`      | • `'verbose'`: डिबगिंग के लिए अधिक जानकारी लॉग करता है।<br/>• `'disabled'`: लॉगर को पूरी तरह से बंद कर देता है। |
| `prefix` | लॉग में सभी संदेशों के लिए प्रीफिक्स। | `string`                                                       | `'[intlayer] '` | `'[my prefix] '` |                                                                                                         |

### AI कॉन्फ़िगरेशन (AI)

Intlayer की AI सुविधाओं को नियंत्रित करने वाली सेटिंग्स, जिनमें प्रदाता, मॉडल और API की (key) शामिल हैं।

यह कॉन्फ़िगरेशन वैकल्पिक है यदि आप एक्सेस की (key) के साथ [Intlayer Studio](https://studio.intlayer.org/projects) पर पंजीकृत हैं। Intlayer आपकी आवश्यकताओं के लिए सबसे कुशल और लागत प्रभावी AI समाधान को स्वचालित रूप से प्रबंधित करेगा। डिफ़ॉल्ट विकल्पों का उपयोग करना सबसे अच्छा दीर्घकालिक समर्थन की गारंटी देता है क्योंकि Intlayer को सबसे अद्यतित मॉडल का उपयोग करने के लिए लगातार अपडेट किया जाता है।

यदि आप अपनी स्वयं की API की या किसी विशिष्ट मॉडल का उपयोग करना पसंद करते हैं, तो आप अपना AI कॉन्फ़िगरेशन परिभाषित कर सकते हैं।
यह AI कॉन्फ़िगरेशन आपके Intlayer परिवेश में विश्व स्तर पर उपयोग किया जाएगा। CLI कमांड इन सेटिंग्स का उपयोग `fill` जैसे कमांड के लिए डिफ़ॉल्ट रूप से करेंगे, साथ ही SDK, विजुअल एडिटर और Studio भी। आप इन डिफ़ॉल्ट मानों को कमांड मापदंडों के माध्यम से विशिष्ट उपयोग के मामलों के लिए ओवरराइड कर सकते हैं।

Intlayer अधिकतम लचीलेपन के लिए कई AI प्रदाताओं का समर्थन करता है। वर्तमान में, समर्थित प्रदाता हैं:

- **OpenAI** (डिफ़ॉल्ट)
- **Anthropic Claude**
- **Mistral AI**
- **DeepSeek**
- **Google Gemini**
- **Google AI Studio**
- **Google Vertex**
- **Meta Llama**
- **Ollama**
- **OpenRouter**
- **Alibaba Cloud**
- **Fireworks**
- **Hugging Face**
- **Groq**
- **Amazon Bedrock**
- **Together.ai**
- **LM Studio**

| फ़ील्ड                 | विवरण                                                                                                              | टाइप                                                                                                                                                                                                                                                                                                                                                                                                                                                 | डिफ़ॉल्ट      | उदाहरण                                                        | टिप्पणी                                                                                                                                                            |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `provider`           | Intlayer AI सुविधाओं के लिए उपयोग किया जाने वाला प्रदाता।                                                               | `'openai'` &#124; <br/> `'anthropic'` &#124; <br/> `'mistral'` &#124; <br/> `'deepseek'` &#124; <br/> `'gemini'` &#124; <br/> `'ollama'` &#124; <br/> `'openrouter'` &#124; <br/> `'alibaba'` &#124; <br/> `'fireworks'` &#124; <br/> `'groq'` &#124; <br/> `'huggingface'` &#124; <br/> `'bedrock'` &#124; <br/> `'googleaistudio'` &#124; <br/> `'googlevertex'` &#124; <br/> `'togetherai'` &#124; <br/> `'lmstudio'` &#124; <br/> `'moonshotai'` | `undefined` | `'anthropic'`                                                 | विभिन्न प्रदाताओं को विभिन्न API की की आवश्यकता होती है और उनकी कीमतें अलग होती हैं।                                                                                        |
| `model`              | AI सुविधाओं के लिए उपयोग किया जाने वाला मॉडल।                                                                          | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | कोई नहीं     | `'gpt-5.6-terra'`                                             | विशिष्ट मॉडल प्रदाता पर निर्भर करता है।                                                                                                                               |
| `temperature`        | AI प्रतिक्रियाओं की यादृच्छिकता (randomness) को नियंत्रित करता है।                                                         | `number`                                                                                                                                                                                                                                                                                                                                                                                                                                             | कोई नहीं     | `0.1`                                                         | उच्च तापमान = अधिक रचनात्मक और कम पूर्वानुमेय।                                                                                                                          |
| `apiKey`             | चुने गए प्रदाता के लिए आपकी API की।                                                                                    | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | कोई नहीं     | `process.env.OPENAI_API_KEY`                                  | इसे गुप्त रखा जाना चाहिए; पर्यावरण चरों का उपयोग करें।                                                                                                                   |
| `applicationContext` | AI को अधिक सटीक अनुवाद उत्पन्न करने में मदद करने के लिए आपके एप्लिकेशन के बारे में अतिरिक्त संदर्भ (डोमेन, लक्षित दर्शक, टोन, शब्दावली)। | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | कोई नहीं     | `'मेरा अपना एप्लिकेशन संदर्भ'`                                     | नियम जोड़ने के लिए उपयोग किया जा सकता है (जैसे: `"आपको URL को रूपांतरित नहीं करना चाहिए"` )।                                                                               |
| `baseURL`            | AI API के लिए बेस URL।                                                                                               | `string`                                                                                                                                                                                                                                                                                                                                                                                                                                             | कोई नहीं     | `'https://api.openai.com/v1'` <br/> `'http://localhost:5000'` | स्थानीय या कस्टम AI API एंडपॉइंट की ओर इशारा कर सकता है।                                                                                                               |
| `dataSerialization`  | AI सुविधाओं के लिए डेटा सीरियलाइज़ेशन प्रारूप।                                                                             | `'json'` &#124; <br/> `'toon'`                                                                                                                                                                                                                                                                                                                                                                                                                       | `undefined` | `'toon'`                                                      | • `'json'`: डिफ़ॉल्ट, विश्वसनीय; अधिक टोकन का उपयोग करता है।<br/>• `'toon'`: कम टोकन, कम स्थिर।<br/>• अतिरिक्त मापदंड संदर्भ के रूप में मॉडल को पास किए जाते हैं (तर्क प्रयास आदि)। |

### बिल्ड कॉन्फ़िगरेशन (Build)

Intlayer आपके एप्लिकेशन के अंतर्राष्ट्रीयकरण को कैसे ऑप्टिमाइज़ और संकलित करता है, इसे नियंत्रित करने वाले मापदंड।

बिल्ड विकल्प `@intlayer/babel` और `@intlayer/swc` प्लगइन्स पर लागू होते हैं।

> डेवलपमेंट मोड में, Intlayer विकास प्रक्रिया को सरल बनाने के लिए डिक्शनरी के स्थिर आयात का उपयोग करता है।

> ऑप्टिमाइज़ेशन के दौरान, Intlayer कोड स्प्लिटिंग (chunking) को ऑप्टिमाइज़ करने के लिए डिक्शनरी कॉल को बदल देगा ताकि परिणामी बंडल केवल उन्हीं डिक्शनरी को आयात करे जो वास्तव में उपयोग की जाती हैं।

| Field                 | विवरण                                                                                                          | टाइप                             | डिफ़ॉल्ट                                                                                                                                                                            | उदाहरण                                                                                                                                                                                                                                                 | टिप्पणी                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mode`                | बिल्ड मोड को नियंत्रित करता है।                                                                                    | `'auto'` &#124; <br/> `'manual'` | `'auto'`                                                                                                                                                                          | `'manual'`                                                                                                                                                                                                                                             | • `'auto'`: एप्लिकेशन बिल्ड के दौरान बिल्ड स्वचालित रूप से शुरू होता है।<br/>• `'manual'`: केवल एक स्पष्ट बिल्ड कमांड पर निष्पादित होता है।<br/>• डिक्शनरी बिल्ड को बंद करने के लिए उपयोग किया जा सकता है (जैसे Node.js परिवेशों में चलने से बचने के लिए)।                                                                                                                                                                                                                                                                             |
| `optimize`            | नियंत्रित करता है कि बिल्ड ऑप्टिमाइज़ेशन होना चाहिए या नहीं।                                                           | `boolean`                        | `undefined`                                                                                                                                                                       | `process.env.NODE_ENV === 'production'`                                                                                                                                                                                                                | • यदि परिभाषित नहीं है, तो फ्रेमवर्क बिल्ड (Vite/Next.js) के दौरान ऑप्टिमाइज़ेशन शुरू होता है।<br/>• `true` देव मोड में भी ऑप्टिमाइज़ेशन को बाध्य करता है।<br/>• `false` इसे बंद कर देता है।<br/>• चालू होने पर, चंकिंग ऑप्टिमाइज़ेशन के लिए डिक्शनरी कॉल को बदल देता है।<br/>• `@intlayer/babel` और `@intlayer/swc` प्लगइन्स की आवश्यकता होती है।                                                                                                                                                                                           |
| `minify`              | इंगित करता है कि बंडल के आकार को कम करने के लिए डिक्शनरी को मिनिअफ़ाइ किया जाना चाहिए या नहीं।                          | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • बंडल को मिनिअफ़ाइ किया जाना चाहिए या नहीं।<br/>• डिफ़ॉल्ट: प्रोडक्शन में `true`।<br/>• `optimize` अक्षम होने पर यह विकल्प अनदेखा किया जाएगा।<br/>• `editor.enabled` सत्य होने पर यह विकल्प अनदेखा किया जाएगा।                                                                                                                                                                                                                                                                                                       |
| `purge`               | इंगित करता है कि डिक्शनरी में अप्रयुक्त कीज़ (unused keys) को हटाया जाना चाहिए या नहीं।                                  | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | • बंडल को छोटा (pruned) किया जाना चाहिए या नहीं।<br/>• डिफ़ॉल्ट: प्रोडक्शन में `true`।<br/>• `optimize` अक्षम होने पर यह विकल्प अनदेखा किया जाएगा।                                                                                                                                                                                                                                                                                                                                                               |
| `cache`               | रन के बीच build cache को डिस्क पर (`.intlayer/cache`) रखता है।                                                    | `boolean`                        | `true`                                                                                                                                                                            | `false`                                                                                                                                                                                                                                                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `checkTypes`          | इंगित करता है कि बिल्ड को TypeScript टाइप्स की जाँच करनी चाहिए और त्रुटियों को लॉग करना चाहिए या नहीं।                  | `boolean`                        | `false`                                                                                                                                                                           |                                                                                                                                                                                                                                                        | बिल्ड प्रक्रिया को धीमा कर सकता है।                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `chunkGrouping`       | क्या प्रति-लोकेल डिक्शनरी चंक्स को उस कोड-स्प्लिट सीमा के अनुसार समूहित किया जाए जो उनका उपयोग करती है।                    | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • समूहीकरण के बिना, कई घटकों से बना पेज प्रत्येक डिक्शनरी के लिए एक अनुरोध भेजता है।<br/>• कई सीमाओं से पहुँची जाने वाली डिक्शनरियाँ साझा चंक में चली जाती हैं, इसलिए कोई पेज दूसरे पेज की सामग्री नहीं भेजता।<br/>• केवल `importMode: 'dynamic'` का उपयोग करने वाली डिक्शनरियों पर लागू होता है।<br/>• केवल क्लाइंट बिल्ड पर, और केवल बंडलिंग के समय लागू होता है (dev में नहीं)।                                                                                                                                                                      |
| `dictionariesPreload` | क्या डिक्शनरी को उस चंक के साथ लोड किया जाए जो उसका उपयोग करता है, बजाय उस चंक के रेंडर होने के बाद प्राप्त करने के।          | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        | • उत्पन्न एंट्री पॉइंट शीर्ष स्तर पर ब्राउज़िंग लोकेल की प्रतीक्षा करता है, इसलिए आलसी रूप से लोड होने वाला रूट तब तक लोड नहीं माना जाता जब तक उसकी सामग्री उपलब्ध न हो।<br/>• पठन सस्पेंड होने के बजाय समकालिक रूप से रेंडर होते हैं, इसलिए नेविगेशन में अब लोडिंग स्थिति नहीं झलकती।<br/>• केवल हल की गई लोकेल की प्रतीक्षा की जाती है, इसलिए पेज केवल वही भाषा डाउनलोड करता है जो वह दिखाता है।<br/>• केवल क्लाइंट बिल्ड में `importMode: 'dynamic'` का उपयोग करने वाली डिक्शनरियों पर लागू होता है।<br/>• टॉप-लेवल await समर्थित बंडलर आवश्यक है (Vite, esbuild)। |
| `traversePattern`     | उन फ़ाइलों को परिभाषित करने वाले पैटर्न जिन्हें ऑप्टिमाइज़ेशन के दौरान स्कैन किया जाना चाहिए।                                 | `string[]`                       | `['**/*.{tsx,ts,js,mjs,cjs,jsx,vue,svelte,svte}', '!**/node_modules/**', '!**/dist/**', '!**/.intlayer/**', '!**/*.config.*', '!**/*.test.*', '!**/*.spec.*', '!**/*.stories.*']` | `['src/**/*.{ts,tsx}', '../ui-library/**/*.{ts,tsx}', '!**/node_modules/**']`                                                                                                                                                                          | • बिल्ड प्रदर्शन बढ़ाने के लिए ऑप्टिमाइज़ेशन को प्रासंगिक फ़ाइलों तक सीमित करें।<br/>• यदि `optimize` बंद होता, तो अनदेखा कर दिया जाता।<br/>• ग्लोब पैटर्न का उपयोग करता है।                                                                                                                                                                                                                                                                                                                                              |
| `watch`               | इंगित करता है कि डिक्शनरी के पुनर्जन्म के लिए कंटेंट घोषणा फ़ाइलों में परिवर्तनों को Intlayer द्वारा ट्रैक किया जाना चाहिए या नहीं। | `boolean`                        | `true`                                                                                                                                                                            |                                                                                                                                                                                                                                                        |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `formatCommand`       | Intlayer द्वारा स्थानीय रूप से कंटेंट फ़ाइलें लिखने समय उन्हें फ़ॉर्मेट करने का कमांड।                                            | `string`                         | `undefined`                                                                                                                                                                       | `'npx oxfmt "{{file}}"'` (oxfmt), `'vp fmt "{{file}}"'` (Vite+), `'npx prettier --write "{{file}}" --log-level silent'` (Prettier), `'npx biome format "{{file}}" --write --log-level none'` (Biome), `'npx eslint --fix "{{file}}" --quiet'` (ESLint) | • `{{file}}` को फ़ाइल पाथ से बदल दिया जाएगा।<br/>• यदि परिभाषित नहीं है, तो Intlayer स्वचालित रूप से निर्धारित करता है (prettier, biome, eslint का परीक्षण करता है)।                                                                                                                                                                                                                                                                                                                                            |

### कंपाइलर कॉन्फ़िगरेशन (Compiler)

Intlayer कंपाइलर को नियंत्रित करने वाली सेटिंग्स, जो आपके घटकों से सीधे डिक्शनरी निकालती है।
Extracted content कहाँ लिखा जाता है, यह [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) (`code` और `content`) से सेट होता है, और dictionary key उनके `key` field से।

| Field                   | विवरण                                                                                                                                     | टाइप                                  | डिफ़ॉल्ट      | उदाहरण                    | टिप्पणी                                                                                                                                                                            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ----------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `enabled`               | इंगित करता है कि डिक्शनरी निकालने के लिए कंपाइलर सक्षम होना चाहिए या नहीं।                                                                        | `boolean` &#124; <br/> `'build-only'` | `false`     | `'build-only'`            | `'build-only'` तेज़ बिल्ड के लिए विकास के दौरान कंपाइलर को छोड़ देता है; केवल बिल्ड कमांड के दौरान निष्पादित होता है।                                                                            |
| `saveComponents`        | घटकों को उनके रूपांतरण के बाद सहेजना है या नहीं।                                                                                                  | `boolean`                             | `false`     |                           | • यदि `true`, मूल फ़ाइलों को उनके रूपांतरित संस्करणों के साथ अधिलेखित (overwrite) कर देता है।<br/>• कंपाइलर को एक बार चलाने के बाद हटाया जा सकता है।                                               |
| `extractAttributes`     | हर एलिमेंट पर निकाले जाने वाले एट्रिब्यूट्स, `title`, `description`, `placeholder`, `alt`, `aria-label` और `label` के अतिरिक्त।                      | `string[]`                            | `undefined` | `['subtitle', 'tooltip']` | • React, Vue और Svelte घटकों पर लागू होता है।                                                                                                                                        |
| `extractComponentProps` | घटकों के गद्य जैसे (prose-like) स्ट्रिंग props को भी निकालता है (`<SettingsRow hint="Shown in the sidebar" />`)।                                   | `boolean`                             | `false`     | `true`                    | • केवल कैपिटलाइज़्ड एलिमेंट्स पर, दो या अधिक शब्दों वाले मानों के लिए।<br/>• पहचानकर्ता (identifier) और स्टाइल props कभी नहीं निकाले जाते: `className`, `variant`, `href`, `*Id`, `data-*`, `on*`… |
| `cache`                 | यदि पिछले बिल्ड के बाद से किसी घटक का सोर्स कोड, कंपाइलर कॉन्फ़िगरेशन और उसका कंटेंट डिक्लेरेशन नहीं बदला है, तो उससे निकाली गई सामग्री का पुनः उपयोग करता है। | `boolean`                             | `true`      | `false`                   | • परिणाम `.intlayer/cache/compiler` में संग्रहीत होते हैं।<br/>• किसी घटक या उसकी कंटेंट फ़ाइल को संपादित करने पर केवल उसी घटक की सामग्री फिर से निकाली जाती है।                                   |

### कस्टम स्कीमा (Custom Schemas)

| फ़ील्ड      | विवरण                                                                                                                                            | टाइप                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------- |
| `schemas` | नामित Zod schemas। हर locale के कंटेंट को validate करने के लिए इसे डिक्शनरी के `schema` फ़ील्ड से जोड़ें, या table बनाने के लिए इसे `database.tables` में सूचीबद्ध करें। | `Record<string, ZodSchema>` |

वही schema डिक्शनरी को validate करता है और Intlayer Database table के फ़ील्ड भी परिभाषित करता है, इसलिए कंटेंट और रिकॉर्ड एक ही स्रोत साझा करते हैं। [schemas से डिक्शनरी validate करना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/schema.md) और [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md) देखें।

### Database कॉन्फ़िगरेशन (Database Configuration)

`database` schemas को [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md) की tables में बदलता है: बहुभाषी रिकॉर्ड जो Studio में प्रबंधित होते हैं और `@intlayer/db` से पढ़े और लिखे जाते हैं। `database.tables` की हर key `schemas` के किसी schema का नाम है। tables बनाने या अपडेट करने के लिए `npx intlayer config push` चलाएँ।

```ts
schemas: {
  product: z.object({ name: z.string(), price: z.number() }),
},
database: {
  tables: {
    product: { indexes: [["price"]], autoFill: true, publicRead: true },
  },
},
```

| Field           | विवरण                                                                                      | टाइप                                  | डिफ़ॉल्ट              | टिप्पणी                                                                        |
| --------------- | ------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------- | ----------------------------------------------------------------------------- |
| `tables`        | बनाई जाने वाली tables, `schemas` में उनके schema के नाम से key की गई।                            | `Record<string, DatabaseTableConfig>` | `undefined`         | नीचे table विकल्प देखें।                                                           |
| `auth`          | end-user tokens का issuer (`{ jwt: { jwksURL, issuer, audience } }`), `owner` rules के लिए। | `DatabaseAuthConfig`                  | `undefined`         | authentication provider बदलते समय array में कई issuers।                          |
| `migrationsDir` | migration फ़ाइलों की डायरेक्टरी, प्रोजेक्ट रूट के सापेक्ष।                                            | `string`                              | `'./db/migrations'` |                                                                               |
| `functions`     | वह मॉड्यूल जो `query` और `mutation` फ़ंक्शन export करता है, प्रोजेक्ट रूट के सापेक्ष।                   | `string`                              | `undefined`         | `@intlayer/db` के `functions.<name>()` से कॉल किए जाते हैं, सर्वर और ब्राउज़र दोनों में। |

Table विकल्प (`database.tables.<name>`):

| Field        | विवरण                                                                               | टाइप                                                           | डिफ़ॉल्ट      |
| ------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------- |
| `indexes`    | table के indexes।                                                                    | `(string[] &#124; { fields: string[] })[]`                     | `undefined` |
| `autoFill`   | हर write के बाद बहुभाषी फ़ील्ड का AI से अनुवाद करता है।                                    | `boolean` &#124; <br/> `{ locales?, mode?, overwriteManual? }` | `false`     |
| `publicRead` | ब्राउज़र को public token से table पढ़ने देता है। object रूप रिकॉर्ड और फ़ील्ड को सीमित करता है। | `boolean` &#124; <br/> `{ where?, fields? }`                   | `false`     |
| `owner`      | end users को अपने रिकॉर्ड पढ़ने और लिखने देता है (`{ field, allow, writableFields? }`)।    | `DatabaseOwnerConfig`                                          | `undefined` |
| `relations`  | नामित relations जिन्हें `include` लोड कर सकता है।                                       | `Record<string, { table?, field }>`                            | `undefined` |
| `variants`   | रिकॉर्ड variants (A/B tests, campaigns, प्रति-tenant overrides)।                      | `boolean` &#124; <br/> `{ names?, objects? }`                  | `false`     |
| `tags`       | Studio में table को समूहित करने वाले tags।                                               | `string[]`                                                     | `undefined` |

### Feature Flags कॉन्फ़िगरेशन (Feature Flags Configuration)

`flags` प्रोजेक्ट के [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md) को key के अनुसार घोषित करता है। इन्हें `useFlag` (`react-intlayer/flags`, …) या `getFlag` (`intlayer/flags`) से पढ़ें, और Live Content चालू होने पर Studio से बिना rebuild के बदलें। वर्तमान मान `.intlayer/flag/flags.json` में रहते हैं।

```ts
flags: {
  "new-checkout": { type: "boolean", default: false },
  "pricing-layout": { type: "string", values: ["grid", "list"] },
},
```

| Field         | विवरण                                              | टाइप                          | डिफ़ॉल्ट                       |
| ------------- | -------------------------------------------------- | ----------------------------- | ---------------------------- |
| `type`        | मान का प्रकार।                                      | `'boolean'` &#124; `'string'` |                              |
| `values`      | string flag के अनुमत मान।                            | `string[]`                    | `type: 'string'` के लिए आवश्यक |
| `default`     | वह मान जो तब दिया जाता है जब कुछ और मान सेट नहीं करता। | `boolean` &#124; `string`     | `false`, या `values` का पहला |
| `description` | flag का उद्देश्य, Studio में दिखाया जाता है।             | `string`                      | `undefined`                  |

### Experiments कॉन्फ़िगरेशन (Experiments Configuration)

`experiments` हर विज़िटर के लिए तय करता है कि flag का कौन सा मान दिया जाए और कौन सा कंटेंट उसका अनुसरण करे: targeting, क्रमिक rollouts और [A/B tests](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)। rules क्रम से आज़माए जाते हैं; जो पहला लागू होता है वही जीतता है।

```ts
experiments: {
  "cta-copy": {
    flag: "cta-copy",
    dictionaries: ["cta"],
    rules: [
      { kind: "target", when: { countries: ["FR"] }, value: "urgent" },
      { kind: "experiment", arms: [{ value: "default" }, { value: "urgent" }] },
    ],
  },
},
```

| Field          | विवरण                                                                                                                                           | टाइप       |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `flag`         | उस flag की key (`flags.<key>`) जिसे प्रयोग सेट करता है।                                                                                             | `string`   |
| `dictionaries` | वे डिक्शनरी जिनका variant flag का अनुसरण करता है। string flag अपने मान के नाम वाला variant देता है, boolean flag `true` होने पर flag के नाम वाला variant। | `string[]` |
| `database`     | वे database tables जिनका रिकॉर्ड variant flag का अनुसरण करता है।                                                                                    | `string[]` |
| `rules`        | प्रति-विज़िटर rules: `target` (एक audience), `rollout` (विज़िटरों का स्थिर हिस्सा) या `experiment` (analytics में तुलना की जाने वाली arms)।               | `Rule[]`   |
| `description`  | प्रयोग का उद्देश्य।                                                                                                                                 | `string`   |

audience (`when`) `locales`, `countries`, `urlPatterns` (`/blog/*`) और `devices` से मेल खा सकती है। `experiment` rule `arms` (`{ value, weight? }`, पहला control है) और 0 से 100 तक का `allocation` लेता है।

### प्लगइन्स (Plugins)

| Field     | विवरण                                                                                    | टाइप               |
| --------- | ---------------------------------------------------------------------------------------- | ------------------ |
| `plugins` | ऐसे प्लगइन्स जो Intlayer build के आसपास किसी अन्य स्रोत से डिक्शनरी लाते हैं, या उन्हें कहीं और लिखते हैं। | `IntlayerPlugin[]` |

प्लगइन Intlayer को किसी बाहरी सिस्टम से जोड़ता है, जैसे अनुवाद प्लेटफ़ॉर्म। किसी लाइब्रेरी की संदेश फ़ाइलें (JSON, PO, Lingui catalogs…) पढ़ने या लिखने के लिए इसके बजाय [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें: प्रोजेक्ट के लिए `content: { format: "next-intl" }` ही काफ़ी है। [`syncJSON`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) और [`syncPO`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) प्लगइन्स अब भी काम करते हैं और अपना v9 व्यवहार बनाए रखते हैं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="intlayer.config.ts फ़ाइल कहाँ स्थित होनी चाहिए?">

आपके प्रोजेक्ट रूट में, `package.json` के बगल में। Intlayer `intlayer.config.ts`, `intlayer.config.js`, `intlayer.config.mjs`, या `intlayer.config.cjs` के लिए कार्यशील निर्देशिका और मूल निर्देशिकाओं को स्कैन करता है। आप CLI कमांड में `--config` ध्वज के माध्यम से एक कस्टम पथ भी निर्दिष्ट कर सकते हैं।

</Question>
<Question title="क्या मोनोरेपो के कई ऐप्स एक ही कॉन्फ़िगरेशन साझा कर सकते हैं?">

हाँ। साझा सेटिंग्स (locales, AI प्रोवाइडर…) को एक फ़ाइल में रखें, फिर हर ऐप के `preset` फ़ील्ड को उस फ़ाइल की ओर इंगित करें: `preset: "../../packages/i18n/intlayer.config.ts"`। हर ऐप केवल वही घोषित करता है जो अलग है, और उसके मान प्राथमिकता लेते हैं।

</Question>
<Question title="i18n मेरे बंडल आकार को कितना बढ़ाता है?">

नेमस्पेस-आधारित सेटअपों की तुलना में बहुत कम, क्योंकि एक पृष्ठ कभी भी उस कैटलॉग को डाउनलोड नहीं करता है जिसे वह रेंडर नहीं करता है। सर्वर पर रेंडर किया गया मार्कअप सर्वर पर ही अपनी सामग्री को हल करता है, और बिल्ड-टाइम कंपाइलर `useIntlayer` कॉल को घटक द्वारा उपयोग की जाने वाली सटीक शब्दकोश प्रविष्टियों से बदल देता है, इसलिए अप्रयुक्त कुंजियों और भाषाओं को हटा दिया जाता है। [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) शेष को प्रति लोकेल विभाजित करते हैं। पारंपरिक विकल्पों की तुलना में, Intlayer बंडल और पृष्ठ आकार को 50% तक कम करता है। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना i18next, next-intl या react-i18next से माइग्रेट कर सकता हूँ?">

हाँ, और इसके दो रास्ते हैं। आप [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) या [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md) के साथ सामग्री को धीरे-धीरे स्थानांतरित कर सकते हैं। या आप अपने वर्तमान API को पूरी तरह से बनाए रख सकते हैं: [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` और `Lingui` के समान API प्रदान करते हैं, लेकिन Intlayer शब्दकोशों द्वारा संचालित होते हैं, जिससे केवल आयात बदलते हैं और घटक कोड समान रहता है।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)
- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) उन्हें वहीं पढ़ता है जहाँ वे हैं: `/messages/{locale}.json` के लिए `content: { format: "next-intl" }`, और `i18next`, `react-intl`, `vue-i18n` या `lingui` catalogs (JSON और PO) के लिए भी यही। फ़ाइलें स्रोत बनी रहती हैं: compiler द्वारा extract किया गया कंटेंट और `fill` के AI अनुवाद उनमें वापस लिखे जाते हैं। [प्रति-locale फ़ाइलें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) आपको `.content` फ़ाइलों को भाषा के अनुसार बाँटने भी देती हैं।

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी source files को पढ़ता है, user facing strings को निकालता है और प्रत्येक के बगल में एक `.content` file लिखता है, इसलिए आप strings को एक catalog में एक-एक करके कॉपी करने के बजाय एक diff की समीक्षा करते हैं। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

पूरी तरह से स्वचालित वर्कफ़्लो के लिए, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) JSX, TSX, Vue और Svelte कोड पर निर्माण समय के दौरान भी यही करता है, प्रत्येक परिवर्तन पर शब्दकोश उत्पन्न करता है जिससे कुंजियों को मैन्युअल रूप से बनाए रखने की आवश्यकता समाप्त हो जाती है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: `useIntlayer` कुंजी से उसे घोषित करने वाली सामग्री फ़ाइल पर जाएं, घटकों से सामग्री निकालें, और कमांड पैलेट या Intlayer टैब से build, fill, test, push और pull चलाएं।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP का समर्थन करने वाले किसी भी संपादक में समान सुविधा, परिभाषा पर जाएं, अनुवादित मान का पूर्वावलोकन देखें, और कुंजी पूर्णता प्राप्त करें। `i18next`, `react-i18next`, `next-intl` और `use-intl` कॉल का भी समर्थन करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए Intlayer दस्तावेज़ और CLI प्रदान करता है।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: केंद्रित कौशल जैसे `intlayer-config`, `intlayer-cli` और `intlayer-content`।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` नियम हार्डकोडेड स्ट्रिंग्स को चिह्नित करता है।

</Question>
<Question title="अपने ऐप में एक नई भाषा कैसे जोड़ें?">

`internationalization.locales` सरणी में लोकेल कोड जोड़ें, फिर मौजूदा सामग्री का स्वचालित रूप से अनुवाद करने के लिए `npx intlayer fill` चलाएं। कंपाइलर अगले बिल्ड में नई भाषा को शामिल करेगा।

</Question>
<Question title="अपने URL से लोकेल उपसर्ग कैसे हटाएं?">

`routing.mode` सेट करें। मान `"no-prefix"` सभी भाषाओं के लिए उपसर्ग हटाता है, कुकी, हेडर या डोमेन के माध्यम से लोकेल निर्धारित करता है। मान `"prefix-no-default"` (डिफ़ॉल्ट) केवल मुख्य भाषा के लिए उपसर्ग छुपाता है।

</Question>
<Question title="क्या मैं प्रत्येक भाषा को उसके अपने डोमेन से सेवा दे सकता हूँ?">

हाँ। `routing.domains` विकल्प प्रत्येक लोकेल को एक होस्टनाम पर मैप करता है, उदाहरण के लिए `{ hi: 'example.in', en: 'example.com' }`। डोमेन-आधारित पहचान पाथ उपसर्गों से पहले होती है, और `getMultilingualUrls` `hreflang` के लिए पूर्ण URL उत्पन्न करता है।

</Question>
<Question title="उपयोगकर्ता की भाषा का पता कैसे लगाया जाता है?">

`routing.storage` के माध्यम से, जो प्राथमिकता के क्रम में स्रोतों को सूचीबद्ध करता है: आमतौर पर पहले URL, फिर कुकी, फिर `Accept-Language` हेडर, और न मिलने पर डिफ़ॉल्ट भाषा पर लौटता है।

</Question>
<Question title="routing.enableProxy क्या करता है?">

लोकेल रूटिंग प्रॉक्सी को नियंत्रित करता है, मिडलवेयर जो उपसर्गों और रीडायरेक्ट को संभालता है। डिफ़ॉल्ट रूप से प्रॉक्सी देव और उत्पादन मोड में सक्रिय रहता है। यदि आप मैन्युअल रूप से रूटिंग संभालते हैं तो इसे `false` पर सेट करें।

</Question>
<Question title="importMode static, dynamic और fetch में क्या अंतर है?">

डिफ़ॉल्ट `"static"` डिक्शनरी को स्थैतिक रूप से import करता है ताकि वे bundle में शामिल हों और synchronously पढ़ी जाएँ। `"dynamic"` उन्हें Suspense के ज़रिए import करता है, इसलिए locale तभी डाउनलोड होती है जब कोई कंपोनेंट उसे render करे, जो बड़े कंटेंट सेट के लिए उपयुक्त है। `"fetch"` उन्हें रनटाइम पर Live Content से लाता है और विफल होने पर `"dynamic"` पर लौट आता है। [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) देखें।

- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)

</Question>
<Question title="स्वचालित अनुवाद के लिए AI प्रदाता और API कुंजी कहाँ सेट करें?">

कॉन्फ़िगरेशन फ़ाइल में या कमांड लाइन पर `--provider`, `--model` और `--api-key` के साथ। कुंजी आपकी ही रहती है: अनुवाद कॉल आपकी मशीन या आपके CI रनर से सीधे आपके चुने हुए प्रदाता तक जाती हैं, इसलिए कुछ भी किसी तीसरे पक्ष से होकर नहीं गुज़रता। [fill कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) देखें।

- [fill कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)

</Question>
<Question title="क्या कॉन्फ़िगरेशन बदलने के बाद मुझे देव सर्वर को पुनः आरंभ करने की आवश्यकता है?">

आमतौर पर नहीं। Intlayer का वॉचर `intlayer.config.ts` फ़ाइल की निगरानी करता है: सहेजते ही, यह कॉन्फ़िगरेशन को पुनः लोड करता है और पृष्ठभूमि में शब्दकोशों को अपडेट करता है।

</Question>

</FAQ>
