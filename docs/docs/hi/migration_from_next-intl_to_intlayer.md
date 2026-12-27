---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "next-intl से Intlayer पर माइग्रेट करें"
description: "Next.js ऐप को चरण-दर-चरण next-intl से Intlayer पर ले जाएँ, @intlayer/next-intl एडैप्टर से शुरुआत करें ताकि कुछ न टूटे।"
keywords:
  - next-intl
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.0.0
    date: 2026-06-05
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# next-intl से Intlayer में माइग्रेशन

## next-intl से Intlayer में माइग्रेट करने के लिए?

<AccordionGroup>
<Accordion header="बंडल का आकार">

पूरी JSON फ़ाइलें नहीं, केवल वही कंटेंट लोड करें जो हर पेज को चाहिए। static Next.js build पर `next-intlayer` लाइब्रेरी gzip के बाद **5.2 KiB** की है, जबकि `next-intl` 13.2 KiB की ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md))।

![static Next.js build पर gzip लाइब्रेरी साइज़: next-intlayer 5.2 KiB, lingui 12.2, next-intl 13.2, next-i18next 21.3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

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

मौजूदा ऐप के लिए **compat adapter** का उपयोग करें। `@intlayer/next-intl` `next-intl` जैसा **बिल्कुल वही API** देता है, और अनुवाद का काम अंदर से Intlayer करता है।

`useTranslations`, `getTranslations`, `NextIntlClientProvider` और बाकी सब रखें: **केवल import पथ बदलता है**, call signatures, props या component structure नहीं।

बाद में आप फ़ाइलों को एक-एक करके अधिक समृद्ध `.content.ts` फ़ॉर्मेट में ले जा सकते हैं, ताकि visual editor, Intlayer Studio और प्रति-component कंटेंट मिल सके। यह वैकल्पिक है।

## विषय सूची

<TOC/>

## त्वरित माइग्रेशन

निम्नलिखित चरण अपने मौजूदा `next-intl` ऐप को बिना कोड परिवर्तन के Intlayer पर चलाने के लिए आवश्यक न्यूनतम हैं।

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

यह `next-intl` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/next-intl` adapter इंस्टॉल करता है
- `next-intl` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `next.config.ts` को adapter प्लगइन से रैप करता है
- आपके routes, providers और layouts को नहीं छूता

`--interactive` के साथ, आप वैकल्पिक टूल भी जोड़ सकते हैं: AI अनुवाद, GitHub Actions workflows, एजेंट skills, MCP सर्वर, VS Code एक्सटेंशन और Studio।

> AI एजेंट और CI jobs प्रॉम्प्ट का जवाब नहीं दे सकते: `npx intlayer init` को `--interactive` के बिना चलाएँ।

जो पहले से सेट है उसे यह कमांड छोड़ देता है, इसलिए इसे दोबारा चलाना सुरक्षित है। सभी विकल्पों और सब-कमांड के लिए [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) देखें।

- [`init` कमांड रेफ़रेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md)

अगर आपने `init` चलाया है, तो चरण 2 से 4 तक पूरे हो चुके हैं: क्विक माइग्रेशन पूरा करने के लिए बनी हुई फ़ाइलें जाँचें।

</Step>
<Step number={2} title="Intlayer पैकेज इंस्टॉल करें">

Intlayer मुख्य पैकेज और `@intlayer/next-intl` compat एडॉप्टर स्थापित करें:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> `next-intl` को install रहने दें: adapter इसे peer dependency के रूप में घोषित करता है और इसके types उपयोग करता है (`devDependencies` काफ़ी है)। **URL routing** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`) भी adapter ही देता है।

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
      // 'icu' next-intl के ICU प्लेसहोल्डर सिंटैक्स से मेल खाता है: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** किसी locale को प्रोजेक्ट root से उसकी JSON फ़ाइल से जोड़ता है। development में Intlayer इन फ़ाइलों पर नज़र रखता है। `format: 'next-intl'` `{name}` और `{count, plural, one {# item} other {# items}}` जैसे ICU placeholders को parse करता है।

> configuration विकल्पों की पूरी सूची के लिए, [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) देखें।

- [configuration documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)

</Step>
<Step number={4} title="Next.js में Intlayer Plugin जोड़ें">

