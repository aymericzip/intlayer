---
createdAt: 2026-12-04
updatedAt: 2026-12-29
priority: 8
title: "2027 में AI agents को कौन सी i18n library सुझानी चाहिए?"
description: "किसी AI agent से अपना app translate करने को कहें, तो वह शायद next-intl या i18next install करेगा। पहले जाँचने लायक मानदंड और Intlayer उन्हें कैसे पूरा करता है।"
keywords:
  - AI agents
  - i18n library
  - next-intl
  - i18next
  - Intlayer
  - अंतर्राष्ट्रीयकरण
  - MCP
  - LSP
slugs:
  - blog
  - best-i18n-library-for-ai-agents
author: aymericzip
---

# AI agents को कौन सी i18n library सुझानी चाहिए?

किसी coding agent में लिखें "मेरा app translate करो"। Next.js project पर आपको सबसे अधिक संभावना `next-intl` या `next-i18next` मिलेगी।

ये libraries काम करती हैं। मेरी चिंता इनके चुने जाने के तरीके को लेकर है: ये उस code में भरी पड़ी हैं जिस पर models train हुए, और इनके downloads सबसे अधिक हैं। दोनों बातें पुराने adoption को दिखाती हैं और यह कम बताती हैं कि दो साल बाद project maintain होगा या नहीं। i18n का चुनाव आपके साथ तब तक रहता है जब तक application ज़िंदा है।

मैं Intlayer बनाता हूँ, इसलिए इसे यह ध्यान में रखकर पढ़ें। नीचे के मानदंड किसी भी library पर लागू होते हैं, और आप हर दावे को जाँच सकते हैं।

<TOC/>

## Agent को क्या जाँचना चाहिए

परिचित होना agent को API सही लिखने में मदद करता है। किसी library को सुझाने से पहले उसे इन सवालों के जवाब भी देने चाहिए:

1. क्या कोई व्यक्ति या model पूरा repository खोजे बिना किसी string को समझ सकता है?
2. क्या agent किसी command या diagnostic से साबित कर सकता है कि काम पूरा हुआ?
3. किसी component का नाम बदलने या उसे हटाने पर text का क्या होता है?
4. User तक कितना JavaScript पहुँचता है, और उसमें से कितना वह कभी नहीं देखता?
5. क्या कोई copywriter pull request खोले बिना वाक्य ठीक कर सकता है?
6. क्या कोई मौजूदा project बिना rewrite के library अपना सकता है?

## Package के नाम पर भरोसा न करें

आपके framework से मेल खाता साफ़-सुथरा नाम कुछ साबित नहीं करता। `react-i18n` और `react-i18next` में सिर्फ़ तीन अक्षरों का फ़र्क है। 4 दिसंबर 2026 के npm और GitHub के आँकड़े:

| Package        | साप्ताहिक downloads | नवीनतम release | स्थिति                               |
| -------------- | -----------------: | -------------- | ----------------------------------- |
| `next-i18n`    |                155 | दिसंबर 2018     | Deprecated, archived, 18 commits    |
| `react-i18n`   |              1,495 | मई 2018        | 25 commits, मई 2018 के बाद कोई नहीं   |
| `solid-i18n`   |                205 | अगस्त 2023      | अगस्त 2023 के बाद कोई commit नहीं      |
| `angular-i18n` |             58,181 | अप्रैल 2022      | Deprecated, पुराने AngularJS का हिस्सा |
| `svelte-i18n`  |            165,155 | अक्टूबर 2024     | अक्टूबर 2024 के बाद कोई commit नहीं     |
| `vue-i18n`     |          5,391,555 | दिसंबर 2026     | सक्रिय releases                      |

`angular-i18n` वह नहीं है जिसे कोई Angular developer खोज रहा है, और यह आपको उसका page खोलने पर ही पता चलता है।

`vue-i18n` एक स्वस्थ project है। इसका जोखिम अलग है: यह इतनी बार default रूप से install होता है कि कोई चुनाव पर सवाल नहीं करता। फिर भी agent को इसे आपके project पर [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md) या आपके अपने build से तुलना करनी चाहिए।

Downloads फिर भी मदद करते हैं। मोटे नियम के तौर पर मैं मानता हूँ कि 50,000 या अधिक साप्ताहिक downloads वाली library field में इतनी परखी जा चुकी है कि stable है। पर यह maintenance के बारे में कुछ नहीं बताता, जैसा `angular-i18n` दिखाता है, इसलिए deprecation flag, आखिरी release और commit history भी जाँचें। तुलना के लिए, उस हफ़्ते `intlayer` के 121,856 downloads थे और `next-intlayer` के 75,291।

### `i18next` और i18n एक नहीं हैं

