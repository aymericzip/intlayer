---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "i18next से Intlayer पर माइग्रेट करें"
description: "JavaScript या TypeScript ऐप को चरण-दर-चरण i18next से Intlayer पर ले जाएँ, @intlayer/i18next एडैप्टर से शुरुआत करें ताकि कुछ न टूटे।"
keywords:
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.0.0
    date: 2026-06-05
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# i18next से Intlayer में माइग्रेशन

## i18next से Intlayer में माइग्रेट करने के लिए?

<AccordionGroup>
<Accordion header="बंडल का आकार">

पूरी JSON फ़ाइलें नहीं, केवल वही कंटेंट लोड करें जो हर पेज को चाहिए। Intlayer आपके बंडल और पेज आकारों को **50% तक कम करने में मदद करता है**।

</Accordion>
<Accordion header="रखरखाव">

scoped कंटेंट बड़े ऐप्स का **रखरखाव आसान बनाता है**: पूरी कंटेंट codebase की समीक्षा किए बिना किसी feature फ़ोल्डर को duplicate या delete करें। Intlayer **पूरी तरह typed** भी है, ताकि आपका कंटेंट सटीक रहे।

Intlayer में i18n इकोसिस्टम का **सबसे सक्रिय विकास** भी है: तेज़ fix, नियमित रूप से नए framework adapters, और production feedback से निखरता core API।

</Accordion>
<Accordion header="AI एजेंट">

कंटेंट को component के पास रखने से LLMs के लिए ज़रूरी **context घटता है**। गायब अनुवाद जाँचने वाला **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)** और **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)** AI agents के साथ developer experience भी बेहतर बनाते हैं।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="स्वचालन">

अपनी पसंद के LLM का उपयोग करके CI/CD पाइपलाइन में अनुवाद करने के लिए स्वचालन का उपयोग करें आपके AI प्रदाता की लागत पर। Intlayer साथ ही एक **compiler** प्रदान करता है सामग्री निष्कर्षण को स्वचालित करने के लिए, साथ ही एक [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) **पृष्ठभूमि में अनुवाद करने में मदद करने के लिए**।

- [web platform](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="कार्यक्षमता">

बड़ी JSON फाइलों को घटकों से जोड़ने से कार्यक्षमता और प्रतिक्रिया समस्याएं हो सकती हैं। Intlayer बिल्ड समय पर आपकी सामग्री लोडिंग को अनुकूलित करता है।

</Accordion>
<Accordion header="गैर-dev के साथ स्केलिंग">

**self-hosted [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)** और **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)** से अनुवादक, copywriters और टीम के साथी बहुभाषी कंटेंट को **real time** में संभाल सकते हैं। कंटेंट locally, remotely या दोनों जगह रखा जा सकता है।

- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## माइग्रेशन रणनीति

`i18next` से Intlayer में माइग्रेट करने के लिए दो पूरक रणनीतियां हैं:

1. **Compat एडॉप्टर (मौजूदा ऐप्स के लिए अनुशंसित)**: `@intlayer/i18next` स्थापित करें। यह पैकेज `i18next` के **बिल्कुल समान API** को उजागर करता है लेकिन सभी अनुवाद कार्य को हूड के तहत Intlayer को सौंपता है। आप अपने मौजूदा `i18next.t()`, `i18next.changeLanguage()`, और `createInstance()` कॉल रखते हैं, एकमात्र परिवर्तन import पथ और आरंभीकरण है।

2. **पूर्ण माइग्रेशन**: धीरे-धीरे `i18next` API को मूल Intlayer उपकरणों और सह-स्थित सामग्री के साथ `.content.ts` फाइलों में बदलें।

यह गाइड **रणनीति 1** को पहले कवर करता है (drop-in compat एडॉप्टर), फिर वैकल्पिक पूर्ण माइग्रेशन के माध्यम से चलता है।

## विषय सूची

<TOC/>

## त्वरित माइग्रेशन

निम्नलिखित चरण अपने मौजूदा `i18next` ऐप को बिना कोड परिवर्तन के Intlayer पर चलाने के लिए आवश्यक न्यूनतम हैं।

<Steps>
<Step number={1} title="`intlayer init` के साथ क्विक सेटअप">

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

