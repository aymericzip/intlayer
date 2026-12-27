---
createdAt: 2026-05-10
updatedAt: 2026-12-26
priority: 6
title: "Sync PO प्लगइन: Intlayer के साथ Gettext फ़ाइलें"
description: Intlayer शब्दकोशों को Gettext PO फ़ाइलों के साथ सिंक करें। अपने संदेशों को प्रबंधित करने, अनुवाद करने और परीक्षण करने के लिए Intlayer का उपयोग करते हुए अपने मौजूदा i18n को बनाए रखें।
keywords:
  - Intlayer
  - Sync PO
  - Gettext
  - i18n
  - अनुवाद
slugs:
  - doc
  - plugin
  - sync-po
youtubeVideo: https://www.youtube.com/watch?v=MpGMxniDHNg
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Content rules के पक्ष में plugin deprecated"
  - version: 8.9.4
    date: 2026-05-10
    changes: "Sync PO प्लगइन का प्रारंभिक दस्तावेज़ीकरण"
author: aymericzip
---

# Sync PO (i18n ब्रिज) - Intlayer के साथ Gettext PO फ़ाइलें सिंक करें

> **v10 में deprecated, भविष्य के किसी संस्करण में हटाया जाएगा।** Plugins अब भी Intlayer को किसी बाहरी सिस्टम से जोड़ने का तरीका हैं, लेकिन message files को अब इसकी ज़रूरत नहीं है। इसके बजाय अपनी PO फ़ाइलों को एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) से declare करें: कोई अतिरिक्त package नहीं, वही फ़ाइलें। `npx intlayer config migrate` आपके plugins को बदल देता है।
>
> ```ts
> // v9
> plugins: [syncPO({ source: ({ locale }) => `./locales/${locale}.po` })],
>
> // v10
> content: { content: ({ locale }) => `/locales/${locale}.po` }, // Lingui प्रोजेक्ट के लिए format: "lingui"
> ```
>
> `loadPO` `readOnly: true` वाला rule बन जाता है, और `location` option `name` बन जाता है।
>
> Plugin v10 में नीचे बताए अनुसार काम करता रहता है, एक warning के साथ। अगर आपका ऐप PO फ़ाइलें खुद पढ़ता है और उसे केवल `.content` फ़ाइलों में declare की गई keys चाहिए, तो फ़िलहाल इसे रहने दें: content rule उन्हें copy नहीं करता।

अपने मौजूदा i18n स्टैक के ऐड-ऑन के रूप में Intlayer का उपयोग करें। यह प्लगइन आपके Gettext PO संदेशों को Intlayer शब्दकोशों के साथ सिंक में रखता है ताकि आप:

- अपने मौजूदा PO-आधारित अनुवाद वर्कफ़्लो को बनाए रख सकें।
- अपने ऐप को पुनः संरचित किए बिना Intlayer (CLI, CI, AI प्रदाता, Intlayer Studio) के साथ अपने संदेशों का प्रबंधन और अनुवाद कर सकें।

## इस प्लगइन का उपयोग कब करें

केवल तब जब आपका ऐप PO फ़ाइलें खुद पढ़ता है और `.content` फ़ाइलों में घोषित keys को उनमें कॉपी करना ज़रूरी है। अन्यथा, [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) बिना plugin के वही फ़ाइलें पढ़ता और लिखता है।

## इंस्टॉलेशन

```bash
pnpm add -D @intlayer/sync-po-plugin
# या
npm i -D @intlayer/sync-po-plugin
```

## प्लगइन्स

यह पैकेज दो प्लगइन्स प्रदान करता है:

- `loadPO`: Intlayer शब्दकोशों में PO फ़ाइलें लोड करें।
  - इस प्लगइन का उपयोग स्रोत से PO फ़ाइलों को लोड करने के लिए किया जाता है और इसे Intlayer शब्दकोशों में लोड किया जाएगा। यह पूरे कोडबेस को स्कैन कर सकता है और विशिष्ट PO फ़ाइलों को खोज सकता है।
    इस प्लगइन का उपयोग किया जा सकता है:
    - यदि आप एक i18n लाइब्रेरी का उपयोग करते हैं जो आपकी PO फ़ाइलों को लोड करने के लिए एक विशिष्ट स्थान लागू करती है, लेकिन आप अपनी सामग्री घोषणा को अपने कोड बेस में जहां चाहें वहां रखना चाहते हैं।
    - इसका उपयोग तब भी किया जा सकता है जब आप रिमोट स्रोत (जैसे: Intlayer Studio, एक API, आदि) से अपने संदेश प्राप्त करना चाहते हैं और अपने संदेशों को PO फ़ाइलों में संग्रहीत करना चाहते हैं।

  > हुड के तहत, यह प्लगइन पूरे कोडबेस को स्कैन करेगा और विशिष्ट PO फ़ाइलों को खोजेगा और उन्हें Intlayer शब्दकोशों में लोड करेगा।
  > ध्यान दें कि यह प्लगइन आउटपुट और अनुवादों को वापस PO फ़ाइलों में नहीं लिखेगा।