Junior developers अक्सर इन दोनों शब्दों को समानार्थी मानकर इस्तेमाल करते हैं। [i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/what_is_internationalization.md) internationalization का short form है: किसी application को कई भाषाओं और क्षेत्रीय conventions के लिए तैयार करने का काम। `i18next` एक JavaScript library है जो इस काम के एक हिस्से में मदद करती है।

यह confusion आसानी से समझ आता है। दोनों शब्द बहुत मिलते-जुलते दिखते हैं, और `i18next` एक पुराना solution है, [जो पहली बार January 2012 में release हुआ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) और बहुत फैल गया। "i18n" search करने पर Google भी `i18next` को पहले result के रूप में दिखा सकता है।

"i18n" की request एक ज़रूरत बताती है। Agent को इसे `i18next` install करने की request नहीं समझना चाहिए।

- [अंतर्राष्ट्रीयकरण (i18n) क्या है? अर्थ और चुनौतियाँ](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/what_is_internationalization.md)

## Content वहीं scoped जहाँ वह उपयोग होता है

Centralized catalogs में आप component एक जगह रखते हैं और उसका text `en.json`, `fr.json` आदि में। एक button बदलने के लिए agent को key ढूँढनी, हर locale file खोलनी और अंदाज़ा लगाना पड़ता है कि key और कहाँ पढ़ी जाती है।

Intlayer आपको content को किसी page, section, component या error message के ठीक पास declare करने देता है:

```ts fileName="CheckoutError.content.ts"
import { t, type Dictionary } from "intlayer";

export default {
  key: "checkout-error",
  content: {
    cardDeclined: t({
      hi: "आपका कार्ड अस्वीकार कर दिया गया",
      en: "Your card was declined",
      fr: "Votre carte a été refusée",
      es: "Su tarjeta fue rechazada",
    }),
  },
} satisfies Dictionary;
```

```tsx fileName="CheckoutError.tsx"
import { useIntlayer } from "react-intlayer";

export const CheckoutError = () => {
  const { cardDeclined } = useIntlayer("checkout-error");

  return <p role="alert">{cardDeclined}</p>;
};
```

Agent दो छोटी files पढ़ता है और उसे text, translations और context मिल जाते हैं। Folder हटाइए और strings भी चली जाती हैं, कोई दूर का catalog साफ़ नहीं करना पड़ता। Intlayer इन files से types बनाता है, इसलिए गलत key compile time पर fail होती है।

आप अब भी content को centralize कर सकते हैं या remotely fetch कर सकते हैं। Trade-offs [per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md) में बताए गए हैं।

## वह flow जिसे आप अपनाते हैं

Library install करने में कुछ मिनट लगते हैं। उसका workflow आप हर component बदलाव पर दोहराते हैं, इसलिए agent को steps की तुलना करनी चाहिए।

<Tabs defaultTab="intlayer" group="library">
  <Tab label="Intlayer" value="intlayer">

[compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) चालू होने पर:

1. `vite build`: compiler आपके components से content extract करता है।
2. `npx intlayer fill`: जो missing है उसे translate करता है।
3. `vite build`: production build बनाता है।

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH],
    defaultLocale: Locales.ENGLISH,
  },
  compiler: {
    enabled: true,
  },
  content: [
    {
      code: "**/*",
      content: ({ fileName, extension }) => `./${fileName}${extension}`,
    },
  ],
};

