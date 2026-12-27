---
createdAt: 2025-04-18
updatedAt: 2026-12-26
priority: 8
title: "प्रति लोकेल कंटेंट डिक्लेरेशन फ़ाइलें"
description: Intlayer में प्रति-स्थान सामग्री कैसे घोषित करें यह जानें। विभिन्न प्रारूपों और उपयोग मामलों को समझने के लिए दस्तावेज़ का पालन करें।
keywords:
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - प्रति-स्थान
  - TypeScript
  - JavaScript
slugs:
  - doc
  - concept
  - per-locale-file
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Intlayer में `प्रति-स्थान` सामग्री घोषणा की घोषणा

Intlayer बहुभाषी सामग्री घोषित करने के दो तरीके समर्थित करता है:

- सभी अनुवादों के साथ एकल फ़ाइल
- प्रत्येक स्थान के लिए एक फ़ाइल (प्रति-स्थान प्रारूप)

इससे संभव होता है:

- अन्य i18n टूल्स से आसान माइग्रेशन
- स्वचालित अनुवाद वर्कफ़्लो के लिए समर्थन
- अनुवादों का स्पष्ट संगठन, अलग-अलग, स्थान-विशिष्ट फ़ाइलों में

## एकल फ़ाइल में कई अनुवाद

इस फ़ॉर्मैट का उपयोग तब करें जब:

- कोड में त्वरित पुनरावृत्ति के लिए।
- Studio के साथ सहज एकीकरण के लिए।

हर भाषा के लिए एक फ़ाइल लिखने हेतु `locale` फ़ील्ड सेट करें:

```tsx fileName="hello-world.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```js fileName="hello-world.content.cjs" contentDeclarationFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
// यह एक शब्दकोश है जो विभिन्न भाषाओं में सामग्री का प्रतिनिधित्व करता है
const helloWorldContent = {
  key: "hello-world",
  content: {
    multilingualContent: t({
      en: "Title of my component",
      es: "Título de mi componente",
    }),
  },
};

module.exports = helloWorldContent;
```

```json5 fileName="hello-world.hi.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "hi", // महत्वपूर्ण
  "content": {
    "multilingualContent": "मेरे कंपोनेंट का शीर्षक",
  },
}
```

```json fileName="hello-world.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "en": "Title of my component",
        "es": "Título de mi componente"
      }
    }
  }
}
```

> महत्वपूर्ण: `locale` फ़ील्ड Intlayer को बताता है कि फ़ाइल किस भाषा की है।

> नोट: दोनों फ़ॉर्मैट में फ़ाइल का नाम `*.content.{ts,tsx,js,jsx,mjs,cjs,json}` से मेल खाना चाहिए। `.[locale]` प्रत्यय केवल एक वैकल्पिक नामकरण परंपरा है।

### प्रति-लोकेल फ़ाइलों के लिए ग्लोबल कॉन्फ़िगरेशन

per-locale फ़ाइलों का डिफ़ॉल्ट locale `intlayer.config.ts` में सेट करें:

```ts
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    locale: Locales.ENGLISH,
  },
};

export default config;
```

तब per-locale फ़ाइलें डिफ़ॉल्ट रूप से अंग्रेज़ी होती हैं, `extract` कमांड और कंपाइलर से बनी `.content` फ़ाइलें भी। (देखें [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md), [Extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md).)

- [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

## प्रति-स्थान प्रारूप

इनके लिए आदर्श:

- आप अनुवादों को स्वतंत्र रूप से संस्करणित या ओवरराइड करना चाहते हैं।
- आप मशीन या मानव अनुवाद कार्यप्रवाहों को एकीकृत कर रहे हैं।

अधिकांश मामलों में अनुशंसित: सभी अनुवाद एक जगह रहते हैं।

```tsx fileName="hello-world.en.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH, // महत्वपूर्ण
  content: { multilingualContent: "मेरे घटक का शीर्षक" },
} satisfies Dictionary;

export default helloWorldContent;
```

```tsx fileName="hello-world.es.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.SPANISH, // महत्वपूर्ण
  content: { multilingualContent: "Título de mi componente" },
} satisfies Dictionary;

