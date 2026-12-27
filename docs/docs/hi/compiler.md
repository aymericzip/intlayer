---
createdAt: 2025-09-09
updatedAt: 2026-12-26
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
    changes: 'Content rules से चुनें कि extracted content कहाँ जाए। `compiler.output`, `compiler.noMetadata` और `compiler.dictionaryKeyPrefix` बदल दिए गए। Extraction बिना output path के भी काम करता है, और next-intl, i18next, vue-i18n, react-intl या Lingui की message फ़ाइलों में भी। Angular टेम्पलेट और Vue के Pug टेम्पलेट का एक्सट्रैक्शन, `translate="no"` को छोड़ना, Flow फ़ाइलों की पार्सिंग, `intlayer extract --check` जोड़ा गया'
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

**Intlayer Compiler** internationalization (i18n) को स्वचालित करता है। यह आपका source code (JSX, TSX, JS, TS, Vue, Svelte, Astro, और `intlayer extract` के ज़रिए Angular templates) स्कैन करता है, content निकालता है और dictionary फ़ाइलें बनाता है। Content आपके components के साथ रहता है और Intlayer dictionaries को sync में रखता है।

![Intlayer Compiler, Home.tsx के टेक्स्ट को home.content.ts फ़ाइल में बदलता है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true)

## Intlayer Compiler का उपयोग क्यों करें?

- **स्वचालन**: सामग्री को शब्दकोशों में मैन्युअल कॉपी-पेस्ट करने की आवश्यकता समाप्त करता है।
- **गति**: अनुकूलित सामग्री निष्कर्षण सुनिश्चित करता है कि आपका बिल्ड प्रक्रिया तेज़ बनी रहे।
- **डेवलपर अनुभव**: सामग्री घोषणाओं को वहीं रखें जहां उनका उपयोग होता है, जिससे रखरखाव में सुधार होता है।
- **लाइव अपडेट्स**: Hot Module Replacement (HMR) से जुड़ता है, इसलिए development के दौरान बदला गया component दोबारा extract होता है।

गहरे तुलना के लिए [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) ब्लॉग पोस्ट देखें।

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

## Intlayer Compiler का उपयोग क्यों न करें?

Compiler बिना झंझट के काम करता है, पर इसके कुछ trade-offs हैं:

- **हेयूरिस्टिक अस्पष्टता**: Compiler को अनुमान लगाना पड़ता है कि क्या user को दिखने वाला content है और क्या application logic (`className="active"`, status codes, product IDs)। जटिल codebase में false positives या छूटे हुए strings की उम्मीद रखें, जिन्हें annotations और exceptions से ठीक किया जाता है।
- **केवल स्थैतिक निष्कर्षण**: Extraction static analysis पर निर्भर है। जो strings केवल runtime पर मौजूद होते हैं (API error codes, CMS fields आदि), उन्हें न खोजा जा सकता है न translate किया जा सकता है, इसलिए उनके लिए आपको फिर भी runtime i18n रणनीति चाहिए।

गहरी वास्तुकला तुलना के लिए, [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) ब्लॉग पोस्ट देखें।