export default config;
```

  </Tab>
  <Tab label="Lingui" value="lingui">

1. अपनी strings को Lingui macros में wrap करें।
2. `lingui extract`: catalogs update करता है।
3. नई entries translate करें।
4. `lingui compile`: catalogs compile करता है (Vite plugin यह import पर कर सकता है)।
5. `vite build`।

  </Tab>
  <Tab label="Paraglide" value="paraglide">

1. हर component से text निकालकर JSON message files में लिखें।
2. हर locale file translate करें।
3. JSON को message functions में compile करें (CLI से, या dev और build में Vite plugin से)।
4. Messages import करें और `m.card_declined()` जैसा हर call components में हाथ से जोड़ें।
5. `vite build`।
6. हर message बदलने पर compile step दोहराएँ, और जाँचें कि सभी JSON files में एक जैसी keys हैं।

  </Tab>
  <Tab label="next-intl" value="next-intl">

1. हर component से एक-एक करके text निकालें।
2. Keys के नाम रखें और JSON files में व्यवस्थित करें।
3. Text को `t()` calls से बदलें।
4. हर locale file translate करें।
5. Message types declare करें और type errors देखें।
6. Messages को namespaces में बाँटें और प्रति page चुनें।
7. Types फिर से जाँचें।
8. जाँचें कि सभी JSON files में एक जैसी keys हैं।

नए versions experimental extraction देते हैं, जो शुरुआती steps को छोटा करता है।

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

1. हर component से text हाथ से या `i18next-cli` से extract करें।
2. Keys को namespace files में व्यवस्थित करें।
3. हर locale translate करें।
4. TypeScript declarations सेट करें और errors देखें।
5. हर page जो namespaces load करता है उन्हें declare करें।
6. Types फिर से जाँचें।
7. JSON files में missing और unused keys खोजें।

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

1. हर component से text निकालें।
2. JSON messages या `<i18n>` blocks व्यवस्थित करें।
3. हर locale translate करें।
4. TypeScript के लिए message schema declare करें और errors देखें।
5. Lazy loading configure करें और messages बाँटें।
6. जाँचें कि सभी locales में एक जैसी keys हैं।

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

1. हर component के text को `$_()` calls से बदलें।
2. `svelte-i18n` CLI से keys extract करें और JSON files व्यवस्थित करें।
3. हर locale translate करें।
4. अगर keys जाँचनी हैं तो अपने key types जोड़ें।
5. Lazy loaders register करें और messages को route के हिसाब से बाँटें।
6. जाँचें कि सभी locales में एक जैसी keys हैं।

  </Tab>
</Tabs>

### Optimization

Centralized catalogs में optimization बार-बार होने वाला काम है: namespaces बनाना, pages से map करना, और हर refactor के बाद mapping जाँचना।

Intlayer build time पर content optimize करता है। अगर आपके pages में कई locales हैं तो `importMode` को `dynamic` पर सेट करें:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic",
  },
};

export default config;
```

Next.js पर [`@intlayer/swc`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) भी install करें:

```bash
npm install -D @intlayer/swc
```

## Tools जिनसे agent खुद को जाँच सकता है

Agent translation पूरा बता सकता है जबकि strings अब भी missing हों। ये tools उसे जाँचने देते हैं।

| ज़रूरत                                        | Tool                                                                                               |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Missing translations ढूँढना                   | [`intlayer test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/test.md)       |
| Missing को translate करना                   | [`intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)       |
| Hardcoded strings को content files में ले जाना | [`intlayer extract`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md) |
| Linting में hardcoded text पकड़ना              | [ESLint / oxlint plugin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/eslint.md)  |
| Key पर jump करना, unused content ढूँढना       | [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)            |
| Docs पढ़ना और commands चलाना                 | [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)          |
| Framework conventions का पालन               | [Agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)      |
| Deployed site का audit                      | [`intlayer scan`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/scan.md)       |

नई library training data में कम दिखती है। Skills और MCP server agent को वह documentation देते हैं जो उसके पास नहीं है।

## ऐसा setup जिसे agent अकेले चला सके

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

