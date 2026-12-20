---
createdAt: 2026-11-27
updatedAt: 2026-12-01
title: "T3 Code का i18n: पहला पिक्सेल दिखने से पहले 370 KB"
description: "T3 Code कहता है कि परफ़ॉर्मेंस वह एकमात्र चीज़ है जिस पर वह कभी समझौता नहीं करता। फिर उसने अनुवाद शिप कर दिए। मैंने प्रोडक्शन बंडल खोलकर देखे: एक फ़्रेंच यूज़र के लिए पहला पिक्सेल दिखने से पहले 370 KB का i18n, उन स्क्रीन के लिए कैटलॉग का 63% जो उसने खोली ही नहीं, हर स्ट्रिंग दो बार शिप, लाइब्रेरी को 18,000 कॉल, और एक इन्वेस्टर लिंक जिसका किसी ने ज़िक्र नहीं किया।"
keywords:
  - T3 Code
  - General Translation
  - gt-react
  - gt-react-native
  - i18next
  - अंतर्राष्ट्रीयकरण
  - i18n
  - बंडल साइज़
  - ब्लॉग
slugs:
  - blog
  - t3code-i18n-reverse-engineered
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=F47ebkFwBKE
---

# हमने T3 Code के i18n को रिवर्स-इंजीनियर किया: क्वालिटी अब कोई वादा नहीं रही

