---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "@nuxtjs/i18n से Intlayer पर माइग्रेट करें"
description: "Nuxt ऐप को चरण-दर-चरण @nuxtjs/i18n से Intlayer पर ले जाएँ, @intlayer/nuxtjs-i18n एडैप्टर से शुरुआत करें ताकि कुछ न टूटे।"
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.0.0
    date: 2026-06-05
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# @nuxtjs/i18n से Intlayer में माइग्रेशन

## @nuxtjs/i18n से Intlayer में माइग्रेट करने के लिए?

<AccordionGroup>
<Accordion header="बंडल का आकार">

पूरी JSON फ़ाइलें नहीं, केवल वही कंटेंट load करें जो हर पेज को चाहिए। Intlayer आपके बंडल और पेज आकारों को **50% तक कम करने में मदद करता है**।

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

चूंकि `@nuxtjs/i18n` हूड के तहत `vue-i18n` द्वारा संचालित है, Intlayer में माइग्रेट करने के लिए दो पूरक रणनीतियां हैं:

1. **Compat एडॉप्टर (मौजूदा ऐप्स के लिए अनुशंसित)**: `@intlayer/nuxtjs-i18n` इंस्टॉल करें, जिसमें `@intlayer/vue-i18n` और `nuxt-intlayer` शामिल हैं। यह `@nuxtjs/i18n` जैसा **वही API** देता है, पर अनुवाद Intlayer से करता है। आपके `$t`, `useI18n()` और Nuxt routing वैसे ही रहते हैं; सिर्फ़ module बदलता है।

2. **पूर्ण माइग्रेशन**: धीरे-धीरे `@nuxtjs/i18n` API को native Intlayer hooks (`useIntlayer`) और सह-स्थित सामग्री के साथ `.content.ts` फाइलों में बदलें।

यह गाइड **रणनीति 1** को पहले कवर करता है (drop-in compat एडॉप्टर), फिर वैकल्पिक पूर्ण माइग्रेशन के माध्यम से चलता है।

## विषय सूची

<TOC/>

## त्वरित माइग्रेशन

निम्नलिखित चरण अपने मौजूदा Nuxt ऐप को आपके घटकों में बिना कोड परिवर्तन के Intlayer पर चलाने के लिए आवश्यक न्यूनतम हैं।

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

यह `@nuxtjs/i18n` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/nuxtjs-i18n` adapter इंस्टॉल करता है
- `@nuxtjs/i18n` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `nuxt.config.ts` में `@intlayer/nuxtjs-i18n` मॉड्यूल जोड़ता है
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` में `nuxt-intlayer` और `@intlayer/vue-i18n` शामिल हैं। Nuxt config से हटाने के बाद `@nuxtjs/i18n` इंस्टॉल रह सकता है (`devDependencies`)।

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
      // vue-i18n प्लेसहोल्डर सिंटैक्स से मेल खाता है: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** प्रोजेक्ट root से किसी locale को उसकी JSON फ़ाइल के path से map करता है। Intlayer development के दौरान इन फ़ाइलों पर नज़र रखता है। `format: 'vue-i18n'` option सुनिश्चित करता है कि `vue-i18n` के placeholders सही तरह parse हों।

</Step>
<Step number={4} title="Nuxt कॉन्फ़िगरेशन को अपडेट करें">

अपने `nuxt.config.ts` में `@nuxtjs/i18n` module को `@intlayer/nuxtjs-i18n` से बदलें। यह `nuxt-intlayer` इंस्टॉल करता है, `$t` और `<NuxtLinkLocale>` देता है, `useI18n()`, `useLocalePath()` और बाकी composables को auto-import करता है, और `#i18n` alias बनाता है।

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // "@nuxtjs/i18n" की जगह लेता है
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **कोई i18n config संभालने की ज़रूरत नहीं।** Dictionaries **build time** पर compile होती हैं। Locales, default locale और routing `intlayer.config.ts` से आते हैं (`strategy` की जगह `routing.mode`); बची हुई `i18n` key अनदेखी की जाती है।

</Step>

</Steps>

