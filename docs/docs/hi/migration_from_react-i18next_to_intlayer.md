---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "react-i18next से Intlayer पर माइग्रेट करें"
description: "React या Next.js ऐप को चरण-दर-चरण react-i18next से Intlayer पर ले जाएँ, कम्पैट एडैप्टर से शुरुआत करें ताकि कुछ न टूटे।"
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.0.0
    date: 2026-06-05
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# react-i18next / i18next से Intlayer में माइग्रेशन

## react-i18next / i18next से Intlayer में माइग्रेट करने के लिए?

<AccordionGroup>
<Accordion header="बंडल का आकार">

पूरी JSON फ़ाइलें नहीं, केवल वही कंटेंट लोड करें जो हर पेज को चाहिए। static TanStack Start (React) build पर `react-intlayer` लाइब्रेरी gzip के बाद **4.8 KiB** की है, जबकि `react-i18next` 20.0 KiB की ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md))।

![TanStack Start (React) पर gzip में लाइब्रेरी का आकार: react-intlayer 4.8 KiB, lingui 3.7, use-intl 13.0 और react-i18next 20.0](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

`react-i18next` / `i18next` से Intlayer में माइग्रेट करने के लिए दो पूरक रणनीतियां हैं:

1. **Compat एडॉप्टर (मौजूदा ऐप्स के लिए अनुशंसित)**: `@intlayer/react-i18next` (React घटकों के लिए) और/या `@intlayer/i18next` (core `i18n` instance के लिए) स्थापित करें। ये पैकेज `react-i18next` / `i18next` के **बिल्कुल समान API** को उजागर करते हैं लेकिन सभी अनुवाद कार्य को हूड के तहत Intlayer को सौंपते हैं। आप अपने मौजूदा `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` कॉल रखते हैं, एकमात्र परिवर्तन import पथ है।

2. **पूर्ण माइग्रेशन**: धीरे-धीरे `react-i18next` API को native Intlayer hooks (`useIntlayer`, `IntlayerProvider`) और सह-स्थित सामग्री के साथ `.content.ts` फाइलों में बदलें।

यह गाइड **रणनीति 1** को पहले कवर करता है (drop-in compat एडॉप्टर), फिर वैकल्पिक पूर्ण माइग्रेशन के माध्यम से चलता है।

## विषय सूची

<TOC/>

## त्वरित माइग्रेशन

निम्नलिखित चरण अपने मौजूदा `react-i18next` ऐप को बिना कोड परिवर्तन के Intlayer पर चलाने के लिए आवश्यक न्यूनतम हैं।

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

यह `react-i18next` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/react-i18next` और `@intlayer/i18next` adapters इंस्टॉल करता है
- `react-i18next` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `vite.config.ts` या `next.config.ts` में adapter प्लगइन जोड़ता है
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> `react-i18next` और `i18next` इंस्टॉल रखें: adapters इन्हें peer dependencies के रूप में घोषित करते हैं और इनके types का उपयोग करते हैं (`devDependencies` पर्याप्त है)।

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
      // react-i18next प्लेसहोल्डर सिंटैक्स से मेल खाता है: {{name}}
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
<Step number={4} title="अपने Bundler में Intlayer Plugin जोड़ें">

अपने मौजूदा bundler config को compat प्लग-इन से लपेटें। यह core Intlayer प्लग-इन को compose करता है, content watching को wire करता है, और, महत्वपूर्ण रूप से, **module एलिएस को injects करता है** ताकि आपके मौजूदा `import … from 'react-i18next'` (और `'i18next'`) कॉल को build समय पर transparently `@intlayer/react-i18next` / `@intlayer/i18next` पर रीडायरेक्ट किया जा सके। कोई स्रोत फाइल परिवर्तन आवश्यक नहीं है।

**Vite के लिए:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` `vite-intlayer` के `intlayer()` प्लग-इन को लपेटता है और `react-i18next` / `i18next` एलिएस को जोड़ता है। `vite-intlayer` से सादे `intlayer()` प्लग-इन का उपयोग करने से dictionaries को संकलित किया जाता है लेकिन **नहीं** वह एलिएस जोड़ता है, आप तब imports को `@intlayer/*` पर manually नाम दें (चरण 5 देखें)।

**Next.js के लिए:**

अगर आप `next-i18next` (Pages Router integration) का उपयोग कर रहे हैं, तो `@intlayer/next-i18next` और `next-intlayer` स्थापित करें:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

फिर compat प्लग-इन को अपने `next.config.ts` में जोड़ें (यह `next-i18next` / `react-i18next` / `i18next` एलिएस को इंजेक्ट करता है):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* आपके विकल्प */};

