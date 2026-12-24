---
createdAt: 2024-08-14
updatedAt: 2026-12-23
priority: 8
title: "Intlayer क्यों? अन्य i18n लाइब्रेरी से बेहतर क्या है"
description: अपने प्रोजेक्ट्स में Intlayer का उपयोग करने के लाभों और फायदों की खोज करें। समझें कि Intlayer अन्य फ्रेमवर्क के बीच क्यों अलग खड़ा है।
keywords:
  - लाभ
  - फायदे
  - Intlayer
  - फ्रेमवर्क
  - तुलना
slugs:
  - doc
  - why
history:
  - version: 8.11.2
    date: 2026-05-31
    changes: "वैकल्पिक अनुभाग पर व्हाय इन्टलेयर जोड़ें"
  - version: 7.3.1
    date: 2025-11-27
    changes: "कंपाइलर रिलीज़"
  - version: 5.8.0
    date: 2025-08-19
    changes: "तुलनात्मक तालिका अपडेट की गई"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1317s
---

# आपको Intlayer पर विचार क्यों करना चाहिए?

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1317&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Intlayer क्या है?

**Intlayer** एक अंतर्राष्ट्रीकरण लाइब्रेरी है जो विशेष रूप से JavaScript डेवलपर्स के लिए डिज़ाइन की गई है। यह आपको अपने कोड में कहीं भी अपनी सामग्री घोषित करने की अनुमति देता है। यह बहुभाषी सामग्री की घोषणाओं को संरचित शब्दकोश में परिवर्तित करता है जो आसानी से आपके कोड में एकीकृत हो सकता है। TypeScript का उपयोग करते हुए, **Intlayer** आपके विकास को मजबूत और अधिक कुशल बनाता है।

## विकल्पों पर इन्टलेयर क्यों?

`next-intl` या `i18next` की तुलना में Intlayer में ये अनुकूलन पहले से मौजूद हैं:

<AccordionGroup>
<Accordion header="Bundle size">

पेज पूरी JSON फ़ाइलें नहीं, केवल वही सामग्री लोड करता है जिसका वह उपयोग करता है। इससे **बंडल और पेज का आकार 50% तक घटता है**।

![Next.js के 13 i18n सेटअप में प्रति पेज डाउनलोड होने वाला JavaScript, static और scoped dynamic: next-intlayer के साथ 145.2 KB से tolgee के साथ 281.4 KB तक, जबकि बिना i18n के 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

</Accordion>
<Accordion header="रखरखाव">

सामग्री फ़ीचर के अनुसार अलग रहती है, जिससे बड़े ऐप का **रखरखाव आसान** होता है: पूरी सामग्री जाँचे बिना कोई फ़ीचर फ़ोल्डर कॉपी करें या हटाएँ। Intlayer **पूरी तरह टाइप्ड** भी है, जिससे सामग्री सटीक रहती है।

</Accordion>
<Accordion header="AI Agent">

कंपोनेंट के पास रखी सामग्री Large Language Model (LLM) के लिए ज़रूरी **context घटाती है**। AI एजेंट को लापता अनुवाद ढूँढने वाली **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)** और **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)** भी मिलते हैं।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Accordion>
<Accordion header="फीचर">

ऐसी सुविधाएँ जो अन्य i18n समाधानों में नहीं हैं: [Markdown समर्थन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md), [बाहरी सामग्री लाना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/function_fetching.md), [फ़ाइल से सामग्री लोड करना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md), [लाइव सामग्री अपडेट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md), [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) और बहुत कुछ।

