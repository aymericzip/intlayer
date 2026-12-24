---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 10
title: "Intlayer शुरू करें: हर फ़्रेमवर्क के लिए i18n"
description: "Intlayer के साथ अपनी Next.js, React, Vue, Svelte, Angular, Astro ऐप या Node.js backend का अनुवाद करें। देखें कि कोड कैसा दिखता है, फिर अपने फ़्रेमवर्क की गाइड खोलें।"
keywords:
  - परिचय
  - शुरुआत
  - Intlayer
  - एप्लिकेशन
  - पैकेज
slugs:
  - doc
  - get-started
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Init history"
author: aymericzip
---

# दस्तावेज़ीकरण

यहाँ, आपको अपने सभी अंतर्राष्ट्रीयकरण (i18n) आवश्यकताओं के लिए Intlayer को एकीकृत (integrate), कॉन्फ़िगर और मास्टर करने के लिए आवश्यक सब कुछ मिलेगा, चाहे आप Next.js, React, Vite, Express, या किसी अन्य JavaScript वातावरण के साथ काम कर रहे हों।

## परिचय

### Intlayer क्या है?

Intlayer, JavaScript और TypeScript ऐप्स के लिए एक ओपन सोर्स अंतर्राष्ट्रीयकरण (i18n) लाइब्रेरी है। आप किसी component का टेक्स्ट उसके बगल की फ़ाइल में, सभी भाषाओं में, declare करते हैं और एक ही hook से पढ़ते हैं।

Intlayer एक वैकल्पिक विज़ुअल एडिटर भी प्रदान करता है जो आपको आसानी से अपने कंटेंट को संपादित और प्रबंधित करने की अनुमति देता है।

### उपयोग का उदाहरण

![Home फ़ोल्डर, जिसमें component Home.tsx और उसकी content फ़ाइल home.content.ts है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

```bash
.
└── components
    └── Home
        ├── home.content.ts
        └── Home.tsx
```

Component का टेक्स्ट declare करें:

```tsx fileName="src/components/Home/home.content.ts" contentDeclarationFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
      hi: "नमस्ते दुनिया",
    }),
  },
} satisfies Dictionary;

export default homeContent;
```

```json fileName="src/components/Home/home.content.json" contentDeclarationFormat="json"
{
  "$schema": "https://intlayer.org/schema.json",
  "key": "home",
  "content": {
    "title": {
      "$t": {
        "en": "Hello World",
        "fr": "Bonjour le monde",
        "es": "Hola Mundo",
        "hi": "नमस्ते दुनिया"
      }
    }
  }
}
```

फिर उसे `useIntlayer` से पढ़ें:

```tsx fileName="src/components/Home/Home.tsx" codeFormat={["typescript", "esm"]}
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const Home: FC = () => {
  const { title } = useIntlayer("home");

  return <h1>{title}</h1>;
};
```

Build के समय Intlayer content फ़ाइलों को typed dictionaries में compile करता है, इसलिए आपका editor हर field को autocomplete करता है। विवरण [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md) में है।

### विकल्पों के स्थान पर Intlayer क्यों?

`next-intl` या `i18next` की तुलना में, Intlayer में ये optimizations पहले से शामिल हैं:

<AccordionGroup>
<Accordion header="बंडल आकार (Bundle size)">

अपने पृष्ठों में बड़े JSON फ़ाइलों को लोड करने के बजाय, केवल आवश्यक कंटेंट को लोड करें। Intlayer आपके **बंडल और पृष्ठ के आकार को 50% तक कम करने** में मदद करता है।

![Next.js पर लाइब्रेरी का आकार, gzip में: next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2 और next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="बनाए रखने की क्षमता (Maintainability)">

अपने एप्लिकेशन के कंटेंट को स्कोप करना बड़े पैमाने के एप्लिकेशनों के लिए **रखरखाव को आसान बनाता है**। आप अपने संपूर्ण कंटेंट कोडबेस की समीक्षा करने के मानसिक बोझ के बिना एक सिंगल फीचर फ़ोल्डर को डुप्लिकेट या हटा सकते हैं। इसके अतिरिक्त, आपके कंटेंट की सटीकता सुनिश्चित करने के लिए Intlayer **पूरी तरह से टाइप (fully typed)** किया गया है।

</Accordion>
<Accordion header="AI एजेंट (AI Agent)">

कंटेंट का सह-स्थान (Co-locating) बड़े भाषा मॉडल (LLMs) द्वारा **आवश्यक संदर्भ को कम करता है**। Intlayer AI एजेंटों के लिए डेवलपर अनुभव (DX) को और भी सुगम बनाने के लिए लापता अनुवादों का परीक्षण करने के लिए **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)** और **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)** जैसे उपकरणों के एक सूट के साथ आता है।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="स्वचालन (Automation)">

