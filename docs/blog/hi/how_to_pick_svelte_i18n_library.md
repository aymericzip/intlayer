---
createdAt: 2026-09-16
updatedAt: 2026-12-10
priority: 8
title: "Svelte और SvelteKit i18n: 2027 की सबसे अच्छी लाइब्रेरी"
description: "Svelte 5 और SvelteKit के लिए svelte-i18n, Paraglide, Tolgee, wuchale और Intlayer की तुलना: bundle साइज़, leakage, key types और SSR, बेंचमार्क डेटा के साथ।"
keywords:
  - सबसे अच्छी svelte i18n लाइब्रेरी
  - svelte i18n
  - sveltekit i18n
  - svelte अंतर्राष्ट्रीयकरण
  - svelte स्थानीयकरण
  - svelte-i18n
  - Paraglide
  - Tolgee
  - typesafe-i18n
  - wuchale
  - Intlayer
  - svelte i18n लाइब्रेरी तुलना
slugs:
  - blog
  - how-to-pick-svelte-i18n-library
author: aymericzip
---

# SvelteKit और Vite के लिए सबसे अच्छी Svelte i18n लाइब्रेरी: 2027 में कैसे चुनें

Svelte i18n के लिए अपनी तरफ़ से कुछ नहीं देता। न `$t`, न कोई locale primitive, न कोई message format। हर विकल्प third-party है, और Svelte ecosystem वह जगह है जहाँ compile-time i18n सबसे आगे गया है, इसलिए यहाँ के विकल्प React या Vue की तुलना में एक-दूसरे से ज़्यादा अलग हैं।

यह गाइड Vite + Svelte और SvelteKit को कवर करती है। आँकड़े 5 दिसंबर 2026 को चलाए गए [Svelte बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md) से हैं: हर लाइब्रेरी के साथ बनाया गया एक ही 10-पेज, 10-locale Vite + Svelte ऐप।

- [Svelte बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)

## छोटा जवाब

ये defaults ज़्यादातर प्रोजेक्ट्स पर लागू होते हैं।

- **आप `svelte-i18n` पर Vite SPA चला रहे हैं और वह ठीक काम कर रहा है**: उसे रखें। यह सबसे ज़्यादा documented विकल्प है और ICU पढ़ता है। हालाँकि हर locale catalog पूरा का पूरा ship होता है: बेंचमार्क में किसी पेज के अनुवादित text का 90% हिस्सा दूसरे पेजों का था।
- **आप SvelteKit पर हैं**: ऐसी लाइब्रेरी चुनें जो locale को हर request के हिसाब से रखे, किसी module-level store में नहीं। Paraglide और Intlayer यह संभालते हैं। `svelte-i18n` के साथ यह wiring आपको खुद करनी होगी (नीचे SvelteKit वाला सेक्शन देखें)।
- **आपके अनुवाद किसी TMS या एजेंसी से ICU में आते हैं**: `svelte-i18n`, या अगर आपको in-context editing चाहिए तो Tolgee। दोनों ICU natively पढ़ते हैं।
- **आपको सबसे छोटा runtime चाहिए और repo में generated फ़ाइलें मंज़ूर हैं**: Paraglide। इसकी लाइब्रेरी 1.8 KB की है, लेकिन किसी मैसेज के सभी locales पेज के साथ ship होते हैं।
- **आपको typed keys और हर पेज पर सबसे कम JavaScript चाहिए, repo में generated फ़ाइलों के बिना**: Intlayer। Dynamic mode में इसने i18n के बिना वाले ऐप की तुलना में हर पेज पर 11.2 KB जोड़े, जो पूरे सेट में सबसे कम था।

## विषय सूची

<TOC/>

## लाइब्रेरी की तुलना से पहले छह सवाल

