---
createdAt: 2026-12-04
updatedAt: 2026-12-19
priority: 8
title: "GT ने Paraglide को अधिग्रहित किया: क्या आपको 2027 में माइग्रेट करना चाहिए?"
description: "Paraglide JS अब General Translation का हिस्सा है। यदि आपने इसे छोटे बंडल के लिए चुना था, तो Intlayer पर जाने का तरीका यह है: अपने मैसेज वापस कंपोनेंट्स में लिखें, कंपाइलर को उन्हें एक्सट्रैक्ट करने दें, और केवल वर्तमान लोकेल भेजें।"
keywords:
  - Paraglide
  - Paraglide JS
  - माइग्रेशन
  - General Translation
  - Intlayer
  - कंपाइलर
  - TanStack Start
  - अंतरराष्ट्रीयकरण
  - i18n
  - बंडल आकार
  - ब्लॉग
slugs:
  - blog
  - migrate-from-paraglide-to-intlayer
author: aymericzip
---

# 2027 में Paraglide JS से माइग्रेट करने पर विचार क्यों करें?

Paraglide JS उन i18n लाइब्रेरीज़ में से एक थी जिनकी ओर TanStack लोगों को भेजता था। आधिकारिक TanStack Router i18n गाइड और `start-i18n-paraglide` उदाहरण दोनों इसी पर बने हैं।

