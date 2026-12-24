---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "Hono i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "Hono में Intlayer सेट करें: मिडलवेयर से हर रिक्वेस्ट पर लोकेल पहचानें, API रिस्पॉन्स का अनुवाद करें, Node, Bun या edge रनटाइम पर।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Intlayer
  - Hono
  - JavaScript
  - बैकएंड
slugs:
  - doc
  - environment
  - hono
applicationTemplate: https://github.com/aymericzip/intlayer-hono-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 7.5.9
    date: 2025-12-30
    changes: "init कमांड जोड़ें"
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास प्रारंभ करें"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी Hono बैकएंड वेबसाइट का अनुवाद करें

`hono-intlayer`, Hono के लिए एक अंतर्राष्ट्रीयकरण (i18n) middleware है। यह क्लाइंट की प्राथमिकताओं के अनुसार आपके backend के responses को localize करता है।

## व्यावहारिक उपयोग के मामले

- **उपयोगकर्ता की भाषा में बैकएंड त्रुटियां प्रदर्शित करना**: उपयोगकर्ता की मातृभाषा में त्रुटि संदेश समझने में आसान और कम निराशाजनक होते हैं, खासकर front-end के toasts या modals में दिखने वाले डायनामिक संदेश।

- **बहुभाषी सामग्री प्राप्त करना**: डेटाबेस की सामग्री कई भाषाओं में दें, जैसे ई-कॉमर्स साइट या CMS के उत्पाद विवरण और लेख।

- **बहुभाषी ईमेल भेजना**: प्राप्तकर्ता की भाषा में लेन-देन ईमेल, मार्केटिंग अभियान और सूचनाएं engagement और प्रभावशीलता बढ़ाती हैं।

- **बहुभाषी पुश सूचनाएं**: मोबाइल पर उपयोगकर्ता की पसंदीदा भाषा में push सूचनाएं अधिक प्रासंगिक लगती हैं और कार्रवाई के लिए प्रेरित करती हैं, जिससे interaction और retention बेहतर होता है।

- **अन्य संचार**: SMS, सिस्टम अलर्ट और UI अपडेट उपयोगकर्ता की भाषा में अधिक स्पष्ट होते हैं।

Backend का अंतर्राष्ट्रीयकरण सांस्कृतिक भिन्नताओं का सम्मान करता है और आपकी सेवाओं को वैश्विक बाज़ारों तक बढ़ाने में मदद करता है।

## शुरुआत करना

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-hono-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