त्वरित माइग्रेशन के लिए बस इतना ही। आपका Nuxt ऐप अब Intlayer पर चलता है जबकि हर `$t` और `useI18n()` को बरकरार रखता है।

## पूर्ण माइग्रेशन

नीचे दिए गए चरण वैकल्पिक हैं और वृद्धिशील रूप से किए जा सकते हैं। वे पूर्ण Intlayer फीचर सेट को अनलॉक करते हैं: visual editor, Intlayer Studio, typed content फाइलें, AI-powered अनुवाद, और बहुत कुछ।

<Steps>
<Step number={5} title="स्पष्ट import नाम देना (वैकल्पिक)" isOptional={true}>

Module `#i18n` alias बनाता है और `useI18n()` को auto-import करता है, पर `vue-i18n` का alias **नहीं** बनाता। अगर आपका कोड `vue-i18n` से import करता है, तो उन imports का नाम बदलें:

| पहले                                  | बाद में                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

एक बार compat एडॉप्टर मौजूद होने के बाद, निम्नलिखित boilerplate को हटाया जा सकता है:

| फाइल / पैटर्न                               | यह अब आवश्यक क्यों नहीं है                                                                                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `i18n` configurations in `nuxt.config.ts` | Module इसे अनदेखा करता है: locales, default locale और routing `intlayer.config.ts` से आते हैं।                                         |
| `@nuxtjs/i18n` from `package.json`        | इसकी जगह `@intlayer/nuxtjs-i18n` लेता है। यह केवल types के लिए एक optional peer dependency है।                                       |
| JSON language bundles (`locales/*.json`)  | JSON bundles की ज़रूरत तभी तक है जब तक content rule उन्हें पढ़ता है। `.content.ts` फ़ाइलों पर migrate करने के बाद, आप JSON फ़ोल्डर हटा सकते हैं। |

इसके आगे, Intlayer आपकी codebase की **हर `.content.ts` और `.content.json` फ़ाइल खोज लेता है** (डिफ़ॉल्ट रूप से प्रोजेक्ट में कहीं भी, `node_modules` और build outputs को छोड़कर)। `my-component.content.ts` को `MyComponent.vue` के पास रखें और वह build time पर पकड़ ली जाती है: बिना configuration, import, registration या central index के।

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

Nuxt module इन्हें Nuxt के बनाए tsconfig में पहले ही जोड़ देता है।

## Git कॉन्फ़िगरेशन

Intlayer के generated directory को अपने `.gitignore` में जोड़ें:

```plaintext fileName=".gitignore"
# Intlayer द्वारा जनरेट की गई फाइलों को अनदेखा करें
.intlayer
```

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="@nuxtjs/i18n के strategy option को Intlayer में कैसे convert करें?">

`intlayer.config.ts` में `routing.mode` set करें: `prefix_except_default` `'prefix-no-default'` (default) बनता है, `prefix` `'prefix-all'` और `no_prefix` `'no-prefix'` बनता है। `prefix_and_default` का कोई equivalent नहीं है, इसलिए अगर आप उस पर निर्भर हैं तो redirects plan करें।

</Question>

<Question title="@nuxtjs/i18n छोड़ने के बाद क्या visitors की language preference बनी रहती है?">

Default रूप से नहीं। `@nuxtjs/i18n` आमतौर पर इसे `i18n_redirected` cookie में store करता है, और Intlayer `INTLAYER_LOCALE` पढ़ता है। मौजूदा cookies को मानने के लिए config में अपनी cookie का नाम दें: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`। अगर आपने `cookieKey` बदला था, तो अपना नाम इस्तेमाल करें।

</Question>

<Question title="क्या Nuxt में अपने #i18n और vue-i18n imports बदलने पड़ते हैं?">

`#i18n` imports काम करते रहते हैं: module इन्हें alias करता है, और `useI18n()`, `useLocalePath()` और `useSwitchLocalePath()` को auto-import करता है। यह `vue-i18n` को alias नहीं करता, इसलिए `vue-i18n` से किसी भी direct import को `@intlayer/vue-i18n` में rename करें।

</Question>

</FAQ>

## आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vue.md)
