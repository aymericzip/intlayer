---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 6
title: "Sync JSON प्लगइन: अपनी i18n JSON फ़ाइलें रखें"
description: "Intlayer डिक्शनरी को i18next, next-intl, react-intl या vue-i18n JSON फ़ाइलों से सिंक करें और Intlayer से उन्हें प्रबंधित, अनुवादित और टेस्ट करें।"
keywords:
  - Intlayer
  - सिंक JSON
  - i18next
  - next-intl
  - react-intl
  - vue-i18n
  - next-translate
  - nuxt-i18n
  - LinguiJS
  - Polyglot.js
  - Solid-i18next
  - svelte-i18n
  - i18n
  - अनुवाद
slugs:
  - doc
  - plugin
  - sync-json
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Content rules के पक्ष में plugin deprecated"
  - version: 9.0.0
    date: 2026-06-21
    changes: "splitKeys विकल्प जोड़ा गया (next-intl / react-intl एकल-फ़ाइल लेआउट के लिए प्रति शीर्ष-स्तरीय नेमस्पेस कुंजी एक शब्दकोश)"
  - version: 7.5.0
    date: 2025-12-13
    changes: "ICU और i18next प्रारूप समर्थन जोड़ा गया"
  - version: 6.1.6
    date: 2025-10-05
    changes: "प्रारंभिक सिंक JSON प्लगइन दस्तावेज़ीकरण"
author: aymericzip
---

# सिंक JSON (i18n ब्रिजेस) - ICU / i18next समर्थन के साथ सिंक JSON

> **v10 में deprecated, भविष्य के किसी संस्करण में हटाया जाएगा।** Plugins अब भी Intlayer को किसी बाहरी सिस्टम से जोड़ने का तरीका हैं, लेकिन message files को अब इसकी ज़रूरत नहीं है। इसके बजाय अपनी JSON फ़ाइलों को एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) से declare करें: कोई अतिरिक्त package नहीं, वही फ़ाइलें। `npx intlayer config migrate` आपके plugins को बदल देता है।
>
> ```ts
> // v9
> plugins: [syncJSON({ format: "i18next", source: ({ locale, key }) => `./locales/${locale}/${key}.json` })],
>
> // v10
> content: { format: "i18next", content: ({ locale, key }) => `/locales/${locale}/${key}.json` },
> ```
>
> `loadJSON` `readOnly: true` वाला rule बन जाता है, और `location` option `name` बन जाता है।
>
> Plugin v10 में नीचे बताए अनुसार काम करता रहता है, एक warning के साथ। अगर आपका ऐप JSON फ़ाइलें खुद पढ़ता है और उसे केवल `.content` फ़ाइलों में declare की गई keys चाहिए, तो फ़िलहाल इसे रहने दें: content rule उन्हें copy नहीं करता। यही बात JS या TS संदेश फ़ाइलों पर भी लागू होती है, जिन्हें कोई नियम नहीं पढ़ सकता।

<iframe title="Intlayer के साथ अपने JSON अनुवादों को सिंक में कैसे रखें" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/MpGMxniDHNg?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

अपने मौजूदा i18n स्टैक में एक ऐड-ऑन के रूप में Intlayer का उपयोग करें। यह प्लगइन आपके JSON संदेशों को Intlayer शब्दकोशों के साथ सिंक्रनाइज़ रखता है ताकि आप:

- i18next, next-intl, react-intl, vue-i18n, next-translate, nuxt-i18n, Solid-i18next, svelte-i18n आदि को बनाए रख सकें।
- अपने ऐप को पुनः संरचित किए बिना Intlayer (CLI, CI, AI प्रदाता, Intlayer Studio) के साथ अपने संदेशों का प्रबंधन और अनुवाद कर सकें।

## इस प्लगइन का उपयोग कब करें

केवल तब जब आपका ऐप JSON फ़ाइलें खुद पढ़ता है और `.content` फ़ाइलों में घोषित keys को उनमें कॉपी करना ज़रूरी है। अन्यथा, [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) बिना plugin के वही फ़ाइलें पढ़ता और लिखता है। यही बात JS या TS संदेश फ़ाइलों पर भी लागू होती है, जिन्हें कोई नियम नहीं पढ़ सकता।