1. **Vite SPA या SvelteKit?** SPA में module-level store ठीक है। SvelteKit पर वह server requests के बीच shared होता है, जिससे shortlist बदल जाती है (SvelteKit वाला सेक्शन देखें)।
2. **अनुवाद कौन लिखता है?** Developers, कोई TMS, ICU strings देने वाली एजेंसी, या कोई AI pipeline। `svelte-i18n` और Tolgee ICU समझते हैं। Paraglide और `typesafe-i18n` अपना syntax इस्तेमाल करते हैं। अपने vendor से मेल बिठाएँ।
3. **कितने locales और पेज?** दो locales और पाँच पेज वाला ऐप सब कुछ ship कर सकता है। दस locales और चालीस routes वाला नहीं, और तब runtime catalogs और compiled messages का फ़र्क ही मुख्य लागत बन जाता है।
4. **क्या आपको keys पर types चाहिए?** `svelte-i18n` में `$_("cart.totl")` runtime पर fail होता है। Compile-time लाइब्रेरी अपनी बनावट से ही इसे type error बना देती हैं।
5. **Svelte 4 stores या Svelte 5 runes?** Runes locale state का syntax बदलते हैं, sharing की समस्या नहीं। लेकिन `.ts` फ़ाइल में `$state` एक सामान्य variable में compile होता है, इसलिए Svelte 5 पर लाइब्रेरी का runtime rune-aware होना चाहिए।
6. **क्या आप repo में generated फ़ाइलों के साथ काम चला सकते हैं?** Paraglide और `typesafe-i18n` दोनों आपके source tree में JavaScript या TypeScript generate करते हैं। कुछ टीमों को इससे दिक्कत नहीं होती, दूसरों को हर parallel branch पर merge conflicts मिलते हैं।

जवाब लिख लें। नीचे का सब कुछ उन्हीं से जुड़ा है।

## एक तस्वीर में पूरा परिदृश्य

Svelte i18n, React या Vue के बाद आया, और सीधे compile-time वाली लहरों पर पहुँच गया।