अपने AI प्रदाता की लागत पर अपनी पसंद के LLM का उपयोग करके अपने CI/CD पाइपलाइन में अनुवाद करने के लिए स्वचालन का उपयोग करें। Intlayer कंटेंट निष्कर्षण को स्वचालित करने के लिए एक **कंपाइलर (compiler)** और **पृष्ठभूमि में अनुवाद** करने में मदद करने के लिए एक [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) भी प्रदान करता है।

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

![npx intlayer fill कमांड एक शीर्षक का अंग्रेज़ी, फ़्रेंच और स्पेनिश में अनुवाद करते हुए](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)

</Accordion>
<Accordion header="प्रदर्शन (Performance)">

विशाल JSON फ़ाइलों को घटकों (components) से जोड़ने से प्रदर्शन और प्रतिक्रिया (reactivity) संबंधी समस्याएं हो सकती हैं। Intlayer निर्माण के समय (build time) आपके कंटेंट के लोडिंग को अनुकूलित करता है।

</Accordion>
<Accordion header="गैर-डेवलपर्स के साथ स्केलिंग (Scaling with non-dev)">

केवल एक i18n समाधान से अधिक, Intlayer आपके बहुभाषी कंटेंट को **रीयल-टाइम** में प्रबंधित करने में मदद करने के लिए एक **सेल्फ-होस्टेड [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)** और **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)** प्रदान करता है, जिससे अनुवादकों, कॉपीराइटरों और टीम के अन्य सदस्यों के साथ सहज सहयोग संभव हो जाता है। कंटेंट को स्थानीय और/या दूरस्थ रूप से संग्रहीत किया जा सकता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## मुख्य विशेषताएँ