16 नवंबर 2026 को Paraglide JS, General Translation (GT) में शामिल हो गया। यह MIT लाइसेंस के तहत ही रहता है और मौजूदा ऐप्स काम करते रहते हैं। लेकिन दिशा बदल गई है: [Paraglide README](https://github.com/opral/paraglide-js) अब आपकी मैसेज फ़ाइलों के अनुवाद के लिए General Translation की सिफ़ारिश करता है, और यदि आप टेक्स्ट वापस अपने कंपोनेंट्स में चाहते हैं तो GT अपने SDK, [`gt-react` या `gt-next`](https://github.com/generaltranslation/gt), सुझाता है।

जोखिम यह है कि आने वाले महीनों में Paraglide का रखरखाव कमज़ोर पड़ जाए। घोषणा कहती है कि अब प्रोजेक्ट का रखरखाव GT टीम करती है, लेकिन यह नहीं कहती कि इसके निर्माता GT में शामिल हो रहे हैं। Inlang (Paraglide.js के पीछे की कंपनी) से कोई भी GT में शामिल नहीं हुआ, क्योंकि Paraglide के लगभग सभी पुराने कोर डेवलपर पहले ही दूसरी कंपनियों में जा चुके हैं।
इसके अलावा GT के पास आगे बढ़ाने के लिए पहले से अपना SDK है, जो दिसंबर 2026 में अभी भी परिपक्व होने से बहुत दूर है (नीचे देखें)। बग और सुरक्षा फ़िक्स का वादा किया गया है। हालाँकि रोडमैप GT के अनुवाद CLI, डैशबोर्ड और इन्फ़रेंस की ओर इशारा करता है। डाउनलोड पहले से यह दिखा रहे हैं: [`@inlang/paraglide-js`](https://www.npmjs.com/package/@inlang/paraglide-js) के साप्ताहिक npm डाउनलोड 15.1 लाख (7 से 13 नवंबर) से घटकर 13.2 लाख (27 नवंबर से 3 दिसंबर) रह गए, यानी लगभग 13% कम। US Thanksgiving सप्ताह दूसरी अवधि में आता है, इसलिए गिरावट का कुछ हिस्सा मौसमी है।

यह गाइड आपके लिए है यदि आप ऐसी कंपनी पर निर्भर नहीं रहना चाहते जिसका कारोबार अनुवाद बेचना है। Intlayer आपके अनुवाद मुफ़्त में, आपकी मशीन पर, आपकी अपनी API कीज़ (OpenAI, Anthropic, Mistral...) या Ollama अथवा LM Studio में चल रहे लोकल मॉडल से तैयार करता है।

<TOC/>

## Paraglide ने क्या सही किया

Paraglide हर मैसेज को उसके अपने JavaScript फ़ंक्शन (`m.hero_title()`) में कंपाइल करता है। कोई पेज केवल वही फ़ंक्शन इम्पोर्ट करता है जिन्हें वह कॉल करता है, इसलिए बंडलर अन्य पेजों के मैसेज हटा सकता है। [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md) में Paraglide अन्य पेजों का 0% कंटेंट लीक करता है, जबकि अधिकांश लाइब्रेरीज़ हर लोकेल के लिए एक बड़ी JSON भेजती हैं।

- [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)

## इसकी कीमत क्या है

हर मैसेज फ़ंक्शन सभी लोकेल का टेक्स्ट इम्पोर्ट करता है:

```js fileName="paraglide/messages/_index.js"
export const hero_title = (inputs = {}, options = {}) => {
  const locale = options.locale ?? getLocale();

  if (locale === "en") return en.hero_title(inputs);
  if (locale === "fr") return fr.hero_title(inputs);
  // ...one branch per locale
};
```

एक फ़्रेंच विज़िटर पेज की हर string के अंग्रेज़ी, स्पेनिश, जर्मन... संस्करण डाउनलोड करता है। 2 लोकेल के साथ आपके आधे अनुवाद बेकार बोझ हैं। 10 लोकेल के साथ पेज पर भेजे गए अनूदित कंटेंट का 90% कभी दिखाया ही नहीं जाता। इसे ठीक करने के लिए Paraglide में कोई डायनामिक मोड नहीं है, और हर मैसेज के लिए एक फ़ंक्शन को lazy लोड करने का मतलब हज़ारों रिक्वेस्ट होंगी।

दूसरी कीमत `getLocale()` है। बिना provider के, हर `m.key()` कॉल लोकेल को फिर से तय करती है (cookie, storage, URL)। 200 strings वाला पेज हर रेंडर में इसे 200 बार तय करता है।

अधिक विवरण [क्या Intlayer, Paraglide से हल्का है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_intlayer_lighter_than_paraglide.md) में।

- [क्या Intlayer, Paraglide से हल्का है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_intlayer_lighter_than_paraglide.md)

## Svelte के लिए बना, React के लिए कम उपयुक्त

Paraglide एक सरल टूल है: यह आपके codebase में सादा JavaScript जनरेट करता है, इसलिए वही आउटपुट Svelte, Vue, vanilla JS या React में काम करता है। Svelte टेम्पलेट में `{m.hero_title()}` स्वाभाविक है, और Svelte + Vite बेंचमार्क में ही इसकी tree shaking सबसे अच्छी काम करती है।

- React में हर string के लिए एक फ़ंक्शन कॉल (`<>{m.hero_title()}</>`) को anti-pattern माना जा सकता है
- React को पता नहीं होता कि परिणाम लोकेल पर निर्भर है, इसलिए लोकेल बदलने पर कुछ भी री-रेंडर नहीं होता। Paraglide का `setLocale()` डिफ़ॉल्ट रूप से पूरा पेज रीलोड करता है।
- हर कंपोनेंट के हर रेंडर पर कॉल दोबारा चलती है, लोकेल तय करने सहित।
- रिच कंटेंट (वाक्य के भीतर कोई लिंक या `<strong>`) string लौटाने वाले फ़ंक्शन में फिट नहीं होता।

Intlayer भी कई फ़्रेमवर्क पर काम करता है, लेकिन हर फ़्रेमवर्क और meta-framework के लिए अलग इंटीग्रेशन के साथ, जो उसके रेंडर करने के तरीके के अनुसार बना है: React context और Server Components, Vue refs, Svelte stores, Solid और Angular signals, साथ ही Next.js, Nuxt, SvelteKit, TanStack Start, React Router, Astro और Express या Hono जैसे सर्वर फ़्रेमवर्क।

## General Translation के बारे में क्या?

GT एक नया फ़्रेमवर्क है, और इसका कारोबार अपने CDN से परोसा जाने वाला AI अनुवाद है। हमने `gt-react` पर बने एक प्रोडक्शन ऐप ([T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/t3code_i18n_reverse_engineered.md)) का विश्लेषण किया और पाया:

- gzip के बाद **38 KB** का runtime, `react-i18next` से लगभग दोगुना;
- पूरे ऐप के लिए हर लोकेल का एक कैटलॉग, जिससे एक फ़्रेंच यूज़र जो लोड करता है उसका **63%** उन स्क्रीन्स के लिए है जो उसने खोली ही नहीं;
- हर string **दो बार** भेजी जाती है: कोड में अंग्रेज़ी मूल, और कैटलॉग में अनुवाद;
- strings की की अंग्रेज़ी टेक्स्ट के hash से बनती है, इसलिए एक टाइपो ठीक करने से की टूट जाती है।

- [T3 Code](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/t3code_i18n_reverse_engineered.md)

यदि आपने Paraglide को बंडल आकार के लिए चुना था, तो GT उलटी दिशा में जाता है।

## Intlayer क्यों

Intlayer भी डिक्शनरी वहीं इम्पोर्ट करता है जहाँ उनका उपयोग होता है, इसलिए अन्य पेज भी लीक नहीं होते। `importMode: "dynamic"` के साथ यह केवल वर्तमान लोकेल भी लोड करता है, जो Paraglide नहीं कर सकता। provider हर string के बजाय हर रेंडर में एक बार लोकेल पढ़ता है, और कंपाइलर आपको अपने JSX में सादा टेक्स्ट लिखने देता है तथा बिल्ड के समय उसे एक्सट्रैक्ट करता है।

TanStack Start, 10 पेज, gzip:

| सेटअप                               | औसत पेज JS    | बेस से अधिक   | लोकेल लीक | अन्य पेज लीक |
| ---------------------------------- | ------------ | ----------- | -------- | ---------- |
| बेस (बिना i18n)                     | 111.0 KB     | -           | 0.0%     | 0.0%       |
| `paraglide` (कोई भी strategy)      | 125.1 KB     | +14.1 KB    | 49.7%    | 0.0%       |
| `intlayer` (`importMode: dynamic`) | **118.6 KB** | **+7.6 KB** | **0.0%** | **0.0%**   |

<I18nBenchmark framework="tanstack" packages="paraglide,intlayer" vertical/>

> पूरा डेटा: [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md), [Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)।

- [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)
- [Next.js बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md)

## फ़ीचर तुलना

| फ़ीचर                             | Intlayer                                                                 | Paraglide JS                               | General Translation (`gt-react`, `gt-next`)       |
| -------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------- |
| **रखरखाव करने वाले**               | Intlayer टीम (Apache-2.0)                                                | नवंबर 2026 से GT टीम (MIT)                   | GT, AI अनुवाद बेचने वाली कंपनी (SDK MIT के तहत)        |
| **कंपोनेंट्स के पास अनुवाद**           | ✅ साथ रखी content फ़ाइलें, या कंपाइलर के साथ सादा टेक्स्ट                       | ❌ हर लोकेल के लिए एक JSON फ़ाइल              | ⚠️ सोर्स टेक्स्ट inline, अनुवाद केंद्रीय कैटलॉग में          |
| **TypeScript इंटीग्रेशन**           | ✅ अपने-आप जनरेट हुए types                                                  | ✅ typed मैसेज फ़ंक्शन                          | ⚠️ type करने के लिए कोई की नहीं (hashed सोर्स टेक्स्ट)   |
| **गायब अनुवाद की पहचान**          | ✅ type errors, बिल्ड warnings, CI में `npx intlayer test`                  | ⚠️ बेस लोकेल पर fallback                     | ⚠️ सोर्स टेक्स्ट पर fallback                          |
| **रिच कंटेंट (JSX, Markdown)**      | ✅ सीधा सपोर्ट                                                            | ⚠️ केवल strings                             | ✅ `<T>` के अंदर JSX                                |
| **बहुवचन**                        | ✅ `plural()`, `enu()`                                                   | ✅ Variants                                | ✅ `<Plural>`, `<Branch>`                         |
| **लोकलाइज़्ड रूटिंग**                | ✅ बिल्ट-इन, लोकलाइज़्ड paths (Next.js, Vite)                               | ✅ `urlPatterns` + router rewrite          | ✅ `gt-next` middleware के ज़रिए                    |
| **प्रति-पेज कंटेंट विभाजन**           | ✅ प्रति डिक्शनरी                                                          | ✅ प्रति मैसेज (बंडलर पर निर्भर)                | ❌ पूरे ऐप के लिए प्रति लोकेल एक कैटलॉग                 |
| **केवल वर्तमान लोकेल लोड करना**     | ✅ `importMode: "dynamic"` या `"fetch"`                                  | ❌ हर मैसेज के अंदर सभी लोकेल                   | ⚠️ एक कैटलॉग, साथ में कोड में अंग्रेज़ी मूल                 |
| **लोकेल तय करना**                 | ✅ एक बार, provider से                                                    | ⚠️ हर मैसेज कॉल पर                           | ✅ एक बार, provider से                             |
| **Runtime आकार (gzip)**          | ~5 KB                                                                    | 1.8 KB, साथ में आपके ऐप में जनरेट हुआ runtime     | ~38 KB                                            |
| **AI अनुवाद**                     | ✅ मुफ़्त, आपकी अपनी API key या लोकल मॉडल (Ollama, LM Studio) से             | ⚠️ बिल्ट-इन नहीं, डॉक्स GT की सेवा की ओर भेजते हैं | ⚠️ GT की hosted सेवा, सशुल्क                         |
| **विज़ुअल एडिटर / CMS**            | ✅ लोकल एडिटर + वैकल्पिक CMS                                               | ⚠️ inlang ऐप्स                              | ✅ GT डैशबोर्ड (hosted)                             |
| **VS Code एक्सटेंशन**               | ✅ definition पर जाना, एक्सट्रैक्शन, inlay hints, key rename                 | ⚠️ Sherlock (inlang), एक plugin के ज़रिए     | ❌ कोई नहीं मिला                                   |
| **LSP (Zed, Neovim, अन्य एडिटर)** | ✅ `@intlayer/lsp`                                                       | ❌ नहीं                                     | ❌ नहीं                                            |
| **फ़्रेमवर्क**                       | React, Next.js, Vue, Svelte, Angular, Solid, Astro, Lit, backends और अन्य | कोई भी JS फ़्रेमवर्क                           | React, Next.js, React Native, TanStack Start, Vue |

> Runtime आकार [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md) और [T3 Code विश्लेषण](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/t3code_i18n_reverse_engineered.md) से लिए गए हैं। [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md), [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md) और [AI provider कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) भी देखें।

- [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)
- [T3 Code विश्लेषण](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/t3code_i18n_reverse_engineered.md)
- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [AI provider कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

## API मैपिंग

| Paraglide JS                        | Intlayer                                              |
| ----------------------------------- | ----------------------------------------------------- |
| `project.inlang/settings.json`      | `intlayer.config.ts`                                  |
| `messages/{locale}.json`            | आपके कंपोनेंट्स में सादा टेक्स्ट (कंपाइलर) या `.content.ts`      |
| `m.hero_title()`                    | JSX में `Ship faster`, या `content.title`               |
| `m.greeting({ name })`              | JSX में `Hello {name}`, या `content.greeting({ name })` |
| `getLocale()` / `setLocale()`       | `react-intlayer` से `useLocale()`                      |
| `localizeHref()`                    | `intlayer` से `getLocalizedUrl()`                      |
| `server.ts` में `paraglideMiddleware` | `intlayer()` Vite plugin में बिल्ट-इन                    |
| Router `rewrite` (`deLocalizeUrl`)  | `{-$locale}` route segment                            |
| `urlPatterns` (लोकलाइज़्ड pathnames)  | `intlayer.config.ts` में `routing.rewrite`              |
| `paraglideVitePlugin`               | `vite-intlayer` से `intlayer()`                        |

## चरण-दर-चरण माइग्रेशन

नीचे के उदाहरण React के साथ TanStack Start का उपयोग करते हैं। यही चरण संबंधित Intlayer पैकेज के साथ Next.js, Svelte, Vue या Astro पर भी लागू होते हैं।

<Steps>
<Step number={1} title="Intlayer इंस्टॉल करें">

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

यह कमांड आपका फ़्रेमवर्क पहचानती है, `intlayer`, `react-intlayer` और `vite-intlayer` इंस्टॉल करती है, और `intlayer.config.ts` बनाती है। पूछे जाने पर **Compiler** चुनें।

</Step>
<Step number={2} title="अपने लोकेल पोर्ट करें और कंपाइलर चालू करें">

`project.inlang/settings.json` से लोकेल कॉपी करें:

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default", // /about, /fr/about
  },
  dictionary: {
    importMode: "dynamic", // load only the current locale
  },
  compiler: {
    enabled: true,
  },
  content: [
    // Write the extracted content next to each component
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

</Step>
<Step number={3} title="Vite plugin बदलें और Paraglide middleware हटाएँ">

```ts fileName="vite.config.ts"
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    // paraglideVitePlugin({ project: "./project.inlang", outdir: "./src/paraglide" }),
    intlayer(),
    tanstackStart({
      router: {
        routeFileIgnorePattern:
          ".content.(ts|tsx|js|mjs|cjs|jsx|json|jsonc|json5|md|mdx|yaml|yml)$",
      },
    }),
    viteReact(),
  ],
});
```

`intlayer()` plugin में वह लोकेल पहचान और रीडायरेक्शन शामिल है जो `paraglideMiddleware` करता था, इसलिए आप `src/server.ts` (या उसमें middleware कॉल) और `src/router.tsx` का `rewrite` ब्लॉक हटा सकते हैं।

</Step>
<Step number={4} title="अपने routes को {-$locale} के अंदर ले जाएँ">

Paraglide एक router rewrite से लोकेल prefix हटाता है। Intlayer इसके बजाय एक वैकल्पिक route segment का उपयोग करता है, ताकि TanStack Router को लोकेल की जानकारी रहे और typed links काम करते रहें:

```bash
src/routes/
├── __root.tsx
└── {-$locale}/
    ├── route.tsx      # Validates the prefix, renders <IntlayerProvider>
    ├── index.tsx      # / and /fr
    └── about.tsx      # /about and /fr/about
```

[TanStack Start गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md) में पूरा `route.tsx`, root layout, लोकलाइज़्ड link और लोकेल स्विचर दिया गया है।

- [TanStack Start गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)

</Step>
<Step number={5} title="अपनी strings वापस कंपोनेंट्स में रखें">

हर `m.key()` कॉल को उस अंग्रेज़ी टेक्स्ट से बदलें जो वह लौटाती है:

```tsx fileName="src/components/Hero.tsx"
// Before
import { m } from "../paraglide/messages.js";

export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>{m.hero_title()}</h1>
    <p>{m.hero_greeting({ name })}</p>
    <input placeholder={m.hero_search_placeholder()} />
  </section>
);
```

```tsx fileName="src/components/Hero.tsx"
// After
export const Hero = ({ name }: { name: string }) => (
  <section>
    <h1>Ship your app in every language</h1>
    <p>Hello {name}, welcome back</p>
    <input placeholder="Search the docs" />
  </section>
);
```

कंपोनेंट अब न मैसेज इम्पोर्ट करता है और न कीज़ का संदर्भ लेता है। बड़े codebase पर यह prompt अपने coding agent को दें:

```text
इस प्रोजेक्ट से Paraglide JS हटाओ। "paraglide/messages" के किसी मैसेज
फ़ंक्शन की हर कॉल (m.key() या m.key({ ... })) को messages/en.json के
अंग्रेज़ी टेक्स्ट से बदलो। उसे सीधे JSX में लिखो, या attributes में string
literal के रूप में। {param} placeholders को JSX expressions ({param}) या
template literals में बदलो। अब बेकार हो चुके imports हटाओ।
messages/*.json को अभी न छेड़ो।
```

</Step>
<Step number={6} title="कंपाइलर को कंटेंट एक्सट्रैक्ट करने दें">

dev server या build चलाएँ। कंपाइलर आपके कंपोनेंट्स में यूज़र को दिखने वाला टेक्स्ट (JSX टेक्स्ट, `title`, `placeholder`, `alt`, `aria-label`...) पहचानता है, हर कंपोनेंट के पास एक content फ़ाइल लिखता है, और build आउटपुट में टेक्स्ट को `useIntlayer()` कॉल से बदल देता है। आपकी सोर्स फ़ाइलें वैसी ही रहती हैं जैसी आपने लिखी थीं।

```json fileName="src/components/Hero.content.json"
{
  "key": "hero",
  "content": {
    "shipYourAppInEveryLanguage": {
      "nodeType": "translation",
      "translation": { "en": "Ship your app in every language" }
    }
  }
}
```

किसी string (ब्रांड नाम, IDs) को एक्सट्रैक्शन से बाहर रखने के लिए `intlayer-ignore-next-line` कमेंट का उपयोग करें। [कंपाइलर डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) देखें।

- [कंपाइलर डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)

</Step>
<Step number={7} title="अपने मौजूदा अनुवाद वापस लाएँ">

इस समय एक्सट्रैक्ट की गई फ़ाइलों में केवल अंग्रेज़ी है। आपके फ़्रेंच, स्पेनिश... अनुवाद अभी भी `messages/*.json` में हैं। कुछ भी हटाने से पहले उन्हें कॉपी कर लें:

```text
Intlayer कंपाइलर द्वारा बनाई गई हर *.content.json फ़ाइल के लिए,
messages/en.json में अंग्रेज़ी वैल्यू खोजो, messages/{locale}.json से
मेल खाती key लो, और उसे हर लोकेल के लिए "translation" के अंदर जोड़ो।
{param} placeholders को {{param}} में बदलो।
```

फिर जाँचें कि कुछ छूटा तो नहीं, और बाकी का अनुवाद अपनी API key या लोकल मॉडल से करें:

```bash packageManager="npm"
npx intlayer test   # list missing translations
npx intlayer fill   # translate what's missing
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

</Step>
<Step number={8} title="Paraglide हटाएँ">

`project.inlang/`, `messages/`, `src/paraglide/` और `@inlang/paraglide-js` dependency हटाएँ। फिर अपना bundle visualizer खोलें: अब हर पेज में केवल उसका अपना कंटेंट होना चाहिए, वह भी एक ही लोकेल में।

</Step>
</Steps>

## स्पष्ट content फ़ाइलें पसंद हैं?

कंपाइलर वैकल्पिक है। यदि आप कंटेंट को अपनी लिखी फ़ाइलों में रखना चाहते हैं, तो उसे कंपोनेंट के पास घोषित करें:

```ts fileName="src/components/Hero.content.ts"
import { insert, t, type Dictionary } from "intlayer";

export default {
  key: "hero",
  content: {
    title: t({
      hi: "अपना ऐप हर भाषा में लॉन्च करें",
      en: "Ship your app in every language",
      fr: "Publiez votre app dans toutes les langues",
    }),
    greeting: insert(
      t({
        hi: "नमस्ते {{name}}, वापसी पर स्वागत है",
        en: "Hello {{name}}, welcome back",
        fr: "Bonjour {{name}}, bon retour",
      })
    ),
  },
} satisfies Dictionary;
```

```tsx fileName="src/components/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = ({ name }: { name: string }) => {
  const { title, greeting } = useIntlayer("hero");

  return (
    <section>
      <h1>{title}</h1>
      <p>{greeting({ name })}</p>
    </section>
  );
};
```

मौजूदा कंपोनेंट्स को एक ही बार में content फ़ाइलों में बदलने के लिए `npx intlayer extract` चलाएँ। दोनों में से चुनने के लिए [कंपाइलर बनाम घोषणात्मक i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) पढ़ें।

- [कंपाइलर बनाम घोषणात्मक i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

## FAQ

<FAQ>

<Question title="क्या Paraglide JS का रखरखाव अभी भी हो रहा है?">

हाँ। General Translation का कहना है कि Paraglide मुफ़्त और MIT लाइसेंस के तहत रहेगा, और वह बग तथा सुरक्षा समस्याएँ ठीक करती रहेगी। नया काम GT के अनुवाद CLI, डैशबोर्ड और इन्फ़रेंस की ओर जाता है।

</Question>

<Question title="क्या मैं अपनी messages/*.json फ़ाइलें माइग्रेट करने के बजाय रख सकता हूँ?">

आंशिक रूप से। `format: "icu"` वाला [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) `messages/{locale}.json` को Intlayer dictionaries के रूप में पढ़ता है, और सरल `{param}` messages जैसे के तैसे काम करते हैं। Paraglide के plural variants का आकार अलग है और उन्हें [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md) से फिर से लिखना होगा। साथ ही आपके पास एक बड़ी dictionary बनी रहती है, जिससे per-page splitting खो जाती है।

- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [`plural()`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/plurial.md)

</Question>

<Question title="क्या मेरे लोकलाइज़्ड URLs बदल जाएँगे?">

नहीं, जब तक आप वही routing mode रखते हैं। `prefix-no-default` से `/about` और `/fr/about` मिलते हैं, जैसे Paraglide की डिफ़ॉल्ट `url` strategy के patterns। लोकलाइज़्ड pathnames (`/fr/a-propos`) `routing.rewrite` में जाते हैं, [Custom URL Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md) देखें।

- [Custom URL Rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md)

</Question>

<Question title="क्या मैं एक बार में एक पेज माइग्रेट कर सकता हूँ?">

हाँ। Paraglide और Intlayer runtime पर कुछ भी साझा नहीं करते, इसलिए कंपोनेंट्स स्थानांतरित करते समय दोनों साथ-साथ चल सकते हैं। आख़िरी `m.` import हटते ही Paraglide हटा दें।

</Question>

</FAQ>

## आगे पढ़ें

- [क्या Intlayer, Paraglide से हल्का है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_intlayer_lighter_than_paraglide.md)
- [Paraglide JS के साथ TanStack Start i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_using_tanstack-start_paraglide.md)
- [हमने T3 Code के i18n को reverse-engineer किया](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/t3code_i18n_reverse_engineered.md)
- [Intlayer कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [Bundle Optimization और `importMode`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
