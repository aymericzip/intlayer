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

# Intlayer शुरू करें: हर फ़्रेमवर्क के लिए i18n

Intlayer, JavaScript और TypeScript ऐप्स के लिए एक ओपन सोर्स अंतर्राष्ट्रीयकरण (i18n) लाइब्रेरी है। आप किसी component का टेक्स्ट उसके बगल की फ़ाइल में, सभी भाषाओं में, declare करते हैं और एक ही hook से पढ़ते हैं।

## उपयोग का उदाहरण

![Home फ़ोल्डर, जिसमें component Home.tsx और उसकी content फ़ाइल home.content.ts है](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/files.svg?raw=true)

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

## अपना फ़्रेमवर्क चुनें

हर गाइड इंस्टॉलेशन से लेकर चलती हुई बहुभाषी ऐप तक ले जाती है।

### Next.js

- [Next.js 16](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [Next.js 15](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_15.md)
- [Next.js 14 (App Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_14.md)
- [Next.js Page Router](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_page_router.md)
- [vinext](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vinext.md)

### React

- [Vite + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)
- [React Router v7](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_react_router_v7.md)
- [Create React App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_create_react_app.md)
- [React Native + Expo](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_react_native+expo.md)
- [Lynx + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_lynx+react.md)

### Vue, Svelte, Angular, Solid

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

### Astro

- [Astro](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro.md)
- [Astro + React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_react.md)
- [Astro + Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_vue.md)
- [Astro + Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_svelte.md)
- [Astro + Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_solid.md)
- [Astro + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_preact.md)
- [Astro + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_astro_lit.md)

### अन्य front-end सेटअप

- [Remix 3](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_remix_3.md)
- [Vite + Preact](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+preact.md)
- [Vite + Lit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+lit.md)
- [Vite + Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vanilla.md)
- [Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vanilla.md)
- [htmx](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_htmx.md)
- [Storybook](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_storybook.md)

### Backend

- [Express](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_express.md)
- [NestJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nestjs.md)
- [Fastify](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_fastify.md)
- [Hono](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_hono.md)
- [AdonisJS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_adonisjs.md)
- [Elysia](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_elysia.md)

## विकल्पों के स्थान पर Intlayer क्यों?

केंद्रीय JSON catalog के साथ, कोई पेज अक्सर दूसरे पेजों और दूसरी भाषाओं का टेक्स्ट भी डाउनलोड करता है। Intlayer content को component के हिसाब से compile करता है: पेज को उन्हीं components का टेक्स्ट मिलता है जिनका वह उपयोग करता है, और [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) उसे मौजूदा भाषा तक सीमित करती हैं। आप किसी feature का फ़ोल्डर उसके टेक्स्ट के साथ ले जा या हटा भी सकते हैं, और AI agent को दोनों एक ही जगह मिलते हैं।

![Next.js पर लाइब्रेरी का आकार, gzip में: next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2 और next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

बाकी फ़्रेमवर्क के लिए [benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) देखें, और हर फ़ीचर की तुलना के लिए [Intlayer क्यों](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md)।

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

| विज़ुअल एडिटर                                                                                                                                                          | `npx intlayer fill`                                                                                                                                           |
| :------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ![विज़ुअल एडिटर: ऐप में चुना गया टेक्स्ट और साइड पैनल में उसके अंग्रेज़ी, फ़्रेंच और स्पेनिश मान](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true) | ![npx intlayer fill कमांड एक शीर्षक का अंग्रेज़ी, फ़्रेंच और स्पेनिश में अनुवाद करते हुए](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/ai.svg?raw=true) |

## Content के प्रकार

[Content फ़ाइल](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md) के किसी field में अनुवाद के अलावा और भी चीज़ें हो सकती हैं:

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

## योगदान और प्रतिक्रिया

कोई गलती मिली या कोई गाइड नहीं है? [GitHub](https://github.com/aymericzip/intlayer) पर issue या pull request खोलें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="i18n मेरे बंडल आकार को कितना बढ़ाता है?">

Next.js पर लाइब्रेरी का वज़न gzip में 5.2 KB है, जबकि `next-intl` का 13.2 KB और `next-i18next` का 21.3 KB है ([Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md))। बाकी आपका टेक्स्ट है: [dynamic dictionaries](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/index.md) से एक बार में एक भाषा लोड करें, और `purge` विकल्प से अनुपयोगी fields हटाएं ([bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md))।

</Question>
<Question title="क्या मैं अपने घटकों को फिर से लिखे बिना i18next, next-intl या react-i18next से माइग्रेट कर सकता हूँ?">

हाँ। [Compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) वही API देते हैं जो `i18next`, `react-i18next`, `next-i18next`, `next-intl`, `use-intl`, `react-intl`, `vue-i18n` और `Lingui` देते हैं, लेकिन Intlayer dictionaries पढ़ते हैं। आपके components जैसे हैं वैसे ही रहते हैं। धीरे-धीरे `useIntlayer` पर जाने के लिए [migration guides](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration.md) देखें।

</Question>
<Question title="क्या मैं अपनी मौजूदा JSON अनुवाद फ़ाइलें रख सकता हूँ?">

हाँ। किसी [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) में अपनी JSON या gettext PO फ़ाइलें बताएं, और Intlayer उन्हें वहीं पढ़ता और लिखता है। v9 में [sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md) और [sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md) प्लगइन का उपयोग करें। `.content` फ़ाइलों को भी [भाषा के अनुसार](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/per_locale_file.md) बांटा जा सकता है।

</Question>
<Question title="क्या मुझे अपना content एक-एक key करके ले जाना होगा?">

नहीं। [`npx intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) आपके components से टेक्स्ट निकालता है और हर एक के बगल में `.content` फ़ाइल लिखता है। [Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) हर build पर यही करता है। जो टेक्स्ट केवल runtime पर मौजूद होता है, जैसे API के संदेश, उसे फिर भी declare करना होता है।

</Question>
<Question title="JavaScript ऐप के अंतर्राष्ट्रीयकरण के लिए कौन से समाधान उपलब्ध हैं?">

| तरीका                        | लाइब्रेरियाँ                                                               | समझौता                                                                                                 |
| :--------------------------- | :---------------------------------------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| Runtime catalogs             | `i18next`, `react-i18next`, `next-i18next`, `vue-i18n`, `ngx-translate` | परिपक्व, लेकिन डिफ़ॉल्ट रूप से types नहीं और पूरा namespace लोड होता है                                         |
| Compile-time messages        | `Lingui`, `Paraglide`, `react-intl`, `next-intl`                        | हल्के bundles और कुछ typing, लेकिन catalogs केंद्रीकृत रहते हैं। `next-intl` को अपने extraction चरण की ज़रूरत होती है |
| हर component का अपना content | `Intlayer`                                                              | Typing, tree shaking और एडिटिंग टूल एक ही content फ़ाइलों का उपयोग करते हैं                                   |

विस्तृत तुलना के लिए [Intlayer क्यों](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/interest_of_intlayer.md) देखें।

</Question>
<Question title="मैं AI से अपनी ऐप का अनुवाद अपने आप कैसे करूँ?">

[`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) चलाएं। यह आपके अपने AI provider और API key से बचे हुए content का अनुवाद करता है। [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) में `--git-diff` जोड़ें ताकि केवल branch में बदली हुई चीज़ों का अनुवाद हो।

</Question>
<Question title="छूटे हुए अनुवाद कैसे ढूंढें?">

`npx intlayer test` चलाएं। कोई भाषा अधूरी होने पर यह fail होता है, इसलिए आपका CI merge रोक सकता है। [अपने content की टेस्टिंग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/testing.md) देखें।

</Question>
<Question title="क्या मुझे URL में लोकेल शामिल करना अनिवार्य है?">

नहीं। `routing.mode` में `"prefix-no-default"` (डिफ़ॉल्ट: `/about` और `/fr/about`), `"prefix-all"`, `"no-prefix"` और `"search-params"` मान्य हैं। हर भाषा का [अपना domain](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_domains.md) भी हो सकता है। हर स्थिति में `getMultilingualUrls` `hreflang` लिंक बनाता है। [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

</Question>
<Question title="अनुवादक और सामग्री संपादक कोड को छुए बिना कैसे काम कर सकते हैं?">

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) में वे चलती हुई ऐप के किसी टेक्स्ट पर क्लिक करते हैं, और बदलाव आपकी content फ़ाइलों में लिखा जाता है। [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) में content कोड के बाहर मैनेज होता है, और [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) बिना deployment के ऐप को अपडेट करता है।

</Question>
<Question title="क्या Intlayer मुफ्त और ओपन सोर्स है?">

हाँ, Apache 2.0 लाइसेंस के तहत, व्यावसायिक प्रोजेक्ट्स सहित। इसमें लाइब्रेरी, CLI, compiler और विज़ुअल एडिटर शामिल हैं। Hosted Intlayer Studio एक वैकल्पिक paid सेवा है, और आप इसे [खुद भी host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) कर सकते हैं।

</Question>

</FAQ>
