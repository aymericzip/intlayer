---
createdAt: 2026-08-23
updatedAt: 2026-12-23
priority: 9
title: "Elysia i18n - अपने ऐप्लिकेशन को अनुवाद करने के लिए संपूर्ण गाइड"
description: "Elysia में Intlayer सेट करें: प्लगइन से हर रिक्वेस्ट पर लोकेल पहचानें, API रिस्पॉन्स का अनुवाद करें और Bun पर कंटेंट टाइप्ड रखें।"
keywords:
  - Internationalization
  - Documentation
  - Intlayer
  - Elysia
  - JavaScript
  - Backend
slugs:
  - doc
  - environment
  - elysia
applicationTemplate: https://github.com/aymericzip/intlayer-elysia-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 9.4.0
    date: 2026-08-24
    changes: "गाइड को Elysia टेम्पलेट के अनुरूप बनाया गया (context टाइपिंग, Bun सेटअप, स्क्रिप्ट्स)। init Elysia plugin"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी Elysia backend वेबसाइट का अनुवाद करें

`elysia-intlayer`, Elysia के लिए एक अंतर्राष्ट्रीयकरण (i18n) plugin है। यह क्लाइंट की प्राथमिकताओं के अनुसार आपके backend के responses को localize करता है।

> GitHub पर [package कार्यान्वयन देखें](https://github.com/aymericzip/intlayer/tree/main/packages/elysia-intlayer)।

## व्यावहारिक उपयोग के मामले

- **उपयोगकर्ता की भाषा में बैकएंड त्रुटियां प्रदर्शित करना**: उपयोगकर्ता की मातृभाषा में त्रुटि संदेश समझने में आसान और कम निराशाजनक होते हैं, खासकर front-end के toasts या modals में दिखने वाले डायनामिक संदेश।
- **बहुभाषी सामग्री प्राप्त करना**: डेटाबेस की सामग्री कई भाषाओं में दें, जैसे ई-कॉमर्स साइट या CMS के उत्पाद विवरण और लेख।
- **बहुभाषी ईमेल भेजना**: प्राप्तकर्ता की भाषा में लेन-देन ईमेल, मार्केटिंग अभियान और सूचनाएं engagement और प्रभावशीलता बढ़ाती हैं।
- **बहुभाषी पुश नोटिफिकेशन**: मोबाइल पर उपयोगकर्ता की पसंदीदा भाषा में push सूचनाएं अधिक प्रासंगिक लगती हैं और कार्रवाई के लिए प्रेरित करती हैं, जिससे interaction और retention बेहतर होता है।
- **अन्य संचार**: SMS, सिस्टम अलर्ट और UI अपडेट उपयोगकर्ता की भाषा में अधिक स्पष्ट होते हैं।

Backend का अंतर्राष्ट्रीयकरण सांस्कृतिक भिन्नताओं का सम्मान करता है और आपकी सेवाओं को वैश्विक बाज़ारों तक बढ़ाने में मदद करता है।

## शुरुआत करें

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-elysia-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

[Application Template](https://github.com/aymericzip/intlayer-elysia-template) को GitHub पर देखें।

### `intlayer init` के साथ क्विक सेटअप

अपने प्रोजेक्ट के रूट में `init` कमांड चलाएँ:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

यह Elysia और आपके पैकेज मैनेजर को पहचानता है, फिर:

- Intlayer पैकेज इंस्टॉल करता है
- `intlayer.config.ts` कॉन्फ़िगरेशन फ़ाइल बनाता है
- Intlayer टाइप्स को `tsconfig.json` में और `.intlayer` को `.gitignore` में जोड़ता है
- आपके सर्वर की एंट्री फ़ाइल में Intlayer प्लगइन रजिस्टर करता है (`.use(intlayer())`)
- अगर आपका प्रोजेक्ट ESLint, oxlint या Prettier इस्तेमाल करता है, तो Intlayer के lint और Prettier प्लगइन रजिस्टर करता है

`--interactive` के साथ, यह यह भी पूछता है कि आप अपना कंटेंट कैसे डिक्लेयर करते हैं, फिर आपको वैकल्पिक टूल जोड़ने देता है: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो नीचे दिया गया इंस्टॉलेशन और सेटअप पूरा हो चुका है: बनी हुई फ़ाइलें जाँचें और `intlayer.config.ts` में अपने locales जोड़ें।

### इंस्टॉलेशन

अपने पैकेज मैनेजर से पैकेज इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer elysia-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer elysia-intlayer
```

```bash packageManager="yarn"
yarn add intlayer elysia-intlayer
```

```bash packageManager="bun"
bun add intlayer elysia-intlayer
```

### सेटअप

अपने प्रोजेक्ट रूट में `intlayer.config.ts` बनाएं:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    /**
     * डिफ़ॉल्ट locale, जिसे fallback के रूप में उपयोग किया जाता है यदि अनुरोधित locale नहीं मिलता।
     */
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### अपनी सामग्री घोषित करें

अनुवाद रखने के लिए अपनी सामग्री घोषित करें:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      hi: "अंग्रेजी में लौटाई गई सामग्री का उदाहरण",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="src/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "hi": "अंग्रेजी में लौटाई गई सामग्री का उदाहरण",
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "es": "Ejemplo de contenido devuelto en español"
      }
    }
  }
}
```

> आपके content declarations आपके एप्लिकेशन में कहीं भी परिभाषित हो सकते हैं: प्रोजेक्ट की सभी `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` फ़ाइलें पढ़ी जाती हैं। उन्हें कहाँ खोजा जाए यह सीमित करने के लिए, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें।

- [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

### Elysia Application Setup

`.use(intlayer())` से plugin register करें। यह हर route context में एक `intlayer` object inject करता है, जिसमें तय की गई locale और अनुवाद helpers होते हैं:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer } from "elysia-intlayer";

const app = new Elysia()
  // अंतर्राष्ट्रीयकरण plugin को लोड करें
  .use(intlayer())
  // Routes
  .get("/", ({ intlayer }) => ({
    // इस request के लिए उपयोग किया जाने वाला Locale, `Accept-Language` negotiated या storage से पढ़ा गया
    locale: intlayer.locale,
    greeting: intlayer.t({
      hi: "नमस्ते",
      en: "Hello",
      fr: "Bonjour",
      es: "Hola",
    }),
    content: intlayer.getIntlayer("index").exampleOfContent,
  }))
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
```

> Plugin अपना context एक **global** `derive` से register करता है, इसलिए `.use(intlayer())` के बाद register हुए हर route को typed `intlayer` object मिलता है।

Route context निम्नलिखित उपलब्ध कराता है:

| प्रॉपर्टी           | विवरण                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------ |
| `locale`          | इस अनुरोध के लिए उपयोग की जाने वाली locale, जिसमें `locale_storage` को `locale_detected` पर वरीयता मिलती है। |
| `locale_storage`  | क्लाइंट द्वारा cookie या header के माध्यम से स्पष्ट रूप से मांगी गई locale।                                       |
| `locale_detected` | अनुरोध के headers से नेगोशिएट की गई locale।                                                                |
| `defaultLocale`   | `intlayer.config.ts` में fallback के रूप में कॉन्फ़िगर की गई locale।                                           |
| `t`               | एक अनुवाद फ़ंक्शन।                                                                                         |
| `getIntlayer`     | कुंजी द्वारा dictionaries प्राप्त करने वाला फ़ंक्शन।                                                            |
| `getDictionary`   | dictionary ऑब्जेक्ट्स को प्रोसेस करने वाला फ़ंक्शन।                                                              |

यही helpers standalone भी export होते हैं। वे `AsyncLocalStorage` से मौजूदा request पहचानते हैं, इसलिए context की ज़रूरत नहीं:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Elysia } from "elysia";
import { intlayer, t, getDictionary, getIntlayer } from "elysia-intlayer";
import dictionaryExample from "./index.content";

const app = new Elysia()
  .use(intlayer())
  .get("/t_example", () =>
    t({
      hi: "अंग्रेजी में लौटाई गई सामग्री का उदाहरण",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      es: "Ejemplo de contenido devuelto en español",
    })
  )
  .get("/getIntlayer_example", () => getIntlayer("index").exampleOfContent)
  .get(
    "/getDictionary_example",
    () => getDictionary(dictionaryExample).exampleOfContent
  )
  .listen(3000);
```

> Request context पूरी request को कवर करता है, hooks और streamed body सहित, और कभी उसके बाहर लीक नहीं होता। Plugin द्वारा संभाली गई request के बाहर, standalone helpers कॉन्फ़िगर की गई default locale पर लौटते हैं।

### अपना एप्लिकेशन चलाएँ

अपने `package.json` में Intlayer स्क्रिप्ट्स जोड़ें। `intlayer build` आपके content declarations को `.intlayer` डायरेक्टरी में कंपाइल करता है और TypeScript टाइप्स जनरेट करता है:

```json fileName="package.json"
{
  "scripts": {
    "dev": "intlayer build && bun run --watch src/index.ts",
    "build": "intlayer build",
    "start": "bun run src/index.ts",
    "i18n:fill": "intlayer fill",
    "i18n:test": "intlayer test"
  }
}
```

फिर सर्वर शुरू करें:

```bash
bun run dev
```

`Accept-Language` के साथ locale negotiation का परीक्षण करें:

```bash
curl -H "Accept-Language: fr" http://localhost:3000/
# {"locale":"fr","greeting":"Bonjour","content":"Exemple de contenu renvoyé en français"}

curl -H "Accept-Language: es" http://localhost:3000/
# {"locale":"es","greeting":"Hola","content":"Ejemplo de contenido devuelto en español"}
```

> `bun run src/index.ts` से पहले `intlayer build` छोड़ सकते हैं: Elysia ऐप boot होने पर plugin भी dictionaries तैयार करता है। इसे पहले चलाने से editor में types sync रहते हैं और पहली request पर build का खर्च नहीं पड़ता।

### संगतता

`elysia-intlayer` पूरी तरह से संगत है:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/vite-intlayer/exports.md)

यह किसी भी अंतर्राष्ट्रीयकरण समाधान के साथ भी काम करता है, browsers और API requests में।

डिफ़ॉल्ट रूप से, प्लगइन locale को इस क्रम में हल करता है:

1. `INTLAYER_LOCALE` कुकी।
2. `x-intlayer-locale` हेडर।
3. `Accept-Language` हेडर negotiation।

आप locale डिटेक्शन के लिए उपयोग किए जाने वाले कुकी और हेडर को कस्टमाइज़ कर सकते हैं:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... अन्य configuration options
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

- [Intlayer कॉन्फ़िगरेशन (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

### TypeScript को कॉन्फ़िगर करें

TypeScript की static typing सुनिश्चित करती है कि हर translation key का हिसाब रहे, जिससे छूटे हुए अनुवाद घटते हैं और रखरखाव आसान होता है।

सुनिश्चित करें कि स्वतः बने types (डिफ़ॉल्ट रूप से `.intlayer/types/` में) आपके `tsconfig.json` में शामिल हैं:

```json5 fileName="tsconfig.json"
{
  // ... आपकी मौजूदा TypeScript कॉन्फ़िगरेशन
  "include": [
    // ... आपकी मौजूदा TypeScript कॉन्फ़िगरेशन
    ".intlayer/**/*.ts", // Auto-generated types शामिल करें
  ],
}
```

![home.content.ts में TypeScript त्रुटि: en अनुवाद गायब है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

### VS Code Extension

आधिकारिक **Intlayer VS Code Extension** इंस्टॉल करें:

- [VS Code Marketplace से Install करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

यह extension निम्नलिखित प्रदान करता है:

- **Autocompletion** translation keys के लिए।
- **Real-time error detection** missing translations के लिए।
- **Inline previews** translated content के लिए।
- **Quick actions** easily create और update translations के लिए।

- [Intlayer VS Code Extension documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

### Git Configuration

Intlayer द्वारा बनाई गई फ़ाइलें Git में commit न करें। अपनी `.gitignore` फ़ाइल में यह जोड़ें:

```plaintext fileName=".gitignore"
# Intlayer द्वारा उत्पन्न फ़ाइलों को अनदेखा करें
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Elysia अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

Elysia में अपनी कोई i18n परत नहीं है, इसलिए विकल्प हैं: hook में हाथ से जोड़ी गई `i18next` जैसी सामान्य library, या `elysia-intlayer` के ज़रिए `Intlayer`, जो आपके लिए plugin register करता है, हर request पर locale तय करता है, और आपके frontend जैसी ही typed सामग्री साझा करता है।

- **बुनियादी शब्दकोश**: बिना प्रकार या टूलिंग के।
- **`Intlayer`**: विशेष रूप से Bun और Elysia के लिए अनुकूलित, बिल्ड समय संकलन, सख्त TypeScript प्रकार और उच्च प्रदर्शन।

बैकएंड का अंतर्राष्ट्रीयकरण करने का मुख्य कारण यह है कि उपयोगकर्ता द्वारा पढ़े जाने वाले टेक्स्ट का एक बड़ा हिस्सा कभी भी फ्रंटएंड से होकर नहीं गुजरता: API त्रुटि संदेश, लेन-देन संबंधी ईमेल, पुश सूचनाएं, SMS और PDF निर्यात। इन्हें प्रति सत्र के बजाय प्रति अनुरोध हल की गई प्राप्तकर्ता की भाषा की आवश्यकता होती है।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)

</Question>
<Question title="i18n मेरे Elysia सर्वर बंडल आकार को कितना बढ़ाता है?">

पारंपरिक JSON कैटलॉग की तुलना में बहुत कम। Intlayer कंपाइलर बिल्ड समय पर शब्दकोशों को अनुकूलित करता है और प्रत्येक अनुरोध पर उन्हें फिर से पार्स नहीं करता है, जिससे मेमोरी उपयोग और कोल्ड स्टार्ट समय न्यूनतम रहता है। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) देखें।

- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)

</Question>
<Question title="क्या मैं अपने हैंडलर फिर से लिखे बिना `i18next` से माइग्रेट कर सकता हूँ?">

हाँ, और इसके दो रास्ते हैं। आप [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) के साथ content को धीरे-धीरे माइग्रेट कर सकते हैं। या आप अपनी मौजूदा API को पूरी तरह बनाए रख सकते हैं: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) बिल्कुल वही API प्रदान करते हैं जो `i18next` की है, लेकिन उसे Intlayer dictionaries परोसती हैं, इसलिए केवल imports बदलते हैं और handler code नहीं बदलता।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) आपकी `/messages/{locale}/{namespace}.json` फ़ाइलों को सत्य का स्रोत बनाए रखता है और दोनों दिशाओं में उनसे Intlayer dictionaries बनाता है। [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) gettext catalogs के लिए भी ऐसा ही करता है, और [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) आपको locales को एक फ़ाइल में समूहीकृत करने के बजाय भाषा के अनुसार content को विभाजित करने देते हैं।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` चलाएं और Intlayer आपकी source files को पढ़ता है, user facing strings को निकालता है और प्रत्येक के बगल में एक `.content` file लिखता है, इसलिए आप strings को एक catalog में एक-एक करके कॉपी करने के बजाय एक diff की समीक्षा करते हैं। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

पूर्ण स्वचालन के लिए, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) बिल्ड समय पर यही काम करता है और प्रत्येक परिवर्तन पर शब्दकोश उत्पन्न करता है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: एक कुंजी से सामग्री फ़ाइल तक जाएं, स्ट्रिंग्स निकालें, और कमांड पैलेट से build, fill, test, push और pull चलाएं।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP का समर्थन करने वाले किसी भी संपादक में परिभाषा पर जाएं, अनुवादित मान का पूर्वावलोकन देखें, और कुंजी पूर्णता प्राप्त करें। `i18next` कॉल को भी संभालता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए Intlayer दस्तावेज़ और CLI प्रदान करता है।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: केंद्रित कौशल जैसे `intlayer-config`, `intlayer-cli` और `intlayer-content`।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` नियम हार्डकोडेड स्ट्रिंग्स को चिह्नित करता है।

</Question>
<Question title="Intlayer को कैसे पता चलता है कि किस भाषा में जवाब देना है?">

`elysia-intlayer` पहले `INTLAYER_LOCALE` कुकी या `x-intlayer-locale` हेडर पढ़ता है, फिर `Accept-Language` को आपके घोषित लोकेल से मिलाता है, और आवश्यकता होने पर आपके डिफ़ॉल्ट लोकेल पर लौट आता है। `routing.storage` से कुकी और हेडर के नाम बदलें, ताकि API उस भाषा में उत्तर दे जिसे उपयोगकर्ता ने चुना है, न कि वह जो उनका ब्राउज़र बताता है। देखें [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)।

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="क्या Intlayer अनुरोध हैंडलिंग को धीमा करता है?">

नहीं। भाषा का पता लगाना बेहद हल्के मिडलवेयर (कुकी या Accept-Language पढ़कर) में किया जाता है। शब्दकोश बिल्ड समय पर संकलित होते हैं और मेमोरी में रहते हैं, इसलिए अनुरोध आने पर कोई डिस्क रीडिंग या स्ट्रिंग पार्सिंग नहीं होती है।

</Question>
<Question title="त्रुटि प्रतिक्रियाओं, ईमेल और पुश सूचनाओं को स्थानीयकृत कैसे करें?">

अनुरोध लोकेल के आधार पर `getIntlayer` या `t()` फ़ंक्शन को कॉल करके। यदि उपयोगकर्ता की भाषा डेटाबेस में संग्रहीत है, तो फ़ंक्शन को अनुरोध के बाहर पृष्ठभूमि नौकरियों के लिए स्पष्ट रूप से लक्षित लोकेल के साथ कॉल किया जा सकता है।

</Question>
<Question title="क्या Intlayer Bun रनटाइम के साथ पूरी तरह से संगत है?">

हाँ। Intlayer Bun पर मूल रूप से चलता है, तेज़ मॉड्यूल लोडिंग और सीधे TypeScript निष्पादन का लाभ उठाता है।

</Question>
<Question title="क्या मैं Elysia TypeBox स्कीमा में स्थानीयकृत त्रुटि संदेशों का उपयोग कर सकता हूँ?">

हाँ। `onError` हुक पर, आप स्कीमा सत्यापन त्रुटियों को पकड़ सकते हैं और Intlayer के माध्यम से स्थानीयकृत प्रतिक्रिया लौटा सकते हैं।

</Question>
<Question title="URL में लोकेल-आधारित रूटिंग का प्रबंधन कैसे करें?">

मार्गों में `/:locale/` पथ पैरामीटर का उपयोग करके और अज्ञात भाषाओं के लिए 404 लौटाकर।

</Question>
<Question title="मैं ऐप को AI के साथ स्वचालित रूप से कैसे अनुवाद करूँ?">

`npx intlayer fill` चलाएं। यह कमांड आपके चुने हुए LLM का उपयोग करके आपके अपने प्रदाता और API कुंजी के साथ लापता अनुवादों को भरता है, और `--git-diff` बदली गई फ़ाइलों तक संचालन को सीमित करता है। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) और [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="क्या Intlayer बहुवचन, लिंग और समृद्ध पाठ (rich text) का समर्थन करता है?">

हाँ: [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md), [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md), शर्तें, [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md), email bodies के लिए [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md), और संख्याओं, तारीखों व मुद्राओं के लिए [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)।

- [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [Intlayer में Markdown कंटेंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)

</Question>
<Question title="क्या मुझे सर्वर पर TypeScript autocompletion मिलता है?">

हाँ। Intlayer आपकी dictionaries के types को `.intlayer/types/intlayer.d.ts` में generate करता है, इसलिए जो key मौजूद नहीं है वह runtime पर खाली string के बजाय एक compile error बन जाती है। CI में `npx intlayer test` चलाएँ ताकि किसी घोषित locale में content गायब होने पर build fail हो जाए।

</Question>
<Question title="क्या frontend और backend एक ही content साझा कर सकते हैं?">

हाँ, और यही सामान्य सेटअप है। `elysia-intlayer` उसी घोषित content पर `react-intlayer`, `next-intlayer` और `vite-intlayer` के साथ काम करता है, इसलिए API response और किसी पेज दोनों में उपयोग होने वाला label केवल एक बार घोषित किया जाता है। देखें [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)।

- [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक उपयोग सहित। होस्टेड [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) एक वैकल्पिक सशुल्क सेवा है जिसे [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