- `syncPO`: Intlayer शब्दकोशों के साथ PO फ़ाइलों को सिंक्रनाइज़ करें।
  - इस प्लगइन का उपयोग Intlayer शब्दकोशों के साथ PO फ़ाइलों को सिंक्रनाइज़ करने के लिए किया जाता है। यह दिए गए स्थान को स्कैन कर सकता है और विशिष्ट PO फ़ाइलों के पैटर्न से मेल खाने वाले PO को लोड कर सकता है। यदि आप दूसरी i18n लाइब्रेरी का उपयोग करते हुए Intlayer के लाभ प्राप्त करना चाहते हैं तो यह प्लगइन उपयोगी है।

## दोनों प्लगइन्स का उपयोग करना

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO, syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // अपनी वर्तमान PO फ़ाइलों को Intlayer शब्दकोशों के साथ सिंक में रखें
  plugins: [
    /**
     * src में उन सभी PO फ़ाइलों को लोड करेगा जो {key}.i18n.po पैटर्न से मेल खाती हैं
     */
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      locale: Locales.ENGLISH,
      priority: 1, // यह सुनिश्चित करता है कि ये PO फ़ाइलें `./locales/en/${key}.po` की फ़ाइलों पर प्राथमिकता लें
    }),
    /**
     * लोड करेगा, और आउटपुट और अनुवादों को वापस locales निर्देशिका में PO फ़ाइलों में लिखेगा
     */
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      priority: 0,
    }),
  ],
};

export default config;
```

## `syncPO` प्लगइन

### त्वरित शुरुआत

प्लगइन को अपने `intlayer.config.ts` में जोड़ें और इसे अपनी मौजूदा PO संरचना पर इंगित करें।

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  // अपनी वर्तमान PO फ़ाइलों को Intlayer शब्दकोशों के साथ सिंक में रखें
  plugins: [
    syncPO({
      // प्रति-लोकेल, प्रति-नेमस्पेस लेआउट
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
    }),
  ],
};

export default config;
```

वैकल्पिक: प्रति लोकेल एकल फ़ाइल:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    syncPO({
      source: ({ locale }) => `./locales/${locale}.po`,
    }),
  ],
};

export default config;
```

#### यह कैसे काम करता है

- पढ़ें: प्लगइन आपके `source` बिल्डर से PO फ़ाइलों की खोज करता है और उन्हें Intlayer शब्दकोशों के रूप में लोड करता है।
- लिखें: बिल्ड और फिल के बाद, यह स्थानीयकृत PO को वापस उन्हीं पथों पर लिखता है (उचित Gettext हेडर के साथ)।
- ऑटो-फिल: `intlayer fill` चलाने से डिफ़ॉल्ट रूप से आपकी PO फ़ाइलों में केवल गायब अनुवाद अपडेट होते हैं।

API:

```ts
syncPO({
  source: ({ key, locale }) => string, // आवश्यक
  location?: string, // 'local' | 'hybrid' | 'remote' (डिफ़ॉल्ट: कॉन्फ़िगरेशन का `dictionary.location`), या स्रोत के लिए कोई भी नाम
  priority?: number, // संघर्ष समाधान के लिए वैकल्पिक प्राथमिकता, डिफ़ॉल्ट: 0
});
```

### एकाधिक PO स्रोत और प्राथमिकता

आप विभिन्न PO स्रोतों को सिंक्रनाइज़ करने के लिए एकाधिक `syncPO` प्लगइन्स जोड़ सकते हैं। यह तब उपयोगी होता है जब आपके प्रोजेक्ट में कई अनुवाद स्रोत या अलग-अलग PO संरचनाएं हों।

#### प्राथमिकता प्रणाली

जब कई प्लगइन्स एक ही शब्दकोश कुंजी को लक्षित करते हैं, तो `priority` पैरामीटर यह निर्धारित करता है कि कौन सा प्लगइन प्राथमिकता लेता है:

- उच्च प्राथमिकता संख्याएँ कम प्राथमिकता वाली संख्याओं पर जीतती हैं
- `.content` फ़ाइलों की डिफ़ॉल्ट प्राथमिकता `0` है
- प्लगइन्स की डिफ़ॉल्ट प्राथमिकता `0` है
- समान प्राथमिकता वाले प्लगइन्स को कॉन्फ़िगरेशन में दिखाई देने वाले क्रम में संसाधित किया जाता है

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { syncPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // प्राथमिक PO स्रोत (उच्चतम प्राथमिकता)
    syncPO({
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      location: "main-translations",
      priority: 10,
    }),

    // फॉलबैक PO स्रोत (कम प्राथमिकता)
    syncPO({
      source: ({ locale }) => `./fallback-locales/${locale}.po`,
      location: "fallback-translations",
      priority: 5,
    }),

    // लीगेसी PO स्रोत (सबसे कम प्राथमिकता)
    syncPO({
      source: ({ locale }) => `/my/other/app/legacy/${locale}/messages.po`,
      location: "legacy-translations",
      priority: 1,
    }),
  ],
};

export default config;
```