- [मार्कडाउन समर्थन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [बाहरी ला रहा है सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/function_fetching.md)
- [फ़ाइल सामग्री लोड हो रही है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md)
- [लाइव सामग्री अपडेट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md)
- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

</Accordion>
<Accordion header="Automation">

अपनी CI/CD पाइपलाइन में पसंद के LLM से, अपने AI प्रदाता की कीमत पर अनुवाद करें। **कंपाइलर** सामग्री अपने आप निकालता है, और [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) **बैकग्राउंड में अनुवाद** करने में मदद करता है।

- [वेब प्लेटफ़ॉर्म](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="परफॉर्मेंस">

बड़ी JSON फ़ाइलों को कंपोनेंट से जोड़ने पर प्रदर्शन और reactivity घट सकती है। Intlayer build के समय सामग्री लोडिंग को अनुकूलित करता है।

</Accordion>
<Accordion header="किसी भी देव के साथ स्केलिंग">

Self-hosted **[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)** और **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)** से अनुवादक, कॉपीराइटर और टीम सदस्य सामग्री को **रियल टाइम** में प्रबंधित करते हैं। सामग्री लोकल, रिमोट या दोनों जगह रहती है।

- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

</Accordion>
<Accordion header="क्रॉस फ्रेमवर्क डिज़ाइन">

कई फ़्रेमवर्क (React, React Native, Vue, Angular, Svelte आदि) उपयोग करते हैं? Intlayer **मुख्य frontend फ़्रेमवर्क में एक जैसा syntax और implementation** देता है, और आप design system, ऐप्स और backend के बीच सामग्री घोषणाएँ साझा कर सकते हैं।

</Accordion>
</AccordionGroup>
---

## Intlayer क्यों बनाया गया?

Intlayer `next-intl`, `react-i18next`, `react-intl`, `next-i18next` और `vue-i18n` जैसी सामान्य i18n लाइब्रेरी की साझा समस्या हल करता है: वे सामग्री को एक केंद्रीय जगह पर प्रबंधित करती हैं। उदाहरण:

```bash
.
├── locales
│   ├── en.json
│   ├── es.json
│   └── fr.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

या यहाँ namespaces का उपयोग करते हुए:

```bash
.
├── locales
│   ├── en
│   │  ├── footer.json
│   │  └── navbar.json
│   ├── fr
│   │  ├── footer.json
│   │  └── navbar.json
│   └── es
│      ├── footer.json
│      └── navbar.json
├── i18n.ts
└── src
    └── components
        └── MyComponent
            └── index.tsx
```

यह आर्किटेक्चर विकास धीमा करता है और codebase का रखरखाव कठिन बनाता है:

1. **किसी भी नए component के लिए, आपको:**
   - `locales` फ़ोल्डर में नया resource/namespace बनाना चाहिए
   - अपने page में नए namespace को import करना याद रखना चाहिए
   - अपनी content का अनुवाद करना चाहिए (अक्सर AI providers से manually copy/paste द्वारा किया जाता है)

2. **आपके components में किए गए किसी भी change के लिए, आपको:**
   - संबंधित resource/namespace को search करना चाहिए (component से दूर)
   - अपनी content का अनुवाद करना चाहिए
   - सुनिश्चित करना चाहिए कि आपकी content किसी भी locale के लिए updated है
   - verify करना चाहिए कि आपका namespace unusedkeys/values को include नहीं करता है
   - सुनिश्चित करना चाहिए कि आपकी JSON files की structure सभी locales के लिए समान है

पेशेवर प्रोजेक्ट अक्सर अनुवाद प्रबंधन के लिए localization प्लेटफ़ॉर्म जोड़ते हैं, जो प्रोजेक्ट बढ़ने के साथ महँगा होता जाता है।

Intlayer सामग्री को कंपोनेंट के अनुसार अलग करता है और उसे कंपोनेंट के पास रखता है, जैसा हम CSS (`styled-components`), types, documentation (`storybook`) या unit tests (`jest`) के साथ अक्सर करते हैं।

```bash codeFormat="typescript"
.
└── components
    └── MyComponent
        ├── index.content.ts
        ├── index.test.tsx
        ├── index.stories.tsx
        └── index.tsx
```

```bash codeFormat="commonjs"
.
└── components
    └── MyComponent
        ├── index.content.cjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```bash codeFormat="esm"
.
└── components
    └── MyComponent
        ├── index.content.mjs
        ├── index.test.mjs
        ├── index.stories.mjs
        └── index.tsx
```

```tsx fileName="./components/MyComponent/index.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { t, type Dictionary } from "intlayer";

// component की content define करें
const componentExampleContent = {
  key: "component-example",
  content: {
    myTranslatedContent: t({
      hi: "नमस्ते दुनिया",
      en: "Hello World",
      es: "Hola Mundo",
      fr: "Bonjour le monde",
    }),
  },
} satisfies Dictionary;

export default componentExampleContent;
```

```tsx fileName="./components/MyComponent/index.tsx" codeFormat={["typescript", "esm"]}
import { useIntlayer } from "react-intlayer";

export const ComponentExample = () => {
  const { myTranslatedContent } = useIntlayer("component-example");

  return <span>{myTranslatedContent}</span>;
};
```

यह approach आपको निम्नलिखित की अनुमति देता है:

1. **Development की speed को बढ़ाएं**
   - `.content.{ts|js|mjs|cjs|json|tsx|jsx|md|mdx|yaml|yml}` files को VSCode extension का उपयोग करके बनाया जा सकता है
   - आपके IDE में Autocompletion AI tools (जैसे GitHub Copilot) आपकी content को declare करने में मदद कर सकते हैं, copy/paste को कम कर सकते हैं

2. **अपने codebase को साफ़ करें**
   - Complexity को कम करें
   - Maintainability को बढ़ाएं

3. **अपने components और उनकी संबंधित content को आसानी से duplicate करें (उदाहरण: login/register components, आदि)**
   - अन्य components की content को प्रभावित करने के जोखिम को सीमित करके
   - एक application से दूसरे में अपनी content को external dependencies के बिना copy/paste करके

4. **अपने codebase को unused keys/values से अप्रयुक्त components के साथ प्रदूषित करने से बचें**
   - यदि आप किसी component का उपयोग नहीं करते हैं, तो Intlayer इसकी संबंधित content को import नहीं करेगा
   - यदि आप किसी component को delete करते हैं, तो आप आसानी से याद रखेंगे कि इसकी संबंधित content को हटा दें क्योंकि यह एक ही folder में present होगी

5. **AI agents के लिए reasoning cost को कम करें अपनी multilingual content को declare करने के लिए**
   - AI agent को यह जानने के लिए अपने पूरे codebase को scan नहीं करना पड़ेगा कि आपकी content को कहाँ implement करना है
   - अनुवाद आसानी से आपके IDE में autocompletion AI tools (जैसे GitHub Copilot) द्वारा किए जा सकते हैं

6. **Loading performance को optimize करें**
   - यदि कोई component lazy-loaded है, तो इसकी संबंधित content एक ही समय में load होगी

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## Intlayer की अतिरिक्त विशेषताएं

| विशेषता                                                                                                                          | विवरण                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/frameworks.svg?raw=true)                                | **Cross-Frameworks Support**<br><br>Next.js, React, Vite, Vue.js, Nuxt, Preact, Express और अन्य सहित सभी प्रमुख फ़्रेमवर्क और लाइब्रेरी के साथ काम करता है।                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/content.svg?raw=true)                            | **JavaScript-Powered Content Management**<br><br>JavaScript के लचीलेपन से सामग्री परिभाषित और प्रबंधित करें। <br><br> - [Content declaration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)                                                                                                                                                                                                                                                                                                                                                                               |
| <img src="https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/compiler.svg?raw=true" alt="Feature" width="700"> | **Compiler**<br><br>कंपोनेंट से सामग्री निकालता है और शब्दकोश फ़ाइलें बनाता है।<br><br> - [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/per-locale.svg?raw=true)                         | **Per-Locale Content Declaration File**<br><br>auto-generation से पहले सामग्री एक बार घोषित करें और तेज़ी से विकास करें।<br><br> - [Per-Locale Content Declaration File](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)                                                                                                                                                                                                                                                                                                                                                              |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/autocomplete.svg?raw=true)                       | **Type-Safe Environment**<br><br>TypeScript सामग्री और कोड की त्रुटियाँ पकड़ता है, और IDE autocomplete देता है।<br><br> - [TypeScript configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md#configure-typescript)                                                                                                                                                                                                                                                                                                                                                  |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/config.svg?raw=true)                             | **Simplified Setup**<br><br>न्यूनतम कॉन्फ़िगरेशन से शुरू करें। अंतर्राष्ट्रीयकरण, routing, AI, build और सामग्री प्रबंधन समायोज्य हैं। <br><br> - [Explore Next.js integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                          |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/hook.svg?raw=true)                               | **Simplified Content Retrieval**<br><br>एक hook आपकी सारी सामग्री लौटाता है, हर string के लिए `t` कॉल की ज़रूरत नहीं।<br><br> - [React integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)                                                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/server.svg?raw=true)                             | **Consistent Server Component Implementation**<br><br>क्लाइंट और Next.js server component एक ही कोड उपयोग करते हैं, `t` फ़ंक्शन आगे भेजने की ज़रूरत नहीं। <br><br> - [Server Components](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md#step-7-utilize-content-in-your-code)                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)                              | **Organized Codebase**<br><br>1 कंपोनेंट = उसी फ़ोल्डर में 1 शब्दकोश, इसलिए अनुवाद ढूँढना और बनाए रखना आसान है। <br><br> - [How Intlayer works](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md)                                                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/routing.svg?raw=true)                            | **Enhanced Routing**<br><br>Next.js, React, Vite, Vue.js आदि के लिए जटिल संरचनाओं सहित पूरा routing समर्थन।<br><br> - [Explore Next.js integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/markdown.svg?raw=true)                           | **Markdown Support**<br><br>privacy policy या documentation जैसे बहुभाषी पेजों के लिए लोकल फ़ाइलें और रिमोट Markdown इम्पोर्ट करें, और कोड में Markdown metadata पढ़ें।<br><br> - [Content files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/file.md)                                                                                                                                                                                                                                                                                                                                             |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)                             | **Free Visual Editor & Intlayer Studio**<br><br>सामग्री लेखक बिना localization प्लेटफ़ॉर्म के मुफ़्त विज़ुअल एडिटर और Intlayer Studio उपयोग करते हैं। सामग्री Git से sync करें, या आंशिक या पूरी तरह Intlayer Studio में ले जाएँ।<br><br> - [Intlayer Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) <br> - [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/bundle.webp?raw=true)                                   | **Tree-shakable Content**<br><br>सामग्री कंपोनेंट के अनुसार लोड करता है और अप्रयुक्त सामग्री को बंडल से बाहर रखता है। lazy loading समर्थित है। <br><br> - [App build optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/how_works_intlayer.md#app-build-optimization)                                                                                                                                                                                                                                                                                                                                |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/static-rendering.svg?raw=true)                   | **Static Rendering**<br><br>Static Rendering को block नहीं करता। <br><br> - [Next.js integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true)                                 | **AI-Powered Translation**<br><br>अपने AI प्रदाता और API key से एक क्लिक में वेबसाइट को 231 भाषाओं में अनुवाद करें। <br><br> - [CI/CD integration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) <br> - [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) <br> - [Auto fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md)                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/mcp.svg?raw=true)                                | **MCP Server Integration**<br><br>IDE से सामग्री और i18n workflow प्रबंधित करने के लिए MCP (Model Context Protocol) सर्वर। <br><br> - [MCP Server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)                                                                                                                                                                                                                                                                                                                                                                                      |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/vscode.svg?raw=true)                             | **VSCode Extension**<br><br>सामग्री और अनुवाद प्रबंधित करें, शब्दकोश build करें, अनुवाद करें और बहुत कुछ। <br><br> - [VSCode Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)                                                                                                                                                                                                                                                                                                                                                                                                 |
| ![Feature](https://github.com/aymericzip/intlayer/blob/main/docs/assets/interoperability.svg?raw=true)                          | **Interoperability**<br><br>react-i18next, next-i18next, next-intl और react-intl के साथ काम करता है। <br><br> - [Intlayer and react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_react-intl.md) <br> - [Intlayer and next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-intl.md) <br> - [Intlayer and next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/intlayer_with_next-i18next.md) <br> - [Intlayer compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) |
| Testing Missing Translations (CLI/CI)                                                                                           | ✅ CLI: npx intlayer content test (CI-friendly audit)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Intlayer की अन्य समाधानों के साथ तुलना

| Feature                                               | `intlayer`                                                                                                                                           | `react-i18next`                                                                                                  | `react-intl` (FormatJS)                                                                                                                | `lingui`                                                          | `next-intl`                                                       | `next-i18next`                                                                                                   | `vue-i18n`                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **Components के पास अनुवाद**                            | ✅ हाँ, content प्रत्येक component के साथ collocated                                                                                                      | ❌ नहीं                                                                                                           | ❌ नहीं                                                                                                                                 | ❌ नहीं                                                            | ❌ नहीं                                                            | ❌ नहीं                                                                                                           | ✅ हाँ - `Single File Components` (SFCs) का उपयोग करके       |
| **TypeScript एकीकरण**                                 | ✅ उन्नत, auto-generated सख्त types                                                                                                                    | ⚠️ बुनियादी; सुरक्षा के लिए अतिरिक्त config                                                                           | ✅ अच्छा, लेकिन कम सख्त                                                                                                                   | ⚠️ Typings, config की आवश्यकता                                     | ✅ अच्छा                                                           | ⚠️ बुनियादी                                                                                                       | ✅ अच्छा (types उपलब्ध; key-safety को setup की आवश्यकता)      |
| **लापता अनुवाद का पता लगाना**                          | ✅ TypeScript error हाइलाइट और build-time error/warning                                                                                              | ⚠️ ज्यादातर runtime पर fallback strings                                                                           | ⚠️ Fallback strings                                                                                                                    | ⚠️ अतिरिक्त config की आवश्यकता                                      | ⚠️ Runtime fallback                                               | ⚠️ Runtime fallback                                                                                              | ⚠️ Runtime fallback/warnings (configurable)                |
| **Rich Content (JSX/Markdown/components)**            | ✅ सीधे समर्थन                                                                                                                                         | ⚠️ सीमित / interpolation केवल                                                                                     | ⚠️ ICU syntax, वास्तविक JSX नहीं                                                                                                         | ⚠️ सीमित                                                          | ❌ Rich nodes के लिए डिज़ाइन नहीं किया गया                           | ⚠️ सीमित                                                                                                         | ⚠️ सीमित (components via `<i18n-t>`, Markdown via plugins) |
| **AI-चालित अनुवाद**                                    | ✅ हाँ, कई AI providers को समर्थन करता है। अपनी API keys का उपयोग करके उपयोग किया जा सकता है। आपके application और content scope के context को ध्यान में रखता है | ❌ नहीं                                                                                                           | ❌ नहीं                                                                                                                                 | ❌ नहीं                                                            | ❌ नहीं                                                            | ❌ नहीं                                                                                                           | ❌ नहीं                                                     |
| **Visual Editor**                                     | ✅ हाँ, local Visual Editor + optional Intlayer Studio; codebase content को externalize कर सकते हैं; embeddable                                          | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध                                                         | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध                                                                               | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध          | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध          | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध                                                         | ❌ नहीं / external localization platforms के माध्यम से उपलब्ध   |
| **Localized Routing**                                 | ✅ हाँ, out of the box localized paths को समर्थन करता है (Next.js & Vite के साथ काम करता है)                                                              | ⚠️ कोई built-in नहीं, plugins की आवश्यकता है (जैसे `next-i18next`) या custom router config                            | ❌ नहीं, केवल message formatting, routing manual होना चाहिए                                                                              | ⚠️ कोई built-in नहीं, plugins या manual config की आवश्यकता है        | ✅ Built-in, App Router `[locale]` segment को समर्थन करता है        | ✅ Built-in                                                                                                      | ❌ प्रदान नहीं किया गया (Nuxt i18n प्रदान करता है)             |
| **Dynamic Route Generation**                          | ✅ हाँ                                                                                                                                                | ⚠️ Plugin/ecosystem या manual setup                                                                              | ❌ प्रदान नहीं किया गया                                                                                                                  | ⚠️ Plugin/manual                                                  | ✅ हाँ                                                             | ✅ हाँ                                                                                                            | ❌ प्रदान नहीं किया गया (Nuxt i18n प्रदान करता है)             |
| **Pluralization**                                     | ✅ `plural()` (CLDR), `enu()`                                                                                                                        | ✅ Configurable (plugins जैसे i18next-icu)                                                                         | ✅ (ICU)                                                                                                                               | ✅ (ICU/messageformat)                                            | ✅ अच्छा                                                           | ✅ अच्छा                                                                                                          | ✅ Built-in plural rules                                   |
| **Formatting (dates, numbers, currencies)**           | ✅ Optimized formatters (Intl के तहत)                                                                                                                 | ⚠️ Plugins के माध्यम से या custom Intl usage                                                                        | ✅ ICU formatters                                                                                                                      | ✅ ICU/CLI helpers                                                | ✅ अच्छा (Intl helpers)                                            | ✅ अच्छा (Intl helpers)                                                                                           | ✅ Built-in date/number formatters (Intl)                  |
| **Content Format**                                    | ✅ .tsx, .ts, .js, .json, .md, .txt, .yaml                                                                                                           | ⚠️ .json                                                                                                         | ✅ .json, .js                                                                                                                          | ⚠️ .po, .json                                                     | ✅ .json, .js, .ts                                                | ⚠️ .json                                                                                                         | ✅ .json, .js                                              |
| **ICU support**                                       | ✅ `format: "icu"`, `"next-intl"`, `"react-intl"`                                                                                                    | ⚠️ Plugin के माध्यम से (i18next-icu)                                                                                | ✅ हाँ                                                                                                                                  | ✅ हाँ                                                             | ✅ हाँ                                                             | ⚠️ Plugin के माध्यम से (`i18next-icu`)                                                                              | ⚠️ Custom formatter/compiler के माध्यम से                     |
| **SEO Helpers (hreflang, sitemap)**                   | ✅ Built-in tools: sitemap, robots.txt, metadata के लिए helpers                                                                                       | ⚠️ Community plugins/manual                                                                                      | ❌ Core नहीं                                                                                                                            | ❌ Core नहीं                                                       | ✅ अच्छा                                                           | ✅ अच्छा                                                                                                          | ❌ Core नहीं (Nuxt i18n helpers प्रदान करता है)               |
| **Ecosystem / Community**                             | ⚠️ छोटा लेकिन तेजी से बढ़ता हुआ और reactive                                                                                                               | ✅ सबसे बड़ा और mature                                                                                             | ✅ बड़ा                                                                                                                                 | ⚠️ छोटा                                                           | ✅ Mid-size, Next.js-focused                                      | ✅ Mid-size, Next.js-focused                                                                                     | ✅ Vue ecosystem में बड़ा                                     |
| **Server-side Rendering & Server Components**         | ✅ हाँ, SSR / React Server Components के लिए streamlined                                                                                               | ⚠️ Page level पर समर्थित लेकिन children server components के लिए component tree पर t-functions पास करने की आवश्यकता है | ⚠️ Page level पर अतिरिक्त set up के साथ समर्थित, लेकिन children server components के लिए component tree पर t-functions पास करने की आवश्यकता है | ✅ समर्थित, setup आवश्यक है                                          | ✅ `useTranslations` / `getTranslations` (Server Components)      | ⚠️ Page level पर समर्थित लेकिन children server components के लिए component tree पर t-functions पास करने की आवश्यकता है | ✅ Nuxt/Vue SSR के माध्यम से SSR (कोई RSC नहीं)                |
| **Tree-shaking (केवल उपयोग किए गए content को लोड करें)** | ✅ हाँ, Babel/SWC plugins के माध्यम से build time पर per-component                                                                                       | ⚠️ आमतौर पर सभी को लोड करता है (namespaces/code-splitting के साथ सुधार किया जा सकता है)                              | ⚠️ आमतौर पर सभी को लोड करता है                                                                                                          | ❌ डिफ़ॉल्ट नहीं                                                     | ⚠️ आंशिक                                                           | ⚠️ आंशिक                                                                                                          | ⚠️ आंशिक (code-splitting/manual setup के साथ)                |
| **Lazy loading**                                      | ✅ हाँ, per-locale / per-dictionary                                                                                                                   | ✅ हाँ (जैसे, backends/namespaces on demand)                                                                        | ✅ हाँ (split locale bundles)                                                                                                           | ✅ हाँ (dynamic catalog imports)                                   | ✅ हाँ (per-route/per-locale), namespace management की आवश्यकता है   | ✅ हाँ (per-route/per-locale), namespace management की आवश्यकता है                                                  | ✅ हाँ (async locale messages)                              |
| **अप्रयुक्त content को साफ करें**                          | ✅ हाँ, build time पर per-dictionary                                                                                                                  | ❌ नहीं, केवल manual namespace segmentation के माध्यम से                                                              | ❌ नहीं, सभी declared messages bundled हैं                                                                                                | ✅ हाँ, अप्रयुक्त keys का पता लगाया जाता है और build पर drop किए जाते हैं | ❌ नहीं, namespace management के साथ manually प्रबंधित किया जा सकता है | ❌ नहीं, namespace management के साथ manually प्रबंधित किया जा सकता है                                                | ❌ नहीं, केवल manual lazy-loading के माध्यम से संभव              |
| **बड़ी Projects का प्रबंधन**                             | ✅ Modular को प्रोत्साहित करता है, design-system के लिए suited                                                                                           | ⚠️ अच्छी file discipline की आवश्यकता है                                                                             | ⚠️ Central catalogs बड़े हो सकते हैं                                                                                                        | ⚠️ जटिल हो सकता है                                                 | ✅ Setup के साथ Modular                                            | ✅ Setup के साथ Modular                                                                                           | ✅ Vue Router/Nuxt i18n setup के साथ Modular                |

## GitHub सितारे

GitHub stars लोकप्रियता, समुदाय के भरोसे और दीर्घकालिक प्रासंगिकता का संकेत देते हैं। वे तकनीकी गुणवत्ता नहीं मापते, पर दिखाते हैं कि कितने डेवलपर किसी प्रोजेक्ट को उपयोगी मानते हैं, उसे follow करते हैं और अपना सकते हैं, जिससे रुचि और ecosystem की वृद्धि की तुलना आसान होती है।

<GithubStars repositories="aymericzip/intlayer,formatjs/formatjs,i18next/react-i18next,i18next/i18next,i18next/next-i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

## कमिट गतिविधि

स्टार लोकप्रियता दिखाते हैं। कमिट दिखाते हैं कि किसी प्रोजेक्ट में कितना काम लगा है। लिखते समय Intlayer में लगभग 7,500 कमिट हैं, जो यहाँ तुलना की गई अधिकांश लाइब्रेरी से ज़्यादा हैं और `next-intl` या `next-i18next` से लगभग 5 गुना।

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,lingui/js-lingui,amannn/next-intl,intlify/vue-i18n,codingcommons/typesafe-i18n,opral/paraglide-js" />

> Intlayer एक मोनोरेपो है, इसलिए इस संख्या में हर फ़्रेमवर्क पैकेज, CLI और डॉक्स शामिल हैं। कमिट को गुणवत्ता नहीं, गतिविधि का संकेत मानें।

## npm डाउनलोड

<NpmDownloads packages="intlayer,i18next,react-intl,@lingui/core,next-intl,vue-i18n,typesafe-i18n,@inlang/paraglide-js" period="last-6-months" />

डाउनलोड सबसे पुराने समाधानों को लाभ देते हैं: वर्षों पहले जारी लाइब्रेरी आज भी उसे तब चुनने वाले हर प्रोजेक्ट, हर CI run और उस पर निर्भर हर package द्वारा इंस्टॉल होती है। यह संख्या नए चुनाव से ज़्यादा जड़ता मापती है।

AI सहायक इसे बढ़ाते हैं। `next-intl`, `i18next` और `vue-i18n` उनके training कोड में भरे हैं, इसलिए वे विकल्पों की तुलना किए बिना इन्हें ही सुझाते हैं, और हर सुझाव अगले को बढ़ावा देता है। डाउनलोड के बजाय benchmark से तुलना करें।

## पारस्परिक संचालन (Interoperability)

`intlayer` आपके `react-intl`, `react-i18next`, `next-intl`, `next-i18next` और `vue-i18n` namespaces भी प्रबंधित कर सकता है: अपनी लाइब्रेरी के format में सामग्री घोषित करें, और Intlayer आपकी चुनी जगह पर namespaces बनाता है (जैसे `/messages/{{locale}}/{{namespace}}.json`)।

मौजूदा लाइब्रेरी का API रखने के लिए **compat adapters** उपयोग करें: `react-i18next`, `next-intl`, `react-intl`, `vue-i18n` आदि जैसे API वाले packages, जो Intlayer शब्दकोशों से चलते हैं। आप कोड दोबारा लिखे बिना धीरे-धीरे migrate करते हैं। [compat adapters documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) देखें।

- [Compat Adapters दस्तावेज़ीकरण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="JavaScript अनुप्रयोगों के अंतर्राष्ट्रीयकरण के लिए कौन से विभिन्न समाधान उपलब्ध हैं?">

तीन पीढ़ियाँ सह-अस्तित्व में हैं:

- **रनटाइम कैटलॉग लाइब्रेरी**: `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate`।
- **कंपाइल-टाइम संदेश लाइब्रेरी**: `Lingui`, `Paraglide`, `react-intl`, और `next-intl`।
- **कंटेंट लेयर लाइब्रेरी (Content layer)**: `Intlayer`। घटक के बगल में घोषणा, ट्री-शेकिंग, TypeScript प्रकार, AI अनुवाद और विज़ुअल एडिटर।

</Question>
<Question title="i18n मेरे बंडल आकार को कितना बढ़ाता है?">

namespace आधारित सेटअप से बहुत कम: पेज वह catalog कभी डाउनलोड नहीं करता जिसे वह render नहीं करता। सर्वर पर render हुआ markup सामग्री सर्वर पर ही resolve करता है, और compiler build के समय `useIntlayer` कॉल को कंपोनेंट की उपयोग की गई प्रविष्टियों से बदल देता है, अप्रयुक्त keys और भाषाएँ हटाकर। [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) बाकी को locale के अनुसार बाँटते हैं। सामान्य विकल्पों की तुलना में बंडल और पेज का आकार 50% तक घटता है। [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) और [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें।

- [गतिशील शब्दकोश](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md)
- [बंडल अनुकूलन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना i18next, next-intl या react-i18next से माइग्रेट कर सकता हूँ?">

हाँ, दो तरीकों से। [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) या [next-intl migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md) से सामग्री धीरे-धीरे migrate करें। या अपना मौजूदा API रखें: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` और `Lingui` के समान हैं और Intlayer शब्दकोशों से चलते हैं। imports बदलते हैं, कंपोनेंट कोड नहीं।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [next-intl माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_next-intl_to_intlayer.md)
- [संगतता एडेप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON translation files को रख सकता हूं?">

हाँ। उन पर एक [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) लगाएँ, जैसे `content: { format: "i18next", content: "/messages/{{locale}}/{{key}}.json" }`। आपकी फ़ाइलें source of truth बनी रहती हैं, और अनुवाद उन्हीं में वापस लिखे जाते हैं। gettext `.po` catalogs भी ऐसे ही काम करते हैं, और [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) से सभी locale एक फ़ाइल में रखने के बजाय भाषा के अनुसार सामग्री बाँट सकते हैं। [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) और [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) v10 में अब भी काम करते हैं, पर deprecated हैं और भविष्य के किसी संस्करण में हटा दिए जाएँगे।

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)
- [per locale files](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md)

</Question>
<Question title="क्या मुझे अपनी content को key by key move करना होगा?">

नहीं। `npx intlayer extract` आपकी source फ़ाइलों से user को दिखने वाली strings हर फ़ाइल के पास `.content` फ़ाइल में निकालता है, इसलिए आप strings हाथ से कॉपी करने के बजाय diff जाँचते हैं। [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) देखें।

- [extract command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)

पूरी तरह स्वचालित करने के लिए [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) build के समय JSX, TSX, Vue और Svelte पर यही करता है, हर बदलाव पर शब्दकोश फिर से बनाता है, और कोई key संभालनी नहीं पड़ती। यह static analysis पर आधारित है, इसलिए केवल runtime पर मौजूद strings पहुँच से बाहर रहती हैं, और user टेक्स्ट को application logic से अलग करने के लिए कुछ annotations चाहिए।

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
<Question title="Intlayer next-intl से किस प्रकार भिन्न है?">

`next-intl` Next.js के लिए message layer है: हर locale की JSON फ़ाइलें, `useTranslations` से पढ़ी जाती हैं। Intlayer content layer है: घोषणाएँ कंपोनेंट के पास रहती हैं, घोषणा से ही typed होती हैं और कंपोनेंट के अनुसार compile होती हैं, इसलिए पेज केवल वही भेजता है जो render करता है। यह वह भी देता है जो `next-intl` आप पर छोड़ता है: AI अनुवाद, विज़ुअल एडिटर, Intlayer Studio और CI में लापता अनुवाद जाँच। `next-intl` API रखने के लिए [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) उपयोग करें।

- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="Intlayer i18next और react-i18next से किस प्रकार भिन्न है?">

`i18next` runtime पर string keys को namespaces से resolve करता है: नाम बदली या गलत लिखी key चुपचाप विफल होती है, और पेज जिस namespace को छूता है वह पूरा डाउनलोड होता है। Intlayer build के समय generated types से सामग्री resolve करता है: गलत key compile error है, और केवल render होने वाली प्रविष्टियाँ बंडल में जाती हैं। `i18next` का plugin ecosystem बड़ा और इतिहास लंबा है; Intlayer के पास typing, बंडल आकार और editing व automation tooling है। [i18next migration guide](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md) या [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) देखें।

- [i18next माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_i18next_to_intlayer.md)
- [compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>
<Question title="क्या Intlayer विकल्पों की तुलना में तेज़ या हल्का है?">

बंडल और पेज आकार में हाँ: namespace आधारित सेटअप से 50% तक छोटा। [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) हर फ़्रेमवर्क की विधि और आँकड़े प्रकाशित करता है, जिनमें [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md), [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md) और [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md) शामिल हैं, ताकि आप उन्हें दोहरा सकें।

- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)
- [2027 में Next.js के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)
- [TanStack Start के लिए सबसे अच्छा i18n: 2027 बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)
- [2027 में Vue के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md)
- [2027 में Svelte के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)

</Question>
<Question title="क्या किसी मौजूदा एप्लिकेशन को माइग्रेट करना उचित है?">

यह इस पर निर्भर है कि आज क्या परेशान करता है। बंडल आकार, चुपचाप लापता अनुवाद, या डेवलपर पर निर्भर अनुवादक हों तो migration फ़ायदेमंद है। छोटे और स्थिर catalogs में लाभ कम है। दोबारा लिखने की ज़रूरत नहीं: [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) आपका API बनाए रखते हैं, और [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) दोनों layers के साथ रहते हुए JSON फ़ाइलों को source of truth रखते हैं ([sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) v10 में deprecated है)।

- [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)
- [sync JSON plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)

</Question>
<Question title="Intlayer ऐसा क्या प्रदान करता है जो अन्य i18n लाइब्रेरी नहीं देती हैं?">

[Markdown सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md) का समर्थन, CMS से सामग्री प्राप्त करना, एकीकृत विज़ुअल एडिटर, `--git-diff` ध्वज के साथ AI-संचालित स्वचालित अनुवाद, और घटक विश्लेषण पर आधारित TypeScript ऑटोकम्प्लीशन। साथ ही: फ़ाइल सामग्री लोड करना, [लाइव अपडेट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md), [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md), [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md), A/B testing के लिए [content variants](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md), [analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md), [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md) और [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)।

- [Markdown सामग्री](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/markdown.md)
- [कंटेंट डिक्लेरेशन फ़ाइलें (.content.ts)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md)
- [intlayer live: रनटाइम पर CMS कंटेंट सिंक](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/live.md)
- [Intlayer विज़ुअल एडिटर: कंटेंट संदर्भ में बदलें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer Compiler | i18n के लिए स्वचालित सामग्री निष्कर्षण](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [वेरिएंट: A/B टेस्ट और वैकल्पिक कंटेंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md)
- [Intlayer Analytics: कंटेंट एक्सपोज़र और A/B टेस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md)
- [AI असिस्टेंट के लिए Intlayer MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [आपके IDE के लिए Intlayer लैंग्वेज सर्वर (LSP)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [AI कोडिंग एजेंट के लिए Intlayer Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)

</Question>
<Question title="क्या मैं केवल Intlayer को अनुवाद प्रबंधक के रूप में उपयोग कर सकता हूँ और अपनी वर्तमान लाइब्रेरी रख सकता हूँ?">

हाँ। Intlayer आपकी वर्तमान लाइब्रेरी द्वारा अपेक्षित प्रारूप और स्थान में नेमस्पेस उत्पन्न कर सकता है (उदाहरण के लिए `/messages/{locale}/{namespace}.json`), जिससे आप अपने ऐप कोड को बदले बिना Intlayer के CLI और एडिटर का आनंद ले सकते हैं।

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक उपयोग सहित। क्लाउड Studio एक वैकल्पिक सशुल्क सेवा है जिसे [स्वयं होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) भी किया जा सकता है।

- [स्वयं होस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

</Question>

</FAQ>