अपने मौजूदा Next.js config को `@intlayer/next-intl/plugin` से `createNextIntlPlugin` से लपेटें। यह wrapper `withIntlayer` को compose करता है **और** आपके लिए `next-intl` → `@intlayer/next-intl` एलिएस को register करता है:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* आपके मौजूदा config विकल्प */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` `withIntlayer` को wrap करता है: यह **Webpack** या **Turbopack** पहचानता है, कंटेंट watch करता है, dictionaries compile करता है और **aliases inject करता है**, जो build के समय आपके `import … from 'next-intl'` calls को (`/server`, `/routing`, `/navigation` और `/middleware` सहित) `@intlayer/next-intl` पर भेजते हैं। source में बदलाव ज़रूरी नहीं।
>
> `next-intlayer/server` के सादे `withIntlayer` के साथ dictionaries compile होती हैं, पर `next-intl` aliases **नहीं** जुड़ते: imports खुद rename करें (Step 5)।

> **अब आपको `getRequestConfig` या `loadMessages` की ज़रूरत नहीं।** Intlayer सभी dictionaries को **build time** पर compile करता है, इसलिए हर request पर JSON bundles लोड करने वाली `src/i18n.ts` हटाई जा सकती है (अगर अब भी `createNavigation` उपयोग करते हैं तो केवल routing वाले हिस्से रखें)।

</Step>

</Steps>

त्वरित माइग्रेशन के लिए बस इतना ही। आपका ऐप अब Intlayer पर चलता है जबकि हर `next-intl` import और API को बरकरार रखता है।

> **Typed translation keys।** dictionaries compile होने पर `@intlayer/next-intl` से `useTranslations` और `@intlayer/next-intl/server` से `getTranslations` import करें (Step 5 देखें), ताकि वे आपके कंटेंट के अनुसार typed हों: IDE keys autocomplete करता है, और गलत paths build time पर TypeScript errors बनते हैं। बिना बदले `next-intl` imports मूल library के types ही रखते हैं। किसी और setup की ज़रूरत नहीं है।
>
> ```tsx
> // Client component, 'about' एक registered dictionary key है
> const t = useTranslations("about");
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
>
> // Server component
> const t = await getTranslations("about");
> t("counter.label"); // ✓ typed
> ```

## पूर्ण माइग्रेशन

नीचे दिए गए चरण वैकल्पिक हैं और वृद्धिशील रूप से किए जा सकते हैं। वे पूर्ण Intlayer फीचर सेट को अनलॉक करते हैं: visual editor, Intlayer Studio, typed content फाइलें, AI-powered अनुवाद, और बहुत कुछ।

<Steps>
<Step number={5} title="स्पष्ट import नाम देना (वैकल्पिक)" isOptional={true}>

`createNextIntlPlugin()` bundler में `next-intl` → `@intlayer/next-intl` alias पहले ही लगा देता है। source में dependency को स्पष्ट करने (और सादा `withIntlayer` plugin उपयोग करने) के लिए imports rename करें:

| पहले                                                   | बाद में                                                           |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> routing imports के adapter versions भी हैं, इन्हें भी वैसे ही rename करें। `createMiddleware` locales को `intlayer.config.ts` से पढ़ता है और अपने argument को अनदेखा करता है:
>
> ```ts
> // next-intl routing imports के adapter versions
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `@intlayer/next-intl/routing` का `defineRouting` आपके `intlayer.config.ts` की locale configuration अपने आप merge करता है।

</Step>
<Step number={6} title="AI-Powered अनुवाद ऑटोमेशन को सक्षम करें" isOptional={true}>

एक बार Intlayer वायर्ड होने के बाद, आप अपनी पसंद के LLM का उपयोग करके अनुपलब्ध अनुवादों को स्वचालित रूप से भरने के लिए इसके CLI का उपयोग कर सकते हैं:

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

अपनी `.env` फाइल में `OPENAI_API_KEY` (या अपने पसंद के प्रदाता की key) जोड़ें, फिर अपने `intlayer.config.ts` को extend करें:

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
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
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

एक बार `@intlayer/next-intl` मौजूद होने के बाद, निम्नलिखित `next-intl` boilerplate को हटाया जा सकता है:

| फाइल / पैटर्न                                       | यह अब आवश्यक क्यों नहीं है                                                                                                                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/i18n.ts` → `getRequestConfig` export         | Intlayer dictionaries को build समय पर compile करता है; कोई per-request message loading नहीं है। फाइल को केवल तभी रखें जब यह `createNavigation` routing helpers को भी export करता है। |
| `loadMessages()` / `getMessages()` call in layout | `@intlayer/next-intl` से `NextIntlClientProvider` compiled output से पढ़ता है; कोई `messages` prop की आवश्यकता नहीं है।                                                              |
| `locales/{locale}/*.json` imports in layout       | JSON bundles की ज़रूरत तभी तक है जब तक content rule उन्हें पढ़ता है। `.content.ts` फ़ाइलों पर migrate करने के बाद, आप JSON फ़ोल्डर हटा सकते हैं।                                               |

इसके आगे, Intlayer आपकी codebase की **हर `.content.ts` और `.content.json` फ़ाइल खोज लेता है** (project में कहीं भी, `node_modules` और build outputs को छोड़कर)। `about.content.ts` को `about/page.tsx` के पास रखें और वह build time पर पकड़ ली जाती है: बिना configuration, import, registration या central index के।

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

<Question title="क्या next-intl से Intlayer पर migrate करने पर मेरे URLs बदल जाएँगे?">

बदल सकते हैं। adapter के middleware और navigation APIs `intlayer.config.ts` के `routing.mode` को follow करते हैं। इसका default, `'prefix-no-default'`, `localePrefix: 'as-needed'` से मेल खाता है। next-intl का default `'always'` है, इसलिए `/en/about` बनाए रखने के लिए `mode: 'prefix-all'` set करें। `'never'` के लिए `'no-prefix'` इस्तेमाल करें।

</Question>

<Question title="intlayer init चलाने के बाद next-intl के locale redirects काम करना बंद क्यों हो गए?">

जिस app में पहले से i18n library है, उसकी नई config में `intlayer init` `routing.enableProxy: false` लिखता है। adapter का `createMiddleware` Intlayer proxy इस्तेमाल करता है, जो तब हर request को वैसे ही आगे जाने देता है। यह line हटा दें, या इसे `true` set करें:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="next-intl के localized pathnames को कैसे migrate करें?">

उन्हें `routing.rewrite` में ले जाएँ। adapter API compatibility के लिए `pathnames` accept करता है, पर उसे लागू नहीं करता। अपने patterns में `[locale]` segment के साथ हर translated path को `intlayer/routing` के `nextjsRewrite` से declare करें। [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md) देखें।

</Question>

<Question title="क्या next-intl migration के बाद visitors की saved भाषा बनी रहती है?">

Default रूप से नहीं। next-intl choice को `NEXT_LOCALE` cookie में store करता है, जबकि Intlayer `INTLAYER_LOCALE` पढ़ता है। adapter का middleware अब भी `NEXT_LOCALE` लिखता है, लेकिन मौजूदा cookies पढ़ने के लिए storage config में उसका नाम दें: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`।

</Question>

</FAQ>

## आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