## Load PO प्लगइन

### त्वरित शुरुआत

मौजूदा PO फ़ाइलों को Intlayer शब्दकोशों के रूप में प्राप्त करने के लिए प्लगइन को अपने `intlayer.config.ts` में जोड़ें। यह प्लगइन केवल पढ़ने के लिए है (डिस्क पर कोई लेखन नहीं):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },

  plugins: [
    // अपने स्रोत ट्री में कहीं भी स्थित PO संदेशों को प्राप्त करें
    loadPO({
      source: ({ key }) => `./src/**/${key}.i18n.po`,
      // प्रति प्लगइन इंस्टेंस एक एकल लोकेल लोड करें (कॉन्फ़िगरेशन defaultLocale के लिए डिफ़ॉल्ट)
      locale: Locales.ENGLISH,
      priority: 0,
    }),
  ],
};

export default config;
```

वैकल्पिक: प्रति-लोकेल लेआउट, अभी भी केवल-पढ़ने के लिए (केवल चयनित लोकेल लोड किया गया है):

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";
import { loadPO } from "@intlayer/sync-po-plugin";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  plugins: [
    loadPO({
      // इस पैटर्न से केवल Locales.FRENCH के लिए फ़ाइलें प्राप्त की जाएंगी
      source: ({ key, locale }) => `./locales/${locale}/${key}.po`,
      locale: Locales.FRENCH,
    }),
  ],
};

export default config;
```

### यह कैसे काम करता है

- खोज: आपके `source` बिल्डर से एक ग्लब बनाता है और मिलान करने वाली PO फ़ाइलें एकत्र करता है।
- प्राप्ति: प्रत्येक PO फ़ाइल को प्रदान किए गए `locale` के साथ Intlayer शब्दकोश के रूप में लोड करता है।
- केवल-पढ़ने के लिए: आउटपुट फ़ाइलों को लिखता या प्रारूपित नहीं करता है; यदि आपको राउंड-ट्रिप सिंक की आवश्यकता है तो `syncPO` का उपयोग करें।
- ऑटो-फिल: कोई नहीं। फ़ाइलें read-only हैं, इसलिए `intlayer fill` उनके लिए त्रुटि दिखाता है। उन्हें भरने के लिए `syncPO` का उपयोग करें।

### API

```ts
loadPO({
  // आपके PO के पथ बनाएं। `locale` वैकल्पिक है यदि आपकी संरचना में कोई लोकेल सेगमेंट नहीं है
  source: ({ key, locale }) => string,

  // इस प्लगइन इंस्टेंस द्वारा लोड किए गए शब्दकोशों के लिए लक्षित लोकेल
  // कॉन्फ़िगरेशन configuration.internationalization.defaultLocale के लिए डिफ़ॉल्ट
  locale?: Locale,

  // स्रोत की पहचान करने के लिए वैकल्पिक लेबल
  location?: string, // 'local' | 'hybrid' | 'remote' (डिफ़ॉल्ट: कॉन्फ़िगरेशन का `dictionary.location`), या स्रोत के लिए कोई भी नाम

  // अन्य स्रोतों के खिलाफ संघर्ष समाधान के लिए उपयोग की जाने वाली प्राथमिकता
  priority?: number, // डिफ़ॉल्ट: 0
});
```