## Installation

```bash
pnpm add -D @intlayer/sync-json-plugin
# या
npm i -D @intlayer/sync-json-plugin
```

## Plugins

यह पैकेज दो प्लगइन प्रदान करता है:

- `loadJSON`: JSON फ़ाइलों को Intlayer डिक्शनरी में लोड करता है।
  - यह प्लगइन किसी स्रोत से JSON फ़ाइलें लोड करता है, जो Intlayer डिक्शनरी में लोड होती हैं। यह पूरे codebase को स्कैन करके विशेष JSON फ़ाइलें खोज सकता है।
    इस प्लगइन का उपयोग किया जा सकता है
    - यदि आप ऐसी i18n लाइब्रेरी उपयोग करते हैं जो आपके JSON के लिए एक तय स्थान थोपती है (उदा: `next-intl`, `i18next`, `react-intl`, `vue-i18n`, आदि), पर आप अपनी content declaration अपने codebase में कहीं भी रखना चाहते हैं।
    - इसका उपयोग तब भी किया जा सकता है जब आप अपने संदेश किसी रिमोट स्रोत (उदा: Intlayer Studio, कोई API, आदि) से लाकर JSON फ़ाइलों में रखना चाहते हैं।

  > अंदरूनी तौर पर, यह प्लगइन पूरे codebase को स्कैन करता है, विशेष JSON फ़ाइलें खोजता है और उन्हें Intlayer डिक्शनरी में लोड करता है।
  > ध्यान दें कि यह प्लगइन आउटपुट और अनुवाद वापस JSON फ़ाइलों में नहीं लिखेगा।

- `syncJSON`: JSON फ़ाइलों को Intlayer डिक्शनरी के साथ सिंक करता है।
  - यह प्लगइन JSON फ़ाइलों को Intlayer डिक्शनरी के साथ सिंक करता है। यह दिए गए स्थान को स्कैन करके पैटर्न से मेल खाने वाली JSON फ़ाइलें लोड कर सकता है। यह तब उपयोगी है जब आप किसी दूसरी i18n लाइब्रेरी के साथ Intlayer के लाभ पाना चाहते हैं।

## दोनों प्लगइन्स का उपयोग करना

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON, syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // Keep your current JSON files in sync with Intlayer dictionaries
  plugins: [
    /**
     * Will load all the JSON files in the src that match the pattern {key}.i18n.json
     */
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      locale: Locales.ENGLISH,
      priority: 1, // Ensures these JSON files take precedence over files at `./locales/en/${key}.json`
      format: "intlayer", // Format of the JSON content
    }),
    /**
     * Will load, and write the output and translations back to the JSON files in the locales directory
     */
    syncJSON({
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      priority: 0,
      format: "i18next",
    }),
  ],
};

export default config;
```

## `syncJSON` प्लगइन

### त्वरित शुरुआत

अपने `intlayer.config.ts` में प्लगइन जोड़ें और इसे अपनी मौजूदा JSON संरचना की ओर इंगित करें।

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // अपने वर्तमान JSON फ़ाइलों को Intlayer शब्दकोशों के साथ सिंक में रखें
  plugins: [
    syncJSON({
      // प्रति-लोकल, प्रति-नेमस्पेस लेआउट (जैसे, next-intl, i18next नेमस्पेस के साथ)
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      format: "icu",
    }),
  ],
};

export default config;
```

वैकल्पिक: प्रति-लोकल एकल फ़ाइल (i18next/react-intl सेटअप में सामान्य):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./locales/${locale}.json`,
    }),
  ],
};

export default config;
```

#### यह कैसे काम करता है

- पढ़ें: प्लगइन आपके `source` बिल्डर से JSON फ़ाइलों को खोजता है और उन्हें Intlayer शब्दकोश के रूप में लोड करता है।
- लिखें: बिल्ड और भराई के बाद, यह स्थानीयकृत JSON को उसी पथों पर वापस लिखता है (फॉर्मेटिंग समस्याओं से बचने के लिए अंतिम नई लाइन के साथ)।
- ऑटो-फिल: डिफ़ॉल्ट रूप से, `intlayer fill` चलाने पर आपकी JSON फ़ाइलों में केवल गायब अनुवाद अपडेट होते हैं।