export default helloWorldContent;
```

```json5 fileName="hello-world.es.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "locale": "es", // महत्वपूर्ण
  "content": {
    "multilingualContent": "Título de mi componente",
  },
}
```

> Intlayer के विज़ुअल एडिटर के साथ, या कोड में अनुवाद प्रबंधित करते समय सबसे उपयुक्त।

## प्रारूपों का मिश्रण

एक ही content key के लिए दोनों फ़ॉर्मैट मिला सकते हैं। उदाहरण:

- अपनी मूल सामग्री को स्थैतिक रूप से एक फ़ाइल में घोषित करें जैसे कि index.content.ts।
- विशिष्ट अनुवादों को अलग-अलग फ़ाइलों में जोड़ें या ओवरराइड करें जैसे कि index.fr.content.ts या index.content.json।

उपयोगी जब:

- आप कोड में प्रारंभिक सामग्री संरचना को परिभाषित करना चाहते हैं।
- आप बाद में Studio या स्वचालित उपकरणों का उपयोग करके अनुवादों को समृद्ध या पूरा करने की योजना बनाते हैं।

```bash codeFormat="typescript"
.
└── Components
    └── MyComponent
        ├── index.content.ts
        ├── index.content.json
        └── index.ts
```

### उदाहरण

एक ही key वाली एक per-locale फ़ाइल और एक बहुभाषी फ़ाइल:

```tsx fileName="Components/MyComponent/index.content.ts"
import { Locales, type Dictionary } from "intlayer";

const helloWorldContent = {
  key: "hello-world",
  locale: Locales.ENGLISH,
  content: {
    multilingualContent: "मेरे घटक का शीर्षक",
    projectName: "मेरा प्रोजेक्ट",
  },
} satisfies Dictionary;

export default helloWorldContent;
```

```json fileName="Components/MyComponent/index.content.json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "hello-world",
  "content": {
    "multilingualContent": {
      "$t": {
        "fr": "Titre de mon composant",
        "es": "Título de mi componente"
      }
    }
  }
}
```

Intlayer स्वचालित रूप से बहुभाषी और प्रति-स्थान फ़ाइलों को मर्ज करता है।

```tsx fileName="Components/MyComponent/index.ts"
import { getIntlayer, Locales } from "intlayer";

const intlayer = getIntlayer("hello-world"); // डिफ़ॉल्ट लोकल ENGLISH है, इसलिए यह ENGLISH सामग्री लौटाएगा

console.log(JSON.stringify(intlayer, null, 2));
// परिणाम:
// {
//  "multilingualContent": "मेरे घटक का शीर्षक",
//  "projectName": "मेरा प्रोजेक्ट"
// }

const spanishContent = getIntlayer("hello-world", Locales.SPANISH);

console.log(JSON.stringify(spanishContent, null, 2));
// परिणाम:
// {
//  "multilingualContent": "Título de mi componente",
//  "projectName": "मेरा प्रोजेक्ट"
// }

const frenchContent = getIntlayer("hello-world", Locales.FRENCH);

console.log(JSON.stringify(frenchContent, null, 2));
// परिणाम:
// {
//  "multilingualContent": "Titre de mon composant",
//  "projectName": "मेरा प्रोजेक्ट"
// }
```

### स्वचालित अनुवाद निर्माण

अपनी पसंद की सेवा से छूटे अनुवाद भरने के लिए [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) का उपयोग करें।

- [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer में किसी एक language file से translation missing हो तो क्या होता है?">

missing field आपके `defaultLocale` से पढ़ी जाती है। `fr-CA` जैसे regional locale के लिए Intlayer पहले `fr` आज़माता है। fallback के बजाय missing values generate करने के लिए `npx intlayer fill` चलाएँ। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) देखें।

</Question>

<Question title="जब दो content files एक ही key और field declare करें तो कौन सी file जीतती है?">

Intlayer एक key share करने वाली सभी dictionaries को merge करता है, इसलिए अलग-अलग fields combine हो जाते हैं। एक ही field के लिए ज़्यादा `priority` वाली dictionary जीतती है, और हाथ से लिखी dictionaries auto-filled वालों को override करती हैं। Default रूप से local files remote content को भी override करती हैं। [dictionary merging](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) देखें।

</Question>

</FAQ>