एक हफ़्ते से भी कम समय पहले, सब लोग T3 Code की टेलीमेट्री देख रहे थे ([यहाँ अच्छा सारांश है](https://news.sulat.com/2026/11/25/t3-code-telemetry/))। T3 Code, Theo Browne का कोडिंग एजेंट्स के लिए ओपन-सोर्स ऐप है। टेलीमेट्री का मुद्दा आपकी मशीन से बाहर जाने वाले डेटा का था। इसलिए मैंने भी कोड खंगाला। यह पोस्ट अंदर आने वाले डेटा के बारे में है।

12 नवंबर को T3 Code ने [#31313](https://github.com/pingdotgg/t3code/pull/31313) और [#33169](https://github.com/pingdotgg/t3code/pull/33169) मर्ज किए और बहुभाषी बन गया: वेब, डेस्कटॉप और मोबाइल। दो हफ़्ते बाद: 10 भाषाएँ और 10,298 स्ट्रिंग। मैंने प्रोडक्शन बंडल बनाए और उन्हें खोलकर देखा।

<iframe title="हमने T3 Code के i18n को रिवर्स-इंजीनियर किया: क्वालिटी अब कोई वादा नहीं रही" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/F47ebkFwBKE?autoplay=0&amp;start=864&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

एक फ़्रेंच यूज़र को यह मिलता है:

- पहला पिक्सेल दिखने से पहले **370 KB** gzipped i18n: 39 KB का रनटाइम और 331 KB का कैटलॉग।
- उसका **आधे से ज़्यादा हिस्सा** उन स्क्रीन के लिए है जो उसने खोली ही नहीं।
- **हर स्ट्रिंग दो बार**: एक बार अंग्रेज़ी में, एक बार फ़्रेंच में।
- **38 KB** का i18n रनटाइम, यानी react-i18next का दोगुना, अंग्रेज़ी यूज़र्स के लिए भी।
- एक `<T>` कंपोनेंट जो रेंडर होते समय अपने JSX को वॉक करता है, सीरियलाइज़ करता है, हैश करता है और फिर से बनाता है: सादे JSX की तुलना में **लगभग 29 गुना** ज़्यादा लागत। साथ ही, दो हफ़्तों में लाइब्रेरी के कंपाइल्ड कोड पर **हाथ से लिखे तीन पैच**, ताकि बाकी कॉल हर रेंडर पर स्ट्रिंग को दोबारा हैश और पार्स न करें।
- पूरे कोडबेस में लाइब्रेरी को **18,000 कॉल**, जो एक ऐसे हैश से की गई हैं जो किसी के टाइपो ठीक करते ही टूट जाता है।
- मोबाइल पर, हर इंस्टॉल में **सभी नौ भाषाएँ** (3.6 MB बाइटकोड)। कम नाटकीय, लेकिन फिर भी बेकार बोझ।

Theo उस लाइब्रेरी के पीछे की कंपनी के इन्वेस्टर्स में से भी एक हैं। उस पर मैं आगे आऊँगा।

> "Lots of apps have gotten bogged down with bad tech decisions and 'slop'. We have not, and we're proud of the performance of T3 Code."
>
> T3 Code का `AGENTS.md`, "Performance without compromise" के अंतर्गत

[![T3 Code का AGENTS.md, हाइलाइट किया हुआ: "the things we can never compromise on", "2. Performance without compromise", "We have not, and we're proud of the performance of T3 Code", "Make sure all changes are considerate of performance impact"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_performance.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L33)

अपने रेपो में ऐसा लिखना बड़ी बात है। परफ़ॉर्मेंस उन चीज़ों की सूची में है जिन पर T3 Code "कभी समझौता नहीं कर सकता"। इसलिए मैंने उसकी बात को सच मान लिया।

Theo ने उसी फ़ाइल में एक नियम भी छोड़ा है:

[![T3 Code के AGENTS.md में Theo का एक नोट, हाइलाइट किया हुआ: Channel both "measure twice, cut once" and "yagni"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_agents_md_note_from_theo.webp?raw=true)](https://github.com/pingdotgg/t3code/blob/4cc8f4c44f396ae998a9b8fc744e149e69c4920a/AGENTS.md?plain=1#L15)

दो बार नापो, एक बार काटो। तो चलिए, नापते हैं।

> **डिस्क्लोज़र:** मैंने [Intlayer](https://intlayer.org) बनाया है, जो एक प्रतिस्पर्धी i18n लाइब्रेरी है। इस पोस्ट को एक प्रतिस्पर्धी की टिप्पणी की तरह पढ़ें, तटस्थ समीक्षा की तरह नहीं।

<TOC/>

## T3 Code ने जो लाइब्रेरी चुनी: GT

T3 Code ने [General Translation](https://github.com/generaltranslation/gt) (GT) चुना: वेब और डेस्कटॉप पर `gt-react`, मोबाइल पर `gt-react-native`।

GT लाइब्रेरी से ज़्यादा एक कंपनी है। SDK MIT-लाइसेंस वाले और मुफ़्त हैं। पैसा AI अनुवाद में है: `gt translate` आपकी स्ट्रिंग GT के सर्वर पर भेजता है और उन्हें GT के CDN से वापस परोसता है। SDK उसका प्रवेश-द्वार है।

पिच है "कोई कीज़ नहीं": अंग्रेज़ी टेक्स्ट _ही_ कुंजी है। आप JSX को `<T>` में, स्ट्रिंग को `gt()` में और कॉन्स्टेंट को `msg()` में लपेटते हैं:

```tsx
const gt = useGT();

<button title={gt("Discard draft")}>…</button>

<T>Clone <Var>{repo}</Var> and bring the local files git does not track.</T>
```

फिर `gt generate` हर अंग्रेज़ी स्ट्रिंग को हैश करता है और हर भाषा के लिए एक बड़ा कैटलॉग लिखता है, जिसकी कुंजी वही हैश होती है:

```json
{
  "6c6e16b9488f8b91": "Faites défiler pour tout lire.",
  "4bcfa3b976a421cf": "Discussion annexe"
}
```

T3 Code GT की अनुवाद सेवा का इस्तेमाल बिल्कुल नहीं करता। उसकी अपनी i18n गाइड कहती है _"There is no GT cloud"_। टीम अनुवाद सीधे JSON में लिखती है। लॉक-इन वाले सेक्शन के लिए इसे याद रखिए।

## #1 रनटाइम: 38 KB, हर कोई चुकाता है

रनटाइम हर यूज़र को, हर पेज लोड पर शिप होता है। एक i18n लाइब्रेरी भाषा पहचानती है, सही अनुवाद लोड करती है, कोई अनुवाद गायब होने पर फ़ॉलबैक करती है, और प्लुरल, तारीख़ें और संख्याएँ फ़ॉर्मैट करती है। मुख्यधारा की लाइब्रेरी यह **5 से 20 KB gzipped** में कर लेती हैं।

GT, T3 Code के स्टार्टअप पथ पर सात पैकेज रखता है: **117 KB minified, लगभग 39 KB gzipped**। अंग्रेज़ी यूज़र्स के लिए भी।

| पैकेज                              | Minified |
| -------------------------------- | -------: |
| `@generaltranslation/react-core` |  23.4 KB |
| `gt-i18n`                        |  23.4 KB |
| `@generaltranslation/icu`        |  20.1 KB |
| `generaltranslation`             |  16.2 KB |
| `@generaltranslation/format`     |  15.9 KB |
| `@generaltranslation/api`        |  12.4 KB |
| `gt-react`                       |   5.7 KB |

`@generaltranslation/api` GT के क्लाउड का क्लाइंट है, एंडपॉइंट समेत। T3 Code उस क्लाउड का इस्तेमाल नहीं करता, फिर भी क्लाइंट स्टार्टअप पर शिप होता है।

बेंचमार्क में यह सबसे भारी रनटाइम है: react-i18next का दोगुना, Lingui से दस गुना से भी ज़्यादा।

[![केवल i18n लाइब्रेरी की रनटाइम लागत (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_library_size.webp?raw=true)](https://github.com/intlayer-org/benchmark-i18n)

### टेक्स्ट लाइब्रेरी से भारी है

बड़ी लाइब्रेरी ज़रूरी नहीं कि ज़्यादा संपूर्ण हो। और वैसे भी लाइब्रेरी शायद ही कभी भारी हिस्सा होती है।

कोई भी ऐप लीजिए। एक आम i18n लाइब्रेरी लगभग 20 KB की होती है। एक पेज पर दिखने वाला टेक्स्ट, लगभग 30 KB। अब वही टेक्स्ट हर भाषा के लिए जोड़ दीजिए: 30 अंग्रेज़ी में, 30 फ़्रेंच में, 30 स्पेनिश में, और इसी तरह। वज़न इसी ढेर से बनता है।

T3 Code में अंतर और भी बड़ा है: 39 KB लाइब्रेरी बनाम 331 KB फ़्रेंच टेक्स्ट। अगले सेक्शन के लिए इसे याद रखिए।

### टीम को पता था

टीम को पता था। मूल PR में आँकड़ा दिया गया है:

[![T3 Code PR #31313: "gt-react adds 35.7 kB gzip (109 kB raw) to the startup closure"](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_pr_31313_cost.webp?raw=true)](https://github.com/pingdotgg/t3code/pull/31313)

उन्होंने इसे नापा और स्वीकार किया। ठीक है। कैटलॉग की कहानी अलग है।

## #2 कैटलॉग: पहले पिक्सेल से पहले 331 KB

उसी PR ने कैटलॉग भी नापे थे: _"loaded with a lazy `import()` per locale (3.6 kB each)"_। उस समय यह सच था, जब केवल सेटिंग्स पेज का अनुवाद हुआ था।

दो हफ़्ते और 10,000 स्ट्रिंग बाद, हर लोकेल एक चंक है, **705 KB से 1.16 MB** का। फ़्रेंच **842 KB raw, 331 KB gzipped** है। बंडल एनालाइज़र में इन्हें नज़रअंदाज़ नहीं किया जा सकता: दस विशाल ब्लॉक (लाल रंग से घिरे) फ़ीचर नहीं हैं, भाषाएँ हैं।

![T3 Code वेब बिल्ड का ट्रीमैप, जिसमें दस भाषा कैटलॉग घेरे गए हैं](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_gt_treemap.webp?raw=true)

और जब तक कैटलॉग नहीं आ जाता, ऐप कुछ भी रेंडर नहीं करता:

```ts fileName="apps/web/src/main.tsx"
export const startup = Promise.all([
  managedAuthShellModule?.then((module) => module.default) ?? null,
  // Chained so settings have usually hydrated; English resolves without a chunk load.
  router.load().then(whenLocaleReady),
]);
```

इरादा अच्छा है: कोई अंग्रेज़ी की झलक नहीं चाहता। लेकिन पहले फ़्रेम से पहले, एक अंग्रेज़ी यूज़र 39 KB का i18n डाउनलोड करता है। एक फ़्रेंच यूज़र: **370 KB**।

![पहले पेंट से पहले डाउनलोड हुआ i18n JavaScript, वेब ऐप (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_first_paint.webp?raw=true)

यह एक फ़्रेंच यूज़र के लिए पहले फ़्रेम से पहले **+18% gzipped JavaScript** है।

डेस्कटॉप पर Electron इसे डिस्क से पढ़ता है, इसलिए किसी को पता नहीं चलता। वेब पर सबको चलता है: app.t3.codes, साथ ही Tailscale या T3 Connect टनल के ज़रिए T3 सर्वर से जुड़ने वाला हर ब्राउज़र, जिसे प्रोजेक्ट "core to the product" कहता है। अक्सर फ़ोन से, नेटवर्क पर।

### इसका 63% दूसरी स्क्रीन के लिए है

तो उन 331 KB में क्या है? मैंने 10,298 फ़्रेंच एंट्री में से हर एक को उन JavaScript चंक्स से मिलाया जिनमें उसका अंग्रेज़ी स्रोत है:

![T3 Code के फ़्रेंच कैटलॉग की 10,298 स्ट्रिंग किसे चाहिए?](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_catalog_usage.webp?raw=true)

**स्टार्टअप पर केवल 35% इस्तेमाल होती हैं। 63% उन स्क्रीन के लिए हैं जो आपने अभी खोली ही नहीं**: थ्रेड व्यू (1,014 स्ट्रिंग), पैनल लेआउट कंट्रोल (630), कनेक्शन सेटिंग्स (510), "add provider" डायलॉग (392)… और 177 स्ट्रिंग क्लाइंट द्वारा बिल्कुल इस्तेमाल नहीं होतीं।

निष्पक्ष होकर कहूँ तो कई ऐप फ़्रेमवर्क किसी पेज के लिंक पर होवर करते ही उसे प्रीलोड कर देते हैं। T3 Code का राउटर (TanStack Router, `defaultPreload: "intent"` के साथ) रूट चंक्स के लिए ऐसा करता है, और सेटिंग्स साइडबार भी अपने सेक्शन इसी तरह प्रीलोड करता है। इसलिए प्रति-पेज टेक्स्ट होने पर भी आप उसका कुछ हिस्सा डाउनलोड करते ही, लेकिन बैकग्राउंड में, पहले फ़्रेम के बाद, और केवल उन पेजों के लिए जिन पर आप पॉइंट करते हैं। यहाँ, सब कुछ पहले पेंट को ब्लॉक करता है।

हर भाषा के लिए एक कैटलॉग के साथ यही पेच है। यह एक विशाल ग्लोबल स्टोर है, जो हर कंपोनेंट में प्लग है। हर `<T>` और `gt()` एक ही ऑब्जेक्ट से पढ़ता है, इसलिए कोई पेज केवल अपना टेक्स्ट लोड नहीं कर सकता। एक पेज दिखाने के लिए आप सबको लोड करते हैं।

### उन्हें जनवरी में ही चेताया गया था

जनवरी में ही, Theo ने ट्वीट किया था कि General Translation ने अंतर्राष्ट्रीयकरण को "f\*\*\* this" से "trivial" बना दिया। हमने जवाब दिया कि जादू की एक कीमत है: एक विशाल JSON फ़ाइल, जो हर पेज पर लोड होती है।

[![Theo का जनवरी 2026 का थ्रेड जिसमें General Translation की तारीफ़ है, हर पेज पर लोड होने वाले JSON के बारे में हमारा जवाब, और GT का उत्तर](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_tweet_thread_jan_2026.webp?raw=true)](https://x.com/aymericzip/status/2008882180194492774)

GT का जवाब: _"Actually this doesn't happen (zero json loads) when you visit English pages, and we put a lot of work into optimizing translated pages too!"_

अंग्रेज़ी पेजों पर शून्य JSON लोड। सही है। अनुवादित पेजों को ऑप्टिमाइज़ करने में बहुत काम? दस महीने बाद भी एक फ़्रेंच यूज़र पहला पिक्सेल दिखने से पहले 331 KB डाउनलोड करता है।

### हर स्ट्रिंग, दो बार

GT रनटाइम पर अंग्रेज़ी को हैश करके अनुवाद ढूँढता है। इसलिए अंग्रेज़ी को भी शिप करना पड़ता है:

```tsx
// What the component contains (English, inside the JS):
<button>{gt("Discard draft")}</button>

// What the runtime does: hash("Discard draft") → "4bcfa3b9…" → look it up in fr.json
<button>Abandonner le brouillon</button>
```

एक फ़्रेंच यूज़र हर स्ट्रिंग दो बार डाउनलोड करता है: कंपोनेंट्स के अंदर अंग्रेज़ी में, कैटलॉग में फ़्रेंच में।

![कंटेंट बनाम लाइब्रेरी बनाम ICU पार्सर, वेब स्टार्टअप (gzip)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_icu_share.webp?raw=true)

स्टार्टअप पर सबके लिए **39 KB अंग्रेज़ी** (162 KB raw)। उसके ऊपर **331 KB फ़्रेंच**। इसके मुकाबले, लाइब्रेरी का बाकी पूरा हिस्सा 32 KB है। वज़न कंटेंट में है।

## #3 हर रेंडर पर पैच

आकार ही एकमात्र लागत नहीं है। GT अपनाने के बारह दिन बाद, एक परफ़ॉर्मेंस PR ([#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f), "thread switches paint the timeline in their first frame") को GT की कंपाइल्ड `dist/` फ़ाइलों को पैच करना पड़ा। पैच के कमेंट वजह बताते हैं।

`patches/gt-i18n@1.0.40.patch` में:

> `// T3 patch: msg() hashes its template on every render; the hash ignores variable values.`

> `// T3 patch: text without ICU syntax formats to itself, so skip parsing it on every render.`

`patches/@generaltranslation__format@0.1.9.patch` में:

> `// T3 patch: validity is a pure function of the locale and mapping, and useGT asks on every render.`

T3 Code के पैच करने तक GT हर रेंडर पर हैशिंग, पार्सिंग और वैलिडेशन करता था। (चौथा पैच, [#38982](https://github.com/pingdotgg/t3code/pull/38982) से, Android पर `gt-react-native` के लोकेल सेटर को ठीक करता है।)

पैच सटीक वर्ज़न पर पिन किए गए हैं, और GT तेज़ी से शिप करता है: **जुलाई 2024 से `gt-react` के 694 वर्ज़न**, पिछले महीने में 20, और v12 पहले से प्री-रिलीज़ में। हर अपग्रेड पर कोई उन्हें हाथ से दोबारा करता है।

### रेंडर होने पर `<T>` क्या करता है

जब `<T>Clone <Var>{repo}</Var> and bring the local files.</T>` रेंडर होता है, तो कंपोनेंट को:

<Steps spacing="xs">
<Step number={1} title="वॉक">

आपके दिए गए JSX ट्री को वॉक करना।

</Step>
<Step number={2} title="सीरियलाइज़">

उसे JSON में सीरियलाइज़ करना (`["Clone ", { k: "repo" }, …]`)।

</Step>
<Step number={3} title="हैश">

उस JSON को हैश करना (जब तक पहले से गणना किया हुआ `$_hash` न दिया गया हो)।

</Step>
<Step number={4} title="खोजना">

कैटलॉग में हैश को खोजना।

</Step>
<Step number={5} title="दोबारा बनाना">

`cloneElement` से आपके एलिमेंट्स की अनूदित कॉपी दोबारा बनाना।

</Step>
</Steps>

हर बार जब उसके चिल्ड्रन बदलते हैं।

मैंने इसे बेंचमार्क किया: `react-dom/server` से 2,000 पैराग्राफ़ रेंडर किए, दोनों तरीकों में फ़्रेंच आउटपुट एक जैसा।

![2,000 अनूदित पैराग्राफ़ रेंडर करना: सादा JSX 1.1 ms बनाम T कंपोनेंट 32 ms](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_t_render_cost.webp?raw=true)

लगभग **प्रति `<T>` 16 µs, सादे JSX से लगभग 30 गुना।** यह विनाशकारी नहीं है: `<T>` लोकेल, params और चिल्ड्रन पर मेमोइज़ करता है, T3 Code React Compiler के साथ बिल्ड करता है जो इसका एक हिस्सा छोड़ देता है, और ऐप इस्तेमाल करने लायक रहता है। यह एक ऊपरी सीमा है: पहला रेंडर, या ऐसा री-रेंडर जिसमें चिल्ड्रन बदले हों।

Intlayer, Paraglide और i18next यह काम छोड़ देते हैं। आप कंटेंट पहले से घोषित करते हैं, और कंपोनेंट बिना ट्री वॉकिंग या हैशिंग के उसे पढ़ता है।

### ICU: एक स्टैंडर्ड, पर भारी

पार्सर की ज़रूरत ही क्यों? कैटलॉग सिर्फ़ JSON है: टेक्स्ट, कोई लॉजिक नहीं। `{count, plural, one {# file} other {# files}}` जैसे लिखे गए बहुवचन को किसी ऐसी चीज़ में बदलना पड़ता है जिसे SDK चला सके, ताकि `t.myKey({ count: 2 })` "2 files" लौटाए। यही पार्सर का काम है: मैसेज फ़ॉर्मेट और SDK के लॉजिक के बीच की कड़ी।

उन संदेशों के पीछे का पार्सर ICU MessageFormat है। हाँ, ICU एक स्टैंडर्ड बन गया। लेकिन वह भारी है: T3 Code के बिल्ड में `@generaltranslation/icu` लगभग **7 KB gzipped** (20 KB minified) है। और इसे Java और C (ICU4J, ICU4C) के लिए डिज़ाइन किया गया था, उन JavaScript ऐप्स के लिए नहीं जो अपना कोड दुनिया भर के नेटवर्क पर शिप करते हैं। भारी, और ज़रूरी नहीं कि कुशल भी: इसी वजह से कई दूसरी लाइब्रेरी (i18next, vue-i18n, Paraglide, Intlayer) ने अपना ख़ुद का मैसेज फ़ॉर्मेट चुना। मैंने इस बारे में और लिखा है:

- [ICU क्लाइंट-साइड JavaScript के लिए क्यों गलत चुनाव है](https://intlayer.org/blog/why-icu-is-not-made-for-js)

जब किसी टीम को अपनी i18n लाइब्रेरी को CPU जलाने से रोकने के लिए दो हफ़्तों में तीन पैच चाहिए, तो समस्या लाइब्रेरी के डिज़ाइन में है।

## मोबाइल: आपकी जेब में नौ भाषाएँ (और ज़्यादातर यह ठीक है)

मोबाइल पर कैटलॉग "required on demand" हैं:

```ts fileName="apps/mobile/src/i18n/I18nProvider.tsx"
// Required on demand: Metro runs every statically imported module at startup, and only one
// locale's catalog is ever used.
const CATALOGS = {
  es: () => require("./translations/es.json"),
  zh: () => require("./translations/zh.json"),
  // …7 more
};
```

लेज़ी `require()` यह देर करता है कि वे कब _चलते_ हैं, लेकिन वे _शिप_ फिर भी होते हैं: Metro कोड स्प्लिट नहीं करता, इसलिए सभी नौ कैटलॉग ऐप में हैं।

![T3 Code के iOS बंडल के अंदर अनुवाद कैटलॉग](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_i18n_mobile_catalogs.webp?raw=true)

- **JavaScript बंडल का 21.7%** (22.4 MB में से 4.86 MB) अनुवाद हैं।
- Hermes बाइटकोड के रूप में, **+3.61 MB** (28.53 → 32.14 MB)। मैंने जाँचने के लिए इसे उनके साथ और उनके बिना बनाया।
- एक अंग्रेज़ी यूज़र इनमें से कुछ नहीं पढ़ता। बाकी सब एक-नौवाँ हिस्सा पढ़ते हैं।

मोबाइल पर यह एक मामूली समस्या है। ऐप एक बार इंस्टॉल होता है और सब कुछ पहले से डिवाइस पर होता है, इसलिए कुछ भी पहले फ़्रेम को ब्लॉक नहीं करता, और भाषा बदलना तुरंत होता है। प्रति-पेज लेज़ी लोडिंग से भी ज़्यादा फ़र्क नहीं पड़ता, क्योंकि Metro वैसे भी एक ही बंडल शिप करता है।

असली लागत केवल आकार की है: हर इंस्टॉल में और हर ओवर-द-एयर अपडेट (`expo-updates`, `frequentUpdates: true`) में 3.6 MB ज़्यादा। परेशान करने वाला, घोटाला नहीं। कई बहुभाषी मोबाइल ऐप्स की यही समस्या है।

एक समाधान: **यूज़र को ऐप के अंदर अपनी भाषा डाउनलोड करने दें और उसे लोकल रूप से स्टोर करें**।

फिर Hermes है, जिसमें `Intl.Locale`, `Intl.DisplayNames` और `Intl.PluralRules` नहीं हैं। GT को इनकी ज़रूरत है, इसलिए FormatJS पॉलीफ़िल आते हैं। रनटाइम और पॉलीफ़िल मिलाकर: **609 KB minified, 178 KB gzipped**। अकेले `@formatjs/intl-getcanonicallocales` 162 KB का है।

## #4 बंधन: 18,000 कॉल

### "कोई कीज़ नहीं" का मतलब "कोई काम नहीं" नहीं

`<T>` केवल [अपने टैग्स के बीच सीधे लिखे टेक्स्ट](https://github.com/generaltranslation/gt) का अनुवाद करता है। हर प्लेसहोल्डर, लेबल, टोस्ट और एरर मैसेज को अपना फ़ंक्शन कॉल चाहिए:

```tsx
const gt = useGT();
<input placeholder={gt("Search threads")} />
<button aria-label={gt("Close panel")} />
toast(gt("Copied to clipboard"));
throw new Error(msg("Connection lost"));
<T>Clone <Var>{repo}</Var> locally</T>
```

मैंने इन्हें गिना: **1,279 फ़ाइलों में GT को 18,087 कॉल**, जिनमें वेब (11,576), मोबाइल (4,934) और शेयर्ड पैकेज व डेस्कटॉप (1,577) शामिल हैं। यानी **8,954 `gt()`, 6,888 `msg()` और 2,245 `<T>`**, साथ ही भूल जाने वालों को पकड़ने के लिए एक कस्टम लिंट नियम।

### एक टाइपो ठीक करें, नौ अनुवाद खोएँ

फिर रखरखाव। T3 Code की अपनी i18n गाइड में चेतावनियाँ हैं:

> "The English text in the source must not change by one character: the hash is the key, and tests assert on it."

> "A re-export through a local module hides every string behind it, and the next `gt generate` deletes their keys."

अंग्रेज़ी ही कुंजी है। "recieve" ठीक कीजिए, और हैश बदल जाता है। फ़्रेंच अनुवाद चला गया, और उसके साथ बाकी आठ भी। न कोई एरर, न चेतावनी: ऐप अंग्रेज़ी पर लौट आता है।

### मृत कीज़

फिर भी मृत कीज़ जमा होती रहती हैं। CLI ऐप के इम्पोर्ट्स को फ़ॉलो करने के बजाय पूरे फ़ोल्डर स्कैन करता है। दो हफ़्ते में, **177 एंट्री (1.7%)** ऐसे कोड की हैं जिसे वेब ऐप कभी शिप नहीं करता, जैसे "Enter a project path." हर कोई उन्हें डाउनलोड करता है, हर भाषा में। मैं छह महीने बाद फिर जाँचूँगा। मैं दावे से कहता हूँ कि लोड होने वाले कंटेंट का 5 से 10% हिस्सा अनाथ (orphan) होगा।

### छोड़ना मुश्किल

याद रखिए: T3 Code GT के क्लाउड का इस्तेमाल नहीं करता। उसने वही एक चीज़ छोड़ दी जो GT बेचता है। जो बचा है वह वही हिस्सा है जिसकी उसे सबसे कम ज़रूरत है: तुलना में सबसे भारी रनटाइम, **18,000 कॉल साइट्स** के चारों ओर लिपटा हुआ।

और छोड़ना सस्ता नहीं होगा। कैटलॉग GT के अपने हैश फ़ंक्शन से कुंजीबद्ध हैं, और कोड `<T>`, `gt()` और `msg()` से भरा है।

## पैसे का पीछा कीजिए

तो GT ही क्यों?

फ़रवरी में, General Translation ने Theo के चैनल पर [एक वीडियो को स्पॉन्सर किया](https://www.youtube.com/watch?v=RYWrK2hsIB8) ("Never mind (OpenAI won again)", 6 फ़रवरी 2026: _"Thank you General Translation for sponsoring!"_)।

[![Theo के वीडियो के स्पॉन्सर्ड सेगमेंट में General Translation की साइट](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/theo_gt_sponsored_video.webp?raw=true)](https://youtu.be/RYWrK2hsIB8?t=100)

10 नवंबर को GT ने [$27M जुटाने की घोषणा की](https://slator.com/general-translation-raises-27-million/) (Seed और Series A, A का नेतृत्व a16z ने किया)। छह दिन बाद, उसने अपने ब्लॉग पर घोषणा की कि Paraglide JS "is now part of General Translation"। Paraglide यूज़र्स को भी उसी दिशा में धकेला जा रहा है: GT "new, optional paths to GT inference" का वादा करता है, और paraglidejs.com अब संदेशों के अनुवाद के लिए GT की सिफ़ारिश करता है।

`gt-react` एक साल पहले 3,300 साप्ताहिक डाउनलोड से पिछले हफ़्ते **443,000** पर पहुँच गया:

[![gt-react के साप्ताहिक npm डाउनलोड](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/gt_react_npm_downloads.webp?raw=true)](https://www.npmjs.com/package/gt-react)

बिज़नेस मॉडल? AI अनुवाद बेचना। और उनका CLI केवल GT की कुंजी (`GT_API_KEY`) लेता है। अपनी OpenAI या Anthropic कुंजी इस्तेमाल करने का कोई विकल्प नहीं।

लेकिन ज़ूम आउट कीजिए। पिछले बारह महीनों में react-i18next लगभग **700 मिलियन** बार डाउनलोड हुआ। `gt-react`: **3.4 मिलियन**। दो सौ गुना कम।

![पिछले 12 महीनों में npm डाउनलोड](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/i18n_npm_downloads_yearly.webp?raw=true)

फ़ंडिंग अनुवाद सेवा पर एक दाँव है। क्या SDK टिकता है, यह अलग सवाल है। T3 Code अब तक का सबसे बड़ा सार्वजनिक जवाब है।

अब वह हिस्सा जिसका मैंने ज़िक्र किया था। उसी फ़ंडिंग घोषणा में GT के एंजेल इन्वेस्टर्स का धन्यवाद किया गया है, और **Theo Browne** सूची में हैं। जिन PR ने GT को T3 Code में लाया, उन्हें Theo ने नहीं लिखा, टीम के एक सदस्य ने लिखा, और पोस्ट यह नहीं बताती कि उन्होंने कब निवेश किया। लेकिन यह उनका ऐप है, उनका नियम ("measure twice"), और GT में उनका पैसा।

तो क्या शिप करने से पहले किसी ने इसे पूरे स्केल पर नापा?

## क्या आपको General Translation से बचना चाहिए?

शायद हाँ। कुंजी के नाम छोड़ना लुभावना है, लेकिन T3 Code में इसकी कीमत यह रही:

<AccordionGroup>
<Accordion header="सबसे भारी रनटाइम">

मेरे नापे हुए में सबसे भारी रनटाइम: 38 KB gzipped, एक ऐसे क्लाउड क्लाइंट के साथ जिसे ऐप इस्तेमाल नहीं करता।

</Accordion>
<Accordion header="हर रेंडर पर काम">

हर रेंडर पर हैशिंग और पार्सिंग, दो हफ़्तों के भीतर हाथ से पैच की गई।

</Accordion>
<Accordion header="पहले पेंट को रोकता कैटलॉग">

पहले पेंट को ब्लॉक करता 331 KB का कैटलॉग, ज़्यादातर उन स्क्रीन के लिए जो आपने खोली ही नहीं।

</Accordion>
<Accordion header="दो बार भेजे गए स्ट्रिंग">

गैर-अंग्रेज़ी यूज़र्स के लिए हर स्ट्रिंग दो बार शिप।

</Accordion>
<Accordion header="18,000 मैन्युअल कॉल">

18,000 मैन्युअल कॉल।

</Accordion>
<Accordion header="टाइपो पर गायब होते अनुवाद">

टाइपो पर गायब हो जाने वाले अनुवाद।

</Accordion>
<Accordion header="छोड़ना मुश्किल">

एक कोडबेस जिसे छोड़ना मुश्किल है, GT के हैश से वेल्ड किया हुआ।

</Accordion>
<Accordion header="मोबाइल पर लागत">

मोबाइल पर, कम लागत: उन भाषाओं के लिए +3.6 MB बाइटकोड जो आप पढ़ते नहीं, साथ में Intl पॉलीफ़िल।

</Accordion>
</AccordionGroup>

GT बेकार नहीं है। कुंजी के नाम छोड़ने से समय बचता है, ICU एक असली स्टैंडर्ड है, और होस्टेड अनुवाद सुविधाजनक है अगर आप उसे खरीदें। लेकिन GT कीज़ छोड़ देता है और मैन्युअल काम रख लेता है। एक कंपाइलर वह टेक्स्ट बिल्ड टाइम पर निकाल सकता है, और हर पेज को केवल उसका अपना कंटेंट, उसकी अपनी भाषा में शिप कर सकता है। इसमें बिल्ड टाइम लगता है, बेशक। मैं हर यूज़र के ब्राउज़र की बजाय बिल्ड मशीन पर चुकाना पसंद करूँगा।

वैसे, सोर्स टेक्स्ट को कुंजी के रूप में इस्तेमाल करना नया नहीं है। Lingui भी यही करता है, लेकिन हैशिंग और कंपाइलिंग बिल्ड टाइम पर करता है, जिससे रनटाइम 3.4 KB का रहता है। GT वही काम ब्राउज़र में, रेंडर पर करता है।

तीनों तरीके आमने-सामने:

|                      | i18next (+ react-i18next)                   | GT (gt-react)                           | Intlayer (react-intlayer)                                                                 |
| -------------------- | ------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------- |
| स्ट्रिंग मार्क करना      | हर एक को `t("key")` से बदलें, JSON लिखें         | हर एक को `<T>`, `gt()` या `msg()` में लपेटें | कंपाइलर के साथ कुछ नहीं, जो बिल्ड टाइम पर सादे JSX टेक्स्ट को निकालता है। या `useIntlayer("key")`   |
| कुंजी                  | आपका चुना हुआ नाम: `t("thread.scrollHint")`   | अंग्रेज़ी टेक्स्ट का हैश                        | कंपाइलर शुरुआती शब्दों से बनाता है, कंपाइलर के सोर्स में लिखने के बाद संपादन योग्य                        |
| कैटलॉग लेआउट           | नेमस्पेस, जिन्हें आप प्रति रूट लोड कर सकते हैं         | हर लोकेल के लिए एक फ़ाइल, CLI द्वारा जनरेट   | हर कंपोनेंट, हर लोकेल के लिए एक डिक्शनरी; साझा वाली उन्हें इस्तेमाल करने वाले पेजों के हिसाब से ग्रुप होती हैं |
| मैसेज फ़ॉर्मैट            | अपना `{{var}}` सिंटैक्स, प्लगइन से ICU           | ICU MessageFormat, रनटाइम पर पार्स       | टाइप्ड कंटेंट फ़ंक्शन (`insert`, `enu`, `cond`…), ICU वैकल्पिक                                     |
| रनटाइम लागत (gzip)   | 18.3 KB                                     | 38.0 KB                                 | 4.8 KB                                                                                    |
| रेंडर पर काम           | एक कुंजी पढ़ता है                               | JSX को वॉक, सीरियलाइज़ और हैश करता है      | एक कुंजी पढ़ता है                                                                             |
| स्वचालित अनुवाद        | कोई बिल्ट-इन नहीं: कोई भी टूल या TMS इस्तेमाल करें | GT की सेवा                               | आपकी अपनी AI प्रोवाइडर कुंजी के साथ CLI। लोकल या CI में चलाएँ                                    |
| परिपक्वता             | 2012 से                                      | नया, एक अनुवाद वेंडर द्वारा समर्थित          | 2024 से                                                                                    |
| कमिट (30 नवंबर, 2026) | 2,804 + 2,085 (दो रेपो)                      | 4,053 (`generaltranslation/gt` मोनोरेपो) | 8,040 (`aymericzip/intlayer` मोनोरेपो)                                                     |

T3 Code ने GT को नापा था। एक बार, एक सेटिंग्स पेज पर, 3.6 kB के कैटलॉग के साथ। जब पूरा ऐप अनूदित हो गया, तब किसी ने दोबारा नहीं नापा। वह दूसरी माप ही "measure twice" वाला हिस्सा है।

## अब कोड कौन लिख रहा है?

T3 Code की अपनी गाइड कहती है कि अब ज़्यादातर योगदान T3 Code से ही आते हैं:

> "Of note: Most T3 Code contributions will come from T3 Code itself, often controlled remotely."
>
> T3 Code का `AGENTS.md`, "A note from Theo"

यानी कोडिंग एजेंट्स। क्या टीम अपने कोड के साथ अब भी उतनी ही सावधान है जितनी पहले थी, या AI-जनरेटेड कोड और VC का पैसा सॉफ़्टवेयर को बदतर बना रहे हैं?

2026 में, क्या आप चाहेंगे कि कोई VC-समर्थित कंपनी आपके अनुवादों की प्रभारी हो?

## वही ऐप, Intlayer पर (पहले नतीजे)

तो मैंने T3 Code के वेब ऐप को उसी कमिट के ऊपर Intlayer पर माइग्रेट किया: [`030974a`](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)।

Intlayer 9.9.4 से, अंग्रेज़ी में मापा गया (बाकी लोकेल अभी भरे नहीं गए हैं)। संक्षेप में:

<AccordionGroup>
<Accordion header="रनटाइम का आकार">

Intlayer के साथ रनटाइम 6 गुना हल्का है।

</Accordion>
<Accordion header="पहले फ़्रेम से पहले i18n">

पहले फ़्रेम से पहले, एक अंग्रेज़ी यूज़र Intlayer के साथ 44 KB i18n डाउनलोड करता है, GT के साथ 78 KB। एक फ़्रेंच यूज़र: फिर भी 44 KB, जबकि GT के साथ 409 KB।

</Accordion>
<Accordion header="पेज का वज़न और रेंडर समय">

हर पेज कम JavaScript डाउनलोड करता है (2.2 MB के मुकाबले 2.0 से 2.1 MB)। लेकिन अंग्रेज़ी में GT अब भी पहले रेंडर करता है: होम स्क्रीन GT के साथ 578 ms में तैयार होती है, Intlayer के साथ 948 ms में, और सेटिंग्स पेज 4 से 17% पहले। मेरा अनुमान: Intlayer की स्टार्टअप डिक्शनरी 19 अलग फ़ाइलें हैं, जबकि GT की अंग्रेज़ी कंपोनेंट्स के अंदर ही है।

</Accordion>
<Accordion header="बिल्ड समय">

Intlayer के कंपाइलर के साथ बिल्ड 33 सेकंड लेता है, GT के साथ 19 सेकंड। यही अतिरिक्त कदम है: हर बिल्ड पर, कंपाइलर हर कंपोनेंट को पार्स करता है, उसका टेक्स्ट निकालता है और `useIntlayer()` कॉल मेमोरी में इंजेक्ट करता है। (`compiler.saveComponents` विकल्प इसके बजाय यह ट्रांसफ़ॉर्मेशन सोर्स फ़ाइलों में वापस लिख देता है। इसे एक बार चलाएँ, या जब नया टेक्स्ट आए तब कभी-कभी: कंपोनेंट्स हमेशा के लिए ट्रांसफ़ॉर्म हो जाते हैं, और अतिरिक्त कदम ख़त्म हो जाता है।)

</Accordion>
</AccordionGroup>

<Columns>
  <Column className="flex flex-col justify-between">

[![पहले पेंट से पहले i18n बाइट्स, वेब ऐप (gzip): General Translation बनाम Intlayer, अंग्रेज़ी और फ़्रेंच यूज़र](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_first_paint_by_language.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_पहले पेंट से पहले i18n बाइट्स, वेब ऐप (gzip)_

  </Column>
  <Column className="flex flex-col justify-between">

[![Intlayer पर T3 Code वेब बिल्ड का ट्रीमैप, जिसमें स्टार्टअप पर लोड होने वाले डिक्शनरी चंक घेरे गए हैं](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/t3code_web_intlayer_treemap.webp?raw=true)](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)

_Intlayer: स्टार्टअप पर लोड होने वाले डिक्शनरी चंक_

  </Column>
</Columns>

> **नोट:** Intlayer के फ़्रेंच आँकड़े अंग्रेज़ी माप का दोबारा इस्तेमाल करते हैं। Intlayer में अंग्रेज़ी दूसरों की तरह एक डिक्शनरी है, जिसके ऊपर कोई अनुवाद परत नहीं है, इसलिए एक फ़्रेंच यूज़र फ़्रेंच डिक्शनरी ठीक उसी तरह लोड करता है जैसे एक अंग्रेज़ी यूज़र अंग्रेज़ी वाली।

## निष्कर्ष

Intlayer भी परफ़ेक्ट नहीं है। इस समस्या पर सालों इंजीनियरिंग करने के बाद मुझे यकीन है कि दिसं. 2026 में वेब पर i18n करने का कोई परफ़ेक्ट तरीका नहीं है। कीमत कहीं न कहीं चुकानी ही पड़ती है: runtime पर अतिरिक्त requests और काम में, या सब कुछ post-process करने के लिए अतिरिक्त build time में। Intlayer ज़्यादातर build मशीन पर कीमत चुकाता है।

लेकिन GT उन सबसे खराब implementations में से एक है जो मैंने देखे हैं। यह मुझे [Lingo.dev](https://github.com/lingodotdev/lingo.dev) की याद दिलाता है, एक और translation vendor जो AI से बने SDK को एंट्री पॉइंट बनाता है। Lingo.dev अभी भी fixes जारी करता है, लेकिन लगता है कि यह धीरे-धीरे सिमट रहा है: इसका `lingo.dev` package अब हर run पर चेतावनी देता है कि इसे बदला जा रहा है, और इसका support 2026 के अंत में खत्म हो जाएगा।

निष्पक्ष रहें तो GT अभी नया है। नए पैसे और AI जो बदल रहा है, उसके साथ SDK बेहतर हो सकता है। बिज़नेस के लिहाज़ से $27M प्रभावशाली है, localization tooling के सबसे बड़े राउंड्स में से एक:

![Localization tooling में फ़ंडिंग राउंड्स: Smartling $160M, Lokalise $50M, Weglot €45M, Smartcat $43M, General Translation $27M, Lingo.dev $4.2M](https://github.com/aymericzip/intlayer/blob/main/docs/assets/t3_code/localization_funding_rounds.webp?raw=true)

मुझे लगता है GT ने पैसे को SDK से आगे रखा। और आज translation बेचना एक अजीब बिज़नेस मॉडल है, जब कोई भी AI मॉडल आपकी strings का अनुवाद कर सकता है (फिर से, Intlayer की CLI आपकी अपनी AI provider key पर चलती है)।

हाँ, इस पोस्ट का एक हिस्सा एक निराश competitor की आवाज़ है जो चुनौती को गलत समझने वाली library की आलोचना कर रहा है।

दूसरा हिस्सा Theo पर है, और उसे लिखना ज़्यादा मुश्किल है। वे सालों तक मेरे लिए एक आदर्श रहे। आज हमें अलग-अलग चीज़ों की परवाह है: वे पहले से ज़्यादा वीडियो निकाल रहे हैं, ज़्यादा views और कमाई के पीछे भाग रहे हैं, और जो वे ship करते हैं उसकी quality पर कम ध्यान दे रहे हैं। T3 Code का i18n सबसे साफ़ उदाहरण है जो मुझे मिला।

**डिस्क्लेमर:** मैंने अनुवाद मैनेज करने के लिए GT का वेब ऐप कभी इस्तेमाल नहीं किया। बाहर से देखने पर यह अच्छा बना हुआ लगता है।

## स्रोत

- T3 Code PR: [#31313](https://github.com/pingdotgg/t3code/pull/31313) (वेब i18n), [#33169](https://github.com/pingdotgg/t3code/pull/33169) (मोबाइल i18n), [#42582](https://github.com/pingdotgg/t3code/commit/9b671699d438ef0cf1d712580228c497baa4dd5f) (GT पैच)
- T3 Code डॉक्स: [`AGENTS.md`](https://github.com/pingdotgg/t3code/blob/09f27413eb7832f01aba8dfac8cbbf9ae611cfa1/AGENTS.md), `docs/internals/14_i18n.md`, `docs/user/telemetry.md`
- टेलीमेट्री: [Sulat सारांश](https://news.sulat.com/2026/11/25/t3-code-telemetry/)
- [General Translation SDK सोर्स](https://github.com/generaltranslation/gt)
- GT पर Theo का थ्रेड और जवाब, 5–7 जनवरी 2026 (X)
- स्पॉन्सर्ड वीडियो: ["Never mind (OpenAI won again)"](https://youtu.be/RYWrK2hsIB8?si=yAXU1jjkDuHzuWuh&t=100), Theo - t3.gg, 2026-02-06
- GT फ़ंडिंग: GT ब्लॉग, "Raising $27m to localize the world's best companies" (2026-11-10), [Slator](https://slator.com/general-translation-raises-27-million/)
- npm डाउनलोड: [api.npmjs.org](https://api.npmjs.org/downloads/range/2025-11-27:2026-11-26/gt-react), [npm पर gt-react](https://www.npmjs.com/package/gt-react)
- Lingo.dev: [lingodotdev/lingo.dev#2272](https://github.com/lingodotdev/lingo.dev/pull/2272) में replacement notice
- [i18n लाइब्रेरी बेंचमार्क](https://github.com/intlayer-org/benchmark-i18n)
- [T3 Code पर Intlayer माप](https://github.com/aymericzip/t3code/commit/030974a108d0d3f4ee3e6c7d146c73d876935aa3)