API:

```ts
syncJSON({
  source: ({ key, locale }) => string, // आवश्यक
  location?: string, // 'local' | 'hybrid' | 'remote' (डिफ़ॉल्ट: कॉन्फ़िगरेशन का `dictionary.location`), या स्रोत के लिए कोई भी नाम
  priority?: number, // संघर्ष समाधान के लिए वैकल्पिक प्राथमिकता, डिफ़ॉल्ट: 0
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // वैकल्पिक फ़ॉर्मेटर, Intlayer रनटाइम संगतता के लिए उपयोग किया जाता है
  splitKeys?: boolean | 'key-prefix', // वैकल्पिक, एक एकल फ़ाइल को प्रति शीर्ष-स्तरीय कुंजी एक शब्दकोश में विभाजित करें (स्वचालित रूप से पता लगाया गया)
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

JSON फ़ाइलों को सिंक्रनाइज़ करते समय शब्दकोश सामग्री के लिए उपयोग किए जाने वाले फ़ॉर्मेटर को निर्दिष्ट करता है। यह Intlayer रनटाइम के साथ संगत विभिन्न संदेश फ़ॉर्मेटिंग सिंटैक्स का उपयोग करने की अनुमति देता है।

- `undefined`: कोई फ़ॉर्मेटर उपयोग नहीं किया जाएगा, JSON सामग्री जैसी है वैसी ही उपयोग की जाएगी।
- `'intlayer'`: डिफ़ॉल्ट Intlayer फ़ॉर्मेटर (डिफ़ॉल्ट)।
- `'icu'`: ICU संदेश फ़ॉर्मेटिंग का उपयोग करता है (react-intl, next-intl जैसी लाइब्रेरी के साथ संगत)।
- `'i18next'`: i18next संदेश फ़ॉर्मेटिंग का उपयोग करता है (i18next, next-i18next, Solid-i18next के साथ संगत)।
- `'vue-i18n'`: vue-i18n संदेश सिंटैक्स।

> ध्यान दें कि फ़ॉर्मेटर का उपयोग करने से आपकी JSON सामग्री इनपुट और आउटपुट में रूपांतरित हो जाएगी। ICU बहुवचन जैसे जटिल JSON नियमों के लिए, पार्सिंग इनपुट और आउटपुट के बीच 1 से 1 मैपिंग की गारंटी नहीं दे सकता।
> यदि आप Intlayer रनटाइम का उपयोग नहीं करते हैं, तो आप फ़ॉर्मेटर सेट न करना पसंद कर सकते हैं।

**उदाहरण:**

```ts
syncJSON({
  source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
  format: "i18next", // संगतता के लिए i18next फ़ॉर्मेटिंग का उपयोग करें
}),
```

#### `splitKeys` (बूलियन)

यह नियंत्रित करता है कि एक एकल JSON फ़ाइल जिसके **पहले-स्तर की कुंजियाँ नेमस्पेस हैं** उसे पूरी फ़ाइल को रखने वाले एक एकल शब्दकोश के बजाय, प्रति शीर्ष-स्तरीय कुंजी एक शब्दकोश बनना चाहिए या नहीं।

यह `next-intl` और `react-intl` जैसी लाइब्रेरी के नेमस्पेस मॉडल से मेल खाता है, जहाँ एक `messages/{locale}.json` फ़ाइल अपने पहले-स्तर की कुंजियों द्वारा कई नेमस्पेस को समूहित करती है, प्रत्येक को स्वतंत्र रूप से संबोधित किया जाता है (उदाहरण के लिए `useTranslations('Hero')` `Hero` शब्दकोश में हल होता है)।

- `undefined` (डिफ़ॉल्ट): **स्वचालित रूप से पता लगाया गया**, फ़ाइल तब विभाजित होती है जब `source` पैटर्न में कोई `{key}` खंड नहीं होता है (एक फ़ाइल हर नेमस्पेस को रखती है), और अन्यथा एक एकल शब्दकोश के रूप में रखा जाता है (प्रति कुंजी एक फ़ाइल)।
- `true`: हमेशा प्रत्येक शीर्ष-स्तरीय कुंजी को उसके अपने शब्दकोश में विभाजित करें।
- `false`: कभी विभाजित न करें; पूरी फ़ाइल एक एकल शब्दकोश बन जाती है।
- `'key-prefix'`: हर id का पहला डॉट खंड डिक्शनरी का नाम होता है (`footer.github`, `footer` की `github` कुंजी है)।

एकल `messages/{locale}.json` फ़ाइल को देखते हुए:

```json fileName="messages/en.json"
{
  "Hero": { "title": "Full-stack developer" },
  "Nav": { "work": "Work", "about": "About" },
  "About": { "lead": "I build apps end to end." }
}
```

```ts fileName="intlayer.config.ts"
syncJSON({
  format: "icu",
  source: ({ locale }) => `./messages/${locale}.json`,
  // splitKeys: true, // implied because the pattern has no `{key}` segment
}),
```

यह तीन शब्दकोश (`Hero`, `Nav`, और `About`) उत्पन्न करता है, ताकि `useTranslations('Hero')` (next-intl) सही ढंग से हल हो सके। वापस लिखने पर, सभी नेमस्पेस को उसी प्रति-लोकल फ़ाइल में फिर से इकट्ठा किया जाता है।

> जब आप अपने `source` में स्पष्ट `{key}` खंड रखते हैं (उदाहरण के लिए `./locales/${locale}/${key}.json`), तो प्रत्येक फ़ाइल पहले से ही एक नेमस्पेस होती है, इसलिए विभाजन डिफ़ॉल्ट रूप से अक्षम होता है।

### एकाधिक JSON स्रोत और प्राथमिकता

आप विभिन्न JSON स्रोतों को सिंक्रनाइज़ करने के लिए कई `syncJSON` प्लगइन्स जोड़ सकते हैं। यह तब उपयोगी होता है जब आपके प्रोजेक्ट में कई i18n लाइब्रेरीज़ या विभिन्न JSON संरचनाएँ हों।

#### प्राथमिकता प्रणाली

जब कई प्लगइन एक ही शब्दकोश कुंजी को लक्षित करते हैं, तो `priority` पैरामीटर यह निर्धारित करता है कि कौन सा प्लगइन प्राथमिकता लेता है:

- उच्च प्राथमिकता संख्या निम्न संख्याओं पर जीत जाते हैं
- `.content` फाइलों की डिफ़ॉल्ट प्राथमिकता `0` है
- प्लगइन की डिफ़ॉल्ट प्राथमिकता `0` है
- समान प्राथमिकता वाले प्लगइन को कॉन्फ़िगरेशन में दिखाई देने के क्रम में संसाधित किया जाता है

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // प्राथमिक JSON स्रोत (उच्चतम प्राथमिकता)
    syncJSON({
      format: "i18next",
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      location: "main-translations",
      priority: 10,
    }),

    // फॉलबैक JSON स्रोत (निम्न प्राथमिकता)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `./fallback-locales/${locale}.json`,
      location: "fallback-translations",
      priority: 5,
    }),

    // लीगेसी JSON स्रोत (सबसे कम प्राथमिकता)
    syncJSON({
      format: "i18next",
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.json`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Load JSON प्लगइन