- [Compiler vs. Declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

Content पर पूरा नियंत्रण रखते हुए i18n को स्वचालित करने के लिए आप इसके बजाय `intlayer extract` कमांड ([CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें), या Intlayer VS Code extension का `Intlayer: extract content to Dictionary` कमांड ([VS Code extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) देखें) चला सकते हैं।

- [CLI दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)
- [VS Code एक्सटेंशन दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

## उपयोग

> Compiler जोड़ने का सबसे तेज़ तरीका `npx intlayer init --interactive` है: जब यह पूछे कि आप content कैसे declare करते हैं, तो एक layout चुनें और यह मेल खाता content rule लिख देगा। [`init` command reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें। Next.js और Vite में, `compiler.enabled` सेट होते ही compiler सक्रिय हो जाता है। किसी rule के बिना, extracted content हर component के बगल में `./{{fileName}}.content.ts` में जाता है।

<Tabs>
 <Tab value='vite'>

### Vite

Vite ऐप्स (React, Vue, Svelte आदि) में compiler, `vite-intlayer` के `intlayer()` plugin का हिस्सा है। अलग से कोई plugin register नहीं करना पड़ता।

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

पूरा ट्यूटोरियल देखें: [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)

- [Translate Vite and React with Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)

#### फ्रेमवर्क समर्थन

Vite प्लगइन स्वचालित रूप से विभिन्न फ़ाइल प्रकारों का पता लगाता है और उन्हें संभालता है:

- **React / JSX / TSX**: मूल रूप से संभाला जाता है।

- **Vue**: `@intlayer/vue-compiler` द्वारा संभाला जाता है, जो `vue-intlayer` में शामिल है।

- **Svelte**: `@intlayer/svelte-compiler` द्वारा संभाला जाता है, जो `svelte-intlayer` में शामिल है।

- **Pug के साथ Vue** (`<template lang="pug">`): इसे कंपाइल करने के लिए आपके प्रोजेक्ट में पहले से इंस्टॉल `pug` पैकेज के ज़रिए पढ़ा जाता है।

किसी अतिरिक्त package की ज़रूरत नहीं: दोनों extractors आपके पहले से install किए गए framework package के साथ आते हैं।

 </Tab>
 <Tab value='nextjs'>

### Next.js

Next.js पर compiler एक bundler loader के रूप में चलता है, `next-intlayer/extractor-loader`। `withIntlayer` इसे Turbopack **और** webpack दोनों पर register करता है, इसलिए कोई `babel.config.js` लिखने की ज़रूरत नहीं।

#### स्थापना

```bash
npm install @intlayer/babel
```

#### कॉन्फ़िगरेशन

`@intlayer/babel` install करें और अपने `next.config.ts` को `withIntlayer` से wrap करें, जो loader को register कर देता है:

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({});
```

Loader `.tsx`, `.jsx` और `.js` फ़ाइलों पर चलता है (Next.js 16 से पहले के Turbopack पर केवल `.tsx` और `.jsx`), `.ts` पर नहीं। यह `next-swc-loader` से पहले चलता है, इसलिए आपका मूल JSX पढ़ता है। हर फ़ाइल के compile होने पर उसका content `.content` फ़ाइलों में extract होकर `.intlayer` में build होता है।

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

इसके बाद build के दौरान आपके components का content dictionaries में extract होता है।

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

इन्हें `intlayer.config.ts` के `compiler` block में सेट करें:

- **enabled**:
  - _प्रकार_: `boolean | 'build-only'`
  - _डिफ़ॉल्ट_: `false`
  - _विवरण_: इंगित करता है कि क्या कंपाइलर सक्षम होना चाहिए।

- **saveComponents**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `false`
  - _विवरण_: इंगित करता है कि क्या घटकों को रूपांतरित होने के बाद सहेजा जाना चाहिए।
    - अगर `true` है, तो compiler component फ़ाइल को disk पर दोबारा लिखता है। बदलाव स्थायी होता है, इसलिए बाद में आप compiler हटा सकते हैं।
    - अगर `false` है, तो यह `useIntlayer()` कॉल केवल build output में, memory में, inject करता है। आपकी source फ़ाइलें जस की तस रहती हैं।

- **extractAttributes**:
  - _प्रकार_: `string[]`
  - _डिफ़ॉल्ट_: `undefined`
  - _विवरण_: हर element पर extract होने वाले attributes, built-in `title`, `description`, `placeholder`, `alt`, `aria-label` और `label` के अलावा। React, Vue, Svelte और Angular components पर लागू।
  - _उदाहरण_: `extractAttributes: ['subtitle', 'tooltip']`

- **extractComponentProps**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `false`
  - _विवरण_: घटकों के गद्य जैसे (prose-like) स्ट्रिंग props को भी एक्सट्रैक्ट करता है, जैसे `<SettingsRow hint="Shown in the sidebar" />`।
  - _नोट_: केवल कैपिटलाइज़्ड एलिमेंट्स (`SettingsRow`, `Menu.Item`) और दो या अधिक शब्दों वाले मानों पर लागू होता है। पहचानकर्ता (identifier) और स्टाइल props कभी एक्सट्रैक्ट नहीं किए जाते: `className`, `variant`, `href`, `type`, `size`, `*Id`, `data-*`, `on*`…

- **cache**:
  - _प्रकार_: `boolean`
  - _डिफ़ॉल्ट_: `true`
  - _विवरण_: अगर पिछले build के बाद component का source, compiler configuration और content declaration नहीं बदले, तो उसका extraction दोबारा इस्तेमाल होता है। नतीजे `.intlayer/cache/compiler` में रखे जाते हैं।
  - _नोट_: किसी घटक को, या उस कंटेंट फ़ाइल को जिसमें उसकी सामग्री निकाली गई थी, संपादित करने पर केवल उसी घटक की सामग्री फिर से निकाली जाती है। हर बिल्ड पर सभी घटकों की सामग्री निकालने के लिए इसे `false` पर सेट करें।

### एक्सट्रैक्ट किए जाने वाले एट्रिब्यूट्स

JSX, Vue, Svelte और Angular templates में compiler हर element पर इन attributes की string value extract करता है: `title`, `description`, `placeholder`, `alt`, `aria-label` और `label`।

```tsx
<SettingsRow title="Theme" description="Choose how the app looks" />
// → <SettingsRow title={content.theme.value} description={content.chooseHowTheAppLooks.value} />
```

`compiler.extractAttributes` से और एट्रिब्यूट्स जोड़ें, या `compiler.extractComponentProps` से कंपाइलर को अपने घटकों के गद्य जैसे props चुनने दें। किसी एक मान को शब्दकोश से बाहर रखने के लिए, उसे `intlayer-ignore-next-line` से चिह्नित करें (नीचे देखें)।

### मॉड्यूल स्तर पर घोषित स्ट्रिंग्स

Component के बाहर घोषित strings (कोई constant, config array) module load होते समय एक ही बार पढ़े जाते हैं। इसलिए compiler हर access पर उनकी dictionary पढ़ता है, और वे locale बदलने पर बदलते हैं:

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

Object properties getters बन जाती हैं, और functions कॉल होने पर dictionary पढ़ते हैं। Module level पर एक बार गणना की गई value (`const LABEL = "Theme"`, या array के अंदर का string) उसी समय की locale रखती है, और build उसे warning में दिखाता है। उसे locale के साथ बदलने के लिए component, function या object property में ले जाएँ।

### स्ट्रिंग्स को एक्सट्रैक्शन से बाहर रखना

Compiler हर वह string extract करता है जो user को दिखने वाली copy लगती है, अकेले शब्द भी (`Save`, `Settings`, `Counter`)। वह label को proper noun या brand name से अलग नहीं पहचान सकता, इसलिए उन्हें comment directive से mark करें:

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

[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) ये comments आपके लिए लिखता है: React, Vue, Svelte और Angular फ़ाइलों में hardcoded text वाली हर line के अंत में `Extract · Ignore` आता है (compiler चालू होने पर `Ignore` दिखता है)।

- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

`translate="no"` से चिह्नित एलिमेंट अपना टेक्स्ट और एट्रिब्यूट जैसा है वैसा ही रखता है, JSX, Vue, Svelte और Angular टेम्पलेट्स में:

```html
<span translate="no">Intlayer</span>
```

ESLint नियम `intlayer/no-raw-text` भी यही डायरेक्टिव्स पढ़ता है, इसलिए छोड़ी गई स्ट्रिंग्स रिपोर्ट नहीं होतीं।

### लापता अनुवाद भरें

CLI से छूटे हुए translations खोजें, फिर उन्हें भरें:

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

अपने code से content extract करने के लिए चलाएँ:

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

Angular प्रोजेक्ट में `intlayer extract` हर component को उसके template के साथ दोबारा लिखता है, चाहे वह inline (`template`) हो या `templateUrl` फ़ाइल में। Class अपना content एक signal field से पढ़ती है, `content = useIntlayer('key')`: template में `content().title`, methods में `this.content().title.value`। Text field getter बन जाता है ताकि locale के साथ बदले; जिस field को code assign करता है, वह उसी locale पर रहता है जिसमें बना था।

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

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Hardcoded strings को translation files में अपने-आप extract कैसे करें?">

अपने components का text एक बार content files में ले जाने के लिए `npx intlayer extract` चलाएँ। हर build पर ऐसा करने के लिए `intlayer.config.ts` में `compiler.enabled: true` set करें: तब Vite पर extraction `intlayer()` plugin संभालता है, और Next.js पर `@intlayer/babel` install होने के बाद `withIntlayer`। Default रूप से, हर component को उसके पास एक `.content.ts` file मिलती है।

</Question>

<Question title="Intlayer Compiler कुछ hardcoded text extract क्यों नहीं करता?">

Extraction static analysis पर निर्भर है, इसलिए सिर्फ़ runtime पर मौजूद text, जैसे API error message, नहीं मिल सकता। custom attribute के लिए `compiler.extractAttributes` चाहिए, और component prop के रूप में pass किए गए prose के लिए `compiler.extractComponentProps` की ज़रूरत पड़ सकती है। `translate="no"` या `intlayer-ignore` comment भी check करें। Next.js पर loader `.ts` files को process नहीं करता।

</Question>

<Question title="क्या Intlayer Compiler मेरा content translate करता है?">

Extraction और translation दो अलग steps हैं। compiler आपके text को उसी भाषा में dictionaries में ले जाता है जिसमें आपने लिखा था। बाकी locales जोड़ने के लिए, missing translations की list के लिए `npx intlayer test` चलाएँ, फिर उन्हें AI से translate करने के लिए [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)। Generate हुए translations को किसी भी अन्य code change की तरह review करें।

</Question>

<Question title="क्या Intlayer Compiler next-intl या i18next JSON files में लिख सकता है?">

हाँ। `format` वाला content rule extract किए गए text को `.content.ts` files के बजाय next-intl, i18next, vue-i18n, react-intl या Lingui की message files में भेजता है। आप `code` glob से components match करते हैं, इसलिए app के किसी हिस्से के लिए अपना मौजूदा file layout रख सकते हैं। [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) देखें।

</Question>

</FAQ>
