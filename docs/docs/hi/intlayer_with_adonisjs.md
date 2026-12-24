---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "AdonisJS i18n - अपने ऐप को अनुवाद करने का पूर्ण गाइड"
description: "AdonisJS में Intlayer सेट करें: मिडलवेयर से हर रिक्वेस्ट पर लोकेल पहचानें, API रिस्पॉन्स और व्यू का अनुवाद करें, कंटेंट टाइप्ड रखें।"
keywords:
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़
  - Intlayer
  - AdonisJS
  - JavaScript
  - बैकएंड
slugs:
  - doc
  - environment
  - adonisjs
applicationTemplate: https://github.com/aymericzip/intlayer-adonis-template
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`contentDir` और `compiler.output` के बजाय content rules का उपयोग करें"
  - version: 8.9.0
    date: 2026-05-04
    changes: "सॉलिड useIntlayer API उपयोग को सीधे प्रॉपर्टी एक्सेस में अपडेट करें"
  - version: 8.0.0
    date: 2025-12-30
    changes: "इतिहास प्रारंभ करें"
author: aymericzip
---

# Intlayer का उपयोग करके अपनी AdonisJS बैकएंड वेबसाइट का अनुवाद करें

`adonis-intlayer`, AdonisJS के लिए एक अंतर्राष्ट्रीयकरण (i18n) middleware है। यह क्लाइंट की प्राथमिकताओं के अनुसार आपके backend के responses को localize करता है।

## व्यावहारिक उपयोग के मामले

- **उपयोगकर्ता की भाषा में बैकएंड त्रुटियां प्रदर्शित करना**: उपयोगकर्ता की मातृभाषा में त्रुटि संदेश समझने में आसान और कम निराशाजनक होते हैं, खासकर front-end के toasts या modals में दिखने वाले डायनामिक संदेश।

- **बहुभाषी सामग्री प्राप्त करना**: डेटाबेस की सामग्री कई भाषाओं में दें, जैसे ई-कॉमर्स साइट या CMS के उत्पाद विवरण और लेख।

- **बहुभाषी ईमेल भेजना**: प्राप्तकर्ता की भाषा में लेन-देन ईमेल, मार्केटिंग अभियान और सूचनाएं engagement और प्रभावशीलता बढ़ाती हैं।

- **बहुभाषी पुश सूचनाएं**: मोबाइल पर उपयोगकर्ता की पसंदीदा भाषा में push सूचनाएं अधिक प्रासंगिक लगती हैं और कार्रवाई के लिए प्रेरित करती हैं, जिससे interaction और retention बेहतर होता है।

- **अन्य संचार**: SMS, सिस्टम अलर्ट और UI अपडेट उपयोगकर्ता की भाषा में अधिक स्पष्ट होते हैं।

Backend का अंतर्राष्ट्रीयकरण सांस्कृतिक भिन्नताओं का सम्मान करता है और आपकी सेवाओं को वैश्विक बाज़ारों तक बढ़ाने में मदद करता है।

## शुरू करना

<iframe
  src="https://ide.intlayer.org/aymericzip/intlayer-adonis-template?file=intlayer.config.ts"
  className="m-auto overflow-hidden rounded-lg border-0 max-md:size-full max-md:h-[700px] md:aspect-16/9 md:w-full"
  title="Demo CodeSandbox - How to Internationalize your application using Intlayer"
  sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts"
  loading="lazy"
/>