![JavaScript i18n लाइब्रेरियों का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries (2019 से 2020): svelte-i18n, sveltekit-i18n">

JSON catalogs, ब्राउज़र में `intl-messageformat` से parse होने वाला ICU, module-level stores में locale (`$locale`, `$_`)। सबसे ज़्यादा अपनाई गई, अच्छी तरह documented, और SSR की wiring आपकी ज़िम्मेदारी।

</Accordion>
<Accordion header="Generated types (2020 से 2022): typesafe-i18n">

एक generator आपके catalogs पर नज़र रखता है और typed accessors (`$LL.cart.total()`) बनाता है। मॉडल ठोस है, generated फ़ाइलें repo में रहती हैं, और repository में हाल में ज़्यादा हलचल नहीं हुई।

</Accordion>
<Accordion header="Compiler और colocated content (2022 से 2026): Paraglide, wuchale, Intlayer">

Paraglide हर मैसेज को एक exported function में compile करता है, ताकि bundler उन्हें tree-shake कर दे जिन्हें कोई route कभी कॉल नहीं करता। `wuchale` build के समय markup से strings निकालता है। Intlayer हर component के लिए content declare करता है और types व per-component dictionaries generate करता है।

</Accordion>
</AccordionGroup>

[JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) हर लहर को विस्तार से बताता है।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## सबसे अहम फ़ैसला: content कहाँ रहता है और कब लोड होता है

दो संरचनात्मक फ़ैसले सेटअप्स के बीच bundle के ज़्यादातर फ़र्क को समझाते हैं:

- **Centralized या scoped content।** पूरे ऐप के लिए एक `locales/en.json`, या हर component के लिए एक declaration।
- **Static या dynamic import।** Startup पर सब कुछ, या active locale (और आदर्श रूप से active route) ज़रूरत पड़ने पर fetch।

ग्राफ़ एक सैद्धांतिक ऐप के payload का अनुमान लगाता है, जिसमें 1 से 10 पेज हैं, 1 से 10 locales में अनुवादित, और हर पेज पर लगभग 30 KB text है।

![Architecture के अनुसार सैद्धांतिक content leakage](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`svelte-i18n` default रूप से ऊपर-बाएँ कोने में रहता है: `register("fr", () => import("./fr.json"))` आपको हर locale के लिए dynamic loading देता है, लेकिन locale catalog एक ही object है और उसे लोड करने पर हर पेज का text लोड हो जाता है। Paraglide उल्टा रास्ता अपनाता है: हर मैसेज अपना अलग export है, इसलिए tree-shaking पेज वाला axis हटा देता है, लेकिन per-locale loading नहीं है। Intlayer पेज वाले axis को per-component declarations से और locale वाले axis को dynamic imports से संभालता है।

अगर सवाल 3 का आपका जवाब "कई पेज" था, तो इस सेक्शन को किसी भी API पसंद से ज़्यादा वज़न दें। [Per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md) वाली पोस्ट इसी trade-off के maintenance पहलू को कवर करती है।

- [per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)

## विकल्प

![Svelte i18n लाइब्रेरी ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| लाइब्रेरी           | Content मॉडल                    | Key types                   | Message format             | लाइब्रेरी साइज़ (gzip) |
| :---------------- | :------------------------------ | :-------------------------- | :------------------------- | :------------------ |
| `svelte-i18n`     | हर locale के लिए JSON catalogs   | नहीं (हाथ से लिखा union)      | ICU                        | 16.6 KB             |
| `@tolgee/svelte`  | Central, in-context editing     | नहीं                         | ICU                        | 13.0 KB             |
| `svelte-intlayer` | component के बगल में `.content.ts` | Generated, default रूप से चालू | Intlayer (+ adapter से ICU) | 3.8 KB              |
| Paraglide         | Generated message functions     | Generated                   | अपना                       | 1.8 KB              |
| `wuchale`         | Build के समय markup से extract    | ज़रूरत नहीं (कोई keys नहीं)     | अपना                       | मापा नहीं गया        |
| `typesafe-i18n`   | Generated TS modules            | Generated                   | अपना                       | बेंचमार्क नहीं हुआ       |

लाइब्रेरी साइज़ का मतलब है bundling और minification के बाद, एक खाली component में store और accessor। अकेले यह ज़्यादा कुछ नहीं बताता: Paraglide का runtime इसलिए छोटा है क्योंकि कोड आपके repo में generate होता है। Users जो डाउनलोड करते हैं, वह है लाइब्रेरी और पेज का content, जिसे अगली टेबल मापती है।

### एक पेज असल में क्या ship करता है

वही ऐप, हर पेज पर मापा गया। i18n के बिना ऐप का वज़न 31.5 KB JavaScript (gzip) है। "अतिरिक्त JS" वह सबसे अच्छा नतीजा है जो हर लाइब्रेरी ने चार loading strategies में हासिल किया। Leakage वाले columns namespaces के बिना dynamic loading का, या लाइब्रेरी जिस एकमात्र mode को सपोर्ट करती है उसका उपयोग करते हैं।

| लाइब्रेरी          | हर पेज पर अतिरिक्त JS (सबसे अच्छी strategy) | दूसरे पेजों का content | दूसरे locales का content       |
| :--------------- | :-------------------------------------- | :----------------- | :--------------------------- |
| Intlayer         | +11.2 KB                                | 58.7%              | 19.3%                        |
| `@tolgee/svelte` | +17.5 KB                                | 90.0%              | 0%                           |
| `svelte-i18n`    | +24.4 KB                                | 90.0%              | 23.1%                        |
| Paraglide        | +29.4 KB                                | 63.1%              | 50.0% (कोई dynamic mode नहीं) |
| `wuchale`        | +46.8 KB                                | 89.8%              | मापा नहीं गया                 |

वर्शन: `svelte-i18n` 4.0.1, `@tolgee/svelte` 7.4.0, Paraglide 3.5.0, `wuchale` 0.26.7, `svelte-intlayer` 9.10.0। Tolgee, `svelte-i18n` और `wuchale` के कुछ modes में नतीजे अधूरे हैं। [Raw नतीजों](https://github.com/intlayer-org/benchmark-i18n/tree/main) में हर पेज और locale शामिल है।

- [raw नतीजे](https://github.com/intlayer-org/benchmark-i18n/tree/main)

दूसरे पेजों वाले column को एक न्यूनतम स्तर के सामने पढ़ें: i18n के बिना ऐप पहले ही 61.6% पर है, क्योंकि यह Vite SPA हर पेज के markup को एक साथ bundle करता है। Intlayer और Paraglide उसी स्तर पर रहते हैं, यानी वे दूसरे पेजों से लगभग कुछ नहीं जोड़ते। Catalog वाली लाइब्रेरी 90% तक जाती हैं। Locale वाले axis पर केवल Tolgee 0% पर था, और Paraglide हर मैसेज के सभी locales ship करता है।

टेबल workflow की लागत नहीं दिखातीं। Paraglide आपके repo में कोड generate करता है, यानी हर commit से पहले regeneration का स्टेप और generated फ़ाइलों पर merge conflicts। Intlayer को एक bundler plugin (`vite-intlayer`) चाहिए, इसलिए यह no-build सेटअप में नहीं चल सकता।

## SvelteKit i18n: हर request का अपना locale

Vite SPA में module-level store सही है: एक टैब, एक user, एक locale। SvelteKit पर वही module हर visitor के लिए server पर चलता है, इसलिए एक request के दौरान सेट किया गया locale अगली request पढ़ लेती है, और request B, request A की भाषा में render होती है। यह bug केवल concurrent traffic में दिखता है, इसीलिए यह अक्सर production तक पहुँच जाता है।

हर विकल्प इसके बारे में क्या करता है:

- **`svelte-i18n`**: store module-level है। आप `hooks.server.ts` में locale पढ़ते हैं, उसे `locals` और `load` से आगे भेजते हैं, फिर खुद `setContext` करते हैं।
- **Paraglide**: एक SvelteKit integration देता है जो routing संभालता है, और locale को किसी shared store से नहीं बल्कि हर message call पर पढ़ता है।
- **Intlayer**: एक वैकल्पिक `[[locale=locale]]` route segment, `hooks.server.ts` में headers और cookies से locale detection, और root layout में `setupIntlayer(data.locale)`, जो locale को context में रखता है। [SvelteKit गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md) हर फ़ाइल को एक-एक करके समझाती है।

- [SvelteKit गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md)

लाइब्रेरी चुनने से पहले routing के दो सवाल तय कर लें: default locale को prefix मिलेगा या नहीं (`/en/about` या `/about`), और पहली request locale कहाँ से पढ़ेगी (URL, cookie या `Accept-Language`)। SEO के लिए ये दोनों लाइब्रेरी से ज़्यादा मायने रखते हैं।

## Commit गतिविधि

Commits दिखाते हैं कि हर प्रोजेक्ट में कितना काम हो रहा है। Monorepos अपने हर package को गिनते हैं, इसलिए इस संख्या को गतिविधि का संकेत मानें, quality का नहीं।

<GithubCommits repositories="kaisermann/svelte-i18n,tolgee/tolgee-js,codingcommons/typesafe-i18n,opral/paraglide-js,wuchalejs/wuchale,aymericzip/intlayer" />

## npm डाउनलोड

<NpmDownloads packages="svelte-i18n,@tolgee/svelte,typesafe-i18n,@inlang/paraglide-js,wuchale,svelte-intlayer" period="last-6-months" />

Downloads आदत को मापते हैं। सालों पहले रिलीज़ हुई लाइब्रेरी आज भी हर उस प्रोजेक्ट में install होती है जिसने उसे तब चुना था, और हर CI run में भी। AI assistants वही लाइब्रेरी सुझाते हैं जो उन्होंने training में सबसे ज़्यादा देखीं, जिससे downloads और बढ़ते हैं।

## अपने जवाबों को एक लाइब्रेरी से मिलाएँ

<AccordionGroup>
<Accordion header="Vite SPA, छोटी टीम, कुछ ही locales">

`svelte-i18n`। यह सबसे ज़्यादा documented विकल्प है, `$_` markup में स्वाभाविक लगता है, और `register` के साथ `waitLocale()` हर locale के लिए lazy loading कवर करता है। पहले paint को `isLoading` पर रोकें, वरना raw keys झलक जाएँगी। अगर ऐप में आगे चलकर server जुड़ सकता है, तो module store पर निर्भर रहने की जगह पहले दिन से locale को Svelte context में रखें; अभी इसकी कोई कीमत नहीं है, और बाद में यह एक production-only bug से बचाता है।

</Accordion>
<Accordion header="अनुवाद किसी TMS या ICU देने वाली एजेंसी से आते हैं">

`svelte-i18n`, `intl-messageformat` के ज़रिए ICU-native है, इसलिए यह ज़्यादातर vendors से सीधे जुड़ जाता है। Tolgee भी ICU पढ़ता है। Paraglide और `typesafe-i18n` अपना syntax इस्तेमाल करते हैं और उन्हें conversion चाहिए। Intlayer अपने `svelte-i18n` adapter के ज़रिए ICU पढ़ता है, जो आपके catalogs को जैसे हैं वैसे रखता है। इसका अपना `.content.ts` format अपना plural syntax इस्तेमाल करता है, इसलिए ICU pipeline को adapter से होकर जाना चाहिए।

</Accordion>
<Accordion header="Type safety पर कोई समझौता नहीं">

Bare `svelte-i18n` सेटअप के अलावा कुछ भी, जहाँ typing के नाम पर केवल एक हाथ से लिखा union है जो JSON से तुरंत अलग हो जाता है। `typesafe-i18n`, Paraglide और Intlayer तीनों content से types generate करते हैं। किसी codebase को `typesafe-i18n` पर टिकाने से पहले उसकी repository गतिविधि जाँच लें। [Missing अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md) वाली पोस्ट तुलना करती है कि build के समय हर लाइब्रेरी क्या पकड़ती है।

- [missing अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)

</Accordion>
<Accordion header="आपको repo में generated फ़ाइलें नहीं चाहिए">

इससे Paraglide और `typesafe-i18n` बाहर हो जाते हैं। `svelte-i18n` और Intlayer अपना output `node_modules` या किसी build directory में रखते हैं; Intlayer में `.content.ts` फ़ाइलें हाथ से लिखा source हैं, जबकि compiled dictionaries और types `.intlayer/` में रहते हैं और ignore होते हैं।

</Accordion>
<Accordion header="अनुवाद AI से तैयार होंगे">

तब centralized JSON को सही ठहराने वाला कोई consumer बचता ही नहीं। Colocated content के साथ एक CLI जो missing locales भर दे, छोटा रास्ता है। Intlayer का `fill` command आपकी अपनी API key (OpenAI, Anthropic, Mistral, Gemini) या किसी local model के साथ चलता है, और केवल वही अनुवाद करता है जो बदला है। Tolgee hosted AI अनुवाद बेचता है, और Paraglide का README अब इसी काम के लिए General Translation की ओर इशारा करता है।

</Accordion>
</AccordionGroup>

## हर लाइब्रेरी कहाँ कमज़ोर पड़ती है

- **`svelte-i18n`**: इस सेट का सबसे भारी runtime, कोई key types नहीं, per-page splitting नहीं, और एक module-level store जो SvelteKit पर requests के बीच leak होता है, जब तक आप खुद context wire न करें।
- **Tolgee**: कोई key types नहीं, per-page splitting नहीं (90% content दूसरे पेजों का), इसकी खासियत in-context editing है।
- **`typesafe-i18n`**: एक watcher process, repo में generated फ़ाइलें, और एक repository जिसमें हाल में ज़्यादा हलचल नहीं हुई।
- **Paraglide**: generated फ़ाइलें repo में commit होती हैं और हर push से पहले regenerate होती हैं, parallel branches पर merge conflicts आते हैं, किसी मैसेज के सभी locales उसके साथ ship होते हैं, और locale किसी store से पढ़ने की जगह हर call पर resolve होता है। नवंबर 2026 से यह प्रोजेक्ट General Translation का है।
- **`wuchale`**: extraction का दिलचस्प आइडिया, लेकिन अभी शुरुआती दौर में। Svelte बेंचमार्क में केवल अधूरे नतीजे, React वाले में reactivity की समस्याएँ, और कम documentation।
- **Intlayer**: build plugin अनिवार्य, छोटा ecosystem, ICU केवल adapter के ज़रिए, और content डिज़ाइन से ही पूरे codebase में फैला होता है, इसलिए translator के लिए एक JSON export करने में tooling चाहिए। Dynamic mode में भी बेंचमार्क को एक पेज पर 19.3% content दूसरे locales का मिला।

## हर विकल्प कोड में कैसा दिखता है

वही component, एक cart summary जिसमें एक title और एक plural है, हर विकल्प के साथ लिखा गया। देखें कि content कहाँ रहता है, locale कैसे store होता है, और type checker को क्या पता है।

<Tabs defaultTab="svelte-i18n">
  <Tab label="svelte-i18n" value="svelte-i18n">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { _ } from "svelte-i18n";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$_("cart.title")}</h2>
  <p>{$_("cart.items", { values: { count } })}</p>
</section>
```

`intl-messageformat` के ज़रिए ICU, module-level store में locale। `$_` कोई भी string स्वीकार करता है; typing के नाम पर केवल वह union है जो आप हाथ से लिखते हैं।

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { m } from "$lib/paraglide/messages.js";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{m.cart_title()}</h2>
  <p>{m.cart_items({ count })}</p>
</section>
```

हर मैसेज एक generated, typed function है, जो कभी कॉल न हो तो tree-shake हो जाता है। `paraglide/` folder आपके repo में generate होता है, और locale किसी store से नहीं बल्कि हर call पर पढ़ा जाता है।

  </Tab>
  <Tab label="typesafe-i18n" value="typesafe-i18n">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```ts fileName="src/i18n/en/index.ts"
import type { BaseTranslation } from "../i18n-types";

const en = {
  cart: {
    title: "Your cart",
    items: "{count} item{{s}}",
  },
} satisfies BaseTranslation;

export default en;
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```ts fileName="src/i18n/fr/index.ts"
import type { Translation } from "../i18n-types";

const fr = {
  cart: {
    title: "Votre panier",
    items: "{count} article{{s}}",
  },
} satisfies Translation;

export default fr;
```

  </Tab>
  </Tabs>

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import LL from "$i18n/i18n-svelte";

  let { count }: { count: number } = $props();
</script>

<section>
  <h2>{$LL.cart.title()}</h2>
  <p>{$LL.cart.items({ count })}</p>
</section>
```

Watcher process से generate होने वाले typed accessors। मॉडल ठोस है; generated फ़ाइलें repo में रहती हैं और प्रोजेक्ट हाल में शांत रहा है।

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/lib/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({ hi: "आपका कार्ट", en: "Your cart", fr: "Votre panier" }),
    items: t({
      hi: plural({ one: "{{count}} आइटम", other: "{{count}} आइटम" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```svelte fileName="src/lib/CartSummary.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  let { count }: { count: number } = $props();
  const content = useIntlayer("cart-summary");
</script>

<section>
  <h2>{$content.title}</h2>
  <p>{$content.items(count)}</p>
</section>
```

सभी locales component के बगल में एक ही फ़ाइल में। `useIntlayer` एक readable store लौटाता है, इसलिए `$content` वही auto-subscription है जिसे आप पहले से जानते हैं, और locale किसी module singleton में नहीं बल्कि context में रहता है (SSR-safe)।

  </Tab>
</Tabs>

पहले से `svelte-i18n` पर हैं? [`@intlayer/svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md) bundler के स्तर पर package को alias करता है, ताकि `$_`, `$date`, `$number` और आपकी flat keys काम करती रहें, जबकि content Intlayer से आता है।

- [`@intlayer/svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)

## फ़ैसला पक्का करने से पहले

**Repository की गतिविधि जाँचें।**

Commits, issues पर जवाब का समय, और क्या आखिरी minor release इसी साल आई। बिना maintainer का अच्छा डिज़ाइन, आगे होने वाला migration है।

**npm downloads देखकर न चुनें।**

सबसे ज़्यादा install होने वाली लाइब्रेरी वह है जो सबसे पहले आई, वह नहीं जो 2027 के Svelte codebase में फ़िट बैठती है। Downloads इतिहास मापते हैं, fit नहीं।

![JavaScript i18n लाइब्रेरियों की tier list](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**पूछें कि maintainer को पैसा कौन देता है, और वे क्या बेचते हैं।**

Svelte के दो विकल्प ऐसी कंपनी तक ले जाते हैं जो अनुवाद बेचती है:

- Paraglide: 16 नवंबर 2026 को General Translation से जुड़ा, और इसका README अब message फ़ाइलों के अनुवाद के लिए GT की सलाह देता है।
- Tolgee: लाइब्रेरी, Tolgee के अपने प्लेटफ़ॉर्म का entry point है।

Maintainers को funding चाहिए, और ज़्यादातर open source sponsorship से ही चलता है। फिर भी इसका असर roadmap पर पड़ता है: जो कंपनी हर hosted word या हर processed word पर बिल करती है, उसके पास आपके toolchain के अंदर अनुवाद को मुफ़्त बनाने की कोई ख़ास वजह नहीं होती। Intlayer हर शब्द पर पैसा नहीं लेता। `intlayer fill` आपकी अपनी key से model को कॉल करता है, और [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) में seat, word या project की कोई सीमा नहीं है।

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

**क्या यह AI agents के लिए तैयार है?**

Agents को अभी भी i18n में दिक्कत होती है: वे locales भूल जाते हैं, keys गढ़ लेते हैं, और message syntaxes मिला देते हैं। क्या लाइब्रेरी [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) या एक [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) देती है, ताकि agent content को list, fill और test कर सके? और क्या content loading default रूप से optimized है, या किसी को हर तिमाही namespaces और lazy imports review करने पड़ते हैं?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)

**इस्तेमाल न होने वाले content का पता लगाना।**

Catalogs केवल बढ़ते हैं। Intlayer का build इस्तेमाल न होने वाले fields को purge करता है और उन्हें log करता है (`build.purge`)। Paraglide अपनी architecture से ही वहाँ पहुँचता है, क्योंकि कभी कॉल न होने वाला message function tree-shake हो जाता है। बाकी सब में यह सफ़ाई आपके ज़िम्मे है।

**Developer experience।**

पहली अनुवादित string तक पहुँचने का समय, editor सपोर्ट (hover और go-to-definition वाला [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)), एक [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) जो आपके components से hard-coded strings निकाल ले, और non-developers के लिए pull request के बिना content edit करने का तरीका ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md))।

- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या 2027 में भी svelte-i18n सही default है?">

छोटे catalog वाले Vite SPA के लिए, हाँ। यह सबसे ज़्यादा documented विकल्प है और कई टीमों के लिए ICU compatibility मायने रखती है। SvelteKit पर या कुछ दर्जन पेजों के बाद इसकी लागतें (कोई types नहीं, कोई scoping नहीं, shared store) बढ़ने लगती हैं।

</Question>

<Question title="SvelteKit SSR के लिए कौन सी Svelte i18n लाइब्रेरी सुरक्षित है?">

वह जो locale को हर request के हिसाब से रखे: Paraglide इसे हर call पर resolve करता है, Intlayer इसे Svelte context में रखता है। `svelte-i18n` भी काम करता है, जब आप locale को खुद `locals`, `load` और `setContext` से आगे भेजते हैं।

</Question>

<Question title="क्या Paraglide की tree-shaking सच में काम करती है?">

पेजों के लिए, हाँ: बेंचमार्क में Paraglide ने दूसरे पेजों से लगभग कुछ नहीं जोड़ा। यह locale के हिसाब से split नहीं करता, इसलिए किसी मैसेज के सभी locales पेज के साथ ship होते हैं। दोनों बातें अपने stack में जाँचें।

</Question>

<Question title="क्या लाइब्रेरी का चुनाव SEO पर असर डालता है?">

अप्रत्यक्ष रूप से। Crawlers के लिए routing, `hreflang`, `<html lang>` मायने रखते हैं, और यह कि text server-rendered HTML में है या नहीं। [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md) देखें।

- [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## आगे पढ़ें

- [Svelte i18n बेंचमार्क: bundle साइज़, leakage और locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)
- [Drop-in `svelte-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/svelte-i18n.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
- [Compiler बनाम declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)
- [Per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)
- [Build के समय bundle optimization कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [Vite + Svelte ऐप में i18n सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+svelte.md)
- [SvelteKit ऐप](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_svelte_kit.md)

यही गाइड इनके लिए भी

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_vue_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_solid_i18n_library.md)