### व्यवहार और परंपराएं

- यदि आपके `source` मास्क में लोकेल प्लेसहोल्डर शामिल है, तो केवल चयनित `locale` की फ़ाइलें प्राप्त की जाती हैं।
- यदि आपके मास्क में कोई `{key}` सेगमेंट नहीं है, तो डिक्शनरी कुंजी "index" है।
- कुंजियाँ आपके `source` बिल्डर में `{key}` प्लेसहोल्डर को प्रतिस्थापित करके फ़ाइल पथों से ली गई हैं।
- प्लगइन केवल खोजी गई फ़ाइलों का उपयोग करता है और गायब लोकेल या कुंजियों का निर्माण नहीं करता है।
- प्लगइन कोई `fill` पाथ सेट नहीं करता: `intlayer fill` इन फ़ाइलों में नहीं लिखता।

## संघर्ष समाधान

जब एक ही अनुवाद कुंजी कई PO स्रोतों में मौजूद होती है:

1. उच्चतम प्राथमिकता वाला प्लगइन अंतिम मान निर्धारित करता है
2. गायब कुंजियों के लिए निम्न प्राथमिकता स्रोतों का उपयोग फॉलबैक के रूप में किया जाता है
3. यह आपको नई संरचनाओं में धीरे-धीरे माइग्रेट करते हुए लीगेसी अनुवादों को बनाए रखने की अनुमति देता है

## CLI

सिंक्रनाइज़ की गई PO फ़ाइलों को अन्य `.content` फ़ाइलों की तरह माना जाएगा। इसका मतलब है, सिंक्रनाइज़ की गई PO फ़ाइलों के लिए सभी intlayer कमांड उपलब्ध होंगे। इसमें शामिल हैं:

- गायब अनुवाद हैं या नहीं, यह परीक्षण करने के लिए `intlayer content test`
- सिंक्रनाइज़ की गई PO फ़ाइलों को सूचीबद्ध करने के लिए `intlayer content list`
- गायब अनुवादों को भरने के लिए `intlayer fill`
- सिंक्रनाइज़ की गई PO फ़ाइलों को पुश करने के लिए `intlayer push`
- सिंक्रनाइज़ की गई PO फ़ाइलों को पुल करने के लिए `intlayer pull`

अधिक जानकारी के लिए [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

## सीमाएँ (वर्तमान)

- तृतीय-पक्ष पुस्तकालयों को लक्षित करते समय कोई प्रविष्टि या बहुवचन/ICU समर्थन नहीं।
- विज़ुअल एडिटर अभी तक गैर-Intlayer रनटाइम के लिए उपलब्ध नहीं है।
- केवल PO सिंक्रनाइज़ेशन; गैर-PO कैटलॉग प्रारूप समर्थित नहीं हैं।

## यह क्यों मायने रखता है

- हम स्थापित i18n समाधानों की सिफारिश कर सकते हैं और Intlayer को ऐड-ऑन के रूप में स्थान दे सकते हैं।
- हम उनके SEO/कीवर्ड्स का लाभ उठाते हैं ट्यूटोरियल्स के साथ जो PO को प्रबंधित करने के लिए Intlayer का सुझाव देते हुए समाप्त होते हैं।
- लक्षित दर्शकों को "नए प्रोजेक्ट" से "i18n का उपयोग करने वाली किसी भी टीम" तक विस्तारित करता है।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer PO files में plural forms और msgctxt support करता है?">

`msgctxt` वाले messages supported हैं: context dictionary key का हिस्सा है, इसलिए एक ही `msgid` के अलग-अलग translations हो सकते हैं। Plural messages (`msgid_plural`) अभी dictionaries से map नहीं होते। Intlayer जब PO file वापस लिखता है तो वे अपने `msgstr[n]` forms के साथ उसमें बने रहते हैं, इसलिए उन्हें अपने Gettext tooling से translate करते रहें।

</Question>

<Question title="Intlayer से sync की गई PO file की fuzzy entries का क्या होता है?">

Intlayer fuzzy या खाली `msgstr` को Gettext की तरह untranslated मानता है। default locale में entry अपने `msgid` के रूप में पढ़ी जाती है। दूसरे locales में इसे dictionary से बाहर छोड़ दिया जाता है, इसलिए file `syncPO` से sync होने पर `intlayer fill` इसे translate कर सकता है। नया translation `msgstr` को बदल देता है और `fuzzy` flag हटा देता है।

</Question>

</FAQ>