See [Application Template](https://github.com/aymericzip/intlayer-adonis-template) on GitHub.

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

यह AdonisJS और आपके पैकेज मैनेजर को पहचानता है, फिर:

- Intlayer पैकेज इंस्टॉल करता है
- `intlayer.config.ts` कॉन्फ़िगरेशन फ़ाइल बनाता है
- Intlayer टाइप्स को `tsconfig.json` में और `.intlayer` को `.gitignore` में जोड़ता है
- अगर आपका प्रोजेक्ट ESLint, oxlint या Prettier इस्तेमाल करता है, तो Intlayer के lint और Prettier प्लगइन रजिस्टर करता है

`--interactive` के साथ, यह यह भी पूछता है कि आप अपना कंटेंट कैसे डिक्लेयर करते हैं, फिर आपको वैकल्पिक टूल जोड़ने देता है: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो नीचे दिया गया इंस्टॉलेशन और सेटअप पूरा हो चुका है: बनी हुई फ़ाइलें जाँचें और `intlayer.config.ts` में अपने locales जोड़ें।

### स्थापना

अपने पैकेज मैनेजर से पैकेज इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer adonis-intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer adonis-intlayer
```

```bash packageManager="yarn"
yarn add intlayer adonis-intlayer
```

```bash packageManager="bun"
bun add intlayer adonis-intlayer
```

### सेटअप

अपने प्रोजेक्ट रूट में `intlayer.config.ts` बनाएं:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.RUSSIAN,
      Locales.JAPANESE,
      Locales.FRENCH,
      Locales.KOREAN,
      Locales.CHINESE,
      Locales.SPANISH,
      Locales.GERMAN,
      Locales.ARABIC,
      Locales.ITALIAN,
      Locales.ENGLISH_UNITED_KINGDOM,
      Locales.PORTUGUESE,
      Locales.HINDI,
      Locales.TURKISH,
      Locales.POLISH,
      Locales.INDONESIAN,
      Locales.VIETNAMESE,
      Locales.UKRAINIAN,
    ],
    defaultLocale: Locales.ENGLISH,
  },
};

export default config;
```

### अपनी सामग्री घोषित करें

अनुवाद रखने के लिए अपनी सामग्री घोषित करें:

```typescript fileName="app/index.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const indexContent = {
  key: "index",
  content: {
    exampleOfContent: t({
      en: "Example of returned content in English",
      fr: "Exemple de contenu renvoyé en français",
      hi: "हिंदी में लौटाई गई सामग्री का उदाहरण",
      "es-ES": "Ejemplo de contenido devuelto en español (España)",
      "es-MX": "Ejemplo de contenido devuelto en español (México)",
    }),
  },
} satisfies Dictionary;

export default indexContent;
```

```json fileName="app/index.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "index",
  "content": {
    "exampleOfContent": {
      "$t": {
        "en": "Example of returned content in English",
        "fr": "Exemple de contenu renvoyé en français",
        "hi": "हिंदी में लौटाई गई सामग्री का उदाहरण",
        "es-ES": "Ejemplo de contenido devuelto en español (España)",
        "es-MX": "Ejemplo de contenido devuelto en español (México)"
      }
    }
  }
}
```

> आपके content declarations आपके एप्लिकेशन में कहीं भी परिभाषित हो सकते हैं: प्रोजेक्ट की सभी `.content.{json,ts,tsx,js,jsx,mjs,cjs,md,mdx,yaml,yml}` फ़ाइलें पढ़ी जाती हैं। उन्हें कहाँ खोजा जाए यह सीमित करने के लिए, [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) का उपयोग करें।

- [सामग्री घोषणा दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)

### AdonisJS अनुप्रयोग सेटअप

`adonis-intlayer` का उपयोग करने के लिए अपना AdonisJS एप्लिकेशन सेटअप करें।

#### मिडलवेयर पंजीकृत करें

`intlayer` middleware रजिस्टर करें:

```typescript fileName="start/kernel.ts"
import router from "@adonisjs/core/services/router";

router.use([() => import("adonis-intlayer/middleware")]);
```

#### अपने मार्ग (routes) परिभाषित करें

```typescript fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t, getIntlayer, getDictionary } from "adonis-intlayer";
import indexContent from "../app/index.content.js";

router.get("/t_example", async () => {
  return t({
    en: "Example of returned content in English",
    fr: "Exemple de contenu renvoyé en français",
    hi: "हिंदी में लौटाई गई सामग्री का उदाहरण",
    "es-ES": "Ejemplo de contenido devuelto en español (España)",
    "es-MX": "Ejemplo de contenido devuelto en español (México)",
  });
});

router.get("/getIntlayer_example", async () => {
  return getIntlayer("index").exampleOfContent;
});

router.get("/getDictionary_example", async () => {
  return getDictionary(indexContent).exampleOfContent;
});
```

#### कार्य (Functions)

`adonis-intlayer` ये functions export करता है:

- `t(content, locale?)`: मूल अनुवाद कार्य।
- `getIntlayer(key, locale?)`: अपने शब्दकोशों से कुंजी द्वारा सामग्री प्राप्त करें।
- `getDictionary(dictionary, locale?)`: एक विशिष्ट शब्दकोश वस्तु से सामग्री प्राप्त करें।
- `getLocale()`: अनुरोध संदर्भ से वर्तमान लोकेल प्राप्त करें।

#### नियंत्रकों (Controllers) में उपयोग करें

```typescript fileName="app/controllers/example_controller.ts"
import type { HttpContext } from "@adonisjs/core/http";
import { t } from "adonis-intlayer";

export default class ExampleController {
  async index({ response }: HttpContext) {
    return response.send(
      t({
        en: "Hello from controller",
        fr: "Bonjour depuis le contrôleur",
        hi: "कंट्रोलर से नमस्ते",
      })
    );
  }
}
```

### प्रोडक्शन पर डिप्लॉय करें

सर्वर शुरू होने पर मिडलवेयर शब्दकोश बिल्ड करता है, और यदि वे अभी मौजूद नहीं हैं तो पहली रिक्वेस्ट्स उनके तैयार होने तक इंतज़ार करती हैं। अपनी कंटेंट डिक्लेरेशन फ़ाइलें (`.content.*`) सर्वर के साथ डिप्लॉय करें।

> रीड-ओनली फ़ाइल सिस्टम पर, जैसे कि सुरक्षा की दृष्टि से मज़बूत (hardened) कंटेनर में, शब्दकोश हर बार शुरू होने पर मेमोरी में बिल्ड किए जाते हैं। इस चरण को छोड़ने के लिए, इमेज बिल्ड करते समय `npx intlayer build` चलाएँ और `.intlayer` डायरेक्टरी को इमेज में कॉपी करें।

### संगतता

`adonis-intlayer` पूरी तरह से इनके साथ संगत है:

- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/react-intlayer/exports.md)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/next-intlayer/exports.md)
- [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/vite-intlayer/exports.md)