### त्वरित शुरुआत

मौजूदा JSON फ़ाइलों को Intlayer डिक्शनरी के रूप में लेने के लिए प्लगइन को अपने `intlayer.config.ts` में जोड़ें। यह प्लगइन read-only है (डिस्क पर कुछ नहीं लिखता):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // Ingest JSON messages located anywhere in your source tree
    loadJSON({
      source: ({ key }) => `./src/**/${key}.i18n.json`,
      // Load a single locale per plugin instance (defaults to the config defaultLocale)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

विकल्प: प्रति-locale लेआउट, फिर भी read-only (केवल चुना गया locale लोड होता है):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadJSON } from "@intlayer/sync-json-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadJSON({
      // Only files for Locales.FRENCH will be loaded from this pattern
      source: ({ key, locale }) => `./locales/${locale}/${key}.json`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### यह कैसे काम करता है

- खोज: आपके `source` builder से glob बनाता है और मेल खाने वाली JSON फ़ाइलें इकट्ठा करता है।
- लोड: हर JSON फ़ाइल को दिए गए `locale` के साथ Intlayer डिक्शनरी के रूप में लोड करता है।
- Read-only: आउटपुट फ़ाइलें न लिखता है, न फ़ॉर्मैट करता है; दोनों दिशाओं में सिंक चाहिए तो `syncJSON` का उपयोग करें।
- ऑटो-फिल: कोई नहीं। फ़ाइलें read-only हैं, इसलिए `intlayer fill` उनके लिए त्रुटि दिखाता है। उन्हें भरने के लिए `syncJSON` का उपयोग करें।

### API

```ts
loadJSON({
  // Build paths to your JSON. `locale` is optional if your structure has no locale segment
  source: ({ key, locale }) => string,

  // Target locale for the dictionaries loaded by this plugin instance
  // Defaults to configuration.internationalization.defaultLocale
  locale?: Locale,

  // Optional label to identify the source
  location?: string, // 'local' | 'hybrid' | 'remote' (डिफ़ॉल्ट: कॉन्फ़िगरेशन का `dictionary.location`), या स्रोत के लिए कोई भी नाम

  // Priority used for conflict resolution against other sources
  priority?: number, // default: 0

  // Optional formatter for the JSON content
  format?: 'intlayer' | 'icu' | 'i18next' | 'vue-i18n', // default: 'intlayer'

  // एक एकल फ़ाइल को प्रति शीर्ष-स्तरीय कुंजी एक शब्दकोश में विभाजित करें (स्वचालित रूप से पता लगाया गया)
  splitKeys?: boolean | 'key-prefix',
});
```

#### `format` ('intlayer' | 'icu' | 'i18next')

JSON फ़ाइलें लोड करते समय डिक्शनरी सामग्री के लिए उपयोग होने वाला formatter तय करता है। इससे विभिन्न i18n लाइब्रेरी के अनुकूल अलग-अलग संदेश सिंटैक्स उपयोग किए जा सकते हैं।

- `'intlayer'`: डिफ़ॉल्ट Intlayer formatter (डिफ़ॉल्ट)।
- `'icu'`: ICU संदेश फ़ॉर्मैटिंग का उपयोग करता है (react-intl, next-intl जैसी लाइब्रेरी के अनुकूल)।
- `'i18next'`: i18next संदेश फ़ॉर्मैटिंग का उपयोग करता है (i18next, next-i18next, Solid-i18next के अनुकूल)।
- `'vue-i18n'`: vue-i18n संदेश सिंटैक्स।

**Example:**

```ts
loadJSON({
  source: ({ key }) => `./src/**/${key}.i18n.json`,
  locale: Locales.ENGLISH,
  format: "icu", // Use ICU formatting for compatibility
}),
```

#### `splitKeys` (बूलियन)

[`syncJSON`](#splitkeys-बूलियन) के समान व्यवहार: जब एक एकल JSON फ़ाइल अपने पहले-स्तर की कुंजियों द्वारा कई नेमस्पेस को समूहित करती है, तो प्रत्येक शीर्ष-स्तरीय कुंजी अपना स्वयं का शब्दकोश बन जाती है।

- `undefined` (डिफ़ॉल्ट): **स्वचालित रूप से पता लगाया गया**, जब `source` पैटर्न में कोई `{key}` खंड नहीं होता है तो विभाजित करें, अन्यथा एकल शब्दकोश।
- `true` / `false`: विभाजन को लागू करें या अक्षम करें।

```ts
loadJSON({
  source: ({ locale }) => `./messages/${locale}.json`,
  format: "icu",
  // splitKeys auto-enabled: `Hero`, `Nav`, `About`, … each become a dictionary
}),
```

### व्यवहार और परंपराएं

- यदि आपके `source` मास्क में locale placeholder है, तो केवल चुने गए `locale` की फ़ाइलें ली जाती हैं।
- यदि आपके मास्क में कोई `{key}` खंड नहीं है, तो फ़ाइल की प्रत्येक शीर्ष-स्तरीय कुंजी डिफ़ॉल्ट रूप से अपना स्वयं का शब्दकोश बन जाती है (देखें [`splitKeys`](#splitkeys-बूलियन))। पूरी फ़ाइल को एक एकल `index` शब्दकोश के रूप में लोड करने के लिए `splitKeys: false` सेट करें।
- कुंजियाँ फ़ाइल पाथ से, आपके `source` builder के `{key}` placeholder को बदलकर निकाली जाती हैं।
- प्लगइन केवल मिली हुई फ़ाइलों का उपयोग करता है और गायब locale या कुंजियाँ नहीं बनाता।
- प्लगइन कोई `fill` पाथ सेट नहीं करता: `intlayer fill` इन फ़ाइलों में नहीं लिखता।

## संघर्ष समाधान

जब एक ही अनुवाद कुंजी कई JSON स्रोतों में मौजूद होती है:

1. सबसे उच्च प्राथमिकता वाला प्लगइन अंतिम मान निर्धारित करता है
2. कम प्राथमिकता वाले स्रोत गायब कुंजी के लिए फॉलबैक के रूप में उपयोग किए जाते हैं
3. यह आपको लेगेसी अनुवाद बनाए रखने की अनुमति देता है जबकि आप धीरे-धीरे नए संरचनाओं में माइग्रेट कर रहे होते हैं

## CLI

सिंक किए गए JSON फ़ाइलों को अन्य `.content` फ़ाइलों के रूप में माना जाएगा। इसका मतलब है कि सभी intlayer कमांड सिंक किए गए JSON फ़ाइलों के लिए उपलब्ध होंगे। जिनमें शामिल हैं:

- `intlayer content test` यह जांचने के लिए कि क्या कोई अनुवाद गायब है
- `intlayer content list` सिंक किए गए JSON फ़ाइलों की सूची बनाने के लिए
- `intlayer fill` गायब अनुवाद भरने के लिए
- `intlayer push` सिंक किए गए JSON फ़ाइलों को पुश करने के लिए
- `intlayer pull` सिंक किए गए JSON फ़ाइलों को पुल करने के लिए

अधिक जानकारी के लिए [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

## सीमाएँ (वर्तमान)

- इन्सर्शन और बहुवचन किसी थर्ड-पार्टी लाइब्रेरी तक केवल `format` के ज़रिए पहुँचते हैं। जिस सामग्री को उसका सिंटैक्स व्यक्त नहीं कर सकता, उसे अस्वीकार कर दिया जाता है।
- गैर-Intlayer रनटाइम के लिए विज़ुअल एडिटर अभी उपलब्ध नहीं है।
- केवल JSON लिखा जाता है: JS और TS संदेश फ़ाइलें पढ़ी जाती हैं, कभी लिखी नहीं जातीं।

## यह क्यों महत्वपूर्ण है

- हम स्थापित i18n समाधानों की सिफारिश कर सकते हैं और Intlayer को एक ऐड-ऑन के रूप में स्थिति दे सकते हैं।
- हम उनके SEO/कीवर्ड का उपयोग ट्यूटोरियल के साथ करते हैं जो अंत में JSON प्रबंधन के लिए Intlayer सुझाते हैं।
- यह लक्षित दर्शकों का विस्तार करता है, "नए प्रोजेक्ट्स" से लेकर "कोई भी टीम जो पहले से i18n का उपयोग कर रही है" तक।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या v10 में अब भी Intlayer sync JSON plugin चाहिए?">

ज़्यादातर projects में नहीं। [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) बिना किसी अतिरिक्त package के वही JSON files पढ़ता और लिखता है, और `npx intlayer config migrate` आपके `syncJSON` और `loadJSON` calls convert करता है। plugin तब रखें जब आपका app JSON files खुद पढ़ता हो और उसे सिर्फ़ `.content` files में declare की गई keys उनमें copy हुई चाहिए हों, या आपके messages JS या TS files में रहते हों।

</Question>

<Question title="JSON files sync करने के बाद मेरे ICU या i18next messages क्यों बदल गए?">

`format` set होने पर plugin input और output दोनों पर messages convert करता है। ICU plurals जैसे complex syntax के लिए, यह round trip हूबहू original string वापस न दे, ऐसा हो सकता है। अगर आपका app इन messages को पढ़ने के लिए Intlayer runtime इस्तेमाल नहीं करता, तो `syncJSON` में `format` unset छोड़ें, ताकि आपकी strings पर कोई ICU या i18next conversion लागू न हो।

</Question>

</FAQ>