export default withIntlayer(nextConfig);
```

> **आपको अब `i18next.init()` या manual provider bootstrapping की आवश्यकता नहीं है।** Intlayer सभी dictionaries को **build समय पर** compile करता है, इसलिए कोई runtime loading चरण नहीं है। एलिएस किए गए provider initialization को आपके लिए हैंडल करता है।

</Step>

</Steps>

त्वरित माइग्रेशन के लिए बस इतना ही। आपका ऐप अब Intlayer पर चलता है जबकि हर `react-i18next` import और API को बरकरार रखता है।

> **Typed translation keys।** dictionaries compile होने पर `@intlayer/react-i18next` से `useTranslation` और `@intlayer/i18next` से अपना i18next instance (`getFixedT` के लिए) import करें (Step 5 देखें), ताकि वे आपके कंटेंट के अनुसार typed हों: IDE keys autocomplete करता है, और गलत paths build time पर TypeScript errors बनते हैं। बिना बदले `react-i18next` / `i18next` imports मूल library के types ही रखते हैं। किसी और setup की ज़रूरत नहीं है।
>
> ```tsx
> // 'about' एक registered dictionary key है → t() केवल वैध dot-paths स्वीकार करता है
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
>
> // Server-side (i18next instance)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ typed
> ```

## पूर्ण माइग्रेशन

नीचे दिए गए चरण वैकल्पिक हैं और वृद्धिशील रूप से किए जा सकते हैं। वे पूर्ण Intlayer फीचर सेट को अनलॉक करते हैं: visual editor, Intlayer Studio, typed content फाइलें, AI-powered अनुवाद, और बहुत कुछ।

<Steps>
<Step number={5} title="स्पष्ट import नाम देना (वैकल्पिक)" isOptional={true}>

Intlayer प्लग-इन पहले से ही bundler स्तर पर aliasing को हैंडल करते हैं। अगर आप अपनी स्रोत फाइलों में निर्भरता को स्पष्ट बनाना पसंद करते हैं, तो आप imports को manually नाम दे सकते हैं:

| पहले                                                | बाद में                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Next.js (`next-i18next`) के लिए:

| पहले                                                                            | बाद में                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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

एक बार compat एडॉप्टर मौजूद होने के बाद, निम्नलिखित `react-i18next` / `i18next` boilerplate को हटाया जा सकता है:

| फाइल / पैटर्न                              | यह अब आवश्यक क्यों नहीं है                                                                                                           |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` कॉल                     | Intlayer का provider हर चीज को स्वचालित रूप से आरंभ करता है; कोई runtime loading चरण नहीं है।                                          |
| `I18nextProvider` / `initReactI18next`   | Intlayer प्लग-इन हूड के तहत injection और bootstrapping को हैंडल करता है।                                                              |
| JSON language bundles (`locales/*.json`) | JSON bundles की ज़रूरत तभी तक है जब तक content rule उन्हें पढ़ता है। `.content.ts` फ़ाइलों पर migrate करने के बाद, आप JSON फ़ोल्डर हटा सकते हैं। |

इसके आगे, Intlayer आपकी codebase की **हर `.content.ts` और `.content.json` फ़ाइल खोज लेता है** (project में कहीं भी, `node_modules` और build outputs को छोड़कर)। `my-component.content.ts` को `MyComponent.tsx` के पास रखें और वह build time पर पकड़ ली जाती है: बिना configuration, import, registration या central index के।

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

<Question title="react-i18next से migrate करने के बाद translations को lazy load कैसे करें?">

अब आपको `i18next-http-backend` की ज़रूरत नहीं, और adapter में `loadNamespaces()` कुछ नहीं करता। Intlayer build time पर content को dictionary के हिसाब से split करता है। हर locale को माँगने पर load करने के लिए `intlayer.config.ts` में `dictionary.importMode` को `'dynamic'` set करें। dynamic mode Suspense पर निर्भर है, इसलिए translated components के आसपास एक `<Suspense>` boundary रखें।

</Question>

<Question title="क्या एक ही app में useIntlayer और react-i18next का useTranslation इस्तेमाल कर सकते हैं?">

हाँ। adapter लगने के बाद दोनों hooks Intlayer dictionaries पढ़ते हैं, इसलिए आप एक बार में एक component migrate कर सकते हैं। मौजूदा components `useTranslation` रखते हैं, जबकि नए components एक `.content.ts` file declare करते हैं और `react-intlayer` का `useIntlayer` call करते हैं। जब आप कोई namespace ले जाएँ, तो उसकी JSON entries हटा दें ताकि हर key को एक ही source declare करे।

</Question>

<Question title="क्या AI translation मेरी मौजूदा react-i18next JSON files को overwrite करेगा?">

`intlayer fill` default रूप से `complete` mode में चलता है: यह जो missing है उसे जोड़ता है और मौजूदा translations को वैसे ही रहने देता है। यह आपकी JSON files में लिखता है और उनका key order, nesting और indentation बनाए रखता है। `--mode review` मौजूदा keys को भी दोबारा देखता है। [`fill` command](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md) देखें।

</Question>

</FAQ>

## आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