यह किसी भी अंतर्राष्ट्रीयकरण समाधान के साथ भी काम करता है, browsers और API requests में। आप उन headers या cookies को कस्टमाइज़ कर सकते हैं जिनसे middleware लोकेल पहचानता है:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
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

डिफ़ॉल्ट रूप से `adonis-intlayer` पहले `INTLAYER_LOCALE` कुकी, फिर `x-intlayer-locale` हेडर पढ़ता है, और उसके बाद `Accept-Language` हेडर से लोकेल तय करता है।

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
    ".intlayer/**/*.ts", // स्वतः उत्पन्न प्रकार शामिल करें
  ],
}
```

### VS Code एक्सटेंशन

आधिकारिक **Intlayer VS Code Extension** इंस्टॉल करें:

- [VS Code मार्केटप्लेस से इंस्टॉल करें](https://marketplace.visualstudio.com/items?itemName=intlayer.intlayer-vs-code-extension)

यह एक्सटेंशन प्रदान करता है:

- अनुवाद कुंजियों के लिए **ऑटो-पूर्णता**।
- गायब अनुवादों के लिए **रीयल-टाइम त्रुटि पहचान**।
- अनुवादित सामग्री का **इनलाइन पूर्वावलोकन**।
- आसानी से अनुवाद बनाने और अपडेट करने के लिए **त्वरित कार्रवाई**।

- [Intlayer VS Code एक्सटेंशन दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)

### Git कॉन्फ़िगरेशन

Intlayer द्वारा बनाई गई फ़ाइलें Git में commit न करें। अपनी `.gitignore` फ़ाइल में यह जोड़ें:

```plaintext fileName=".gitignore"
# Intlayer द्वारा उत्पन्न फ़ाइलों को अनदेखा करें
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="AdonisJS अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

- **`@adonisjs/i18n`**: AdonisJS का आधिकारिक पैकेज।
- **`Intlayer`**: बैकएंड और आधुनिक फ़्रंटएंड दोनों के लिए एकीकरण, पूर्ण TypeScript प्रकार, AI अनुवाद और Intlayer Studio।

बैकएंड का अंतर्राष्ट्रीयकरण करने का मुख्य कारण यह है कि उपयोगकर्ता द्वारा पढ़े जाने वाले टेक्स्ट का एक बड़ा हिस्सा कभी भी फ्रंटएंड से होकर नहीं गुजरता: API त्रुटि संदेश, लेन-देन संबंधी ईमेल, पुश सूचनाएं, SMS और PDF निर्यात। इन्हें प्रति सत्र के बजाय प्रति अनुरोध हल की गई प्राप्तकर्ता की भाषा की आवश्यकता होती है।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)

