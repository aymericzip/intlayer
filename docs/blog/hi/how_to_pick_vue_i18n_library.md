---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "Vue i18n और Nuxt i18n: 2027 की सबसे अच्छी लाइब्रेरी"
description: "Vue 3 और Nuxt के लिए vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide और Intlayer की तुलना: bundle साइज़, key types और SSR, बेंचमार्क डेटा के साथ।"
keywords:
  - सबसे अच्छी vue i18n लाइब्रेरी
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue अंतर्राष्ट्रीयकरण
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n लाइब्रेरी तुलना
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# सबसे अच्छी Vue i18n और Nuxt i18n लाइब्रेरी: 2027 में कैसे चुनें

"Vue i18n" एक सामान्य शब्द भी है और उस लाइब्रेरी का नाम भी जिसे लगभग हर कोई install करता है। `vue-i18n` एक अच्छा default है, लेकिन यह अकेला विकल्प नहीं है, और जिन सवालों से यह चुनाव तय होना चाहिए (SSR है या नहीं, कितने पेज हैं, अनुवाद कौन लिखता है) वे `npm install` से पहले शायद ही कभी पूछे जाते हैं।

यह गाइड Vite + Vue 3 और Nuxt को कवर करती है। आँकड़े 5 दिसंबर 2026 को चलाए गए [Vue बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md) से हैं: हर लाइब्रेरी के साथ बनाया गया एक ही 10-पेज Vite + Vue ऐप।

- [Vue बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md)

## छोटा जवाब

ये defaults ज़्यादातर Vue और Nuxt प्रोजेक्ट्स पर लागू होते हैं।

- **कुछ ही locales वाला Vite + Vue 3 ऐप**: Composition API mode में `vue-i18n`, runtime-only build के लिए `@intlify/unplugin-vue-i18n` के साथ। इसका ecosystem सबसे बड़ा है, और इस आकार पर हर locale को `import()` से lazy-load करना काफ़ी है।
- **Nuxt ऐप जिसे localized routes, `hreflang` और SEO tags चाहिए**: `@nuxtjs/i18n`। यह `vue-i18n` को wrap करता है और routing, भाषा detection और head tags बिना कोड के संभालता है।
- **आपके अनुवाद किसी TMS या एजेंसी से ICU में आते हैं**: Tolgee, जो ICU natively पढ़ता है। `vue-i18n` अपना plural syntax इस्तेमाल करता है और ICU के लिए उसे एक custom message compiler चाहिए।
- **आपको schema maintain किए बिना typed keys चाहिए**: Paraglide या Intlayer। दोनों content से types generate करते हैं।
- **आपका content UI labels से आगे जाता है (markdown, वाक्यों के अंदर links) या AI से अनुवादित होता है**: Intlayer। इसके content nodes markdown और HTML स्वीकार करते हैं, और `intlayer fill` आपकी अपनी API key से missing locales का अनुवाद करता है।

## विषय सूची

<TOC/>

## लाइब्रेरी की तुलना से पहले छह सवाल

1. **Vite + Vue 3 SPA या Nuxt?** SPA में catalog की लागत JS bundle की समस्या है। Nuxt में यह HTML payload की समस्या भी है, क्योंकि messages SSR state में serialize होते हैं और फिर hydrate होते हैं। "vue-i18n धीमा है" वाली ज़्यादातर शिकायतें इसी वजह से Nuxt ऐप्स से आती हैं।
2. **अनुवाद कौन लिखता है?** Developers, कोई TMS, ICU strings देने वाली एजेंसी, या कोई AI pipeline। `vue-i18n` pipe से अलग किया गया अपना plural syntax इस्तेमाल करता है, ICU नहीं। अगर strings बाहर से आती हैं, तो यह मायने रखता है।
3. **कितने locales और पेज?** दो locales और पाँच पेज वाला ऐप सब कुछ ship कर सकता है। दस locales और चालीस routes वाला नहीं, और तब loading strategy ही मुख्य लागत बन जाती है।
4. **क्या आपको keys पर types चाहिए?** `vue-i18n` में `t("cart.totl")` compile हो जाता है, जब तक आप कोई message schema generic पास न करें, और वह schema lazily loaded catalogs से टकराता है।
5. **Content में क्या है?** केवल UI labels, या markdown, वाक्यों के अंदर links और हर locale के अलग blocks। Rich content में ही string लौटाने वाला `t()` असुविधाजनक हो जाता है।
6. **क्या CSP एक बाधा है?** Default `vue-i18n` build ब्राउज़र में `new Function` से messages compile करता है। Runtime-only builds को build के समय precompile करने के लिए `@intlify/unplugin-vue-i18n` चाहिए।