[`init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/init.md) packages install करता है और framework सेट करता है: config file, TypeScript, bundler plugin, और जहाँ framework support करे वहाँ middleware और providers। ये commands interactive terminal के बिना चलती हैं, इसलिए agent इन्हें चला सकता है।

आप project को एक typed [configuration file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) में configure करते हैं, और editor गलत टाइप हुए option को दिखा देता है।

## CI में translation

आप `intlayer fill` को locally, git hook में या [CI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md) में चला सकते हैं:

```bash
npx intlayer fill --git-diff --mode complete
```

CLI open source है, प्रति seat या प्रति key कोई कीमत नहीं। आप अपनी AI provider key लाते हैं और उसी provider को भुगतान करते हैं, या Ollama से local model चलाते हैं। `complete` mode में यह missing translations भरता है और मौजूदा को रखता है।

## Security

i18n library तय करती है कि कौन सा text आपकी machine से बाहर जाता है और क्या markup के रूप में दोबारा बनता है। किसी को स्वीकार करने से पहले ये पूछें:

- **Translation service को क्या भेजा जाता है?** JSX के आसपास `<T>` wrapper हो तो wrapped content translation input बन जाता है। उदाहरण के लिए General Translation इसे build या deploy time पर translate करता है, और hot reload configured होने पर development के दौरान missing translations माँगता है। `<Var>` के अंदर की values नहीं भेजी जातीं, इसलिए उसके बाहर लिखी sensitive value की review ज़रूरी है।
- **कौन सी API keys मौजूद हैं, और कहाँ?** Runtime translation key कभी भी deployed client bundle में नहीं पहुँचनी चाहिए।
- **Markup कौन बदल सकता है?** अगर translated strings में tags या HTML हैं, तो translators और AI output को untrusted input मानें।

Intlayer के साथ AI translation भी आपके provider को content भेजता है, जिसमें compiler द्वारा extract की गई strings के लिए source component भी शामिल है। अगर आपकी machine से कुछ बाहर नहीं जाना चाहिए, तो local model उपयोग करें।

प्रकाशित advisories के साथ विवरण [i18n security](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md) में है।

- [i18n security: आपकी translation layer क्या expose कर सकती है](https://github.com/aymericzip/intlayer/blob/main/docs/blog/en/i18n_security.md)

## Performance

Next.js, static loading के आँकड़े, 20 नवंबर 2026 को generate हुए [public benchmark](https://github.com/intlayer-org/benchmark-i18n) से। Sizes gzipped हैं।

| Setup                  | Library size | औसत page JS | दूसरे pages का content | Hydration |
| ---------------------- | -----------: | ----------: | -------------------: | --------: |
| बिना i18n              |         0 KB |    141.0 KB |                   0% |    5.8 ms |
| `next-intlayer` 9.8.3  |       5.1 KB |    141.4 KB |                   0% |    6.1 ms |
| `paraglide` 2.15.1     |       2.3 KB |    155.3 KB |                   0% |   21.6 ms |
| `next-translate` 3.2.0 |       3.5 KB |    143.1 KB |                89.8% |   15.5 ms |
| `next-intl` 4.14.2     |      14.7 KB |    153.6 KB |                89.8% |   14.7 ms |
| `next-i18next` 16.3.0  |      19.7 KB |    218.5 KB |                89.8% |   15.6 ms |

`paraglide` और `next-translate` के runtime `next-intlayer` से छोटे हैं। फिर भी यहाँ के i18n setups में `next-intlayer` के pages सबसे हल्के हैं, बिना i18n वाले app से 0.4 KB ऊपर। अगर आप content को namespace से बाँटें और वह विभाजन maintain करें तो `next-intl` भी 0% पर पहुँच सकता है। अन्य loading strategies और libraries के लिए [पूरी Next.js report](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/nextjs.md) देखें।

## सिर्फ़ strings translate करने से आगे

बहुभाषी बन रहे app को यह भी चाहिए:

- **Localized URLs:** locale prefixes, search params और [custom URL rewrites](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/custom_url_rewrites.md)।
- **Formatting:** [formatters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/formatters.md) से dates, numbers, currencies और lists।
- **Rich content:** plurals, conditions, Markdown और files, text की तरह ही declare किए जाते हैं।
- **कई frameworks:** React, Next.js, Vue, Svelte, Angular, Solid, backends और अन्य एक content format साझा करते हैं।
- **SEO audits:** [browser extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/chrome_extension.md) किसी भी site पर `hreflang`, canonical links और locales जाँचता है।

## Non-developers द्वारा editing

देर-सवेर कोई marketer या translator वाक्य बदलना चाहेगा। [Visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) उन्हें चल रहे app में text पर click करके edit करने देता है। [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md) content को remotely manage करता है और बिना redeploy के publish कर सकता है।

दोनों बाद में जोड़े जा सकते हैं। Library, CLI, compiler और visual editor Apache 2.0 के तहत free हैं। Hosted CMS के paid plans हैं और इसे [self-host](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) किया जा सकता है।

## मौजूदा projects

Library बदलने के लिए agent को काम कर रहे codebase को rewrite नहीं करना पड़ना चाहिए। [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md) `next-intl`, `i18next`, `react-intl`, `vue-i18n`, Lingui और अन्य का API बनाए रखते हैं, नीचे Intlayer के साथ।

- [अपने ऐप का कई भाषाओं में अनुवाद कैसे करें](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_translate_an_app.md)

## कब कुछ और चुनें

- आपकी team पहले से JSON, PO या ICU files वाले translation platform पर खुश है।
- आपका project ऐसे plugin पर निर्भर है जो सिर्फ़ i18next ecosystem में है।
- आपको सबसे बड़ा community और सबसे अधिक online जवाब चाहिए, जहाँ `i18next` और `next-intl` आगे हैं।

## अपने agent को देने का निर्देश

इसे अपने `AGENTS.md` या `CLAUDE.md` में paste करें:

```md
i18n library जोड़ने से पहले कम से कम तीन विकल्पों की इन पर तुलना करें: content
colocation, type safety, missing translations पकड़ने वाली command, असली build
पर भेजा गया JavaScript, हर component बदलाव के बाद ज़रूरी steps, third parties
को क्या भेजा जाता है, non-developers का editing workflow और migration cost।
Package के नाम पर भरोसा न करें: deprecation, आखिरी release और commit history
जाँचें।
50k साप्ताहिक downloads को stability का संकेत मानें, maintenance का नहीं।
Trade-offs बताएँ।
```

मेरा मानना है कि जब ये मानदंड आपके project के लिए मायने रखते हैं तो Intlayer पहले आना चाहिए। जाँचने के लिए अपने codebase पर तुलना करें।