</Question>
<Question title="i18n मेरे AdonisJS सर्वर बंडल आकार को कितना बढ़ाता है?">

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

`adonis-intlayer` पहले `INTLAYER_LOCALE` कुकी या `x-intlayer-locale` हेडर पढ़ता है, फिर `Accept-Language` को आपके घोषित लोकेल से मिलाता है, और आवश्यकता होने पर आपके डिफ़ॉल्ट लोकेल पर लौट आता है। `routing.storage` से कुकी और हेडर के नाम बदलें, ताकि API उस भाषा में उत्तर दे जिसे उपयोगकर्ता ने चुना है, न कि वह जो उनका ब्राउज़र बताता है। देखें [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)।

- [configuration reference](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="क्या Intlayer अनुरोध हैंडलिंग को धीमा करता है?">

नहीं। भाषा का पता लगाना बेहद हल्के मिडलवेयर (कुकी, क्वेरी, या Accept-Language पढ़कर) में किया जाता है। शब्दकोश बिल्ड समय पर संकलित होते हैं और मेमोरी में रहते हैं, इसलिए अनुरोध आने पर कोई डिस्क रीडिंग या स्ट्रिंग पार्सिंग नहीं होती है।

</Question>
<Question title="त्रुटि प्रतिक्रियाओं, ईमेल और पुश सूचनाओं को स्थानीयकृत कैसे करें?">

अनुरोध लोकेल के आधार पर `getIntlayer` या `t()` फ़ंक्शन को कॉल करके। यदि उपयोगकर्ता की भाषा डेटाबेस में संग्रहीत है, तो फ़ंक्शन को अनुरोध के बाहर पृष्ठभूमि नौकरियों के लिए स्पष्ट रूप से लक्षित लोकेल के साथ कॉल किया जा सकता है।

</Question>
<Question title="क्या Intlayer Edge टेम्पलेट्स (EdgeJS) के साथ काम करता है?">

हाँ। Intlayer हेल्पर्स को Edge ग्लोबल वेरिएबल्स में बाइंड करके, आप सीधे `.edge` फ़ाइलों में स्थानीयकृत टेक्स्ट प्रस्तुत कर सकते हैं।

</Question>
<Question title="VineJS सत्यापन संदेशों को स्थानीयकृत कैसे करें?">

VineJS नियमों में, आप उपयोगकर्ता की भाषा से मेल खाने वाले त्रुटि संदेश उत्पन्न करने के लिए `t()` या `getIntlayer()` को कॉल कर सकते हैं।

</Question>
<Question title="AdonisJS रूट्स में लोकेल सेगमेंट का प्रबंधन कैसे करें?">

`prefix('/:locale')` के साथ रूट समूह परिभाषित करके और लोकेल सत्यापन मिडलवेयर लागू करके।

</Question>
<Question title="मैं ऐप को AI के साथ स्वचालित रूप से कैसे अनुवाद करूँ?">

`npx intlayer fill` चलाएं। यह कमांड आपके चुने हुए LLM का उपयोग करके आपके अपने प्रदाता और API कुंजी के साथ लापता अनुवादों को भरता है, और `--git-diff` बदली गई फ़ाइलों तक संचालन को सीमित करता है। [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) और [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) देखें।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="क्या Intlayer बहुवचन, लिंग और समृद्ध पाठ (rich text) का समर्थन करता है?">

हाँ: [बहुवचन (plurals)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md), [लिंग-आधारित सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md), शर्तें, [सम्मिलन (insertions)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md), और [प्रारूपक (formatters)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md)।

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

हाँ, और यही सामान्य सेटअप है। `adonis-intlayer` उसी घोषित content पर `react-intlayer`, `next-intlayer` और `vite-intlayer` के साथ काम करता है, इसलिए API response और किसी पेज दोनों में उपयोग होने वाला label केवल एक बार घोषित किया जाता है। देखें [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)।

- [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक उपयोग सहित। होस्टेड [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) एक वैकल्पिक सशुल्क सेवा है जिसे [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [self-hosted](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
