---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Lingui से Intlayer पर माइग्रेट करें"
description: "React ऐप को चरण-दर-चरण Lingui से Intlayer पर माइग्रेट करें। compat adapter @intlayer/lingui के साथ आपके Lingui मैक्रो, useLingui और <Trans> काम करते रहते हैं।"
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "`@vitejs/plugin-react` 6 के लिए `@rolldown/plugin-babel` से macros सेट करें। `syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Lingui से Intlayer पर माइग्रेट करें

## Lingui से Intlayer पर क्यों जाएँ?

<AccordionGroup>
<Accordion header="Bundle साइज़">

Lingui हर locale के लिए एक कंपाइल्ड कैटलॉग लोड करता है जिसमें ऐप के सभी मैसेज होते हैं। Intlayer कंटेंट को डिक्शनरी के हिसाब से बाँटता है और हर पेज को सिर्फ़ वही भेजता है जो वह इस्तेमाल करता है।

static TanStack Start (React) build पर एक पेज `react-intlayer` के साथ gzip के बाद **135.0 KB** JavaScript डाउनलोड करता है, जबकि Lingui के साथ 181.6 KB। कंटेंट को पेज और locale के हिसाब से बाँटने पर Lingui वाला पेज हल्का होता है: 127.8 KB के मुकाबले 121.8 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md))।

</Accordion>
<Accordion header="मेंटेनेबिलिटी">

Intlayer डिक्शनरी **पूरी तरह टाइप्ड** होती हैं और उन्हें इस्तेमाल करने वाले कॉम्पोनेंट्स के पास रखा जा सकता है। `compile` स्टेप याद रखने की ज़रूरत नहीं: डिक्शनरी bundler प्लगइन build करता है, और `.content.ts` फ़ाइलों को `extract` की भी ज़रूरत नहीं।

</Accordion>
<Accordion header="AI एजेंट">

कॉम्पोनेंट्स के पास रखा कंटेंट LLMs के लिए **ज़रूरी कॉन्टेक्स्ट कम करता है**। Intlayer में छूटे हुए ट्रांसलेशन जाँचने के लिए **CLI**, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)**, **[MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)** और **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)** शामिल हैं।

</Accordion>
<Accordion header="ऑटोमेशन">

अपनी पसंद के LLM से CI/CD पाइपलाइन में छूटे हुए मैसेज ट्रांसलेट करें, या [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) के साथ बैकग्राउंड में।

</Accordion>
<Accordion header="नॉन-डेवलपर्स के साथ स्केल करना">

Intlayer एक self-hosted **[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)** और **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)** देता है, ताकि ट्रांसलेटर और कॉपीराइटर रियल-टाइम में कंटेंट एडिट कर सकें।

</Accordion>
</AccordionGroup>

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) पढ़ें।

## माइग्रेशन रणनीतियाँ

