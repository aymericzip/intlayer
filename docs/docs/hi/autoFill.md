---
createdAt: 2025-03-13
updatedAt: 2026-12-26
priority: 8
title: "Auto Fill: छूटा हुआ कंटेंट अपने आप अनुवाद करें"
description: "Intlayer auto fill से अपने स्रोत लोकेल से छूटे अनुवाद बनाएँ और उन्हें सही कंटेंट फ़ाइलों में लिखें।"
keywords:
  - ऑटो फिल
  - सामग्री स्वचालन
  - गतिशील सामग्री
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - auto-fill
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`dictionary.fill` को content rules के `fill` से बदला गया। Message फ़ाइलें (next-intl, i18next…) भी भरी जाती हैं"
  - version: 7.0.0
    date: 2025-10-23
    changes: "`autoFill` का नाम बदलकर `fill` करना और व्यवहार अपडेट करना"
  - version: 6.0.0
    date: 2025-09-20
    changes: "वैश्विक कॉन्फ़िगरेशन जोड़ें। `{{fileName}}` वेरिएबल जोड़ें"
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास आरंभ करें"
author: aymericzip
---

# कंटेंट डिक्लेरेशन फ़ाइल अनुवाद भरें

Development तेज़ करने के लिए अपने CI में content declaration files को autofill करें।

![npx intlayer fill कमांड एक शीर्षक का अंग्रेज़ी, फ़्रेंच और स्पेनिश में अनुवाद करते हुए](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

## व्यवहार को समझना

`fill` कमांड के दो मोड हैं, जिन्हें `--mode` से सेट किया जाता है:

- **Complete** (डिफ़ॉल्ट): हर locale का केवल missing content भरता है, वर्तमान फ़ाइल में या आपकी बताई फ़ाइल में। मौजूदा अनुवाद छोड़ दिए जाते हैं।
- **Review**: हर locale का **सारा** content भरता है, वर्तमान फ़ाइल में या आपकी बताई फ़ाइल में।

`fill` कमांड आपकी local content declaration files को process करता है, Studio के remote content को नहीं, जो अपने अनुवाद खुद manage करता है।
[content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के ज़रिए पढ़ी जाने वाली message फ़ाइलें (next-intl, i18next, vue-i18n, react-intl, Lingui…) भी अपने ही format में भरी जाती हैं।

content declaration के बगल में generate की गई फ़ाइलों के dictionary metadata में `filled` होता है। Intlayer ऐसी फ़ाइल का दोबारा अनुवाद नहीं करता।

Intlayer autofill instruction को इस क्रम में पढ़ता है:

- आपकी `.content.{ts|js|json}` → `fill` instruction से
- आपकी configuration फ़ाइल `intlayer.config.ts` से → उस फ़ाइल के content rule का `fill`
- अन्यथा `true` पर set किया जाएगा

प्रति-locale content declaration फ़ाइल के लिए, हर दूसरा locale उसके बगल में लिखा जाता है: `example.en.content.ts` से `example.fr.content.json`, `example.es.content.json`… बनते हैं।

## डिफ़ॉल्ट व्यवहार

`fill` डिफ़ॉल्ट रूप से `true` है: `intlayer fill` अनुवाद content फ़ाइल में ही लिखता है, जब तक उसका content rule उन्हें कहीं और न भेजे। आप इसे बदल सकते हैं:

### वैश्विक कॉन्फ़िगरेशन विकल्प

1. **`fill: true` (डिफ़ॉल्ट)** - सभी locales को स्वचालित रूप से भरें और वर्तमान फ़ाइल को संपादित करें
2. **`fill: false`** - इस सामग्री फ़ाइल के लिए स्वचालित भरण अक्षम करें
3. **`fill: "./relative/path/to/file"`** - इस फ़ाइल में लिखें, path वर्तमान फ़ाइल से resolve होता है, और वर्तमान फ़ाइल नहीं बदलती
4. **`fill: "/absolute/path/to/file"`** - इस फ़ाइल में लिखें, path project root से resolve होता है (`intlayer.config.ts` में `baseDir`)
5. **`fill: "C:\\absolute\\path\\to\\file"`** - अपने operating system के इस absolute path में लिखें, जो project के अंदर हो
6. **`fill: { [key in Locales]?: string }`** - प्रत्येक locale के लिए निर्दिष्ट फ़ाइल को बनाएं/अपडेट करें

### v7 व्यवहार परिवर्तन

v7 में `autoFill` का नाम बदलकर `fill` किया गया और उसका व्यवहार बदला:

- **`fill: true`** - वर्तमान फ़ाइल को सभी locales के लिए भरी गई सामग्री के साथ फिर से लिखता है
- **`fill: "path/to/file"`** - निर्दिष्ट फ़ाइल को भरता है बिना वर्तमान फ़ाइल को संशोधित किए
- **`fill: false`** - auto-fill को पूरी तरह अक्षम करता है

path के साथ, content declaration files के बीच _master-slave_ संबंध बनता है: मुख्य (master) फ़ाइल source of truth है। इसे अपडेट करने के बाद, बदलाव derived (भरी गई) फ़ाइलों पर लागू करने के लिए `intlayer fill` चलाएँ।

### प्रति-लोकेल कस्टमाइज़ेशन

आप एक ऑब्जेक्ट का उपयोग करके प्रत्येक लोकेल के लिए व्यवहार को कस्टमाइज़ कर सकते हैं:

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.POLISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH], // अनुशंसित: t() पर "Property 'pl' is missing" type error से बचाता है
  },
  content: {
    content: "**/*.content.*",
    fill: {
      en: true, // अंग्रेजी के लिए वर्तमान फ़ाइल को भरें और संपादित करें
      fr: "./translations/fr.json", // फ्रेंच के लिए अलग फ़ाइल बनाएं
      pl: false, // Polish के लिए fill बंद करें
    },
  },
};

