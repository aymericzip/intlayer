---
createdAt: 2025-02-07
updatedAt: 2026-12-22
priority: 8
title: "कंटेंट डिक्लेरेशन फ़ाइलें (.content.ts)"
description: "कंपोनेंट के पास .content फ़ाइलों में बहुभाषी कंटेंट घोषित करें: समर्थित फ़ॉर्मैट, फ़ाइल एक्सटेंशन और Intlayer उन्हें कैसे खोजता है।"
keywords:
  - कंटेंट फ़ाइल
  - दस्तावेज़ीकरण
  - Intlayer
slugs:
  - doc
  - concept
  - content
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "JSON और YAML फ़ाइलों में कंटेंट नोड्स के `$` syntax का दस्तावेज़ीकरण"
  - version: 9.9.0
    date: 2026-11-25
    changes: "Schema वैलिडेशन गाइड का लिंक जोड़ा गया"
  - version: 9.1.0
    date: 2026-07-30
    changes: "चयन-आधारित सामग्री प्रस्तुत की गई"
  - version: 8.10.0
    date: 2026-05-19
    changes: "YAML और Markdown फ़ाइल स्वरूपों का समर्थन जोड़ें"
  - version: 8.9.0
    date: 2026-05-12
    changes: "Add `plural` content node type"
  - version: 8.0.0
    date: 2026-01-28
    changes: "`html` कंटेंट नोड प्रकार जोड़ें। Rename `live` import mode to `fetch` to better describe the underlying mechanism. शब्दकोश विकल्प `location` और `schema` जोड़ें"
  - version: 7.5.0
    date: 2025-12-13
    changes: "ICU और i18next प्रारूप समर्थन जोड़ा"
  - version: 6.0.0
    date: 2025-09-20
    changes: "फ़ील्ड्स दस्तावेज़ीकरण जोड़ा"
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास प्रारंभ किया"
author: aymericzip
---

# कंटेंट फ़ाइल

<iframe title="i18n, Markdown, JSON… सब कुछ प्रबंधित करने के लिए एकल समाधान | Intlayer" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/1VHgSY_j9_I?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## कंटेंट फ़ाइल क्या है?

Intlayer में एक कंटेंट फ़ाइल वह फ़ाइल होती है जिसमें शब्दकोश परिभाषाएँ होती हैं।  
ये फ़ाइलें आपके एप्लिकेशन की टेक्स्ट सामग्री, अनुवाद, और संसाधनों की घोषणा करती हैं।  
कंटेंट फ़ाइलों को Intlayer द्वारा संसाधित किया जाता है ताकि शब्दकोश बनाए जा सकें।

शब्दकोश अंतिम परिणाम होंगे जिन्हें आपका एप्लिकेशन `useIntlayer` हुक का उपयोग करके इम्पोर्ट करेगा।

### मुख्य अवधारणाएँ

#### शब्दकोश

शब्दकोश कुंजियों द्वारा व्यवस्थित सामग्री का एक संरचित संग्रह है। प्रत्येक शब्दकोश में शामिल हैं:

- **कुंजी**: शब्दकोश के लिए एक अद्वितीय पहचानकर्ता
- **सामग्री**: वास्तविक सामग्री मान (टेक्स्ट, संख्याएँ, ऑब्जेक्ट्स, आदि)
- **मेटाडेटा**: अतिरिक्त जानकारी जैसे शीर्षक, विवरण, टैग्स, आदि

#### कंटेंट फ़ाइल

कंटेंट फ़ाइल का उदाहरण:

```tsx fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { type ReactNode } from "react";
import {
  t,
  enu,
  plural,
  cond,
  select,
  gender,
  nest,
  md,
  html,
  insert,
  file,
  type Dictionary,
} from "intlayer";

interface Content {
  imbricatedContent: {
    imbricatedContent2: {
      stringContent: string;
      numberContent: number;
      booleanContent: boolean;
      javaScriptContent: string;
    };
  };
  multilingualContent: string;
  quantityContent: string;
  pluralContent: string;
  conditionalContent: string;
  selectContent: string;
  genderContent: string;
  markdownContent: never;
  htmlContent: never;
  externalContent: string;
  insertionContent: string;
  nestedContent: string;
  fileContent: string;
  jsxContent: ReactNode;
}

export default {
  key: "page",
  content: {
    imbricatedContent: {
      imbricatedContent2: {
        stringContent: "Hello World",
        numberContent: 123,
        booleanContent: true,
        javaScriptContent: `${process.env.NODE_ENV}`,
      },
    },
    multilingualContent: t({
      hi: "अंग्रेज़ी सामग्री",
      en: "English content",
      "en-GB": "English content (UK)",
      fr: "French content",
      es: "Spanish content",
    }),
    quantityContent: enu({
      "<-1": "माइनस एक से कम कार",
      "-1": "माइनस एक कार",
      "0": "कोई कार नहीं",
      "1": "एक कार",
      ">5": "कुछ कारें",
      ">19": "कई कारें",
    }),
    pluralContent: plural({
      one: "One car",
      other: "{{count}} cars",
    }),
    conditionalContent: cond({
      true: "सत्यापन सक्षम है",
      false: "सत्यापन अक्षम है",
    }),
    selectContent: select({
      draft: "यह पोस्ट एक ड्राफ्ट है",
      published: "यह पोस्ट लाइव है",
      fallback: "अज्ञात स्थिति",
    }),
    genderContent: gender({
      male: "वह एक डेवलपर है",
      female: "वह एक डेवलपर है",
      fallback: "वे एक डेवलपर हैं",
    }),
    insertionContent: insert("नमस्ते {{name}}!"),
    nestedContent: nest(
      "navbar", // नेस्ट करने के लिए शब्दकोश की कुंजी
      "login.button" // [वैकल्पिक] नेस्ट करने के लिए सामग्री का पथ
    ),
    fileContent: file("./path/to/file.txt"),
    externalContent: fetch("https://example.com").then((res) => res.json()),
    markdownContent: md("# मार्कडाउन उदाहरण"),
    htmlContent: html("<p>Hello <strong>World</strong></p>"),

    /*
     * केवल `react-intlayer` या `next-intlayer` का उपयोग करते समय उपलब्ध
     */
    jsxContent: <h1>मेरा शीर्षक</h1>,
  },
} satisfies Dictionary<Content>; // [वैकल्पिक] Dictionary सामान्य है और आपको अपने शब्दकोश के स्वरूपण को मजबूत करने की अनुमति देता है
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "imbricatedContent": {
      "imbricatedContent2": {
        "stringContent": "नमस्ते दुनिया",
        "numberContent": 123,
        "booleanContent": true,
      },
      "imbricatedArray": [1, 2, 3],
    },
    "multilingualContent": {
      "$t": {
        "en": "English content",
        "en-GB": "English content (UK)",
        "fr": "French content",
        "es": "Spanish content",
      },
    },
    "quantityContent": {
      "$enu": {
        "0": "कोई कार नहीं",
        "1": "एक कार",
        "<-1": "माइनस एक से कम कार",
        "-1": "माइनस एक कार",
        ">5": "कुछ कारें",
        ">19": "कई कारें",
      },
    },
    "pluralContent": {
      "$plural": {
        "one": "One car",
        "other": "{{count}} cars",
      },
    },
    "conditionalContent": {
      "$cond": {
        "true": "सत्यापन सक्षम है",
        "false": "सत्यापन अक्षम है",
      },
    },
    "selectContent": {
      "$select": {
        "draft": "यह पोस्ट एक ड्राफ्ट है",
        "published": "यह पोस्ट लाइव है",
        "fallback": "अज्ञात स्थिति",
      },
    },
    "genderContent": {
      "$gender": {
        "male": "वह एक डेवलपर है",
        "female": "वह एक डेवलपर है",
        "fallback": "वे एक डेवलपर हैं",
      },
    },
    "insertionContent": { "$insert": "नमस्ते {{name}}!" },
    "nestedContent": { "$nest": "app" },
    "markdownContent": { "$md": "# मार्कडाउन उदाहरण" },
    "htmlContent": { "$html": "<p>Hello <strong>World</strong></p>" },
    "fileContent": { "$file": "./path/to/file.txt" },
    "jsxContent": {
      "type": "h1",
      "key": null,
      "ref": null,
      "props": {
        "children": ["मेरा शीर्षक"],
      },
    },
  },
}
```

#### कंटेंट नोड्स

कंटेंट नोड्स शब्दकोश सामग्री के निर्माण खंड होते हैं। ये हो सकते हैं:

