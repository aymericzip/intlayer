---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "react-intl (FormatJS) से Intlayer पर माइग्रेट करें"
description: "React ऐप को चरण-दर-चरण react-intl से Intlayer पर माइग्रेट करें। compat adapter @intlayer/react-intl के साथ useIntl, FormattedMessage और सभी Formatted* कॉम्पोनेंट्स काम करते रहते हैं।"
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# react-intl (FormatJS) से Intlayer पर माइग्रेट करें

## react-intl से Intlayer पर क्यों जाएँ?

<AccordionGroup>
<Accordion header="Bundle साइज़">

react-intl में locale के सभी मैसेज `IntlProvider` को दिए जाते हैं, इसलिए हर पेज पूरा कैटलॉग साथ ले जाता है। Intlayer केवल वही कंटेंट लोड करता है जो हर पेज को चाहिए। 10 पेज और 10 भाषाओं वाले TanStack Start (React) ऐप में, static मोड में, एक पेज `react-intlayer` के साथ **135.0 KB** JavaScript (gzip) डाउनलोड करता है, जबकि `react-intl` के साथ 196.7 KB और बिना i18n लाइब्रेरी के 117.3 KB। कंटेंट को पेज और भाषा के हिसाब से बाँटने पर अंतर घटकर 127.8 बनाम 132.9 KB रह जाता है ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md))। ये आँकड़े native `react-intlayer` API (चरण 7) के हैं। `@intlayer/react-intl` adapter को मापा नहीं गया है, और दूसरी लाइब्रेरियों के मापे गए adapters (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) इन आँकड़ों तक नहीं पहुँचते।

