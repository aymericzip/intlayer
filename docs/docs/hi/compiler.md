---
createdAt: 2025-09-09
updatedAt: 2026-12-19
priority: 8
title: Intlayer Compiler | i18n के लिए स्वचालित सामग्री निष्कर्षण
description: "Intlayer कंपाइलर से अपने कंपोनेंट से कंटेंट अपने आप निकालें, ताकि Vite, Next.js और अन्य में i18n तेज़ी से हो।"
keywords:
  - Intlayer
  - Compiler
  - Internationalization
  - i18n
  - Automation
  - Extraction
  - Speed
  - Vite
  - Next.js
  - React
  - Vue
  - Svelte
slugs:
  - doc
  - compiler
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Content rules से चुनें कि extracted content कहाँ जाए। `compiler.output`, `compiler.noMetadata` और `compiler.dictionaryKeyPrefix` बदल दिए गए। Extraction बिना output path के भी काम करता है, और next-intl, i18next, vue-i18n, react-intl या Lingui की message फ़ाइलों में भी"
  - version: 10.0.0
    date: 2026-12-19
    changes: 'Angular टेम्पलेट और Vue के Pug टेम्पलेट का एक्सट्रैक्शन, `translate="no"` को छोड़ना, Flow फ़ाइलों की पार्सिंग, `intlayer extract --check` जोड़ा गया'
  - version: 9.11.0
    date: 2026-12-09
    changes: "`intlayer init --interactive` से कंपाइलर सेटअप का संकेत ठीक किया गया"
  - version: 9.9.7
    date: 2026-12-02
    changes: "डिफ़ॉल्ट रूप से `description` एक्सट्रैक्ट करें, `extractAttributes`, `extractComponentProps` और `cache` जोड़ें, लोकेल बदलने के बाद मॉड्यूल-स्तर की स्ट्रिंग्स का दस्तावेज़ीकरण करें"
  - version: 9.7.4
    date: 2026-11-12
    changes: "Extract single capitalized words, add intlayer-ignore comment directives"
  - version: 8.2.0
    date: 2026-03-09
    changes: "Update compiler options, add FilePathPattern support"
  - version: 8.1.7
    date: 2026-02-25
    changes: "कंपाइलर विकल्पों को अपडेट करें"
  - version: 7.3.1
    date: 2025-11-27
    changes: "Release Compiler"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Intlayer Compiler: i18n के लिए स्वचालित सामग्री निष्कर्षण

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer Compiler क्या है?

**Intlayer Compiler** एक शक्तिशाली उपकरण है जिसे आपके एप्लिकेशन में अंतरराष्ट्रीयकरण (i18n) की प्रक्रिया को स्वचालित करने के लिए डिज़ाइन किया गया है। यह आपके स्रोत कोड (JSX, TSX, Vue, Svelte) में सामग्री घोषणाओं को स्कैन करता है, उन्हें निकालता है, और आवश्यक शब्दकोश फ़ाइलों को स्वचालित रूप से उत्पन्न करता है। यह आपको अपनी सामग्री को आपके कंपोनेंट्स के साथ सह-स्थित रखने की अनुमति देता है जबकि Intlayer आपके शब्दकोशों के प्रबंधन और समन्वय को संभालता है।

## Intlayer Compiler का उपयोग क्यों करें?

- **स्वचालन**: शब्दकोशों में सामग्री की मैनुअल कॉपी-पेस्टिंग को समाप्त करता है।

- **Speed**: अनुकूलित कंटेंट निष्कर्षण आपकी बिल्ड प्रक्रिया को तेज़ रखता है।

- **Developer Experience**: Content declarations को उसी जगह रखें जहां उनका उपयोग किया जाता है, जिससे maintainability में सुधार होता है।

- **स्वचालन**: सामग्री को शब्दकोशों में मैन्युअल कॉपी-पेस्ट करने की आवश्यकता समाप्त करता है।
- **गति**: अनुकूलित सामग्री निष्कर्षण सुनिश्चित करता है कि आपका बिल्ड प्रक्रिया तेज़ बनी रहे।
- **डेवलपर अनुभव**: सामग्री घोषणाओं को वहीं रखें जहां उनका उपयोग होता है, जिससे रखरखाव में सुधार होता है।
- **लाइव अपडेट्स**: विकास के दौरान त्वरित प्रतिक्रिया के लिए Hot Module Replacement (HMR) का समर्थन करता है।