1. **Compat adapter (मौजूदा ऐप्स के लिए सुझाया गया)**: `@intlayer/lingui` इंस्टॉल करें। यह `@lingui/core` और `@lingui/react` जैसा ही API (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`) एक्सपोज़ करता है और मैसेज Intlayer डिक्शनरी से देता है। आपके मैक्रो (`` t`…` ``, `<Trans>`, `msg`, `plural`) पहले की तरह ही कंपाइल होते रहते हैं।
2. **पूरा माइग्रेशन**: Lingui कॉल्स को धीरे-धीरे `useIntlayer` और कॉम्पोनेंट्स के पास रखी `.content.ts` फ़ाइलों से बदलें।

## विषय सूची

<TOC/>

## क्विक माइग्रेशन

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

यह Lingui को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/lingui` adapter इंस्टॉल करता है
- Lingui को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- Lingui Vite प्लगइन के import को `@intlayer/lingui/plugin` की ओर मोड़ता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: क्विक माइग्रेशन पूरा करने के लिए बनी हुई फ़ाइलें जाँचें।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer पैकेज और compat adapter इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> `@lingui/core`, `@lingui/react` (≥ 6.3) और अपना मैक्रो प्लगइन (`@lingui/babel-plugin-lingui-macro` या `@lingui/swc-plugin`) इंस्टॉल रहने दें। मैक्रो चलते रहते हैं, और Lingui packages TypeScript टाइप्स देते हैं।

</Step>
<Step number={3} title="Intlayer कॉन्फ़िगर करें">

Intlayer आपके Lingui catalogs को source of truth के रूप में पढ़ता है। Lingui के डिफ़ॉल्ट layout (`src/locales/{locale}/messages.po`) के साथ, एक content rule को उनकी ओर इंगित करें:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="JSON कैटलॉग इस्तेमाल करना">

`@lingui/format-json` के साथ, rule को JSON फ़ाइलों की ओर इंगित करें:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> स्पष्ट मैसेज id इस्तेमाल करें (`t({ id: "hero.title", message: "Welcome" })` या `<Trans id="hero.title">`)। सोर्स टेक्स्ट से बने id कैटलॉग में रिज़ॉल्व नहीं होते।

</Step>
<Step number={4} title="Lingui का Vite प्लगइन बदलें">

`@lingui/vite-plugin` की जगह `@intlayer/lingui/plugin` इस्तेमाल करें। बाइंडिंग `lingui()` ही रहती है: यह Intlayer build चलाता है और `@lingui/core` व `@lingui/react` को `@intlayer/lingui` पर alias करता है, सोर्स फ़ाइलों में कोई बदलाव नहीं चाहिए।

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> मैक्रो प्लगइन को React प्लगइन (Babel या `@lingui/swc-plugin`) में ही रखें, ताकि Intlayer के रिज़ॉल्व करने से पहले मैक्रो `i18n._()` कॉल्स में कंपाइल हो जाएँ।

`@vitejs/plugin-react` 6 (Vite 8) में `babel` option नहीं है। इसके बजाय macro plugin को `@rolldown/plugin-babel` के ज़रिए चलाएँ:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Macro plugin `lingui.config.js` पढ़ता है और इसके बिना fail हो जाता है: यह फ़ाइल रखें, भले ही `lingui compile` की अब ज़रूरत न हो।

</Step>
</Steps>

आपके कॉम्पोनेंट्स बिना बदलाव के काम करते रहते हैं:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

locale बदलना अब भी `i18n.activate(locale)` से होता है, जो हर `useLingui()` कंज़्यूमर को अपडेट करता है।

## पूरा माइग्रेशन

<Steps>
<Step number={5} title="रनटाइम पर कैटलॉग लोडिंग हटाएँ" isOptional={true}>

मैसेज अब build के समय कंपाइल होने वाली Intlayer डिक्शनरी से आते हैं। `i18n.load()` / `i18n.loadAndActivate()` कॉल्स सिर्फ़ fallback का काम करती हैं, और डेवलपमेंट में `i18n.load()` चेतावनी दिखाता है। इन्हें `i18n.activate(locale)` से बदलें और `lingui compile` स्टेप हटा दें। नए मैसेज id इकट्ठा करने के लिए `lingui extract` रखें।

</Step>
<Step number={6} title="imports का स्पष्ट नाम बदलना (वैकल्पिक)" isOptional={true}>

Vite प्लगइन पहले से aliasing संभालता है। डिपेंडेंसी को स्पष्ट करने के लिए:

| पहले                                                | बाद में                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="कंटेंट को .content.ts फ़ाइलों में ले जाएँ" isOptional={true}>

नए कॉम्पोनेंट्स मौजूदा Lingui कॉल्स के साथ-साथ नेटिव Intlayer कंटेंट इस्तेमाल कर सकते हैं:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
```

</Step>
<Step number={8} title="AI-आधारित ट्रांसलेशन चालू करें" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

भरे गए ट्रांसलेशन आपके Lingui कैटलॉग में वापस लिखे जाते हैं। AI कॉन्फ़िगरेशन के लिए [CLI डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

</Step>
</Steps>

## माइग्रेशन के बाद आप क्या हटा सकते हैं

| फ़ाइल / पैटर्न                            | अब ज़रूरत क्यों नहीं                                    |
| -------------------------------------- | -------------------------------------------------- |
| `i18n.load()` / डायनेमिक कैटलॉग imports  | डिक्शनरी Intlayer कंपाइल और लोड करता है।              |
| `lingui compile` और कंपाइल्ड `.js` कैटलॉग | Intlayer सीधे आपके कैटलॉग से डिक्शनरी build करता है।     |
| `@lingui/vite-plugin`                  | `@intlayer/lingui/plugin` के `lingui()` से बदला गया। |

## TypeScript कॉन्फ़िगर करें

जनरेट किए गए टाइप्स को अपनी `tsconfig.json` में शामिल करें:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Git कॉन्फ़िगरेशन

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Intlayer पर migrate करने के बाद मेरे Lingui messages source text क्यों दिखाते हैं?">

ज़्यादातर मामलों में message की कोई explicit id नहीं होती। Lingui source text से जो ids generate करता है, वे catalogs के ख़िलाफ़ resolve नहीं होतीं, इसलिए adapter source message पर fallback करता है। `t({ id: "hero.title", message: "Welcome" })` या `<Trans id="hero.title">` लिखें, फिर catalogs update करने के लिए `lingui extract` चलाएँ।

</Question>

<Question title="क्या migrate करने के बाद भी lingui extract और lingui compile चाहिए?">

`lingui extract` रखें: यह अब भी नई message ids आपके catalogs में इकट्ठा करता है। `lingui compile` हटा दें, क्योंकि Intlayer सीधे PO या JSON catalogs से dictionaries build करता है। `lingui.config.js` और macro plugin भी रखें, क्योंकि macros को अब भी `i18n._()` calls में compile होना पड़ता है।

</Question>

<Question title="Vite 8 और @vitejs/plugin-react 6 के साथ @intlayer/lingui कैसे इस्तेमाल करें?">

`@vitejs/plugin-react` के version 6 ने `babel` option हटा दिया है, इसलिए Lingui macro plugin को `@rolldown/plugin-babel` से चलाएँ और उसके बाद `@intlayer/lingui/plugin` का `lingui()` जोड़ें:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Lingui compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [Vite और React के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