- **प्रिमिटिव मान**: स्ट्रिंग्स, संख्याएँ, बूलियन, नल, अपरिभाषित
- **टाइप्ड नोड्स**: विशेष सामग्री प्रकार जैसे अनुवाद, शर्तें, मार्कडाउन, आदि
- **फंक्शन्स**: गतिशील सामग्री जिसे रनटाइम पर मूल्यांकन किया जा सकता है [देखें फंक्शन फेचिंग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/function_fetching.md)
- **Plural Content**: See Plural Content [See Plural Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- **नेस्टेड कंटेंट**: अन्य शब्दकोशों के संदर्भ

#### कंटेंट प्रकार

Intlayer टाइप्ड नोड्स के माध्यम से विभिन्न कंटेंट प्रकारों का समर्थन करता है:

- **अनुवाद सामग्री**: बहुभाषी पाठ जिसमें स्थानीय-विशिष्ट मान होते हैं [देखें अनुवाद सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md)
- **शर्त सामग्री**: बूलियन अभिव्यक्तियों पर आधारित सशर्त सामग्री [देखें शर्त सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/condition.md)
- **सूची सामग्री**: सामग्री जो सूचीबद्ध मानों के आधार पर भिन्न होती है [देखें सूची सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md)
- **प्रविष्टि सामग्री**: ऐसी सामग्री जिसे अन्य सामग्री में डाला जा सकता है [देखें प्रविष्टि सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- **मार्कडाउन सामग्री**: मार्कडाउन प्रारूप में समृद्ध पाठ सामग्री [देखें मार्कडाउन सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- **HTML सामग्री**: समृद्ध HTML सामग्री जो मानक टैग या कस्टम कंपोनेंट्स का उपयोग कर सकती है [देखें HTML सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/html.md)
- **नेस्टेड सामग्री**: अन्य शब्दकोशों के संदर्भ [देखें नेस्टेड सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/nesting.md)
- **लिंग सामग्री**: लिंग के आधार पर भिन्न सामग्री [देखें लिंग सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- **चयन-आधारित सामग्री**: किसी मनमाने स्ट्रिंग मान के आधार पर गतिशील रूप से प्रदर्शित होने वाली सामग्री [देखें चयन-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md)
- **फ़ाइल सामग्री**: बाहरी फ़ाइलों के संदर्भ [देखें फ़ाइल सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md)

## शब्दकोश संरचना

Intlayer में एक शब्दकोश `Dictionary` प्रकार द्वारा परिभाषित किया जाता है और इसमें कई गुण होते हैं जो इसके व्यवहार को नियंत्रित करते हैं:

### आवश्यक गुण

#### `key` (string)

शब्दकोश के लिए पहचानकर्ता। यदि कई शब्दकोशों की एक ही कुंजी होती है, तो Intlayer उन्हें स्वचालित रूप से मर्ज कर देगा।

> kebab-case नामकरण कन्वेंशन का उपयोग करें (जैसे, `"about-page-meta"`)।

#### Content (string | number | boolean | object | array | function)

`content` गुण में वास्तविक शब्दकोश डेटा होता है और यह निम्नलिखित का समर्थन करता है:

- **प्राथमिक मान**: स्ट्रिंग, संख्या, बूलियन, null, undefined
- **टाइप किए गए नोड्स**: Intlayer के सहायक फ़ंक्शंस का उपयोग करके विशेष सामग्री प्रकार
- **नेस्टेड ऑब्जेक्ट्स**: जटिल डेटा संरचनाएं
- **ऐरे**: सामग्री के संग्रह
- **फ़ंक्शंस**: गतिशील सामग्री मूल्यांकन

### वैकल्पिक गुण

#### `title` (string)

शब्दकोश के लिए मानव-पठनीय शीर्षक जो इसे संपादकों और CMS सिस्टम में पहचानने में मदद करता है। यह विशेष रूप से तब उपयोगी होता है जब बड़ी संख्या में शब्दकोशों का प्रबंधन किया जा रहा हो या जब कंटेंट प्रबंधन इंटरफेस के साथ काम किया जा रहा हो।

**उदाहरण:**

```typescript
{
  key: "about-page-meta",
  title: "About Page Metadata",
  content: { /* ... */ }
}
```

#### `description` (string)

विस्तृत विवरण जो शब्दकोश के उद्देश्य, उपयोग दिशानिर्देशों, और किसी भी विशेष विचारों को समझाता है। यह विवरण AI-संचालित अनुवाद निर्माण के संदर्भ के रूप में भी उपयोग किया जाता है, जिससे अनुवाद की गुणवत्ता और स्थिरता बनाए रखना संभव होता है।

**उदाहरण:**

```typescript
{
  key: "about-page-meta",
  description: [
    "This dictionary manages the metadata of the About Page",
    "SEO के लिए अच्छी प्रथाओं पर विचार करें:",
    "- शीर्षक 50 से 60 अक्षरों के बीच होना चाहिए",
    "- विवरण 150 से 160 अक्षरों के बीच होना चाहिए",
  ].join('\n'),
  content: { /* ... */ }
}
```

#### `tags` (string[])

शब्दकोशों को वर्गीकृत और व्यवस्थित करने के लिए स्ट्रिंग्स की एक सूची। टैग अतिरिक्त संदर्भ प्रदान करते हैं और इन्हें संपादकों और CMS सिस्टम में फ़िल्टरिंग, खोजने, या शब्दकोशों को व्यवस्थित करने के लिए उपयोग किया जा सकता है।

**उदाहरण:**

```typescript
{
  key: "about-page-meta",
  tags: ["metadata", "about-page", "seo"],
  content: { /* ... */ }
}
```

#### `format` ('intlayer' | 'icu' | 'i18next')

शब्दकोश सामग्री के लिए उपयोग करने के लिए फ़ॉर्मेटर निर्दिष्ट करता है। यह विभिन्न संदेश फ़ॉर्मेटिंग सिंटैक्स का उपयोग करने की अनुमति देता है।

- `'intlayer'`: डिफ़ॉल्ट Intlayer फ़ॉर्मेटर।
- `'icu'`: ICU संदेश फ़ॉर्मेटिंग का उपयोग करता है।
- `'i18next'`: i18next संदेश फ़ॉर्मेटिंग का उपयोग करता है।

**उदाहरण:**

```typescript
{
  key: "my-dictionary",
  format: "icu",
  content: {
    message: "Hello {name}, you have {count, plural, one {# message} other {# messages}}"
  }
}
```

#### `locale` (LocalesValues)

शब्दकोश को प्रति-स्थानिक शब्दकोश में परिवर्तित करता है जहाँ सामग्री में घोषित प्रत्येक फ़ील्ड स्वचालित रूप से एक अनुवाद नोड में परिवर्तित हो जाएगा। जब यह गुण सेट किया जाता है:

- शब्दकोश को एकल-स्थान शब्दकोश के रूप में माना जाता है
- प्रत्येक फ़ील्ड उस विशिष्ट स्थान के लिए एक अनुवाद नोड बन जाती है
- इस संपत्ति का उपयोग करते समय आपको सामग्री में अनुवाद नोड्स (`t()`) का उपयोग नहीं करना चाहिए
- यदि यह गायब है, तो शब्दकोश को बहुभाषी शब्दकोश माना जाएगा

> अधिक जानकारी के लिए [Intlayer में प्रति-स्थान सामग्री घोषणा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) देखें।

- [Intlayer में प्रति-स्थान सामग्री घोषणा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

**उदाहरण:**

```jsonc
// प्रति-स्थान शब्दकोश
{
  "key": "about-page",
  "locale": "en",
  "content": {
    "title": "About Us", // यह 'en' के लिए एक अनुवाद नोड बन जाता है
    "description": "Learn more about our company",
  },
}
```

#### `schema` (SchemaKeys)

आपके Intlayer कॉन्फ़िगरेशन के `schemas` फ़ील्ड में घोषित schema का नाम। सेट होने पर, build के समय हर locale के लिए कंटेंट को इस schema से वैलिडेट किया जाता है, और आपके एडिटर में इसी से टाइप किया जाता है। देखें [Schema से डिक्शनरी वैलिडेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/schema.md).

**उदाहरण:**

```typescript fileName="intlayer.config.ts"
import { z } from "zod";

export default {
  schemas: {
    "seo-metadata": z.object({
      title: z.string().min(50).max(60),
      description: z.string().min(150).max(160),
    }),
  },
};
```

```typescript fileName="src/example.content.ts"
import { type Dictionary } from "intlayer";

const aboutPageMetaContent = {
  key: "about-page-meta",
  schema: "seo-metadata",
  content: {
    title: "About Our Company - Learn More About Us",
    description: "Discover our company's mission, values, and team.",
  },
} satisfies Dictionary;

export default aboutPageMetaContent;
```

#### `location` ('local' | 'remote' | 'hybrid' | string)

शब्दकोश के स्थान को इंगित करता है और नियंत्रित करता है कि यह CMS के साथ कैसे सिंक्रनाइज़ होता है:

- `'local'`: शब्दकोश केवल स्थानीय रूप से प्रबंधित किया जाता है। इसे दूरस्थ CMS पर पुश नहीं किया जाएगा। उस सामग्री के लिए उपयोग करें जो आपके कोडबेस में रहनी चाहिए।
- `'remote'`: शब्दकोश केवल दूरस्थ रूप से प्रबंधित किया जाता है। CMS पर पुश करने के बाद, यह स्थानीय फ़ाइल से अलग हो जाएगा। सामग्री लोड करने के समय, दूरस्थ शब्दकोश CMS से खींचा जाएगा। `remote` स्थान वाली `.content` फ़ाइल प्रारंभिक पुश के बाद अनदेखी की जाएगी।
- `'hybrid'`: शब्दकोश स्थानीय और दूरस्थ दोनों रूप से प्रबंधित किया जाता है। CMS पर पुश करने के बाद, यह सिंक्रनाइज़ रहेगा, स्थानीय फ़ाइल से परिवर्तन CMS पर पुश किए जाते हैं, और दूरस्थ परिवर्तन स्थानीय फ़ाइल में वापस खींचे जा सकते हैं।
- `string` (उदा. `'plugin'`): शब्दकोश एक प्लगइन या कस्टम स्रोत द्वारा प्रबंधित किया जाता है। जब आप इसे पुश करने का प्रयास करेंगे, तो सिस्टम आपसे पूछेगा कि क्या करना है।

**उदाहरण:**

```typescript
{
  key: "about-page",
  location: "local", // सामग्री केवल आपके कोडबेस में रहती है
  content: {
    title: "About Us"
  }
}
```

#### `autoFill` (AutoFill)

बाहरी स्रोतों से शब्दकोश सामग्री को स्वचालित रूप से भरने के निर्देश। इसे वैश्विक रूप से `intlayer.config.ts` में या प्रति-शब्दकोश कॉन्फ़िगर किया जा सकता है। यह कई प्रारूपों का समर्थन करता है:

- **`true`**: सभी स्थानों के लिए ऑटो-फिल सक्षम करें
- **`string`**: एकल फ़ाइल या वेरिएबल्स के साथ टेम्पलेट का पथ
- **`object`**: प्रति-स्थान फ़ाइल पथ

**उदाहरण:**

```jsonc
// सभी स्थानों के लिए सक्षम करें
{
  "autoFill": true
}
// एकल फ़ाइल
{
  "autoFill": "./translations/aboutPage.content.json"
}
// वेरिएबल्स के साथ टेम्पलेट
{
  "autoFill": "/messages/{{locale}}/{{key}}/{{fileName}}.content.json"
}
// प्रति-स्थान विस्तृत कॉन्फ़िगरेशन
{
  "autoFill": {
    "en": "./translations/en/aboutPage.content.json",
    "fr": "./translations/fr/aboutPage.content.json",
    "es": "./translations/es/aboutPage.content.json"
  }
}
```

**उपलब्ध वेरिएबल्स:**

- `{{locale}}` – स्थान कोड (जैसे `fr`, `es`)
- `{{fileName}}` – फ़ाइल नाम (जैसे `example`)
- `{{key}}` – शब्दकोश कुंजी (जैसे `example`)

> अधिक जानकारी के लिए देखें [Intlayer में ऑटो-फिल कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md)।

- [Intlayer में ऑटो-फिल कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md)

##### `priority` (संख्या)

संघर्ष समाधान के लिए शब्दकोश की प्राथमिकता को दर्शाता है। जब कई शब्दकोशों में समान कुंजी होती है, तो सबसे उच्च प्राथमिकता संख्या वाला शब्दकोश अन्य को ओवरराइड कर देगा। यह सामग्री पदानुक्रम और ओवरराइड प्रबंधन के लिए उपयोगी है।

**उदाहरण:**

```typescript
// मूल शब्दकोश
{
  key: "welcome-message",
  priority: 1,
  content: { message: "स्वागत है!" }
}

// ओवरराइड शब्दकोश
{
  key: "welcome-message",
  priority: 10,
  content: { message: "हमारी प्रीमियम सेवा में आपका स्वागत है!" }
}
// यह मूल शब्दकोश को ओवरराइड करेगा
```

#### `item` (संख्या)

Collections के संयोजन में उपयोग किया जाने वाला, यह फ़ील्ड किसी कलेक्शन में आइटम की स्थिति को परिभाषित करता है। यह आपको स्थानीयकृत आइटमों के व्यवस्थित संग्रह बनाने की अनुमति देता है जिन्हें रनटाइम पर इंडेक्स द्वारा चुना जा सकता है।

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md)

**उदाहरण:**

```typescript
{
  key: "faq",
  item: 1,
  content: {
    question: "What is Intlayer?",
    answer: "An i18n toolkit."
  }
}
```

> अधिक जानकारी के लिए [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md) देखें।

- [Collections](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md)

#### `variant` (स्ट्रिंग)

Variants के संयोजन में उपयोग किया जाने वाला, यह फ़ील्ड नामांकित सामग्री विकल्पों को परिभाषित करता. यह आपको कोड में बदलाव किए बिना रनटाइम पर एक ही शब्दकोश कुंजी के विभिन्न रूपों के बीच स्विच करने की अनुमति देता है (उदाहरण के लिए, A/B परीक्षण, मौसमी बैनर के लिए)। यदि प्रदान नहीं किया जाता है, तो इसे डिफ़ॉल्ट संस्करण माना जाता है।

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md)

**उदाहरण:**

```typescript
{
  key: "hero-banner",
  variant: "black_friday",
  content: {
    headline: "50 % off, today only",
    cta: "Shop now"
  }
}
```

> अधिक जानकारी के लिए [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md) देखें।

- [Variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md)

### CMS गुण

#### `version` (स्ट्रिंग)

रिमोट शब्दकोशों के लिए संस्करण पहचानकर्ता। यह ट्रैक करने में मदद करता है कि वर्तमान में कौन सा संस्करण उपयोग में है, विशेष रूप से रिमोट कंटेंट मैनेजमेंट सिस्टम के साथ काम करते समय उपयोगी।

#### `importMode` ('static' | 'dynamic' | 'fetch')

आयात मोड निर्धारित करता है कि आपका शब्दकोश आपके एप्लिकेशन में कैसे आयात किया जाता है।

- `'static'`: शब्दकोश बिल्ड समय पर स्थिर रूप से आयात किया जाता है। यह डिफ़ॉल्ट मोड है।
- `'dynamic'`: शब्दकोश suspense API का उपयोग करके रनटाइम पर गतिशील रूप से आयात किया जाता है।
- `'fetch'`: शब्दकोश Live Content API का उपयोग करके गतिशील रूप से आयात किया जाता है।

यदि सेट किया गया है, तो यह गुण `intlayer.config.ts` में परिभाषित वैश्विक `importMode` को ओवरराइड करता है।

### सिस्टम गुण (स्वचालित रूप से उत्पन्न)

ये गुण Intlayer द्वारा स्वचालित रूप से उत्पन्न किए जाते हैं और इन्हें मैन्युअल रूप से संशोधित नहीं किया जाना चाहिए:

#### `$schema` (स्ट्रिंग)

डिक्शनरी संरचना के सत्यापन के लिए उपयोग किया जाने वाला JSON स्कीमा। डिक्शनरी की अखंडता सुनिश्चित करने के लिए Intlayer द्वारा स्वचालित रूप से जोड़ा गया।

#### `id` (स्ट्रिंग)

रिमोट डिक्शनरीज़ के लिए, यह रिमोट सर्वर में डिक्शनरी का अद्वितीय पहचानकर्ता है। रिमोट कंटेंट को फेच और प्रबंधित करने के लिए उपयोग किया जाता है।

#### `localId` (LocalDictionaryId)

स्थानीय डिक्शनरीज़ के लिए अद्वितीय पहचानकर्ता। डिक्शनरी की पहचान करने और यह निर्धारित करने में मदद करने के लिए Intlayer द्वारा स्वचालित रूप से उत्पन्न किया गया कि यह स्थानीय है या रिमोट, साथ ही इसकी स्थिति।

#### `localIds` (LocalDictionaryId[])

मर्ज किए गए शब्दकोशों के लिए, यह एरे उन सभी शब्दकोशों के आईडीज़ को शामिल करता है जिन्हें एक साथ मर्ज किया गया था। मर्ज किए गए कंटेंट के स्रोत को ट्रैक करने में उपयोगी।

#### `filePath` (स्ट्रिंग)

स्थानीय शब्दकोश का फ़ाइल पथ, जो यह दर्शाता है कि शब्दकोश किस `.content` फ़ाइल से उत्पन्न हुआ था। डिबगिंग और स्रोत ट्रैकिंग में मदद करता है।

#### `versions` (स्ट्रिंग[])

रिमोट शब्दकोशों के लिए, यह एरे शब्दकोश के सभी उपलब्ध संस्करणों को शामिल करता है। यह ट्रैक करने में मदद करता है कि कौन से संस्करण उपयोग के लिए उपलब्ध हैं।

#### `autoFilled` (true)

यह दर्शाता है कि क्या शब्दकोश बाहरी स्रोतों से स्वचालित रूप से भरा गया है। संघर्ष की स्थिति में, बेस शब्दकोश स्वचालित रूप से भरे गए शब्दकोशों को ओवरराइड करेंगे।

#### `location` ('distant' | 'locale')

- `'locale'`: स्थानीय शब्दकोश (सामग्री फ़ाइलों से)
- `'distant'`: दूरस्थ शब्दकोश (बाहरी स्रोत से)

## कंटेंट नोड प्रकार

Intlayer कई विशेषीकृत कंटेंट नोड प्रकार प्रदान करता है जो बुनियादी प्रिमिटिव मानों का विस्तार करते हैं:

### अनुवाद सामग्री (`t`)

बहुभाषी सामग्री जो स्थानीय भाषा के अनुसार भिन्न होती है:

```typescript
import { t } from "intlayer";

// TypeScript/JavaScript
multilingualContent: t({
  en: "Welcome to our website",
  fr: "Bienvenue sur notre site web",
  es: "Bienvenido a nuestro sitio web",
});
```

> See [अनुवाद सामग्री (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md) for more information.

- [अनुवाद सामग्री (`t`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md)

### शर्त सामग्री (`cond`)

सामग्री जो बूलियन शर्तों के आधार पर बदलती है:

```typescript
import { cond } from "intlayer";

conditionalContent: cond({
  true: "User is logged in",
  false: "Please log in to continue",
});
```

> See [शर्त सामग्री (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/condition.md) for more information.

- [शर्त सामग्री (`cond`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/condition.md)

### गणना सामग्री (`enu`)

सूचीबद्ध मानों के आधार पर भिन्न सामग्री:

```typescript
import { enu } from "intlayer";

statusContent: enu({
  pending: "आपका अनुरोध लंबित है",
  approved: "आपका अनुरोध स्वीकृत हो गया है",
  rejected: "आपका अनुरोध अस्वीकृत कर दिया गया है",
});
```

> See [गणना सामग्री (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md) for more information.

- [गणना सामग्री (`enu`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md)

### Plural Content (`plural`)

Content that varies based on plural rules:

```typescript
import { plural } from "intlayer";

pluralContent: plural({
  one: "One car",
  other: "{{count}} cars",
});
```

> See [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md) for more information.

- [Plural Content Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)

### सम्मिलन सामग्री (`insert`)

सामग्री जिसे अन्य सामग्री में सम्मिलित किया जा सकता है:

```typescript
import { insert } from "intlayer";

insertionContent: insert("यह पाठ कहीं भी सम्मिलित किया जा सकता है");
```

> See [सम्मिलन सामग्री (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md) for more information.

- [सम्मिलन सामग्री (`insert`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)

### नेस्टेड सामग्री (`nest`)

अन्य शब्दकोशों के संदर्भ:

```typescript
import { nest } from "intlayer";

nestedContent: nest("about-page");
```

> See [नेस्टेड सामग्री (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/nesting.md) for more information.

- [नेस्टेड सामग्री (`nest`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/nesting.md)

### मार्कडाउन सामग्री (`md`)

मार्कडाउन प्रारूप में समृद्ध पाठ सामग्री:

```typescript
import { md } from "intlayer";

markdownContent: md(
  "# स्वागत\n\nयह **बोल्ड** टेक्स्ट है जिसमें [लिंक](https://example.com) शामिल हैं"
);
```

> See [मार्कडाउन सामग्री (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md) for more information.

- [मार्कडाउन सामग्री (`md`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)

### HTML सामग्री (`html`)

समृद्ध HTML सामग्री जो मानक टैग या कस्टम कंपोनेंट्स का उपयोग कर सकती है:

```typescript
import { html, file, t } from "intlayer";

// इनलाइन HTML
htmlContent: html("<p>Hello <strong>World</strong></p>");

// बाहरी फ़ाइलों से प्रति-लोकेल HTML
localizedHtmlContent: t({
  hi: html(file("./content.hi.html")),
  en: html(file("./content.en.html")),
});
```

> See [HTML सामग्री (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/html.md) for more information.

- [HTML सामग्री (`html`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/html.md)

### जेंडर सामग्री (`gender`)

लिंग के आधार पर भिन्न सामग्री:

```typescript
import { gender } from "intlayer";

genderContent: gender({
  male: "वह एक डेवलपर है",
  female: "वह एक डेवलपर है",
  fallback: "वे एक डेवलपर हैं",
});
```

> See [जेंडर सामग्री (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md) for more information.

- [जेंडर सामग्री (`gender`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)

### चयन-आधारित सामग्री (`select`)

किसी मनमाने स्ट्रिंग मान के आधार पर गतिशील रूप से प्रदर्शित होने वाली सामग्री, ICU `select` के बराबर:

```typescript
import { select } from "intlayer";

selectContent: select({
  draft: "This post is a draft",
  published: "This post is live",
  scheduled: "This post is scheduled",
  fallback: "Unknown status",
});
```

`select` का उपयोग तब करें जब विवेचक मात्रा (`enu`), बूलियन (`cond`), या लिंग (`gender`) न हो। इसे रनटाइम मान का उपयोग करके एक साधारण ऑब्जेक्ट को अनुक्रमित (indexing) करने पर प्राथमिकता दें: Intlayer कंपाइलर स्थिर रूप से गतिशील गणना की गई पहुंच का मूल्यांकन नहीं कर सकता है।

> See [चयन-आधारित सामग्री (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md) for more information.

- [चयन-आधारित सामग्री (`select`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md)

### फ़ाइल सामग्री (`file`)

बाहरी फ़ाइलों के संदर्भ:

```typescript
import { file } from "intlayer";

fileContent: file("./path/to/content.txt");
```

> See [फ़ाइल सामग्री (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md) for more information.

- [फ़ाइल सामग्री (`file`) Doc](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md)

## सामग्री फ़ाइलें बनाना

### बुनियादी सामग्री फ़ाइल संरचना

एक सामग्री फ़ाइल एक डिफ़ॉल्ट ऑब्जेक्ट निर्यात करती है जो `Dictionary` प्रकार को संतुष्ट करता है:

```typescript fileName="example.content.ts"
import { t, cond, nest, md, insert, file } from "intlayer";

export default {
  key: "welcome-page",
  title: "स्वागत पृष्ठ सामग्री",
  description: "मुख्य स्वागत पृष्ठ के लिए सामग्री जिसमें हीरो सेक्शन और फीचर्स शामिल हैं",
  tags: ["पृष्ठ", "स्वागत", "मुख्यपृष्ठ"],
  content: {
    hero: {
      title: t({
        en: "Welcome to Our Platform",
        fr: "Bienvenue sur Notre Plateforme",
        es: "Bienvenido a Nuestra Plataforma",
      }),
      subtitle: t({
        en: "Build amazing applications with ease",
        fr: "Construisez des applications incroyables avec facilité",
        es: "Construye aplicaciones increíbles con facilidad",
      }),
      cta: cond({
        true: t({
          en: "Get Started",
          fr: "Commencer",
          es: "Comenzar",
        }),
        false: t({
          en: "Sign Up",
          fr: "S'inscrire",
          es: "Registrarse",
        }),
      }),
    },
    features: [
      {
        title: t({
          en: "Easy to Use",
          fr: "Facile à Utiliser",
          es: "Fácil de Usar",
        }),
        description: t({
          en: "सभी कौशल स्तरों के लिए सहज इंटरफ़ेस",
          fr: "Interface intuitive pour tous les niveaux",
          es: "Interfaz intuitiva para todos los niveles",
        }),
      },
    ],
    documentation: nest("documentation"),
    readme: file("./README.md"),
  },
} satisfies Dictionary;
```

### JSON सामग्री फ़ाइल

आप JSON प्रारूप में सामग्री फ़ाइलें भी बना सकते हैं:

```json
{
  "key": "welcome-page",
  "title": "स्वागत पृष्ठ सामग्री",
  "description": "मुख्य स्वागत पृष्ठ के लिए सामग्री",
  "tags": ["पृष्ठ", "स्वागत"],
  "content": {
    "hero": {
      "title": {
        "$t": {
          "en": "हमारे प्लेटफ़ॉर्म में आपका स्वागत है",
          "fr": "Bienvenue sur Notre Plateforme"
        }
      },
      "subtitle": {
        "$t": {
          "en": "आसानी से अद्भुत एप्लिकेशन बनाएं",
          "fr": "Construisez des applications incroyables avec facilité"
        }
      }
    }
  }
}
```

### JSON और YAML में कंटेंट नोड्स

`.content.json` और `.content.yaml` फ़ाइलों में, कंटेंट नोड एक object होता है जिसमें एक `$` key होती है, जिसका नाम उस function पर रखा गया है जिसे आप TypeScript में call करते हैं:

| TypeScript             | JSON / YAML                            |
| ---------------------- | -------------------------------------- |
| `t({ en, fr })`        | `{ "$t": { "en": "…", "fr": "…" } }`   |
| `enu({ … })`           | `{ "$enu": { … } }`                    |
| `cond({ … })`          | `{ "$cond": { … } }`                   |
| `plural({ … })`        | `{ "$plural": { … } }`                 |
| `select({ … })`        | `{ "$select": { … } }`                 |
| `gender({ … })`        | `{ "$gender": { … } }`                 |
| `insert("…")`          | `{ "$insert": "…" }`                   |
| `md("…")`              | `{ "$md": "…" }`                       |
| `html("…")`            | `{ "$html": "…" }`                     |
| `file("./file.txt")`   | `{ "$file": "./file.txt" }`            |
| `nest("app", "title")` | `{ "$nest": "app", "$path": "title" }` |

```yaml fileName="src/welcome.content.yaml"
key: welcome-page
content:
  title:
    $t:
      en: Welcome to our platform
      fr: Bienvenue sur notre plateforme
  items:
    $plural:
      one: "{{count}} item"
      other: "{{count}} items"
    $variable: count
```

- **हर object में एक node key.** किसी node के options उसके बगल में `$` attributes होते हैं: `$plural` और `$select` पर `$variable`, और `$nest` पर `$path`।
- **नोड्स nest होते हैं.** `{ "$t": { "en": { "$insert": "Hi {{name}}" } } }` एक अनुवादित insertion है।
- **`content` के अंदर हर `$` key syntax है.** कोई अज्ञात `$` key, किसी सामान्य field के बगल में node key, एक object में दो node keys, या गलत node पर attribute एक error है जो फ़ाइल और content path (`content.title.$t.en`) बताता है।
- **`$` से शुरू होने वाले fields को escape करें.** field `$price` declare करने के लिए `"$$price"` लिखें। फ़ाइल के root पर `$schema` पर यह लागू नहीं होता।
- **Insertion explicit रहता है.** `{{name}}` वाली string तब तक string ही रहती है जब तक आप उसे `$insert` में wrap नहीं करते या `contentAutoTransformation` enable नहीं करते।

> v9 रूप `{ "nodeType": "translation", "translation": { … } }` में लिखी गई फ़ाइलों को `npx intlayer upgrade` convert करता है। [v10 migration notes](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/releases/v10.md#content-nodes-dollar-syntax-का-उपयोग-करते-हैं) देखें।

### Markdown सामग्री फ़ाइल

```markdown
---
key: welcome-page
locale: en
title: Welcome Page Content
description: Content for the main welcome page
tags:
  - page
  - welcome
---

# Welcome to Our Platform

## Build amazing applications with ease
```

### YAML सामग्री फ़ाइल

```yaml
key: welcome-page
title: Welcome Page Content
description: Content for the main welcome page
locale: "en"
tags:
  - page
  - welcome
content:
  hero:
    title: Welcome to Our Platform
    subtitle: Build amazing applications with ease
```

### प्रति-स्थान सामग्री फ़ाइलें

प्रति-स्थान शब्दकोशों के लिए, `locale` गुण निर्दिष्ट करें:

```typescript fileName="welcome-page.en.content.ts"
export default {
  key: "welcome-page",
  locale: "en",
  content: {
    hero: {
      title: "हमारे प्लेटफ़ॉर्म में आपका स्वागत है",
      subtitle: "आसानी से अद्भुत एप्लिकेशन बनाएं",
    },
  },
} satisfies Dictionary;
```

```typescript fileName="welcome-page.fr.content.ts"
export default {
  key: "welcome-page",
  locale: "fr",
  content: {
    hero: {
      title: "Notre Plateforme में आपका स्वागत है",
      subtitle: "आसानी से अद्भुत एप्लिकेशन बनाएं",
    },
  },
} satisfies Dictionary;
```

## सामग्री फ़ाइल एक्सटेंशन

Intlayer आपको अपनी सामग्री घोषणा फ़ाइलों के एक्सटेंशनों को अनुकूलित करने की अनुमति देता है। यह अनुकूलन बड़े पैमाने पर परियोजनाओं के प्रबंधन में लचीलापन प्रदान करता है और अन्य मॉड्यूल के साथ संघर्ष से बचने में मदद करता है।

### डिफ़ॉल्ट एक्सटेंशन

डिफ़ॉल्ट रूप से, Intlayer निम्नलिखित एक्सटेंशनों वाली सभी फ़ाइलों को सामग्री घोषणाओं के लिए देखता है:

- `.content.json`
- `.content.json5`
- `.content.jsonc`
- `.content.ts`
- `.content.tsx`
- `.content.js`
- `.content.jsx`
- `.content.mjs`
- `.content.mjx`
- `.content.cjs`
- `.content.cjx`
- `.content.md`
- `.content.mdx`
- `.content.yaml`
- `.content.yml`

ये डिफ़ॉल्ट एक्सटेंशन अधिकांश अनुप्रयोगों के लिए उपयुक्त हैं। हालांकि, जब आपकी विशिष्ट आवश्यकताएँ होती हैं, तो आप कस्टम एक्सटेंशन परिभाषित कर सकते हैं ताकि बिल्ड प्रक्रिया को सुव्यवस्थित किया जा सके और अन्य घटकों के साथ संघर्ष के जोखिम को कम किया जा सके।

> सामग्री घोषणा फ़ाइलों की पहचान के लिए Intlayer द्वारा उपयोग किए जाने वाले फ़ाइल एक्सटेंशन को अनुकूलित करने के लिए, आप उन्हें Intlayer कॉन्फ़िगरेशन फ़ाइल में निर्दिष्ट कर सकते हैं। यह तरीका बड़े पैमाने पर परियोजनाओं के लिए लाभकारी है जहाँ वॉच प्रक्रिया के दायरे को सीमित करने से बिल्ड प्रदर्शन में सुधार होता है।

## उन्नत अवधारणाएँ

### शब्दकोश मर्जिंग

जब कई शब्दकोशों की एक ही कुंजी होती है, तो Intlayer उन्हें स्वचालित रूप से मर्ज करता है। मर्जिंग व्यवहार कई कारकों पर निर्भर करता है:

- **प्राथमिकता**: उच्च `priority` मान वाले शब्दकोश निम्न मान वाले शब्दकोशों को ओवरराइड करते हैं
- **ऑटो-फिल बनाम बेस**: बेस शब्दकोश ऑटो-फिल किए गए शब्दकोशों को ओवरराइड करते हैं
- **स्थान**: स्थानीय शब्दकोश दूरस्थ शब्दकोशों को ओवरराइड करते हैं (जब प्राथमिकताएँ समान हों)

### टाइप सुरक्षा

Intlayer सामग्री फ़ाइलों के लिए पूर्ण TypeScript समर्थन प्रदान करता है:

```typescript
// अपनी सामग्री प्रकार परिभाषित करें
interface WelcomePageContent {
  hero: {
    title: string;
    subtitle: string;
    cta: string;
  };
  features: Array<{
    title: string;
    description: string;
  }>;
}

// इसे अपने शब्दकोश में उपयोग करें
export default {
  key: "welcome-page",
  content: {
    // TypeScript ऑटोकंप्लीट और टाइप जांच प्रदान करेगा
    hero: {
      title: "Welcome",
      subtitle: "Build amazing apps",
      cta: "Get Started",
    },
  },
} satisfies Dictionary<WelcomePageContent>;
```

### नोड इम्ब्रिकेशन

आप बिना किसी समस्या के एक फ़ंक्शन को दूसरे फ़ंक्शन के अंदर इम्ब्रिकेट कर सकते हैं।

उदाहरण :

```javascript fileName="src/example.content.tsx" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, enu, cond, nest, md, type Dictionary } from "intlayer";

const getName = async () => "John Doe";

export default {
  key: "page",
  content: {
    // `getIntlayer('page','en').hiMessage` लौटाता है `['Hi', ' ', 'John Doe']`
    hiMessage: [
      t({
        en: "Hi",
        fr: "Salut",
        es: "Hola",
      }),
      " ",
      getName(),
    ],
    // संयोजित सामग्री जिसमें condition, enumeration, और बहुभाषी सामग्री इम्ब्रिकेट की गई है
    // `getIntlayer('page','en').advancedContent(true)(10)` लौटाता है 'Multiple items found'
    advancedContent: cond({
      true: enu({
        "0": t({
          en: "No items found",
          fr: "Aucun article trouvé",
          es: "No se encontraron artículos",
        }),
        "1": t({
          en: "एक आइटम मिला",
          fr: "Un article trouvé",
          es: "Se encontró un artículo",
        }),
        ">1": t({
          en: "कई आइटम मिले",
          fr: "Plusieurs articles trouvés",
          es: "Se encontraron múltiples artículos",
        }),
      }),
      false: t({
        en: "कोई मान्य डेटा उपलब्ध नहीं है",
        fr: "Aucune donnée valide disponible",
        es: "No hay datos válidos disponibles",
      }),
    }),
  },
} satisfies Dictionary;
```

```json5 fileName="src/example.content.json"  contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "page",
  "content": {
    "hiMessage": [
      {
        "$t": {
          en: "Hi",
          fr: "Salut",
          es: "Hola",
        },
      },
      " ",
      "John Doe",
    ],
    "advancedContent": {
      "$cond": {
        true: {
          "$enu": {
            "0": {
              "$t": {
                "en": "कोई आइटम नहीं मिला",
                "fr": "Aucun article trouvé",
                "es": "No se encontraron artículos",
              },
            },
            "1": {
              "$t": {
                "en": "एक आइटम मिला",
                "fr": "Un article trouvé",
                "es": "Se encontró un artículo",
              },
            },
            ">1": {
              "$t": {
                "en": "कई आइटम मिले",
                "fr": "Plusieurs articles trouvés",
                "es": "Se encontraron múltiples artículos",
              },
            },
          },
        },
        "false": {
          "$t": {
            "en": "कोई मान्य डेटा उपलब्ध नहीं है",
            "fr": "Aucune donnée valide disponible",
            "es": "No hay datos válidos disponibles",
          },
        },
      },
    },
  },
}
```

### सर्वोत्तम प्रथाएँ

1. **नामकरण सम्मेलन**:
   - शब्दकोश कुंजियों के लिए kebab-case का उपयोग करें (`"about-page-meta"`)
   - संबंधित सामग्री को एक ही कुंजी उपसर्ग के तहत समूहित करें

2. **सामग्री संगठन**:
   - संबंधित सामग्री को एक ही शब्दकोश में एक साथ रखें
   - जटिल सामग्री संरचनाओं को व्यवस्थित करने के लिए नेस्टेड ऑब्जेक्ट्स का उपयोग करें
   - वर्गीकरण के लिए टैग का उपयोग करें
   - गायब अनुवादों को स्वचालित रूप से भरने के लिए `autoFill` का उपयोग करें

3. **प्रदर्शन**:
   - देखे गए फ़ाइलों के दायरे को सीमित करने के लिए सामग्री कॉन्फ़िगरेशन को समायोजित करें
   - केवल तब लाइव शब्दकोश का उपयोग करें जब वास्तविक समय अपडेट आवश्यक हों, (जैसे A/B परीक्षण, आदि)
   - सुनिश्चित करें कि बिल्ड ट्रांसफ़ॉर्मेशन प्लगइन (`@intlayer/swc`, या `@intlayer/babel`) सक्षम है ताकि बिल्ड समय पर शब्दकोश का अनुकूलन किया जा सके