गहरे तुलना के लिए [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) ब्लॉग पोस्ट देखें।

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

## Intlayer Compiler का उपयोग क्यों न करें?

हालांकि कंपाइलर एक उत्कृष्ट "बस काम करता है" अनुभव प्रदान करता है, यह कुछ समझौते भी पेश करता है जिनके बारे में आपको पता होना चाहिए:

- **हेयूरिस्टिक अस्पष्टता**: कंपाइलर को यह अनुमान लगाना होगा कि उपयोगकर्ता-सामना करने वाली सामग्री बनाम एप्लिकेशन लॉजिक क्या है (उदाहरण के लिए, `className="active"`, स्थिति कोड, उत्पाद ID)। जटिल कोडबेस में, यह गलत सकारात्मक या छूटी हुई स्ट्रिंग्स का कारण बन सकता है जिन्हें मैन्युअल एनोटेशन और अपवादों की आवश्यकता होती है।
- **केवल स्थैतिक निष्कर्षण**: कंपाइलर-आधारित निष्कर्षण स्थैतिक विश्लेषण पर निर्भर करता है। स्ट्रिंग्स जो केवल रनटाइम पर मौजूद होती हैं (API त्रुटि कोड, CMS फ़ील्ड, आदि) को कंपाइलर द्वारा अकेले खोजा या अनुवादित नहीं किया जा सकता है, इसलिए आपको अभी भी एक पूरक रनटाइम i18n रणनीति की आवश्यकता है।

- **Static-only extraction**: Compiler-based extraction static analysis पर निर्भर करती है। Strings जो केवल runtime पर exist करती हैं (API error codes, CMS fields, आदि) को compiler अकेले discover या translate नहीं कर सकता है, इसलिए आपको अभी भी एक complementary runtime i18n strategy की आवश्यकता है।

गहरी वास्तुकला तुलना के लिए, [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) ब्लॉग पोस्ट देखें।

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

वैकल्पिक रूप से, अपनी सामग्री पर पूर्ण नियंत्रण रखते हुए अपनी i18n प्रक्रिया को स्वचालित करने के लिए, Intlayer एक स्वचालित निष्कर्षण कमांड `intlayer extract` (देखें [CLI दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)) या Intlayer VS Code एक्सटेंशन का `Intlayer: extract content to Dictionary` कमांड (देखें [VS Code एक्सटेंशन दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)) भी प्रदान करता है।

