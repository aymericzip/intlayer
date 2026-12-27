---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "svelte-i18n से Intlayer पर माइग्रेट करें"
description: "Svelte या SvelteKit ऐप को चरण-दर-चरण svelte-i18n से Intlayer पर माइग्रेट करें। compat adapter @intlayer/svelte-i18n के साथ $_, $date और $number stores काम करते रहते हैं।"
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# svelte-i18n से Intlayer पर माइग्रेट करें

## svelte-i18n से Intlayer पर क्यों जाएँ?

<AccordionGroup>
<Accordion header="Bundle साइज़">

Intlayer पूरी locale फ़ाइलें नहीं, बल्कि सिर्फ़ वे डिक्शनरी भेजता है जिन्हें हर पेज इस्तेमाल करता है। नेटिव `svelte-intlayer` लाइब्रेरी gzip में **3.8 KiB** की है, जबकि `svelte-i18n` 16.6 KiB की। 10 पेज और 10 भाषाओं वाले उसी ऐप में, एक पेज scoped dynamic loading के साथ 55.9 KB की जगह **42.7 KB** JavaScript डाउनलोड करता है, और static loading के साथ 106.3 KB की जगह 62.2 KB ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md))। ये आँकड़े नेटिव `svelte-intlayer` को मापते हैं, compat adapter को नहीं।

![Svelte पर मापा गया लाइब्रेरी आकार, gzip: svelte-intlayer के लिए 3.8 KiB, svelte-i18n के लिए 16.6 KiB, paraglide-js के लिए 1.8 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="मेंटेनेबिलिटी">

डिक्शनरी **typed** होती हैं: `useIntlayer` के साथ गलत key या फ़ील्ड TypeScript error है। `$_` की ids साधारण strings ही रहती हैं। कंटेंट को उसे इस्तेमाल करने वाले components के साथ रखा जा सकता है।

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

1. **Compat adapter (मौजूदा ऐप्स के लिए सुझाया गया)**: `@intlayer/svelte-i18n` इंस्टॉल करें। यह `svelte-i18n` जैसा ही API (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…) एक्सपोज़ करता है और मैसेज Intlayer डिक्शनरी से देता है। ICU MessageFormat पहले की तरह काम करता है।
2. **पूरा माइग्रेशन**: svelte-i18n stores को धीरे-धीरे `svelte-intlayer` के `useIntlayer` और कॉम्पोनेंट्स के पास रखी `.content.ts` फ़ाइलों से बदलें।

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

यह `svelte-i18n` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/svelte-i18n` adapter इंस्टॉल करता है
- `svelte-i18n` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `vite.config.ts` में `svelteI18n()` जोड़ता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: बनी हुई फ़ाइलें जाँचें, फिर चरण 5 पर जाएँ। content rule में `format: "icu"` सेट करें: `init` फ़िलहाल `i18next` लिखता है, जो `{name}` को सादे टेक्स्ट की तरह दिखाता है।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer पैकेज और compat adapter इंस्टॉल करें:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> `svelte-i18n` इंस्टॉल रहने दें (`devDependencies` काफ़ी है): बिना बदले `svelte-i18n` imports अपने TypeScript टाइप्स इसी से लेते हैं।

</Step>
<Step number={3} title="Intlayer कॉन्फ़िगर करें">

एक content rule को अपनी मौजूदा translation फ़ाइलों की ओर इंगित करें। हर namespace के लिए एक फ़ाइल (`src/locales/en/home.json`) होने पर, हर फ़ाइल एक dictionary बन जाती है:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` डिक्शनरी `home` के `title` फ़ील्ड पर रिज़ॉल्व होता है। अगर आप हर locale के लिए एक फ़ाइल (`src/locales/en.json`) में नेस्टेड namespaces इस्तेमाल करते हैं, तो इसकी जगह `content: ({ locale }) => \`./src/locales/${locale}.json\`` इस्तेमाल करें: हर टॉप-लेवल key एक डिक्शनरी बन जाती है।

</Step>
<Step number={4} title="Vite प्लगइन जोड़ें">

`svelteI18n()` Intlayer build चलाता है और `svelte-i18n` को `@intlayer/svelte-i18n` पर alias करता है, सोर्स फ़ाइलों में कोई बदलाव नहीं चाहिए।

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> SvelteKit के लिए, उसी `plugins` array में `sveltekit()` के बाद `svelteI18n()` जोड़ें।

</Step>
<Step number={5} title="i18n सेटअप को आसान बनाएँ">

`init()` रखें, लेकिन `register()` और `addMessages()` हटा दें: मैसेज Intlayer डिक्शनरी से आते हैं।

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

आपके कॉम्पोनेंट्स बिना बदलाव के काम करते रहते हैं:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

`$locale = 'fr'` सेट करने से svelte-i18n stores और `useIntlayer` दोनों की भाषा बदल जाती है।

## पूरा माइग्रेशन

<Steps>
<Step number={6} title="imports का स्पष्ट नाम बदलना (वैकल्पिक)" isOptional={true}>

Vite प्लगइन पहले से aliasing संभालता है। डिपेंडेंसी को स्पष्ट करने के लिए:

| पहले                                          | बाद में                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="कंटेंट को .content.ts फ़ाइलों में ले जाएँ" isOptional={true}>

नए कॉम्पोनेंट्स मौजूदा svelte-i18n कॉल्स के साथ-साथ नेटिव Intlayer कंटेंट इस्तेमाल कर सकते हैं:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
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

| फ़ाइल / पैटर्न                         | अब ज़रूरत क्यों नहीं                       |
| ----------------------------------- | ------------------------------------- |
| `register()` / `addMessages()` कॉल्स | डिक्शनरी Intlayer कंपाइल और लोड करता है। |
| रेंडर से पहले `waitLocale()`            | locale सेट होते ही मैसेज उपलब्ध होते हैं।     |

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

<Question title="क्या अब भी svelte-i18n के register() से runtime पर कुछ messages load कर सकते हैं?">

हाँ। adapter Intlayer के बाहर रहने वाले catalogs, जैसे आपके अपने API से fetch किए messages, के लिए `register()`, `addMessages()` और `waitLocale()` बनाए रखता है। आपकी content rule files से आने वाले messages को इनमें से किसी की ज़रूरत नहीं, इसलिए उन files को import करने वाले loaders हटा दें।

</Question>

<Question title="Svelte में एक en.json file से per-component content पर कैसे जाएँ?">

``content: ({ locale }) => `./src/locales/${locale}.json` `` से शुरू करें, ताकि हर first-level key एक dictionary बन जाए और `$_` calls वैसी ही रहें। फिर एक बार में एक key को उसके component के पास `.content.ts` file में ले जाएँ, उसे `svelte-intlayer` के `useIntlayer` से पढ़ें, और हर JSON file से वह key delete करें।

</Question>

</FAQ>

## Go Further

- [svelte-i18n compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)
- [Content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md)
- [Vite और Svelte के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+svelte.md)
- [SvelteKit के साथ Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md)
- [Intlayer विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
