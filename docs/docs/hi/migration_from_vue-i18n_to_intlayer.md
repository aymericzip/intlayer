---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "vue-i18n से Intlayer पर माइग्रेट करें"
description: "Vue या Nuxt ऐप को चरण-दर-चरण vue-i18n से Intlayer पर ले जाएँ, @intlayer/vue-i18n एडैप्टर से शुरुआत करें ताकि कुछ न टूटे।"
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`syncJSON` / `syncPO` plugin के बजाय content rule से message फ़ाइलें पढ़ें"
  - version: 9.0.0
    date: 2026-06-05
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# vue-i18n से Intlayer में माइग्रेशन

## vue-i18n से Intlayer में माइग्रेट करने के लिए?

<AccordionGroup>
<Accordion header="बंडल का आकार">

पूरी JSON फ़ाइलें नहीं, केवल वही कंटेंट load करें जो हर पेज को चाहिए। native `vue-intlayer` library gzip के बाद **5.3 KiB** की है, जबकि `vue-i18n` 27.3 KiB की ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md))।

![Library का आकार (gzip): vue-intlayer 5.3 KiB, vue-i18n 27.3 KiB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

`vue-i18n` से Intlayer में माइग्रेट करने के लिए दो पूरक रणनीतियां हैं:

1. **Compat एडॉप्टर (मौजूदा ऐप्स के लिए अनुशंसित)**: `@intlayer/vue-i18n` (Vue घटकों के लिए) स्थापित करें। यह पैकेज `vue-i18n` के **बिल्कुल समान API** को उजागर करता है लेकिन सभी अनुवाद कार्य को हूड के तहत Intlayer को सौंपता है। आप अपने मौजूदा `$t`, `useI18n()`, और `<i18n-t>` कॉल रखते हैं, एकमात्र परिवर्तन import पथ और initialization है।

2. **पूर्ण माइग्रेशन**: धीरे-धीरे `vue-i18n` API को native Intlayer hooks (`useIntlayer`) और सह-स्थित सामग्री के साथ `.content.ts` फाइलों में बदलें।

यह गाइड **रणनीति 1** को पहले कवर करता है (drop-in compat एडॉप्टर), फिर वैकल्पिक पूर्ण माइग्रेशन के माध्यम से चलता है।

## विषय सूची

<TOC/>

## त्वरित माइग्रेशन

निम्नलिखित चरण अपने मौजूदा `vue-i18n` ऐप को आपके घटकों में बिना कोड परिवर्तन के Intlayer पर चलाने के लिए आवश्यक न्यूनतम हैं।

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

यह `vue-i18n` को पहचानता है और आपके कंपोनेंट्स बदले बिना Intlayer को उसके पीछे जोड़ देता है:

- Intlayer और `@intlayer/vue-i18n` adapter इंस्टॉल करता है
- `vue-i18n` को `devDependencies` में ले जाता है, क्योंकि bundle में उसकी जगह adapter ले लेता है
- आपकी मौजूदा message फ़ाइलों की ओर इंगित करने वाले [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/content_rules.md) के साथ `intlayer.config.ts` बनाता है
- `vite.config.ts` में `vueI18nVitePlugin` जोड़ता है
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> `vue-i18n` को install रहने दें: adapter इसे peer dependency के रूप में घोषित करता है और इसके types उपयोग करता है (`devDependencies` काफ़ी है)।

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** प्रोजेक्ट root से किसी locale को उसकी JSON फ़ाइल के path से map करता है। Intlayer development के दौरान इन फ़ाइलों पर नज़र रखता है। `format: 'vue-i18n'` option सुनिश्चित करता है कि `vue-i18n` के placeholders सही तरह parse हों।

</Step>
<Step number={4} title="अपने Bundler में Intlayer Plugin जोड़ें">

अपने bundler config को compat plugin से wrap करें। यह core Intlayer plugin को जोड़ता है, कंटेंट watch करता है और एक **module alias inject करता है**, जो build के समय आपके `import … from 'vue-i18n'` calls को `@intlayer/vue-i18n` पर भेजता है। source में बदलाव ज़रूरी नहीं।

**Vite के लिए:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` `vite-intlayer` के `intlayer()` plugin को wrap करता है और `vue-i18n` alias जोड़ता है। सादा `intlayer()` plugin dictionaries compile करता है पर alias **नहीं** जोड़ता: तब imports खुद rename करें (Step 5)।

**Nuxt के लिए:**

अगर आप `@nuxtjs/i18n` उपयोग करते हैं, तो इसे [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md) से बदलें, जिसमें `nuxt-intlayer` शामिल है:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // "@nuxtjs/i18n" की जगह लेता है
});
```

> **कोई locale messages load नहीं करने पड़ते।** Intlayer सभी dictionaries **build time** पर compile करता है। Vue app में `createI18n()` और `app.use(i18n)` रखें: ये `$t`, `<i18n-t>` और `v-t` register करते हैं।

</Step>

</Steps>

त्वरित माइग्रेशन के लिए बस इतना ही। आपका ऐप अब Intlayer पर चलता है जबकि हर `vue-i18n` import और API को बरकरार रखता है।

> **Typed translation keys।** dictionaries compile होने पर `@intlayer/vue-i18n` से `useI18n` import करें (Step 5 देखें) और `namespace` option दें, ताकि वह आपके कंटेंट के अनुसार typed हो: IDE keys autocomplete करता है, और गलत paths build time पर TypeScript errors बनते हैं। बिना बदले `vue-i18n` imports मूल library के types ही रखते हैं। किसी और setup की ज़रूरत नहीं है।
>
> ```ts
> // 'about' एक registered dictionary key है
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ autocompleted
> t("does.not.exist"); // ✗ TypeScript error
> ```

## पूर्ण माइग्रेशन

नीचे दिए गए चरण वैकल्पिक हैं और वृद्धिशील रूप से किए जा सकते हैं। वे पूर्ण Intlayer फीचर सेट को अनलॉक करते हैं: visual editor, Intlayer Studio, typed content फाइलें, AI-powered अनुवाद, और बहुत कुछ।

<Steps>
<Step number={5} title="स्पष्ट import नाम देना (वैकल्पिक)" isOptional={true}>

`vueI18nVitePlugin()` bundler में `vue-i18n` → `@intlayer/vue-i18n` alias पहले ही लगा देता है। source में dependency को स्पष्ट करने के लिए imports rename करें:

| पहले                                     | बाद में                                             |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

compat adapter लग जाने के बाद, `vue-i18n` का कौन-सा boilerplate हटाना है और कौन-सा रखना है:

| फाइल / पैटर्न                               | क्या करें                                                                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `createI18n()` का `messages` option       | इसे हटा दें: dictionaries build time पर compile होती हैं, `messages` केवल fallback है। `createI18n()` call रखें।                                                |
| Vue plugin registration (`app.use(i18n)`) | adapter के साथ इसे रखें: यह `$t`, `<i18n-t>` और `v-t` register करता है। `useIntlayer` पर पूरी migration के बाद इसे `vue-intlayer` के `app.use(intlayer)` से बदलें। |
| JSON language bundles (`locales/*.json`)  | JSON bundles की ज़रूरत तभी तक है जब तक content rule उन्हें पढ़ता है। `.content.ts` फ़ाइलों पर migrate करने के बाद, आप JSON फ़ोल्डर हटा सकते हैं।                        |

इसके आगे, Intlayer आपकी codebase की **हर `.content.ts` और `.content.json` फ़ाइल खोज लेता है** (project में कहीं भी, `node_modules` और build outputs को छोड़कर)। `my-component.content.ts` को `MyComponent.vue` के पास रखें और वह build time पर पकड़ ली जाती है: बिना configuration, import, registration या central index के।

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

<Question title="क्या vue-i18n से migrate करने के लिए Composition API पर switch करना पड़ता है?">

नहीं। adapter का `createI18n()` `legacy: true` स्वीकार करता है और Options API components के लिए `$t`, `$tc`, `$te`, `$d`, `$n` और `$i18n` register करता है। आप migration के दौरान वही style रख सकते हैं और components पर दोबारा काम करते समय उन्हें `useI18n()` या `useIntlayer` पर ले जा सकते हैं।

</Question>

<Question title="क्या Vue app को vue-i18n से useIntlayer पर एक-एक component करके migrate कर सकते हैं?">

हाँ। adapter के साथ `app.use(i18n)` Intlayer भी install करता है, इसलिए `$t` इस्तेमाल करने वाले components और `vue-intlayer` का `useIntlayer` call करने वाले components साथ-साथ चलते हैं। अपने JSON की एक बार में एक first-level key `.content.ts` file में ले जाएँ, और उसे JSON से delete करें ताकि एक ही source उसे declare करे।

</Question>

<Question title="Migrate करने के बाद createI18n के messages option में किए बदलाव ignore क्यों होते हैं?">

adapter लगने के बाद `messages` सिर्फ़ fallback है: content आपकी files से compile हुई dictionaries से आता है। वह message file edit करें जिसकी ओर आपका content rule point करता है, फिर `messages` option और उसके JSON imports हटा दें, वरना वे आपके bundle में बने रहेंगे।

</Question>

</FAQ>

## आगे बढ़ें

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [Intlayer with Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vue.md)
- [Intlayer with Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)