जवाब लिख लें। नीचे का सब कुछ उन्हीं से जुड़ा है।

## एक तस्वीर में पूरा परिदृश्य

Vue ecosystem में React की तुलना में कम i18n लाइब्रेरी हैं, और वे अलग-अलग architectural लहरों से आती हैं।

![JavaScript i18n लाइब्रेरियों का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime dictionaries (2015 से 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` 2015 में आया और तब से default बना हुआ है। `@nuxt/i18n` इसे locale routing, SEO tags और हर locale के लिए lazy loading के साथ wrap करता है। Messages render functions में compile होते हैं: अगर आप unplugin जोड़ते हैं तो build के समय, वरना ब्राउज़र में।

</Accordion>
<Accordion header="वैकल्पिक formats (2020): fluent-vue">

Mozilla Fluent की `.ftl` फ़ाइलें grammar-aware variants के साथ ज़्यादा आसान message syntax लेकर आईं। कोई key types नहीं, और Vite plugin हर locale को हर पेज में लोड करता है।

</Accordion>
<Accordion header="Compiler और colocated content (2024 से 2026): Paraglide, Intlayer">

Paraglide हर मैसेज के लिए एक function generate करता है और बाकी को bundler से tree-shake होने देता है। Intlayer `.content.ts` फ़ाइलों में हर component के लिए content declare करता है और उसी से types generate करता है।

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

`vue-i18n` dynamic axis को सपोर्ट करता है: `import()` के बाद `setLocaleMessage` का मतलब है कि आप वे नौ locales ship करना बंद कर देते हैं जिन्हें कोई नहीं पढ़ता। जो यह नहीं देता, वह है पेज वाला axis। Locale catalog एक ही object है, और उसे लोड करने पर हर पेज का text लोड हो जाता है। SPA में किसी को पता नहीं चलता। Nuxt में, `@nuxtjs/i18n` और दस से ज़्यादा पेजों के साथ, हर route बाकी हर route की strings दो बार ढोता है: JS chunk में और SSR payload में।

[Vue बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md) इसे "दूसरे routes से leakage" और "दूसरे locales से leakage" के रूप में मापता है। अगर सवाल 3 का आपका जवाब "कई पेज" था, तो इस सेक्शन को किसी भी API पसंद से ज़्यादा वज़न दें। [Per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md) वाली पोस्ट इसी trade-off के maintenance पहलू को कवर करती है।

- [Vue बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md)
- [per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)

## विकल्प

![Vue i18n लाइब्रेरी ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| लाइब्रेरी        | Content मॉडल                                                 | Key types                   | Message format                        | लाइब्रेरी साइज़ (gzip)  |
| :------------- | :----------------------------------------------------------- | :-------------------------- | :------------------------------------ | :------------------- |
| Paraglide      | Generated message functions                                  | Generated                   | अपना                                  | 59.2 KB              |
| `fluent-vue`   | `.ftl` फ़ाइलें (Mozilla Fluent)                                 | नहीं                         | Fluent                                | 29.5 KB              |
| `vue-i18n`     | हर locale के लिए central catalogs, वैकल्पिक SFC `<i18n>` blocks | Opt-in (schema generic)     | अपना (pipe plurals)                   | 27.3 KB              |
| `@nuxtjs/i18n` | `vue-i18n` जैसा, साथ में routing और SEO tags                    | `vue-i18n` जैसा              | `vue-i18n` जैसा                        | `vue-i18n` और module |
| `@tolgee/vue`  | Central, in-context editing                                  | नहीं                         | ICU                                   | 13.7 KB              |
| `vue-intlayer` | हर component के लिए `.content.ts`                             | Generated, default रूप से चालू | Intlayer (+ ICU, `format` से vue-i18n) | 5.3 KB               |

लाइब्रेरी साइज़ का मतलब है bundling और minification के बाद, एक खाली component में plugin और composable। Paraglide के आँकड़े को सावधानी से पढ़ें: इसका कोड आपके repo में generate होता है, इसलिए लाइब्रेरी और content के बीच की रेखा बाकियों जैसी नहीं है।

वर्शन: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0। `@nuxtjs/i18n` बेंचमार्क में शामिल नहीं है।

### एक पेज असल में क्या ship करता है

अकेले लाइब्रेरी साइज़ ज़्यादा कुछ नहीं बताता। Users जो डाउनलोड करते हैं, वह है लाइब्रेरी और पेज का content। उसी run में, i18n के बिना ऐप हर पेज पर 43.4 KB JavaScript (gzip) लोड करता है।

- **`vue-i18n`**: हर route के लिए namespaces और dynamic loading के साथ हर पेज पर 65.3 KB, और दूसरे पेजों या दूसरे locales का 0% content। Namespaces के बिना, किसी पेज के bundle में अनुवादित content का 90% हिस्सा दूसरे पेजों का होता है।
- **`@tolgee/vue`**: dynamic loading के साथ 60.8 KB। दूसरे locales 0% पर आ जाते हैं, दूसरे पेज 90% पर ही रहते हैं।
- **`fluent-vue`**: default सेटअप में 174.0 KB, हर bundle में हर locale और हर पेज, इस run का सबसे भारी पेज।
- **Intlayer**: सितंबर से टेस्ट की गई चारों releases में इसका dynamic build इसके static build जितना ही मापा गया, 141.4 KB, जिसमें हर पेज और हर locale bundled है। बेंचमार्क ने Vue पर per-route splitting की अभी पुष्टि नहीं की है, इसलिए इसे अपने ऐप पर मापें।
- **Paraglide**: अधूरा run, पेज-स्तर का कोई आँकड़ा नहीं।

कई Vue ऐप्स केवल आंशिक रूप से चले, जिसे [raw नतीजे](https://github.com/intlayer-org/benchmark-i18n/tree/main) हर metric के लिए flag करते हैं।

- [raw नतीजे](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Commit गतिविधि

Commits दिखाते हैं कि हर प्रोजेक्ट में कितना काम हो रहा है। Monorepos अपने हर package को गिनते हैं, इसलिए इस संख्या को गतिविधि का संकेत मानें, quality का नहीं।

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm डाउनलोड

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

Downloads सबसे पुराने समाधानों को इनाम देते हैं, सबसे अच्छे को नहीं। सालों पहले रिलीज़ हुई लाइब्रेरी आज भी हर उस प्रोजेक्ट में install होती है जिसने उसे तब चुना था, हर CI run में, और हर उस package में जो उस पर निर्भर है। यह संख्या नए चुनाव से ज़्यादा आदत को मापती है। AI assistants इसे और बढ़ाते हैं: वे default रूप से `vue-i18n` सुझाते हैं, क्योंकि जिस कोड पर उन्हें train किया गया वह इसी से भरा है।

## अपने जवाबों को एक लाइब्रेरी से मिलाएँ

<AccordionGroup>
<Accordion header="Vite SPA, छोटी टीम, कुछ ही locales">

Composition mode (`legacy: false`) में `vue-i18n`, runtime-only build के लिए `@intlify/unplugin-vue-i18n` के साथ, और `import()` से lazy-load होने वाले locales। SFC `<i18n>` blocks messages को component के साथ colocate करते हैं, लेकिन उनके आसपास extraction और TMS की tooling JSON catalogs की तुलना में कमज़ोर है, इसलिए जल्दी तय करें कि टीम किसका इस्तेमाल करेगी।

</Accordion>
<Accordion header="अनुवाद किसी TMS या ICU देने वाली एजेंसी से आते हैं">

`vue-i18n` का plural syntax (`"no item | one item | {count} items"`) ICU नहीं है और portable नहीं है। TMS export इसे नहीं बनाएगा, और translators को इसके बारे में बताना पड़ता है। `vue-i18n` एक custom message compiler के ज़रिए ICU पढ़ सकता है, Tolgee इसे natively पढ़ता है, और Intlayer अपने `format` option के ज़रिए ICU या `vue-i18n` strings पढ़ता है। पहला catalog बनने से पहले format पर सहमति बना लें।

</Accordion>
<Accordion header="बड़ा ऐप, कई routes, bundle या SSR payload का बजट">

पहले दिन से scoped content और dynamic loading की योजना बनाएँ। बेंचमार्क में `vue-i18n` 0% leakage तक पहुँचा, लेकिन केवल हर route के उन namespaces के साथ जो आप हाथ से सेट करते हैं, और उन्हें कोई लागू नहीं करवाता: किसी global namespace को import करने वाला एक shared component चुपचाप पूरा split बेकार कर देता है। Intlayer हर component के लिए content declare करता है ताकि कोई route केवल वही dictionaries import करे जिनका वह इस्तेमाल करता है, हालाँकि Vue बेंचमार्क ने अभी इसकी पुष्टि नहीं की है। Paraglide generated functions की tree-shaking पर निर्भर है और इसमें per-locale loading नहीं है।

</Accordion>
<Accordion header="Type safety पर कोई समझौता नहीं">

`vue-i18n` को `createI18n` में एक schema generic पास करके typed बनाया जा सकता है। यह काम करता है, और catalogs के lazily load होते ही टूट जाता है, क्योंकि schema उन messages का वर्णन करता है जो शायद अभी वहाँ नहीं हैं। अगर आप इसे maintain नहीं करना चाहते, तो ऐसी लाइब्रेरी चुनें जिसके types content से generate होते हैं: Paraglide या Intlayer। [Missing अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md) वाली पोस्ट तुलना करती है कि build के समय हर लाइब्रेरी क्या पकड़ती है।

- [missing अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)

</Accordion>
<Accordion header="Content, UI labels से ज़्यादा है">

Markdown पेज, बीच में `<RouterLink>` वाले वाक्य, हर locale के अलग components। `vue-i18n` में component interpolation के लिए `<i18n-t>` है, जो काम करता है लेकिन verbose है। Intlayer के content nodes markdown, HTML और nested objects को सीधे स्वीकार करते हैं, जो content-heavy ऐप में बेहतर बैठता है।

</Accordion>
<Accordion header="अनुवाद AI से तैयार होंगे">

तब centralized JSON को सही ठहराने वाला कोई consumer बचता ही नहीं। Colocated content के साथ एक CLI जो missing locales भर दे, छोटा रास्ता है। Intlayer का `fill` command आपकी अपनी API key (OpenAI, Anthropic, Mistral, Gemini) के साथ चलता है और केवल वही दोबारा अनुवाद करता है जो बदला है।

</Accordion>
</AccordionGroup>

## Nuxt i18n: @nuxtjs/i18n क्या जोड़ता है

`@nuxtjs/i18n` असल में `vue-i18n` है, साथ में वह सब जो किसी Nuxt साइट को उसके आसपास चाहिए:

- Localized routes: एक routing strategy (`prefix`, `prefix_except_default`, `prefix_and_default` या `no_prefix`) और `useLocalePath`, `useSwitchLocalePath` व `<NuxtLinkLocale>` जैसे helpers।
- ब्राउज़र से भाषा detection, जो एक cookie में store होती है।
- SEO tags: `useLocaleHead` से `hreflang` links, `og:locale` और `<html lang>` मिलते हैं।
- Locale फ़ाइलें startup पर एक साथ नहीं, बल्कि हर locale के हिसाब से लोड होती हैं।

कुछ ही पेजों वाली content साइट के लिए अकेले इतना ही module को सही ठहराता है। इसकी सीमा वही है जो `vue-i18n` की: एक catalog पूरे locale को कवर करता है, इसलिए लगभग दस पेजों के बाद SSR payload हर route का text ढोता है। इसे split करने का मतलब है हर route के messages हाथ से wire करना, या scoped content पर जाना।

`@nuxtjs/i18n` API रखते हुए content Intlayer से serve करने के लिए, [`@intlayer/nuxt-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md) इसके routing composables को mirror करता है। [Nuxt गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md) नए सेटअप को कवर करती है।

- [`@intlayer/nuxt-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/nuxtjs-i18n.md)
- [Nuxt गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)

## हर लाइब्रेरी कहाँ कमज़ोर पड़ती है

- **`vue-i18n`**: भारी runtime, अपना plural format, types opt-in हैं और lazy loading के साथ नाज़ुक, default रूप से per-route scoping नहीं, और dead keys चुपचाप जमा होती रहती हैं। Vue 3 ऐप में `legacy: true` छोड़ देने से Vue 2 compatibility layer बनी रहती है और `useI18n()` की typing खो जाती है।
- **`fluent-vue`**: अच्छा message syntax, कोई key types नहीं, और default Vite सेटअप हर भाषा को हर पेज में bundle करता है।
- **`@tolgee/vue`**: कोई key types नहीं, और इसे चुनने की मुख्य वजह in-context editing है।
- **Paraglide**: generated फ़ाइलें repo में commit होती हैं, हर push से पहले regeneration, और locale किसी reactive store से पढ़ने की जगह हर message call पर resolve होता है। नवंबर 2026 में यह प्रोजेक्ट General Translation से जुड़ गया।
- **Intlayer**: build plugin अनिवार्य, छोटा ecosystem, native syntax ICU नहीं है (ICU `format` option या compat adapters से होकर जाता है), Vue बेंचमार्क ने per-route splitting की अभी पुष्टि नहीं की है, और content डिज़ाइन से ही पूरे codebase में फैला होता है, इसलिए translator के लिए एक JSON export करने में tooling चाहिए।

## हर विकल्प कोड में कैसा दिखता है

वही component, एक cart summary जिसमें एक title और एक plural है, हर विकल्प के साथ लिखा गया। दिलचस्प हिस्सा template नहीं है, बल्कि यह कि content कहाँ रहता है और `vue-tsc` को उसके बारे में क्या पता है।

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Pipe से अलग किए गए plurals vue-i18n का अपना format हैं, ICU नहीं, और `{count}` एक named interpolation है। Templates global `$t` को भी कॉल कर सकते हैं। `t` कोई भी string स्वीकार करता है, जब तक आप `createI18n` को एक message schema generic पास न करें।

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluent का syntax plurals और व्याकरण वाले variants को अच्छी तरह संभालता है। Message ids untyped strings हैं, और Vite plugin हर locale को हर पेज में bundle करता है।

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
  <Tab value="es" label="स्पेनिश">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

हर मैसेज एक generated, typed function है, इसलिए missing key एक import error बन जाती है। `paraglide/` folder आपके repo में generate होता है और हर बदलाव पर regenerate होता है।

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      hi: "आपका कार्ट",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      hi: plural({ one: "{{count}} आइटम", other: "{{count}} आइटम" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

सभी locales component के बगल में एक ही फ़ाइल में। Types build के समय generate होते हैं, इसलिए `title` autocomplete होता है और कोई typo `vue-tsc` को fail कर देता है। `<title />` एक ऐसा node render करता है जिसे visual editor target कर सकता है; `{{ items(props.count) }}` plain string देता है।

  </Tab>
</Tabs>

पहले से `vue-i18n` पर हैं? [`@intlayer/vue-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md) bundler के स्तर पर package को alias करता है, ताकि `useI18n()`, `$t`, pipe plurals और `v-t` काम करते रहें, जबकि content Intlayer से आता है। [Migration गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_vue-i18n_to_intlayer.md) बाद में adapter से हटने को कवर करती है, और [Nuxt के लिए अलग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_nuxtjs_i18n_to_intlayer.md) भी है।

- [`@intlayer/vue-i18n` compat adapter](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/vue-i18n.md)
- [migration गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt के लिए अलग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_nuxtjs_i18n_to_intlayer.md)

## फ़ैसला पक्का करने से पहले

Feature table बताती है कि लाइब्रेरी आज क्या करती है। ये बिंदु बताते हैं कि उसके साथ लंबे समय तक काम करना कैसा होगा।

**Repository की गतिविधि जाँचें।**

Commits, issues पर जवाब का समय, और क्या आखिरी minor release इसी साल आई। बिना maintainer का अच्छा डिज़ाइन, आगे होने वाला migration है।

![JavaScript i18n लाइब्रेरियों की tier list](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**पूछें कि maintainer को पैसा कौन देता है, और वे क्या बेचते हैं।**

Vue की कई i18n लाइब्रेरी ऐसी कंपनी से जुड़ी हैं जो translation management बेचती है:

- `vue-i18n`: Crowdin इसके maintainer का GitHub sponsor है।
- `@tolgee/vue`: लाइब्रेरी, Tolgee के अपने प्लेटफ़ॉर्म का entry point है।
- Paraglide: 16 नवंबर 2026 को General Translation से जुड़ा, और इसका README अब message फ़ाइलों के अनुवाद के लिए GT की सलाह देता है।

Maintainers को funding चाहिए, और ज़्यादातर open source sponsorship से ही चलता है। फिर भी इसका असर roadmap पर पड़ता है: जो कंपनी हर hosted word या हर processed word पर बिल करती है, उसके पास आपके toolchain के अंदर अनुवाद को मुफ़्त बनाने की कोई ख़ास वजह नहीं होती। Intlayer हर शब्द पर पैसा नहीं लेता। `intlayer fill` आपकी अपनी key से model को कॉल करता है, और [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) में seat, word या project की कोई सीमा नहीं है।

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

**क्या यह AI agents के लिए तैयार है?**

Agents को अभी भी i18n में दिक्कत होती है: वे locales भूल जाते हैं, keys गढ़ लेते हैं, और message syntaxes मिला देते हैं। क्या लाइब्रेरी [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) या एक [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) देती है, ताकि agent content को list, fill और test कर सके? और क्या content loading default रूप से optimized है, या किसी को हर तिमाही namespaces और lazy imports review करने पड़ते हैं?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)
- [MCP server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)

**इस्तेमाल न होने वाले content का पता लगाना।**

Catalogs केवल बढ़ते हैं। Intlayer का build इस्तेमाल न होने वाले fields को purge करता है और उन्हें log करता है (`build.purge`)। Paraglide अपनी architecture से ही वहाँ पहुँचता है, क्योंकि कभी कॉल न होने वाला message function tree-shake हो जाता है। बाकी सब में यह सफ़ाई आपके ज़िम्मे है।

**Developer experience।**

ऐसा [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md) या [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) देखें जो hover पर अनुवाद दिखाए, content fill और test करने के लिए एक [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md), hard-coded strings निकालने वाला एक [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md), और non-developers के लिए pull request के बिना content edit करने का तरीका ([visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) या [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md))।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [VS Code extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या 2027 में भी vue-i18n सही default है?">

ज़्यादातर Vue ऐप्स के लिए, हाँ। Ecosystem सबसे बड़ा है, documentation विस्तृत है, और लागतें पहले से पता होती हैं: एक भारी runtime, एक custom plural format, और per-route scoping जिसे आपको खुद बनाना और बनाए रखना होता है।

</Question>

<Question title="Vue 3 के साथ vue-i18n का कौन सा वर्शन काम करता है?">

वर्शन 9 और उसके बाद के वर्शन Vue 3 के लिए हैं, वर्शन 8 Vue 2 के लिए है। Vue 3 पर Composition API (`legacy: false`) और `<script setup>` में `useI18n()` इस्तेमाल करें।

</Question>

<Question title="Nuxt में @nuxtjs/i18n इस्तेमाल करूँ या vue-i18n को हाथ से wire करूँ?">

Module इस्तेमाल करें, जब तक आपकी routing असामान्य न हो या आपके ऐप में बहुत कम पेज न हों। हाथ से wiring का मतलब है locale routes, middleware, `hreflang` और sitemap खुद दोबारा बनाना, और ये जितने दिखते हैं उससे ज़्यादा पेचीदा हैं।

</Question>

<Question title="क्या मुझे compiler-based लाइब्रेरी चाहिए?">

केवल तब, जब bundle साइज़, SSR payload, generated types या build के समय missing keys की जाँच असली ज़रूरतें हों। [Compiler बनाम declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) वाली पोस्ट बताती है कि compilers आपको क्या देते हैं और कहाँ गलती कर सकते हैं।

- [compiler बनाम declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

</Question>

<Question title="क्या लाइब्रेरी का चुनाव SEO पर असर डालता है?">

अप्रत्यक्ष रूप से। Crawlers के लिए routing, `hreflang`, `<html lang>` मायने रखते हैं, और यह कि text server-rendered HTML में है या नहीं। [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md) देखें।

- [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## आगे पढ़ें

- [Vue i18n बेंचमार्क: bundle साइज़, leakage और locale-switch timings](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md)
- [vue-i18n बनाम Intlayer, feature दर feature](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/vue-i18n_vs_intlayer.md)
- [क्या vue-i18n पुराना हो चुका है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_vue-i18n_outdated.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
- [Compiler बनाम declarative i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)
- [Per-component बनाम centralized i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)
- [Vite + Vue ऐप में i18n सेट करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+vue.md)
- [Nuxt ऐप](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)

यही गाइड इनके लिए भी

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_solid_i18n_library.md)