See [Application Template](https://github.com/aymericzip/intlayer-hono-template) on GitHub.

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

यह Hono और आपके पैकेज मैनेजर को पहचानता है, फिर:

- Intlayer पैकेज इंस्टॉल करता है
- `intlayer.config.ts` कॉन्फ़िगरेशन फ़ाइल बनाता है
- Intlayer टाइप्स को `tsconfig.json` में और `.intlayer` को `.gitignore` में जोड़ता है
- आपके सर्वर की एंट्री फ़ाइल में Intlayer middleware रजिस्टर करता है (`app.use("*", intlayer())`)
- अगर आपका प्रोजेक्ट ESLint, oxlint या Prettier इस्तेमाल करता है, तो Intlayer के lint और Prettier प्लगइन रजिस्टर करता है

`--interactive` के साथ, यह यह भी पूछता है कि आप अपना कंटेंट कैसे डिक्लेयर करते हैं, फिर आपको वैकल्पिक टूल जोड़ने देता है: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो नीचे दिया गया इंस्टॉलेशन और सेटअप पूरा हो चुका है: बनी हुई फ़ाइलें जाँचें और `intlayer.config.ts` में अपने locales जोड़ें।

### स्थापना

अपने पैकेज मैनेजर से पैकेज इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer hono-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer hono-intlayer
```

```bash packageManager="yarn"
yarn add intlayer hono-intlayer
```

```bash packageManager="bun"
bun add intlayer hono-intlayer
```

### सेटअप

अपने प्रोजेक्ट रूट में `intlayer.config.ts` बनाएं:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH_MEXICO,
      Locales.SPANISH_SPAIN,
      Locales.HINDI,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### अपनी सामग्री घोषित करें

अनुवाद रखने के लिए अपनी सामग्री घोषित करें:

```typescript fileName="src/index.content.ts" contentDeclarationFormat={["typescript", "esm"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      hi: "हिंदी में लौटाई गई सामग्री का उदाहरण",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```javascript fileName="src/index.content.cjs" codeFormat="commonjs"
const { t } = require("intlayer");

/** @type {import('intlayer').Dictionary} */
const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      hi: "अंग्रेजी में लौटाई गई सामग्री का उदाहरण",
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
};

module.exports = indexContent;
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
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> आपके content declarations आपके एप्लिकेशन में कहीं भी परिभाषित हो सकते हैं: प्रोजेक्ट की सभी `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` फ़ाइलें पढ़ी जाती हैं। उन्हें कहाँ खोजा जाए यह सीमित करने के लिए, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें।

- [सामग्री घोषणा दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

### Hono एप्लिकेशन सेटअप

`hono-intlayer` का उपयोग करने के लिए अपना Hono एप्लिकेशन सेट करें:

```typescript fileName="src/index.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Hono } from "hono";
import { intlayer, t, getDictionary, getIntlayer } from "hono-intlayer";
import dictionaryExample from "./index.content";

const app = new Hono();

// अंतर्राष्ट्रीयकरण अनुरोध हैंडलर लोड करें
app.use("*", intlayer());

// रूट
app.get("/t_example", (c) => {
  return c.text(
    t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      hi: "हिंदी में लौटाई गई सामग्री का उदाहरण",
    })
  );
});

app.get("/getIntlayer_example", (c) => {
  return c.json(getIntlayer("index").exampleOfContent);
});

app.get("/getDictionary_example", (c) => {
  return c.json(getDictionary(dictionaryExample).exampleOfContent);
});

export default app;
```

### प्रोडक्शन पर डिप्लॉय करें

सर्वर शुरू होने पर मिडलवेयर शब्दकोश बिल्ड करता है, और यदि वे अभी मौजूद नहीं हैं तो पहली रिक्वेस्ट्स उनके तैयार होने तक इंतज़ार करती हैं। अपनी कंटेंट डिक्लेरेशन फ़ाइलें (`.content.*`) सर्वर के साथ डिप्लॉय करें।

> रीड-ओनली फ़ाइल सिस्टम पर, जैसे कि सुरक्षा की दृष्टि से मज़बूत (hardened) कंटेनर में, शब्दकोश हर बार शुरू होने पर मेमोरी में बिल्ड किए जाते हैं। इस चरण को छोड़ने के लिए, इमेज बिल्ड करते समय `npx intlayer build` चलाएँ और `.intlayer` डायरेक्टरी को इमेज में कॉपी करें।

### संगतता

`hono-intlayer` इनके साथ पूरी तरह से संगत है:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/vite-intlayer/exports.md)

यह किसी भी अंतर्राष्ट्रीयकरण समाधान के साथ भी काम करता है, browsers और API requests में। आप उन headers या cookies को कस्टमाइज़ कर सकते हैं जिनसे middleware लोकेल पहचानता है:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... अन्य कॉन्फ़िगरेशन विकल्प
  routing: {
    storage: [
      { type: "header", name: "my-locale-header" },
      { type: "cookie", name: "my-locale-cookie" },
    ],
  },
};

export default config;
```

डिफ़ॉल्ट रूप से `hono-intlayer` पहले `INTLAYER_LOCALE` कुकी, फिर `x-intlayer-locale` हेडर पढ़ता है, और उसके बाद `Accept-Language` हेडर से लोकेल तय करता है।

- [Intlayer कॉन्फ़िगरेशन (intlayer.config.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

### TypeScript कॉन्फ़िगर करें

TypeScript की static typing सुनिश्चित करती है कि हर translation key का हिसाब रहे, जिससे छूटे हुए अनुवाद घटते हैं और रखरखाव आसान होता है।

<Columns>
  <Column>

![editor में dictionary सामग्री का autocompletion](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)

  </Column>
  <Column>

![home.content.ts में TypeScript त्रुटि: en अनुवाद गायब है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/translation-error.svg?raw=true)

  </Column>
</Columns>

सुनिश्चित करें कि स्वतः बने types (डिफ़ॉल्ट रूप से `.intlayer/types/` में) आपके `tsconfig.json` में शामिल हैं:

```json5 fileName="tsconfig.json"
{
  // ... आपके मौजूदा TypeScript कॉन्फ़िगरेशन
  "include": [
    // ... आपके मौजूदा TypeScript कॉन्फ़िगरेशन
    ".intlayer/**/*.ts", // ऑटोजेनरेटेड प्रकार शामिल करें
  ],
}
```

### VS Code एक्सटेंशन

आधिकारिक **Intlayer VS Code Extension** इंस्टॉल करें:

- [VS Code Marketplace से स्थापित करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

यह एक्सटेंशन प्रदान करता है:

- अनुवाद कुंजियों के लिए **ऑटो-कम्प्लीशन**।
- गायब अनुवादों के लिए **रीयल-टाइम त्रुटि पहचान**।
- अनुवादित सामग्री का **इनलाइन पूर्वावलोकन**।
- आसानी से अनुवाद बनाने और अपडेट करने के लिए **त्वरित कार्रवाई**।

- [Intlayer VS Code Extension दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

### Git कॉन्फ़िगरेशन

Intlayer द्वारा बनाई गई फ़ाइलें Git में commit न करें। अपनी `.gitignore` फ़ाइल में यह जोड़ें:

```plaintext fileName=".gitignore"
# Intlayer द्वारा जेनरेट की गई फ़ाइलों को अनदेखा करें
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Hono अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

Hono की अपनी कोई i18n परत नहीं है, इसलिए विकल्प एक जेनेरिक लाइब्रेरी जैसे कि `i18next` को मैन्युअल रूप से मिडलवेयर में जोड़ना है, या `hono-intlayer` के माध्यम से `Intlayer` का उपयोग करना है, जो आपके लिए मिडलवेयर पंजीकृत करता है, प्रति अनुरोध लोकेल का समाधान करता है, और आपके फ्रंटएंड के समान घोषित सामग्री साझा करता है।

बैकएंड को अंतरराष्ट्रीयकृत करने का मुख्य कारण यह है कि उपयोगकर्ता द्वारा पढ़े जाने वाले टेक्स्ट का एक बड़ा हिस्सा कभी भी फ्रंटएंड से होकर नहीं गुजरता है: API त्रुटि संदेश, ट्रांजेक्शनल ईमेल, पुश नोटिफिकेशन, SMS और PDF निर्यात। इन्हें प्राप्तकर्ता की भाषा की आवश्यकता होती है, जो प्रति सत्र के बजाय प्रति अनुरोध हल की जाती है।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)

</Question>
<Question title="i18n मेरे Hono सर्वर बंडल आकार को कितना बढ़ाता है?">

बहुत कम। शब्दकोश पहले से (ahead of time) संकलित होते हैं और केवल वही लोकेल शामिल किए जाते हैं जिन्हें आप घोषित करते हैं, इसलिए बूट पर कोई कैटलॉग लोडिंग नहीं होती और अनुरोध पथ पर कोई फ़ाइल रीड नहीं होता। यह सर्वरलेस और एज डिप्लॉयमेंट पर सबसे अधिक मायने रखता है, जहाँ बंडल का आकार कोल्ड स्टार्ट समय तय करता है। [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) देखें।

- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)

</Question>
<Question title="क्या मैं अपने हैंडलर को फिर से लिखे बिना `i18next` से माइग्रेट कर सकता हूँ?">

हाँ, और इसके दो रास्ते हैं। आप [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) के साथ सामग्री को धीरे-धीरे माइग्रेट कर सकते हैं। या आप अपना मौजूदा API पूरी तरह रख सकते हैं: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) बिल्कुल `i18next` जैसा ही API प्रदान करते हैं, लेकिन Intlayer शब्दकोशों द्वारा परोसा जाता है, इसलिए केवल imports बदलते हैं और हैंडलर कोड नहीं बदलता।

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

उसी प्रोजेक्ट के फ्रंटएंड पक्ष पर, [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) इससे भी आगे जाता है और बिल्ड समय पर आपके JSX, TSX, Vue या Svelte स्रोत से शब्दकोश उत्पन्न करता है, ताकि ऐप के दोनों हिस्से बिना किसी हाथ से बनाए गए key के एक ही content layer साझा करें।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: किसी `useIntlayer` key से उसे घोषित करने वाली content फ़ाइल पर जाएं, किसी component से content निकालें, और कमांड पैलेट या एक समर्पित Intlayer टैब से build, fill, test, push और pull चलाएं।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP का समर्थन करने वाले किसी भी संपादक में वही समझ, जिसमें go to definition, find all references, अनुवादित मान का hover पूर्वावलोकन, keys और fields की ऑटो-कम्प्लीशन, और कोई key कहीं घोषित न होने पर चेतावनी शामिल है। यह `i18next`, `react-i18next`, `next-intl` और `use-intl` कॉल्स को भी हल करता है, जो माइग्रेशन के दौरान मदद करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT को Intlayer दस्तावेज़ और CLI उपलब्ध कराता है, ताकि असिस्टेंट अनुमान लगाने के बजाय वर्तमान दस्तावेज़ों से उत्तर दे और `intlayer fill` जैसी कमांड स्वयं चला सके।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: `intlayer-config`, `intlayer-cli` और `intlayer-content` जैसी केंद्रित skills, साथ ही हर फ़्रेमवर्क के लिए एक, जो एजेंट को आपका रूटिंग सेटअप और content node प्रकार सिखाती हैं।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` हार्डकोडेड स्ट्रिंग्स को चिह्नित करता है, साथ ही स्थिर dictionary keys और अप्रयुक्त content के लिए अतिरिक्त नियम भी हैं।

</Question>
<Question title="Intlayer को कैसे पता चलता है कि किस भाषा में उत्तर देना है?">

`hono-intlayer` पहले `INTLAYER_LOCALE` कुकी या `x-intlayer-locale` हेडर पढ़ता है, फिर `Accept-Language` को आपके घोषित लोकेल से मिलाता है, और आवश्यकता होने पर आपके डिफ़ॉल्ट लोकेल पर लौट आता है। `routing.storage` से कुकी और हेडर के नाम बदलें, ताकि API उस भाषा में उत्तर दे जिसे उपयोगकर्ता ने चुना है, न कि वह जो उनका ब्राउज़र बताता है। [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="क्या लोकेल प्रति अनुरोध अलग-थलग (isolated) रहता है?">

हाँ। मिडलवेयर सक्रिय लोकेल को अनुरोध तक सीमित रखता है, इसलिए अलग-अलग भाषाओं में आने वाले दो समवर्ती अनुरोध कभी एक-दूसरे का लोकेल नहीं पढ़ते। यही कारण है कि हर फ़ंक्शन में लोकेल आर्ग्युमेंट पास किए बिना किसी सर्विस से `t()` और `getIntlayer()` को कॉल करना सुरक्षित है।

</Question>
<Question title="मैं प्राप्तकर्ता की भाषा में ट्रांजेक्शनल ईमेल कैसे भेजूँ?">

ईमेल की सामग्री को किसी भी अन्य सामग्री की तरह एक content फ़ाइल में घोषित करें, फिर अनुरोध लोकेल के बजाय प्राप्तकर्ता के संग्रहीत लोकेल के लिए `getIntlayer` से उसे प्राप्त करें। यह jobs और queues के लिए महत्वपूर्ण है, जहाँ भाषा उपयोगकर्ता रिकॉर्ड से संबंधित होती है और हेडर पढ़ने के लिए कोई आने वाला अनुरोध नहीं होता।

</Question>
<Question title="मैं API त्रुटि संदेशों को स्थानीयकृत कैसे करूँ?">

जहाँ त्रुटि बनाई जाती है, उसी स्थान पर संदेश को `t()` में लपेटें। सक्रिय अनुरोध लोकेल उसे हल करता है, इसलिए क्लाइंट को ऐसा संदेश मिलता है जिसे वह सीधे प्रदर्शित कर सकता है, और आपके फ्रंटएंड को त्रुटि कोड के समानांतर कैटलॉग की आवश्यकता नहीं होती।

</Question>
<Question title="क्या यह Cloudflare Workers, Deno या Bun जैसे एज रनटाइम पर काम करता है?">

Hono इन सभी को लक्षित करता है, और Intlayer रनटाइम पर डिस्क से कैटलॉग फ़ाइलें पढ़ने के बजाय बिल्ड समय पर संकलित शब्दकोशों से सामग्री प्राप्त करता है, जो आमतौर पर एज रनटाइम पर टूट जाता है। `dictionary.importMode` को उसके डिफ़ॉल्ट `"static"` पर रखें ताकि सामग्री worker के साथ बंडल हो जाए।

</Question>
<Question title="मैं बैकएंड सामग्री का AI के साथ स्वचालित रूप से अनुवाद कैसे करूँ?">

`npx intlayer fill` चलाएं, जो आपके अपने प्रदाता और API कुंजी का उपयोग करके आपकी पसंद के LLM से लापता अनुवाद भरता है। केवल ब्रांच पर बदली गई सामग्री का अनुवाद करने के लिए `--git-diff` जोड़ें। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) और [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="क्या Intlayer सर्वर पर बहुवचन, लिंग और इंटरपोलेटेड मानों का समर्थन करता है?">

हाँ: [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md), [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md), शर्तें, इंटरपोलेटेड मानों के लिए [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md), ईमेल बॉडी के लिए [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md), और संख्याओं, तिथियों और मुद्राओं के लिए [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)।

- [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [Markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)

</Question>
<Question title="क्या मुझे सर्वर पर TypeScript ऑटो-कम्प्लीशन मिलता है?">

हाँ। Intlayer आपके शब्दकोशों के types को `.intlayer/types/intlayer.d.ts` में उत्पन्न करता है, इसलिए कोई मौजूद न होने वाली key रनटाइम पर खाली स्ट्रिंग के बजाय कंपाइल त्रुटि बन जाती है। जब किसी घोषित लोकेल में सामग्री गायब हो तो बिल्ड विफल करने के लिए CI में `npx intlayer test` चलाएं।

</Question>
<Question title="क्या फ्रंटएंड और बैकएंड एक ही सामग्री साझा कर सकते हैं?">

हाँ, और यही सामान्य सेटअप है। `hono-intlayer` उसी घोषित सामग्री पर `react-intlayer`, `next-intlayer` और `vite-intlayer` के साथ काम करता है, इसलिए API प्रतिक्रिया और किसी पेज दोनों में उपयोग किया जाने वाला लेबल केवल एक बार घोषित होता है। [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md) देखें।

- [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक उपयोग सहित। होस्टेड [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) एक वैकल्पिक सशुल्क सेवा है जिसे [स्वयं होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [स्वयं होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