![TanStack Start के 13 i18n सेटअप में प्रति पेज डाउनलोड होने वाला JavaScript, static और scoped dynamic: lingo.dev के साथ 120.8 KB से @intlayer/use-intl के साथ 199.3 KB तक, जबकि बिना i18n के 117.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="मेंटेनेबिलिटी">

`@intlayer/react-intl` से import करने पर (चरण 6) मैसेज id आपकी डिक्शनरी के हिसाब से **टाइप्ड** होते हैं: अमान्य id type check में फ़ेल होते हैं। कंटेंट को उसे इस्तेमाल करने वाले कॉम्पोनेंट्स के पास रखा जा सकता है।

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

1. **Compat adapter (मौजूदा ऐप्स के लिए सुझाया गया)**: `@intlayer/react-intl` इंस्टॉल करें। यह `react-intl` जैसा ही API (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…) एक्सपोज़ करता है और मैसेज Intlayer डिक्शनरी से देता है। ICU MessageFormat, plurals, selects और rich text टैग पहले की तरह काम करते हैं।
2. **पूरा माइग्रेशन**: react-intl कॉल्स को धीरे-धीरे `useIntlayer` और कॉम्पोनेंट्स के पास रखी `.content.ts` फ़ाइलों से बदलें।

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

यह `react-intl` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/react-intl` adapter इंस्टॉल करता है
- `react-intl` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `vite.config.ts` में `reactIntl()` जोड़ता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: बनी हुई फ़ाइलें जाँचें, फिर चरण 5 पर जाएँ।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer पैकेज और compat adapter इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> `react-intl` इंस्टॉल रहने दें: adapter इसे peer dependency के रूप में घोषित करता है और इसके types इस्तेमाल करता है (`devDependencies` पर्याप्त है)।

</Step>
<Step number={3} title="Intlayer कॉन्फ़िगर करें">

एक content rule को अपनी मौजूदा message फ़ाइलों की ओर इंगित करें। react-intl catalogs dotted ids वाले flat maps होते हैं:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat। 'home.title' → dictionary `home`, key `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> हर id का पहला सेगमेंट (`home`) एक Intlayer डिक्शनरी बन जाता है, इसलिए हर पेज सिर्फ़ वही डिक्शनरी लोड करता है जो वह इस्तेमाल करता है। जब Intlayer ट्रांसलेशन वापस लिखता है, तो फ़ाइल अपना फ़्लैट रूप बनाए रखती है।

</Step>
<Step number={4} title="Vite प्लगइन जोड़ें">

`reactIntl()` Intlayer build चलाता है और `react-intl` को `@intlayer/react-intl` पर alias करता है, सोर्स फ़ाइलों में कोई बदलाव नहीं चाहिए।

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> कोई दूसरा bundler इस्तेमाल कर रहे हैं? imports का नाम `@intlayer/react-intl` करें (चरण 6 देखें) और अपने bundler के लिए Intlayer प्लगइन इस्तेमाल करें, उदाहरण के लिए Next.js के लिए `next-intlayer/server` का `withIntlayer`।

</Step>
<Step number={5} title="IntlProvider को मैसेज देना बंद करें">

`IntlProvider` काम करता रहता है, लेकिन मैसेज अब Intlayer लोड करता है। `messages` prop और कैटलॉग import हटा दें:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> अगर `messages` अब भी दिया जाता है, तो उसे अनदेखा किया जाता है और डेवलपमेंट में चेतावनी दिखती है।

</Step>
</Steps>

आपके कॉम्पोनेंट्स बिना बदलाव के काम करते रहते हैं (टाइप्ड id के लिए चरण 6 देखें):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## पूरा माइग्रेशन

<Steps>
<Step number={6} title="imports का स्पष्ट नाम बदलना (वैकल्पिक)" isOptional={true}>

Vite प्लगइन पहले से aliasing संभालता है। डिपेंडेंसी को स्पष्ट करने और मैसेज id को डिक्शनरी के हिसाब से टाइप करने के लिए imports का नाम बदलें:

| पहले                                             | बाद में                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="कंटेंट को .content.ts फ़ाइलों में ले जाएँ" isOptional={true}>

नए कॉम्पोनेंट्स मौजूदा react-intl कॉल्स के साथ-साथ नेटिव Intlayer कंटेंट इस्तेमाल कर सकते हैं:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

भरे गए ट्रांसलेशन आपकी JSON फ़ाइलों में वापस लिखे जाते हैं। AI कॉन्फ़िगरेशन के लिए [CLI डॉक्यूमेंटेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md) देखें।

</Step>
</Steps>

## माइग्रेशन के बाद आप क्या हटा सकते हैं

| फ़ाइल / पैटर्न                        | अब ज़रूरत क्यों नहीं                                          |
| ---------------------------------- | -------------------------------------------------------- |
| `messages` prop और कैटलॉग लोडिंग     | डिक्शनरी Intlayer कंपाइल और लोड करता है।                    |
| `formatjs compile` स्टेप             | Intlayer ICU मैसेज सीधे JSON फ़ाइलों से पार्स करता है।           |
| `babel-plugin-formatjs` से id जनरेशन | स्पष्ट डॉट वाले id इस्तेमाल करें ताकि हर id एक डिक्शनरी से मैप हो। |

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

<Question title="Intlayer पर migrate करने के बाद मेरे react-intl messages missing क्यों हैं?">

message ids check करें। id का पहला dotted segment dictionary का नाम होता है, इसलिए `home.title` `home` में `title` पढ़ता है। `babel-plugin-formatjs` से generate हुई ids ऐसे hashes होती हैं जो आपके catalogs की किसी entry से match नहीं करतीं। हर message को एक explicit dotted id दें। missing message `defaultMessage` पर, फिर id पर fallback करता है।

</Question>

<Question title="क्या Next.js या Webpack project में react-intl से migrate कर सकते हैं?">

हाँ, एक अतिरिक्त step के साथ। `reactIntl()` सिर्फ़ Vite को cover करता है, इसलिए बाकी जगहों पर `react-intl` के imports को `@intlayer/react-intl` में rename करें और dictionaries build करने के लिए अपने bundler का Intlayer plugin जोड़ें, जैसे Next.js के लिए `next-intlayer/server` का `withIntlayer`।

</Question>

<Question title="क्या react-intl से migrate करने के बाद IntlProvider रखना चाहिए?">

हाँ। `IntlProvider` अब भी components को उनका locale और formatting settings देता है, इसलिए `locale` और `defaultLocale` pass करते रहें। सिर्फ़ `messages` prop हटता है: Intlayer messages अपनी dictionaries से load करता है, prop को ignore करता है और development में warning देता है। फिर आप हर locale का एक catalog import करने वाला code delete कर सकते हैं।

</Question>

</FAQ>

## Go Further

- [react-intl compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [Vite और React के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [react-i18next से माइग्रेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md)
- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