export default config;
```

```ts fileName="src/components/example/example.content.ts"
import { Locales, type Dictionary } from "intlayer";

const exampleContent = {
  key: "example",
  locale: Locales.ENGLISH,
  fill: "./example.content.json",
  content: {
    contentExample: "यह सामग्री का एक उदाहरण है",
  },
} satisfies Dictionary;

export default exampleContent;
```

ऊपर की फ़ाइल `fill` instruction का उपयोग करने वाली एक [per-locale content declaration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) है।

- [per-locale content declaration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

चलाएँ:

```bash packageManager="npm"
npx intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="yarn"
yarn intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="pnpm"
pnpm intlayer fill --file 'src/components/example/example.content.ts'
```

```bash packageManager="bun"
bun x intlayer fill --file 'src/components/example/example.content.ts'
```

Intlayer स्वचालित रूप से `src/components/example/example.content.json` पर derived declaration file जेनरेट करेगा, मुख्य फ़ाइल में पहले से घोषित नहीं किए गए सभी लोकेल को भरते हुए।

```json5 fileName="src/components/example/example.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "example",
  "content": {
    "contentExample": {
      "$t": {
        "fr": "Ceci est un exemple de contenu",
        "es": "Este es un ejemplo de contenido",
      },
    },
  },
  "filled": true,
}
```

इसके बाद, दोनों declaration files को एक एकल dictionary में मर्ज किया जाएगा, जिसे मानक `useIntlayer("example")` hook (react) / composable (vue) का उपयोग करके एक्सेस किया जा सकता है।

## Global Configuration

अनुवाद कहाँ जाते हैं, यह `intlayer.config.ts` में [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के `fill` field से सेट होता है। `fill: true` डिफ़ॉल्ट है, और `fill: false` fill को बंद करता है।

```ts fileName="intlayer.config.ts"
import { type IntlayerConfig, Locales } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
    requiredLocales: [Locales.ENGLISH, Locales.FRENCH],
  },
  content: [
    {
      // सभी .content फ़ाइलें: अनुवाद किसी दूसरी फ़ाइल में लिखे जाते हैं
      content: "**/*.content.*",
      fill: ({ fileName }) => `./${fileName}Filled.content.ts`,
    },
    {
      // किसी लाइब्रेरी की message फ़ाइलें: हर locale के लिए एक फ़ाइल
      format: "i18next",
      content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
    },
    {
      // Read-only स्रोत, अनुवाद किसी दूसरे फ़ोल्डर में
      content: ({ key }) => `/vendor/en/${key}.json`,
      readOnly: true,
      fill: {
        fr: ({ key }) => `/locales/fr/${key}.json`,
        es: false, // Spanish नहीं
      },
    },
  ],
};

export default config;
```

अनुवाद इस क्रम में जाते हैं: content फ़ाइल का `fill`, उसके rule का `fill`, rule का `content` अगर वह `{{locale}}` पर निर्भर है, वरना वही फ़ाइल।

## ऑटोफिल की गई फ़ाइल प्रारूप

सिफारिश की गई स्वरूप ऑटोफिल की गई घोषणा फ़ाइलों के लिए **JSON** है, जो स्वरूपण प्रतिबंधों से बचने में मदद करता है। हालांकि, Intlayer `.ts`, `.js`, `.mjs`, `.cjs`, और अन्य स्वरूपों का भी समर्थन करता है।

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "./example.filled.content.ts",
  content: {
    // आपकी सामग्री
  },
};
```

यह फ़ाइल इस स्थान पर उत्पन्न करेगा:

```
src/components/example/example.filled.content.ts
```