- [CLI दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)
- [VS Code एक्सटेंशन दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

## उपयोग

> Compiler जोड़ने का सबसे तेज़ तरीका `npx intlayer init --interactive` है: जब यह पूछे कि आप content कैसे declare करते हैं, तो एक layout चुनें और यह मेल खाता content rule लिख देगा। [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें। Next.js और Vite में, `compiler.enabled` सेट होते ही compiler सक्रिय हो जाता है। किसी rule के बिना, extracted content हर component के बगल में `./{{fileName}}.content.ts` में जाता है।

<Tabs>
 <Tab value='vite'>

### Vite

Vite-आधारित एप्लिकेशन (React, Vue, Svelte, आदि) के लिए, कंपाइलर का उपयोग करने का सबसे आसान तरीका `vite-intlayer` प्लगइन के माध्यम से है।

#### स्थापना

```bash
npm install vite-intlayer
```

#### कॉन्फ़िगरेशन

`intlayer()` plugin में compiler पहले से शामिल है। `intlayer.config.ts` में `compiler.enabled` सेट होते ही यह सक्रिय हो जाता है (नीचे [कस्टम config](#कस्टम-कॉन्फ़िगरेशन) देखें):

```ts fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [intlayer()],
});
```

> स्टैंडअलोन `intlayerCompiler()` प्लगइन अभी भी advanced setups के लिए exported है। इसे `intlayer()` के साथ register करना सुरक्षित है, compiler खुद को deduplicate करता है और केवल एक बार चलता है।

See complete tutorial: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)

#### फ्रेमवर्क समर्थन

Vite प्लगइन स्वचालित रूप से विभिन्न फ़ाइल प्रकारों का पता लगाता है और उन्हें संभालता है:

- **React / JSX / TSX**: मूल रूप से संभाला जाता है।

- **Vue**: `@intlayer/vue-compiler` द्वारा संभाला जाता है, जो `vue-intlayer` में शामिल है।

- **Svelte**: `@intlayer/svelte-compiler` द्वारा संभाला जाता है, जो `svelte-intlayer` में शामिल है।

- **Pug के साथ Vue** (`<template lang="pug">`): इसे कंपाइल करने के लिए आपके प्रोजेक्ट में पहले से इंस्टॉल `pug` पैकेज के ज़रिए पढ़ा जाता है।

किसी अतिरिक्त पैकेज की आवश्यकता नहीं है: Vue और Svelte के एक्सट्रैक्टर `vue-intlayer` और `svelte-intlayer` में शामिल हैं, जो आपके प्रोजेक्ट में पहले से इंस्टॉल हैं।

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js पर कंपाइलर एक बंडलर लोडर, `next-intlayer/extractor-loader` के रूप में चलता है। `withIntlayer` इसे आपके लिए Turbopack और webpack **दोनों** पर पंजीकृत करता है, कोई `babel.config.js` लिखने की आवश्यकता नहीं है।

#### स्थापना

```bash
npm install @intlayer/babel
```

#### कॉन्फ़िगरेशन

कॉन्फ़िगर करने के लिए कुछ नहीं है। जब तक आपका `next.config.ts` `withIntlayer` से होकर गुजरता है, लोडर को पंजीकृत करने के लिए `@intlayer/babel` इंस्टॉल करना ही पर्याप्त है:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

लोडर `next-swc-loader` से पहले `.tsx` और `.jsx` फ़ाइलों पर चलता है, इसलिए यह आपके मूल JSX को पढ़ता है। आपके घटकों में घोषित सामग्री को `.content` फ़ाइलों में निकाला जाता है और फ़ाइल कंपाइल होने पर `.intlayer` में बनाया जाता है।

</Tab>

 <Tab value="Babel">

### Babel

Next.js या अन्य Webpack-आधारित एप्लिकेशन जो Babel का उपयोग करते हैं, उनके लिए आप `@intlayer/babel` प्लगइन का उपयोग करके कंपाइलर को कॉन्फ़िगर कर सकते हैं।

#### स्थापना

```bash
npm install @intlayer/babel
```

#### कॉन्फ़िगरेशन

अपना `babel.config.js` (या `babel.config.json`) अपडेट करें ताकि extraction प्लगइन शामिल हो सके। हम एक हेल्पर `getExtractPluginOptions` प्रदान करते हैं जो आपके Intlayer कॉन्फ़िगरेशन को स्वचालित रूप से लोड करता है।

```js fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  presets: ["next/babel"],
  plugins: [
    // Extract content from components into dictionaries
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],
    // Optimize imports by replacing useIntlayer with direct dictionary imports
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

यह कॉन्फ़िगरेशन सुनिश्चित करता है कि आपके कंपोनेंट्स में घोषित सामग्री स्वचालित रूप से निकाली जाए और आपके बिल्ड प्रक्रिया के दौरान शब्दकोश बनाने के लिए उपयोग की जाए।

 </Tab>
</Tabs>

### कस्टम कॉन्फ़िगरेशन

Compiler के व्यवहार को कस्टमाइज़ करने के लिए, अपने प्रोजेक्ट के root में `intlayer.config.ts` फ़ाइल अपडेट करें। हर component का content कहाँ जाता है, उसकी dictionary key और target format [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) से सेट होते हैं। किसी component पर लागू rule देखने के लिए `npx intlayer config explain <component>` चलाएँ।

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  /**
   * Extracted content कहाँ लिखा जाता है: सबसे सटीक `code` glob जीतता है।
   * किसी rule के बिना: हर component के बगल में `./{{fileName}}.content.ts`।
   */
  content: [
    {
      code: "src/**/*.tsx",
      content: ({ fileName }) => `./${fileName}.content.ts`,
    },
    {
      // Pages next-intl message फ़ाइलों में जाते हैं, हर component के लिए एक key
      code: "src/app/**/*.tsx",
      format: "next-intl",
    },
  ],

  compiler: {
    /**
     * इंगित करता है कि क्या कंपाइलर सक्षम होना चाहिए।
     * विकास के दौरान कंपाइलर को छोड़ने और स्टार्टअप समय को तेज करने के लिए 'build-only' पर सेट करें।
     */
    enabled: true,

    /**
     * इंगित करता है कि क्या घटकों को रूपांतरित होने के बाद सहेजा जाना चाहिए।
     * इस तरह, कंपाइलर को ऐप को रूपांतरित करने के लिए केवल एक बार चलाया जा सकता है, और फिर इसे हटाया जा सकता है।
     */
    saveComponents: false,

    /**
     * हर एलिमेंट पर एक्सट्रैक्ट किए जाने वाले एट्रिब्यूट्स, बिल्ट-इन
     * `title`, `description`, `placeholder`, `alt`, `aria-label` और `label` के अतिरिक्त।
     */
    extractAttributes: ["subtitle", "tooltip"],

    /**
     * घटकों (components) के गद्य जैसे (prose-like) स्ट्रिंग props को भी एक्सट्रैक्ट करें
     * (`<SettingsRow hint="Shown in the sidebar" />`).
     */
    extractComponentProps: false,

    /**
     * बिल्ड के बीच अपरिवर्तित घटकों से निकाली गई सामग्री का पुनः उपयोग करें।
     */
    cache: true,
  },
};

export default config;
```

### कंपाइलर कॉन्फ़िगरेशन संदर्भ

निम्नलिखित गुणों को आपकी `intlayer.config.ts` फ़ाइल के `compiler` ब्लॉक में कॉन्फ़िगर किया जा सकता है:

- **enabled**:
  - _प्रकार_: `boolean | 'build-only'`
  - _डिफ़ॉल्ट_: `true`
  - _विवरण_: इंगित करता है कि क्या कंपाइलर सक्षम होना चाहिए।

- **saveComponents**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `false`
  - _विवरण_: इंगित करता है कि क्या घटकों को रूपांतरित होने के बाद सहेजा जाना चाहिए।

- **extractAttributes**:
  - _प्रकार_: `string[]`
  - _डिफ़ॉल्ट_: `undefined`
  - _विवरण_: वे एट्रिब्यूट्स जो हर एलिमेंट पर एक्सट्रैक्ट किए जाते हैं, बिल्ट-इन `title`, `description`, `placeholder`, `alt`, `aria-label` और `label` के अतिरिक्त। React, Vue और Svelte घटकों पर लागू होता है।
  - _उदाहरण_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `false`
  - _विवरण_: घटकों के गद्य जैसे (prose-like) स्ट्रिंग props को भी एक्सट्रैक्ट करता है, जैसे `<SettingsRow hint="Shown in the sidebar" />`।
  - _नोट_: केवल कैपिटलाइज़्ड एलिमेंट्स (`SettingsRow`, `Menu.Item`) और दो या अधिक शब्दों वाले मानों पर लागू होता है। पहचानकर्ता (identifier) और स्टाइल props कभी एक्सट्रैक्ट नहीं किए जाते: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `true`
  - _विवरण_: यदि पिछले बिल्ड के बाद से किसी घटक का सोर्स कोड, कंपाइलर कॉन्फ़िगरेशन और उसका कंटेंट डिक्लेरेशन नहीं बदला है, तो उससे निकाली गई सामग्री का पुनः उपयोग करता है, ताकि दूसरा बिल्ड उन्हीं घटकों को फिर से न निकाले। परिणाम `.intlayer/cache/compiler` में संग्रहीत होते हैं।
  - _नोट_: किसी घटक को, या उस कंटेंट फ़ाइल को जिसमें उसकी सामग्री निकाली गई थी, संपादित करने पर केवल उसी घटक की सामग्री फिर से निकाली जाती है। हर बिल्ड पर सभी घटकों की सामग्री निकालने के लिए इसे `false` पर सेट करें।

### एक्सट्रैक्ट किए जाने वाले एट्रिब्यूट्स

JSX, Vue और Svelte टेम्पलेट्स में, कंपाइलर हर एलिमेंट पर इन एट्रिब्यूट्स के स्ट्रिंग मान को एक्सट्रैक्ट करता है: `title`, `description`, `placeholder`, `alt`, `aria-label` और `label`।

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes` से और एट्रिब्यूट्स जोड़ें, या `compiler.extractComponentProps` से कंपाइलर को अपने घटकों के गद्य जैसे props चुनने दें। किसी एक मान को शब्दकोश से बाहर रखने के लिए, उसे `intlayer-ignore-next-line` से चिह्नित करें (नीचे देखें)।

### मॉड्यूल स्तर पर घोषित स्ट्रिंग्स

किसी घटक के बाहर घोषित स्ट्रिंग्स (एक कॉन्स्टेंट, एक कॉन्फ़िग ऐरे) मॉड्यूल लोड होने पर पढ़ी जाती हैं। इसके बजाय कंपाइलर हर एक्सेस पर उनका शब्दकोश पढ़ता है, ताकि वे लोकेल बदलने पर अपडेट हों:

```ts fileName="src/settings/labels.ts"
export const SETTINGS = [{ id: "theme", label: "Theme" }];

// Compiled to:
const content = () => getIntlayer("labels");
export const SETTINGS = [
  {
    id: "theme",
    get label() {
      return content().theme;
    },
  },
];
```

ऑब्जेक्ट प्रॉपर्टीज़ गेटर्स (getters) बन जाती हैं, और फ़ंक्शन कॉल किए जाने पर शब्दकोश पढ़ते हैं। मॉड्यूल स्तर पर एक बार गणना किया गया मान, जैसे `const LABEL = "Theme"` या किसी ऐरे के अंदर की स्ट्रिंग, उस समय का लोकेल बनाए रखता है। बिल्ड इन स्ट्रिंग्स को एक चेतावनी में सूचीबद्ध करता है। इन्हें लोकेल के साथ बदलने के लिए, इन्हें किसी घटक, फ़ंक्शन या ऑब्जेक्ट प्रॉपर्टी में ले जाएँ।

### स्ट्रिंग्स को एक्सट्रैक्शन से बाहर रखना

कंपाइलर हर उस स्ट्रिंग को एक्सट्रैक्ट करता है जो उपयोगकर्ता को दिखने वाले टेक्स्ट जैसी लगती है, जिसमें `Save`, `Settings` या `Counter` जैसे अकेले शब्द भी शामिल हैं। यह किसी लेबल को व्यक्तिवाचक संज्ञा या ब्रांड नाम से अलग नहीं कर सकता, इसलिए उन्हें कमेंट डायरेक्टिव से चिह्नित करें:

- `intlayer-ignore-next-line`: अगली लाइन की स्ट्रिंग्स को छोड़ देता है। JSX, Vue या Svelte एलिमेंट के ऊपर रखने पर यह एलिमेंट के टेक्स्ट और एट्रिब्यूट्स को भी छोड़ देता है।
- `intlayer-ignore-line`: अपनी ही लाइन की स्ट्रिंग्स को छोड़ देता है।
- `intlayer-ignore-file`: पूरी फ़ाइल को छोड़ देता है। इसे फ़ाइल के सबसे ऊपर रखें।

```tsx fileName="src/components/Author.tsx"
export const Author = () => {
  const brand = "Intlayer"; // intlayer-ignore-line

  return (
    <div>
      {/* intlayer-ignore-next-line */}
      <p title="John Doe">John Doe</p>
      <p>Written with {brand}</p>
    </div>
  );
};
```

Vue, Svelte और Angular टेम्पलेट्स में HTML कमेंट का उपयोग करें: `<!-- intlayer-ignore-next-line -->`। Pug टेम्पलेट में `//- intlayer-ignore-next-line` का उपयोग करें।

[VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) ये कमेंट आपके लिए लिख देता है: React, Vue, Svelte और Angular फ़ाइलों में हार्डकोडेड टेक्स्ट वाली हर लाइन के अंत में `Extract · Ignore` दिखता है।

- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

`translate="no"` से चिह्नित एलिमेंट अपना टेक्स्ट और एट्रिब्यूट जैसा है वैसा ही रखता है, JSX, Vue, Svelte और Angular टेम्पलेट्स में:

```html
<span translate="no">Intlayer</span>
```

ESLint नियम `intlayer/no-raw-text` भी यही डायरेक्टिव्स पढ़ता है, इसलिए छोड़ी गई स्ट्रिंग्स रिपोर्ट नहीं होतीं।

### लापता अनुवाद भरें

Intlayer अनुवादों को भरने में आपकी सहायता के लिए एक CLI टूल प्रदान करता है। आप अपने कोड से लापता अनुवादों का परीक्षण करने और उन्हें भरने के लिए `intlayer` कमांड का उपयोग कर सकते हैं।

```bash packageManager="npm"
npx intlayer test         # परीक्षण करें कि क्या कोई अनुवाद लापता है
```

```bash packageManager="yarn"
yarn intlayer test         # परीक्षण करें कि क्या कोई अनुवाद लापता है
```

```bash packageManager="pnpm"
pnpm intlayer test         # परीक्षण करें कि क्या कोई अनुवाद लापता है
```

```bash packageManager="bun"
bun x intlayer test         # परीक्षण करें कि क्या कोई अनुवाद लापता है
```

```bash packageManager="npm"
npx intlayer fill         # लापता अनुवाद भरें
```

```bash packageManager="yarn"
yarn intlayer fill         # लापता अनुवाद भरें
```

```bash packageManager="pnpm"
pnpm intlayer fill         # लापता अनुवाद भरें
```

```bash packageManager="bun"
bun x intlayer fill         # लापता अनुवाद भरें
```

### निष्कर्षण

Intlayer आपके कोड से सामग्री निकालने के लिए एक CLI टूल प्रदान करता है। आप अपने कोड से सामग्री निकालने के लिए `intlayer extract` कमांड का उपयोग कर सकते हैं।

```bash packageManager="npm"
npx intlayer extract
```

```bash packageManager="yarn"
yarn intlayer extract
```

```bash packageManager="pnpm"
pnpm intlayer extract
```

```bash packageManager="bun"
bun x intlayer extract
```

Angular प्रोजेक्ट में `intlayer extract` हर कंपोनेंट को उसके टेम्पलेट के साथ फिर से लिखता है, चाहे टेम्पलेट इनलाइन (`template`) हो या `templateUrl` फ़ाइल में। क्लास अपना कंटेंट signal फ़ील्ड `content = useIntlayer('key')` से पढ़ती है: टेम्पलेट में `content().title`, मेथड्स में `this.content().title.value`। टेक्स्ट फ़ील्ड getter बन जाता है ताकि वह लोकेल के साथ बदले; जिस फ़ील्ड को कोड दोबारा असाइन करता है, वह उस लोकेल का टेक्स्ट रखता है जिसमें उसे बनाया गया था।

### CI में जाँच

`intlayer extract --check` सभी कंपोनेंट्स को मेमोरी में एक्सट्रैक्ट करता है और कुछ नहीं लिखता। जब कोई टेक्स्ट अपनी डिक्शनरी में नहीं है (बिल्ड के समय एक्सट्रैक्शन), या किसी कंपोनेंट में अब भी एक्सट्रैक्ट करने लायक टेक्स्ट बचा है (`compiler.saveComponents`), तो यह कोड 1 के साथ समाप्त होता है।

```bash packageManager="npm"
npx intlayer extract --check
```

```bash packageManager="yarn"
yarn intlayer extract --check
```

```bash packageManager="pnpm"
pnpm intlayer extract --check
```

```bash packageManager="bun"
bun x intlayer extract --check
```

> अधिक विवरण के लिए, [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- [CLI दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