| आप क्या करना चाहते हैं                                    | क्या उपयोग करें                                                                                                                                                                                  |
| :---------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| अनुवादकों को सीधे ऐप में टेक्स्ट एडिट करने देना                 | [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)                                                                                        |
| नए deployment के बिना content बदलना                    | [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)                                                                                           |
| अपनी पसंद के LLM से बचे हुए content का अनुवाद करना          | [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)                                                                                              |
| लोकल या CI में छूटे हुए अनुवाद ढूंढना                         | [`npx intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/testing.md)                                                                                               |
| मौजूदा components से टेक्स्ट निकालना                       | [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md), [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) |
| `i18next`, `next-intl` या `vue-i18n` की API बनाए रखना | [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)                                                                                              |
| IDE में content फ़ाइल पर जाना और अनुवादों का preview देखना  | [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)             |
| अपने AI agent को docs और commands देना                  | [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md), [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)             |
| Hardcoded टेक्स्ट पकड़ना                                  | [ESLint प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)                                                                                                       |
| Locales और routing सेट करना, कोई command ढूंढना          | [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md), [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)                |

## मुख्य अवधारणाएँ

### शब्दकोश (Dictionary)

हर चीज़ को सुसंगत और बनाए रखने योग्य रखने के लिए अपने बहुभाषी कंटेंट को अपने कोड के करीब व्यवस्थित करें।

- [शुरुआत (Get Started)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)
- [अनुवाद (Translation)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md)
- [बहुवचन (Plural)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)
- [चयन (Select)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/select.md)
- [गणना (Enumeration)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/enumeration.md)
- [स्थिति (Condition)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/condition.md)
- [लिंग (Gender)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/gender.md)
- [सम्मिलन (Insertion)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/insertion.md)
- [फ़ाइल एम्बेडिंग (File embeddings)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md)
- [नेस्टिंग (Nesting)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/nesting.md)
- [मार्कडाउन (Markdown)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [HTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/html.md)
- [फ़ंक्शन प्राप्त करना (Function Fetching)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/function_fetching.md)
- [स्कीमा वैलिडेशन (Schema)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/schema.md)

### वातावरण और एकीकरण

हर गाइड इंस्टॉलेशन से लेकर चलती हुई बहुभाषी ऐप तक ले जाती है।

#### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vinext.md)
- [next-intl के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-intl.md)
- [next-i18next के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-i18next.md)

#### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_lynx+react.md)

#### Vue, Svelte, Angular, Solid

- [Vite + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vue.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)
- [Vite + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+svelte.md)
- [SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md)
- [Angular 22](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_angular_21.md)
- [Angular 19](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_angular_19.md)
- [Analog](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_analog.md)
- [Vite + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+solid.md)
- [SolidStart](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_solid_start.md)
- [TanStack Start + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack+solid.md)

#### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_lit.md)

#### अन्य front-end सेटअप

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_storybook.md)

#### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_elysia.md)

## योगदान और प्रतिक्रिया

कोई गलती मिली या कोई गाइड नहीं है? [GitHub](https://github.com/aymericzip/intlayer) पर issue या pull request खोलें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer का उपयोग किस लिए किया जाता है?">

Intlayer JavaScript और TypeScript अनुप्रयोगों के लिए एक अंतर्राष्ट्रीयकरण (i18n) लाइब्रेरी है। आप घटक की सामग्री को `.content.ts` फ़ाइल में ठीक घटक के बगल में घोषित करते हैं, Intlayer उन घोषणाओं को बिल्ड समय पर टाइप किए गए शब्दकोशों में संकलित करता है, और आपके घटक उन्हें `useIntlayer` जैसे हुक के माध्यम से पढ़ते हैं। इसमें अनुवाद, बहुवचन नियम, लिंग, Markdown, लोकेल-जागरूक रूटिंग, SEO मेटाडेटा, AI-सहायता प्राप्त अनुवाद और गैर-डेवलपर्स के लिए विज़ुअल एडिटर शामिल हैं।

</Question>
<Question title="i18n मेरे बंडल आकार को कितना बढ़ाता है?">

Next.js पर लाइब्रेरी का वज़न gzip में 5.2 KB है, जबकि `next-intl` का 13.2 KB और `next-i18next` का 21.3 KB है ([Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md))। बाकी आपका टेक्स्ट है: [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) से एक बार में एक भाषा लोड करें, और `purge` विकल्प से अनुपयोगी fields हटाएं ([bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md))।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना i18next, next-intl या react-i18next से माइग्रेट कर सकता हूँ?">

हाँ। [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) वही API देते हैं जो `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` और `Lingui` देते हैं, लेकिन Intlayer dictionaries पढ़ते हैं। आपके components जैसे हैं वैसे ही रहते हैं। धीरे-धीरे `useIntlayer` पर जाने के लिए [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) देखें।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)
- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। किसी [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) में अपनी JSON या gettext PO फ़ाइलें बताएं, और Intlayer उन्हें वहीं पढ़ता और लिखता है। v9 में [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) और [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) प्लगइन का उपयोग करें। `.content` फ़ाइलों को भी [भाषा के अनुसार](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) बांटा जा सकता है।

- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपके components से टेक्स्ट निकालता है और हर एक के बगल में `.content` फ़ाइल लिखता है।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

[Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) हर build पर यही करता है। जो टेक्स्ट केवल runtime पर मौजूद होता है, जैसे API के संदेश, उसे फिर भी declare करना होता है।

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Question>
<Question title="कौन से editor और AI agent tooling उपलब्ध हैं?">

पाँच उपकरण, सभी वैकल्पिक:

- **[VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)**: `useIntlayer` कुंजी से उसे घोषित करने वाली सामग्री फ़ाइल पर जाएं, घटकों से सामग्री निकालें, और कमांड पैलेट या Intlayer टैब से build, fill, test, push और pull चलाएं।
- **[LSP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**: LSP का समर्थन करने वाले किसी भी संपादक में समान सुविधा, परिभाषा पर जाएं, अनुवादित मान का पूर्वावलोकन देखें, और कुंजी पूर्णता प्राप्त करें। `i18next`, `react-i18next`, `next-intl` और `use-intl` कॉल का भी समर्थन करता है।
- **[MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)**: Cursor, VS Code, Claude Desktop, Claude Code और ChatGPT के लिए Intlayer दस्तावेज़ और CLI प्रदान करता है।
- **[Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)**: केंद्रित कौशल जैसे `intlayer-config`, `intlayer-cli` और `intlayer-content`।
- **[ESLint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)**: `no-raw-text` नियम हार्डकोडेड स्ट्रिंग्स को चिह्नित करता है।

</Question>
<Question title="JavaScript अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

यह क्षेत्र तीन पीढ़ियों में विभाजित है:

- **रनटाइम कैटलॉग लाइब्रेरी**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`। परिपक्व, लेकिन डिफ़ॉल्ट रूप से types नहीं और पूरा namespace लोड होता है।
- **कंपाइल-टाइम संदेश लाइब्रेरी**: `Lingui`, `Paraglide`, `react-intl`, `next-intl`। हल्के bundles और कुछ typing, लेकिन catalogs केंद्रीकृत रहते हैं। `next-intl` को अपने extraction चरण की ज़रूरत होती है।
- **कंटेंट लेयर लाइब्रेरी (Content layer)**: `Intlayer`। Typing, tree shaking और एडिटिंग टूल एक ही content फ़ाइलों का उपयोग करते हैं।

[Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) और [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [Intlayer क्यों चुनें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="Intlayer किन फ्रेमवर्क का समर्थन करता है?">

React, Next.js, Vite, TanStack Start, React Router, Remix, Vue, Nuxt, Svelte, SvelteKit, Angular, Solid, Preact, Lit, हर आइलैंड फ्रेमवर्क के साथ Astro, Expo के साथ React Native, Lynx, और सर्वर पर Express, Fastify, NestJS, Hono, Elysia और AdonisJS। [वातावरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/introduction.md) के अंतर्गत प्रत्येक की अपनी गाइड है।

- [वातावरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/introduction.md)

</Question>
<Question title="केंद्रीकृत JSON फ़ाइल के बजाय घटक के बगल में सामग्री क्यों घोषित करें?">

इसके तीन कारण हैं। पेज पूरे नेमस्पेस के बजाय केवल वही प्रविष्टियाँ भेजता है जिन्हें उसके घटक रेंडर करते हैं, इसलिए बंडल छोटा होता है। फ़ीचर फ़ोल्डर को एक साथ कॉपी या डिलीट किया जा सकता है, और साझा कैटलॉग में कोई अनाथ कुंजी नहीं बचती। और घटक को संपादित करने वाला AI एजेंट उसकी सामग्री उसी फ़ोल्डर में पाता है। [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md) देखें।

- [Intlayer कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)

</Question>
<Question title="मैं अपने ऐप को AI के साथ स्वचालित रूप से कैसे अनुवाद करूँ?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) चलाएं। यह आपके अपने AI provider और API key से बचे हुए content का अनुवाद करता है। [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) में `--git-diff` जोड़ें ताकि केवल branch में बदली हुई चीज़ों का अनुवाद हो।

- [fill command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Question>
<Question title="लापता अनुवाद कैसे खोजें?">

`npx intlayer test` चलाएं। यदि किसी घोषित लोकेल में सामग्री गायब है तो यह आदेश विफल हो जाता है, जिससे यह सुनिश्चित होता है कि कोई भी अप्रकाशित स्ट्रिंग उत्पादन तक न पहुंचे। VS Code एक्सटेंशन सीधे संपादक में इन त्रुटियों को चिह्नित करता है, और ESLint प्लगइन बिना रैप किए गए स्ट्रिंग्स को फ़्लैग करता है। [सामग्री परीक्षण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/testing.md) देखें।

- [आधिकारिक VS कोड एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [ESLint प्लगइन | Intlayer के लिए लिंट नियम](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)
- [सामग्री परीक्षण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/testing.md)

</Question>
<Question title="क्या मुझे URL में लोकेल शामिल करना अनिवार्य है?">

नहीं। `routing.mode` में `"prefix-no-default"` (डिफ़ॉल्ट: `/about` और `/fr/about`), `"prefix-all"`, `"no-prefix"` और `"search-params"` मान्य हैं। हर भाषा का [अपना domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_domains.md) भी हो सकता है। हर स्थिति में `getMultilingualUrls` `hreflang` लिंक बनाता है। [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Question>
<Question title="अनुवादक और सामग्री संपादक कोड को छुए बिना कैसे काम कर सकते हैं?">

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) में वे चलती हुई ऐप के किसी टेक्स्ट पर क्लिक करते हैं, और बदलाव आपकी content फ़ाइलों में लिखा जाता है। [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) में content कोड के बाहर मैनेज होता है, और [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) बिना deployment के ऐप को अपडेट करता है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [intlayer live: रनटाइम पर CMS कंटेंट सिंक](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md)

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक प्रोजेक्ट्स सहित। इसमें लाइब्रेरी, CLI, compiler और विज़ुअल एडिटर शामिल हैं। Hosted Intlayer Studio एक वैकल्पिक paid सेवा है, और आप इसे [खुद भी host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) कर सकते हैं।

- [स्वयं होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