> `.js`, `.ts`, और समान फ़ाइलों का निर्माण इस प्रकार काम करता है:
>
> - यदि फ़ाइल पहले से मौजूद है, तो Intlayer इसे AST (Abstract Syntax Tree) का उपयोग करके पार्स करेगा ताकि प्रत्येक फ़ील्ड का पता लगाया जा सके और कोई भी गायब अनुवाद डाला जा सके।
> - यदि फ़ाइल मौजूद नहीं है, तो Intlayer इसे डिफ़ॉल्ट सामग्री घोषणा फ़ाइल टेम्पलेट का उपयोग करके उत्पन्न करेगा।

## पूर्ण पथ (Absolute Paths)

`fill` फ़ील्ड absolute paths भी support करता है, जो project root (`baseDir`) से resolve होते हैं।

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/example.content.json",
  content: {
    // आपकी सामग्री
  },
};
```

यह फ़ाइल इस स्थान पर उत्पन्न करेगा:

```
/messages/example.content.json
```

## प्रति-स्थानीय सामग्री घोषणा फ़ाइलों का स्वचालित निर्माण (Autogenerate Per-Locale Content Declaration Files)

`fill` फ़ील्ड **प्रति-स्थानीय** सामग्री घोषणा फ़ाइलों के निर्माण का भी समर्थन करता है।

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
    es: "./example.es.content.json",
  },
  content: {
    // आपकी सामग्री
  },
};
```

यह दो अलग-अलग फ़ाइलें उत्पन्न करेगा:

- `src/components/example/example.fr.content.json`
- `src/components/example/example.es.content.json`

> इस मामले में, यदि ऑब्जेक्ट में सभी स्थानीय भाषाएँ शामिल नहीं हैं, तो Intlayer बाकी स्थानीय भाषाओं की फ़ाइलें उत्पन्न करने से बचता है।

## विशिष्ट स्थानीय ऑटोफिल को फ़िल्टर करें (Filter Specific Locale Autofill)

`fill` फ़ील्ड के लिए एक ऑब्जेक्ट का उपयोग करने से आप फ़िल्टर लागू कर सकते हैं और केवल विशिष्ट स्थानीय फ़ाइलें उत्पन्न कर सकते हैं।

```ts fileName="src/components/example/example.content.ts"
const exampleContent = {
  key: "example",
  fill: {
    fr: "./example.fr.content.json",
  },
  content: {
    // आपकी सामग्री
  },
};
```

यह केवल फ्रेंच अनुवाद फ़ाइल उत्पन्न करेगा।

## पथ चर (Path Variables)

आप उत्पन्न फ़ाइलों के लिए लक्षित पथों को गतिशील रूप से हल करने के लिए `fill` पथ के अंदर वेरिएबल्स का उपयोग कर सकते हैं।

**उपलब्ध वेरिएबल्स:**

- `{{locale}}` – स्थानीय कोड (जैसे `fr`, `es`)
- `{{fileName}}` – फ़ाइल नाम (जैसे `index`)
- `{{key}}` – शब्दकोश कुंजी (जैसे `example`)

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "/messages/{{locale}}/{{key}}.content.json",
  content: {
    // आपकी सामग्री
  },
};
```

यह उत्पन्न करेगा:

- `/messages/fr/example.content.json`
- `/messages/es/example.content.json`

```ts fileName="src/components/example/index.content.ts"
const exampleContent = {
  key: "example",
  fill: "./{{fileName}}.{{locale}}.content.json",
  content: {
    // आपकी सामग्री
  },
};
```

यह उत्पन्न करेगा:

- `./index.fr.content.json`
- `./index.es.content.json`

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Intlayer AI से next-intl या i18next JSON files को auto translate कर सकता है?">

हाँ। files को एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) से declare करें, फिर `npx intlayer fill` चलाएँ। यह command library के format में missing translations लिखती है और मौजूदा translations को बनाए रखती है।

```ts fileName="intlayer.config.ts"
content: {
  format: "i18next",
  content: ({ locale, key }) => `/locales/${locale}/${key}.json`,
},
```

</Question>

<Question title="क्या intlayer fill मेरे मौजूदा translations को overwrite करता है?">

Default रूप से नहीं। `complete` mode हर locale में सिर्फ़ वही भरता है जो missing है और मौजूदा translations को skip करता है। अगर आप चाहते हैं कि AI हर locale का पूरा content दोबारा देखे, तो `--mode review` pass करें। किसी एक file को पूरी तरह बचाने के लिए, उसके content declaration में `fill: false` set करें, या उस content rule पर set करें जो उस file को cover करता है।

</Question>

<Question title="intlayer fill मेरी किसी content file को skip क्यों करता है?">

तीन चीज़ें check करें। file, या उसका content rule, `fill: false` set कर सकता है। पिछले run से generate हुई file के metadata में `filled: true` होता है, और Intlayer उसे दोबारा translate नहीं करता, इसलिए इसकी जगह source file edit करें। आख़िर में, यह command सिर्फ़ local declaration files पढ़ती है: Studio में manage किए गए content का अपना translation workflow होता है।

</Question>

</FAQ>