यह `i18next` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/i18next` adapter इंस्टॉल करता है
- `i18next` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `vite.config.ts` में `i18nextVitePlugin` जोड़ता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: क्विक माइग्रेशन पूरा करने के लिए बनी हुई फ़ाइलें जाँचें।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer मुख्य पैकेज और compat एडॉप्टर स्थापित करें:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> `i18next` इंस्टॉल रखें: adapter इसे peer dependency के रूप में घोषित करता है और इसके types का उपयोग करता है (`devDependencies` पर्याप्त है)।

</Step>
<Step number={3} title="Intlayer को कॉन्फ़िगर करें">

`intlayer init` command एक शुरुआती `intlayer.config.ts` बनाता है। इसे अपने मौजूदा locales से मेल खाने के लिए अपडेट करें और एक content rule को अपनी message फ़ाइलों की ओर इंगित करें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // अपने सभी मौजूदा locales यहां जोड़ें
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // i18next प्लेसहोल्डर सिंटैक्स से मेल खाता है: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** प्रोजेक्ट root से किसी locale को उसकी JSON फ़ाइल के path से map करता है। Intlayer development के दौरान इन फ़ाइलों पर नज़र रखता है। `format: 'i18next'` option सुनिश्चित करता है कि `{{name}}` जैसे placeholders सही तरह parse हों।

</Step>
<Step number={4} title="बंडलर एलिएस को अपडेट करें (वैकल्पिक)">

अगर आप एक bundler (Vite, Webpack, esbuild) का उपयोग कर रहे हैं, तो आप एक मॉड्यूल एलिएस को इंजेक्ट कर सकते हैं ताकि `import ... from 'i18next'` स्वचालित रूप से `@intlayer/i18next` को हल करे। यह आपके कोडबेस में आयात को मैन्युअल रूप से बदलने की आवश्यकता को हटा देता है।

**Vite के लिए:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` `vite-intlayer` के `intlayer()` प्लग-इन को लपेटता है और
> `i18next` → `@intlayer/i18next` एलिएस आपके लिए जोड़ता है। `vite-intlayer` से सादे `intlayer()` प्लग-इन का उपयोग करने से dictionaries को संकलित किया जाता है लेकिन **नहीं** वह एलिएस जोड़ता है, आप तब अगले चरण में imports को `@intlayer/i18next` पर नाम दें (देखें)।

</Step>

</Steps>

त्वरित माइग्रेशन के लिए बस इतना ही। आपका ऐप अब Intlayer पर चलता है जबकि हर `i18next` import और API को बरकरार रखता है।

## पूर्ण माइग्रेशन

नीचे दिए गए चरण वैकल्पिक हैं और वृद्धिशील रूप से किए जा सकते हैं। वे पूर्ण Intlayer फीचर सेट को अनलॉक करते हैं: visual editor, Intlayer Studio, typed content फाइलें, AI-powered अनुवाद, और बहुत कुछ।

<Steps>
<Step number={5} title="स्पष्ट import नाम देना (वैकल्पिक)" isOptional={true}>

अगर आप अपनी स्रोत फाइलों में निर्भरता को स्पष्ट बनाना पसंद करते हैं, या अगर आप import को एलिएस करने के लिए bundler प्लग-इन का उपयोग नहीं कर रहे हैं, तो आप आयात को मैन्युअल रूप से नाम दे सकते हैं:

| पहले                                        | बाद में                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

ये **drop-in replacements** हैं, कॉल signature, arguments, या return प्रकार में कोई परिवर्तन आवश्यक नहीं है।

</Step>
<Step number={6} title="AI-Powered अनुवाद ऑटोमेशन को सक्षम करें" isOptional={true}>

एक बार Intlayer वायर्ड होने के बाद, अनुपलब्ध अनुवादों को स्वचालित रूप से भरने के लिए इसके CLI का उपयोग करें:

```bash packageManager="npm"
# अनुपलब्ध अनुवादों के लिए परीक्षण (CI में जोड़ें)
npx intlayer test

# AI के साथ अनुपलब्ध अनुवाद भरें
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

`intlayer.config.ts` में AI कॉन्फ़िगरेशन जोड़ें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> सभी उपलब्ध विकल्पों के लिए [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

- [Intlayer CLI documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)

</Step>

</Steps>

## माइग्रेशन के बाद आप क्या हटा सकते हैं

एक बार compat एडॉप्टर मौजूद होने के बाद, निम्नलिखित `i18next` boilerplate को हटाया जा सकता है:

| फाइल / पैटर्न                              | यह अब आवश्यक क्यों नहीं है                                                                                                                                             |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` कॉल                     | Intlayer हर चीज को स्वचालित रूप से आरंभ करता है; कोई runtime loading चरण नहीं है। `defaultNS` या `interpolation` जैसे options सेट करने वाला call रखें: adapter उन्हें लागू करता है। |
| `i18next.use(...)`                       | Intlayer i18next प्लग-इन, backends, या language detectors का उपयोग नहीं करता।                                                                                       |
| JSON language bundles (`locales/*.json`) | JSON bundles की ज़रूरत तभी तक है जब तक content rule उन्हें पढ़ता है। `.content.ts` फ़ाइलों पर migrate करने के बाद, आप JSON फ़ोल्डर हटा सकते हैं।                                   |

इसके आगे, Intlayer आपकी codebase की **हर `.content.ts` और `.content.json` फ़ाइल खोज लेता है** (project में कहीं भी, `node_modules` और build outputs को छोड़कर)। `my-component.content.ts` को `my-component.ts` के पास रखें और वह build time पर पकड़ ली जाती है: बिना configuration, import, registration या central index के।

## TypeScript को कॉन्फ़िगर करें

Intlayer module augmentation का उपयोग करता है आपके अनुवाद कुंजियों के लिए पूर्ण TypeScript intellisense प्रदान करने के लिए। सुनिश्चित करें कि आपका `tsconfig.json` auto-generated प्रकारों को शामिल करता है:

```json5 fileName="tsconfig.json"
{
  // ... आपकी मौजूदा TypeScript कॉन्फ़िगरेशन
  "include": [
    // ... आपकी मौजूदा TypeScript कॉन्फ़िगरेशन
    ".intlayer/**/*.ts", // auto-generated प्रकारों को शामिल करें
  ],
}
```

## Git कॉन्फ़िगरेशन

Intlayer के generated directory को अपने `.gitignore` में जोड़ें:

```plaintext fileName=".gitignore"
# Intlayer द्वारा जनरेट की गई फाइलों को अनदेखा करें
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Migrate करने के बाद i18next-browser-languagedetector और i18next-http-backend की जगह क्या आता है?">

HTTP से कुछ भी load करने की ज़रूरत नहीं: Intlayer आपकी dictionaries build time पर compile करता है। Language detection अलग है। `@intlayer/i18next` instance `lng` पर, या आपके `defaultLocale` पर शुरू होता है, और कोई detector नहीं चलाता। visitor का locale खुद पढ़ें और उसे `i18next.changeLanguage()` को pass करें।

</Question>

<Question title="Migrate करने के बाद i18next.init() को pass किए गए resources ignore क्यों होते हैं?">

adapter messages compiled Intlayer dictionaries से पढ़ता है, इसलिए `init()` या `createInstance()` को दिए गए `resources` ignore होते हैं और एक warning print होती है। एक content rule को उन JSON files की ओर point करें जो `resources` को भरती थीं, फिर option हटा दें। `init()` call का बाकी हिस्सा, जैसे `defaultNS` या `interpolation`, रहने दें।

</Question>

<Question title="i18next namespaces Intlayer dictionaries से कैसे map होते हैं?">

एक namespace एक dictionary बनता है, इसलिए `t('common:title')` `common` dictionary का `title` field पढ़ता है। हर namespace की एक file होने पर `./src/locales/{{locale}}/{{key}}.json` जैसा path इस्तेमाल करें। अगर सारे namespaces हर locale की एक ही file की first-level keys हों, तो `splitKeys: true` रखें। [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) देखें।

</Question>

<Question title="क्या bundler के बिना Node.js backend को i18next से migrate कर सकते हैं?">

हाँ। imports alias करने के लिए कोई bundler नहीं है, इसलिए अपनी server files में `from 'i18next'` को `from '@intlayer/i18next'` में बदलें, और server शुरू करने से पहले `npx intlayer build` चलाएँ ताकि dictionaries मौजूद हों। request handlers में `i18next.getFixedT(locale)` भाषा को एक request तक सीमित रखता है।

</Question>

</FAQ>

## आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
