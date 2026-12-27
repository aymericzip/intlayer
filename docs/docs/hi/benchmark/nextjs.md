---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027 में Next.js के लिए सर्वश्रेष्ठ i18n समाधान - बेंचमार्क रिपोर्ट
description: next-intl, next-i18next और Intlayer जैसे Next.js अंतर्राष्ट्रीयकरण (i18n) लाइब्रेरीज़ की तुलना करें। बंडल आकार, लीकेज और रिएक्टिविटी पर विस्तृत परफॉरमेंस रिपोर्ट।
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performance
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "बेंचमार्क परिणाम अपडेट किए गए"
  - version: 9.5.7
    date: 2026-09-23
    changes: "बेंचमार्क परिणाम अपडेट किए गए"
  - version: 9.5.1
    date: 2026-09-11
    changes: "बेंचमार्क परिणाम अपडेट किए गए"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub स्टार तुलना जोड़ें"
  - version: 8.7.5
    date: 2026-01-06
    changes: "बेंचमार्क इनिशियलाइज़ेशन"
---

# Next.js i18n लाइब्रेरीज़ - 2027 बेंचमार्क रिपोर्ट

मैंने एक ही Next.js ऐप (10 पेज, 10 भाषाएँ) हर i18n लाइब्रेरी के साथ बनाया और मापा कि ब्राउज़र क्या डाउनलोड करता है।

## विषय सूची

<Toc/>

## इंटरैक्टिव बेंचमार्क

<I18nBenchmark framework="nextjs" vertical/>

## परिणाम संदर्भ:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [पूर्ण बेंचमार्क डेटा देखें](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 दिसंबर 2026)
- [पूरा बेंचमार्क रिपॉजिटरी देखें](https://github.com/intlayer-org/benchmark-i18n)

## प्रस्तावना

अंतर्राष्ट्रीयकरण लाइब्रेरीज़ का आपके एप्लिकेशन पर गहरा प्रभाव पड़ता है। मुख्य जोखिम यह है कि जब उपयोगकर्ता केवल एक पेज पर जाता है, तो हर पेज और हर भाषा के लिए सामग्री लोड हो जाती है।

उदाहरण के तौर पर, सबसे खराब मामलों में, अंतर्राष्ट्रीयकरण के बाद आपका पेज लगभग 2 गुना बड़ा हो सकता है।

i18n लाइब्रेरीज़ का एक अन्य प्रभाव धीमा विकास है। कंपोनेंट्स को विभिन्न भाषाओं में बहुभाषी सामग्री में बदलना समय लेने वाला काम है।

चूंकि यह समस्या कठिन है, इसलिए कई समाधान मौजूद हैं-कुछ DX (डेवलपर अनुभव) पर केंद्रित हैं, अन्य परफॉरमेंस या स्केलेबिलिटी पर, और इसी तरह। Intlayer इन सभी आयामों में अनुकूलन करने का प्रयास करता है।

> ये लाइब्रेरी कहाँ से आईं, यह समझने के लिए JavaScript i18n का इतिहास पढ़ें।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## TL;DR

- **सबसे हल्के पेज**: `next-intlayer` और `next-translate` बिना i18n वाले ऐप में 1 से 2 KB जोड़ते हैं।
- **सबसे ट्रेंडी**: `next-intl`। यह भारी है (`next-intlayer` के आकार का ~2.6 गुना) और बड़े ऐप में इसे ऑप्टिमाइज़ करना जटिल है।
- **लोकप्रिय, ढेर सारे प्लगइन्स के साथ**: `next-i18next`। यह लाइब्रेरी भी भारी है (`next-intlayer` का ~4.1 गुना)।
- **इनसे बचें**: गंभीर परफॉरमेंस समस्याओं, वेंडर लॉक-इन और बिल्ड तोड़ने वाले बग्स के कारण `gt-next` और `lingo.dev`।

![Next.js के 13 i18n सेटअप में प्रति पेज डाउनलोड होने वाला JavaScript, static और scoped dynamic: next-intlayer के साथ 145.2 KB से tolgee के साथ 281.4 KB तक, जबकि बिना i18n के 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## अपने ऐप का परीक्षण करें

मुफ़्त [i18n SEO स्कैनर](https://intlayer.org/i18n-seo-scanner) आपके अपने पेजों में इन समस्याओं की जाँच करता है।

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## समस्या

मल्टीलिंगुअल ऐप के बंडल पर प्रभाव को सीमित करने के दो मुख्य तरीके हैं:

- अपने JSON (या सामग्री) को फ़ाइलों / वेरिएबल्स / नेमस्पेस में विभाजित करें ताकि बंडलर किसी दिए गए पेज के लिए अप्रयुक्त सामग्री को ट्री-शेक (tree-shake) कर सके।
- अपने पेज की सामग्री को केवल उपयोगकर्ता की भाषा में डायनेमिक रूप से लोड करें।

इन दृष्टिकोणों की तकनीकी सीमाएं:

**डायनेमिक लोडिंग**

`[locale]/page.tsx` और `generateStaticParams` के साथ भी, Next.js बिल्ड के समय `locale` को कॉन्स्टेंट नहीं मानता। इसलिए Webpack और Turbopack हर पेज में सारी भाषाएँ डाल सकते हैं। इसे सीमित करने का मुख्य तरीका dynamic import है (जैसे `import(`./locales/${locale}.json`)`)।

तब Next.js हर भाषा के लिए एक JS फ़ाइल बनाता है, और ब्राउज़र उसे एक अतिरिक्त HTTP रिक्वेस्ट से लाता है।

> `Tolgee` (`/public` की JSON फ़ाइलों पर `fetch()`) और `next-translate` (`getStaticProps`) में भी एक अतिरिक्त रिक्वेस्ट लगती है।

**कंटेंट स्प्लिटिंग (सामग्री विभाजन)**

`t('my-object.my-key')` के साथ, लाइब्रेरी को key ढूँढने के लिए आमतौर पर पूरा JSON चाहिए, इसलिए अप्रयुक्त कंटेंट भी साथ चला जाता है।

इसे कम करने के लिए, कुछ लाइब्रेरीज़ आपसे प्रति पेज नेमस्पेस घोषित करने के लिए कहती हैं जिन्हें लोड करना है-उदा. `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` ।

इसके विपरीत, `Paraglide` बिल्ड से पहले JSON को `const en_my_var = () => 'my value'` जैसे फ्लैट सिम्बल्स में बदलने के लिए एक अतिरिक्त चरण जोड़ता है। सिद्धांत रूप में यह पेज पर अप्रयुक्त सामग्री के ट्री-शेकिंग को सक्षम बनाता है। जैसा कि हम देखेंगे, इस पद्धति के अभी भी अपने ट्रेड-ऑफ़ हैं।

अंत में, `Intlayer` एक बिल्ड-टाइम ऑप्टिमाइज़ेशन लागू करता है ताकि `useIntlayer('my-key')` को सीधे संबंधित सामग्री से बदल दिया जाए।

## कार्यप्रणाली

इस बेंचमार्क के लिए, हमने निम्नलिखित लाइब्रेरीज़ की तुलना की है:

- `Base App` (कोई i18n लाइब्रेरी नहीं)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

ये वे वर्ज़न हैं जिनकी मैंने समीक्षा की। दिसंबर की रिपोर्ट ने इनसे नए वर्ज़न मापे।

ऐप App Router के साथ Next.js `16.5.0` पर चलता है।

मैंने **10 पेजों** और **10 भाषाओं** के साथ एक बहुभाषी ऐप बनाया।

मैंने **चार लोडिंग रणनीतियों** की तुलना की:

| रणनीति            | कोई नेमस्पेस नहीं (ग्लोबल)                  | नेमस्पेस के साथ (स्कॉप्ड)                                           |
| :---------------- | :------------------------------------- | :------------------------------------------------------------ |
| **स्टेटिक लोडिंग**   | **Static**: स्टार्टअप पर सब कुछ मेमोरी में।  | **Scoped static**: नेमस्पेस द्वारा विभाजित; स्टार्टअप पर सब कुछ लोड। |
| **डायनेमिक लोडिंग** | **Dynamic**: प्रति लोकेल ऑन-डिमांड लोडिंग। | **Scoped dynamic**: नेमस्पेस और लोकेल के अनुसार दानेदार लोडिंग।       |

![10 भाषाओं में 10 पेजों के लिए सैद्धांतिक कंटेंट लीकेज: कंटेंट scoped और डायनेमिक होने पर 30 KB, दोनों में से केवल एक होने पर 300 KB, दोनों न होने पर 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## रणनीतियों का सारांश

- **Static**: सरल; शुरुआती लोड के बाद कोई नेटवर्क लेटेंसी नहीं। नुकसान: बंडल का बड़ा आकार।
- **Dynamic**: शुरुआती वज़न कम करता है (लेज़ी-लोडिंग)। जब आपके पास कई लोकेल्स हों तो आदर्श है।
- **Scoped static**: अतिरिक्त जटिल नेटवर्क अनुरोधों के बिना कोड को व्यवस्थित (लॉजिकल सेपरेशन) रखता है।
- **Scoped dynamic**: कोड स्प्लिटिंग और परफॉरमेंस के लिए सबसे अच्छा दृष्टिकोण। वर्तमान व्यू और सक्रिय लोकेल की आवश्यकता वाली चीज़ों को लोड करके मेमोरी को कम करता है।

### मैंने क्या मापा:

हर पेज को असली ब्राउज़र में खोला गया, और आकार gzip में हैं।

- **अंतर्राष्ट्रीयकरण लाइब्रेरी आकार**: बंडलिंग, ट्री-शेकिंग और मिनीफिकेशन के बाद, i18n लाइब्रेरी का आकार एक खाली कंपोनेंट में प्रोवाइडर्स (उदा. `NextIntlClientProvider`) + हुक्स (उदा. `useTranslations`) कोड का आकार है। इसमें अनुवाद फ़ाइलों की लोडिंग शामिल नहीं है।
- **प्रति पेज जावास्क्रिप्ट**: प्रत्येक बेंचमार्क रूट के लिए, ब्राउज़र उस विजिट के लिए कितना स्क्रिप्ट खींचता है, जिसे सुइट के पेजों (और लोकेल्स के पार जहाँ रिपोर्ट उन्हें रोल करती है) के औसत के रूप में मापा गया है।
- **अन्य लोकेल्स से लीकेज**: यह उसी पेज की सामग्री है लेकिन किसी अन्य भाषा में जो ऑडिट किए गए पेज में गलती से लोड हो जाती है। यह सामग्री अनावश्यक है और इससे बचा जाना चाहिए (उदा. `/en/about` पेज बंडल में `/fr/about` पेज की सामग्री)।
- **अन्य रूट्स से लीकेज**: ऐप में **अन्य स्क्रीन्स** के लिए वही विचार: क्या उनकी कॉपी तब भी साथ आ रही है जब आपने केवल एक पेज खोला है (उदा. `/en/contact` पेज बंडल में `/en/about` पेज की सामग्री)। उच्च स्कोर खराब स्प्लिटिंग या अत्यधिक व्यापक बंडल्स का संकेत देता है।
- **औसत कंपोनेंट बंडल आकार**: सामान्य यूआई (UI) पीस को एक विशाल ऐप नंबर के अंदर छिपाने के बजाय **एक-एक करके** मापा जाता है। यह दिखाता है कि क्या अंतर्राष्ट्रीयकरण चुपचाप रोज़मर्रा के कंपोनेंट्स को फुला देता है। उदाहरण के तौर पर, यदि आपका कंपोनेंट री-रेंडर होता है, तो वह मेमोरी से उस पूरे डेटा को लोड करेगा।
- **भाषा स्विच रिस्पॉन्सिवनेस**: मैंने ऐप के अपने कंट्रोल का उपयोग करके भाषा बदल दी और समय मापा कि जब तक पेज स्पष्ट रूप से स्विच नहीं हो गया-जो एक विजिटर नोटिस करेगा, न कि एक लैब माइक्रो-स्टेप।
- **भाषा परिवर्तन के बाद रेंडरिंग कार्य**: एक संकीर्ण अनुवर्ती: स्विच चालू होने के बाद नई भाषा के लिए इंटरफ़ेस को दोबारा पेंट करने में कितना प्रयास लगा। उपयोगी तब होता है जब "महसूस किया गया" समय और फ़्रेमवर्क लागत भिन्न होती है।
- **प्रारंभिक पेज लोड समय**: नेविगेशन से लेकर ब्राउज़र द्वारा परीक्षण किए गए परिदृश्यों के लिए पेज को पूरी तरह से लोड माने जाने तक का समय।
- **हाइड्रेशन समय**: जब ऐप इसे उजागर करता है, तो क्लाइयंट सर्वर HTML को किसी ऐसी चीज़ में बदलने में कितना समय बिताता है जिस पर आप वास्तव में क्लिक कर सकें। तालिकाओं में एक डैश (-) का अर्थ है कि उस कार्यान्वयन ने इस बेंचमार्क में एक विश्वसनीय हाइड्रेशन आंकड़ा प्रदान नहीं किया।

## GitHub सितारे

GitHub सितारे किसी प्रोजेक्ट की लोकप्रियता, सामुदायिक विश्वास और दीर्घकालिक प्रासंगिकता का एक मजबूत संकेतक हैं। हालांकि यह तकनीकी गुणवत्ता का प्रत्यक्ष माप नहीं है, वे दर्शाते हैं कि कितने डेवलपर्स प्रोजेक्ट को उपयोगी पाते हैं, इसकी प्रगति का पालन करते हैं, और इसे अपनाने की संभावना रखते हैं।

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## कमिट गतिविधि

स्टार लोकप्रियता दिखाते हैं। कमिट दिखाते हैं कि किसी प्रोजेक्ट में कितना काम लगा है। लिखते समय Intlayer में लगभग 8,700 कमिट हैं, जो यहाँ तुलना की गई अधिकांश लाइब्रेरी से ज़्यादा हैं और `next-intl` या `next-i18next` से लगभग 5 गुना।

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer एक मोनोरेपो है, इसलिए इस संख्या में हर फ़्रेमवर्क पैकेज, CLI और डॉक्स शामिल हैं। कमिट को गुणवत्ता नहीं, गतिविधि का संकेत मानें।

## npm डाउनलोड

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

डाउनलोड सबसे पुरानी लाइब्रेरीज़ के पक्ष में जाते हैं, जिन्हें सालों पहले चुनने वाला हर प्रोजेक्ट और हर CI रन अब भी इंस्टॉल करता है।

AI असिस्टेंट इसे और बढ़ाते हैं: वे डिफ़ॉल्ट रूप से `next-intl` या `i18next` सुझाते हैं क्योंकि ट्रेनिंग में उन्होंने इन्हें सबसे ज़्यादा देखा है। डाउनलोड के बजाय बेंचमार्क पर तुलना करें।

## परिणाम विस्तार से

### 1 - बचने के लिए समाधान

`gt-next` या `lingo.dev` जैसे कुछ समाधानों से स्पष्ट रूप से बचना बेहतर है। वे वेंडर लॉक-इन (vendor lock-in) को आपके कोडबेस को प्रदूषित करने के साथ जोड़ते हैं। उन्हें लागू करने की कोशिश में कई घंटे बिताने के बावजूद, मैंने उन्हें कभी ठीक से काम करते हुए नहीं पाया-न तो TanStack Start पर और न ही Next.js पर।

सामना किए गए मुद्दे:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- यह 144 KB के पेज में लगभग 55 KB जोड़ता है।
- जनरल ट्रांसलेशन के साथ पहले ही बिल्ड पर `Quota Exceeded, please upgrade your plan` संदेश।
- अनुवाद रेंडर नहीं होते: `Error: <T> used on the client-side outside of <GTProvider>`, जो लाइब्रेरी का बग लगता है।
- ऐप `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` पर टूट गया। [मेरी रिपोर्ट](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) के 24 घंटे के भीतर मेंटेनर ने इसे ठीक कर दिया।
- यह Next.js पेजों की स्टैटिक रेंडरिंग को ब्लॉक करता है।

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- AI कोटा पार होने पर बिल्ड रुक जाता है, इसलिए बिना भुगतान किए आप प्रोडक्शन में नहीं जा सकते।
- कंपाइलर ने लगभग 40% कंटेंट छोड़ दिया। मुझे हर `.map` को फ़्लैट कंपोनेंट ब्लॉक्स में फिर से लिखना पड़ा।
- CLI में बग्स हैं और यह बिना किसी कारण कॉन्फ़िगरेशन फ़ाइल को रीसेट कर देता था।
- कंटेंट जोड़ने पर बिल्ड के समय जेनरेट की गई JSON फ़ाइलें मिट जाती थीं: कुछ नई keys 300 से अधिक मौजूदा keys मिटा सकती थीं।

</Tab>
</Tabs>

### 2 - प्रयोगात्मक समाधान

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

विचार दिलचस्प है लेकिन अभी व्यवहारिक नहीं है। मुझे रिएक्टिविटी की समस्याएँ मिलीं और provider को ज़बरदस्ती रीरेंडर करना पड़ा। डॉक्यूमेंटेशन काफ़ी अस्पष्ट है, जिससे शुरुआत करना कठिन हो जाता है। रिपोर्ट में इसके लिए Next.js के आंकड़े नहीं हैं।

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

तरीका इनोवेटिव और सोच-समझकर बनाया गया है, लेकिन विज्ञापित tree-shaking मेरे Next.js और TanStack Start सेटअप में काम नहीं किया। इसका वर्कफ़्लो भी दूसरे विकल्पों से ज़्यादा जटिल है, और टूल Next.js की तुलना में Vite पर ज़्यादा केंद्रित लगता है।

मुझे हर push से पहले JS फ़ाइलें फिर से जेनरेट करना पसंद नहीं: इससे मर्ज कॉन्फ्लिक्ट का जोखिम हमेशा बना रहता है।

हर भाषा बंडल में रहती है और उसे lazy-load करने का कोई तरीका नहीं है, इसलिए हर नई भाषा के साथ पेज बड़े होते जाते हैं।

वर्तमान locale के लिए कोई store (जैसे React context) नहीं है। हर नोड उसे cookie या localStorage से पढ़ता है, और यह अनावश्यक काम कंपोनेंट की रिएक्टिविटी को नुकसान पहुँचाता है।

> इसकी लाइब्रेरी का आकार लगभग शून्य है क्योंकि कोड आपके कोडबेस में जेनरेट होता है, सिर्फ़ इस्तेमाल होने वाले लॉजिक के साथ। Intlayer बिल्ड के समय इंजेक्ट किए गए एनवायरनमेंट वेरिएबल्स से मिलता-जुलता नतीजा पाता है। आख़िर में दोनों `next-intl` और `next-i18next` से 2.6 से 9 गुना हल्के हैं।

</Tab>
</Tabs>

### 3 - स्वीकार्य समाधान

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

यह ऊपर की कई समस्याएँ हल करता है, लेकिन मुझे इसे अपनाना मिलते-जुलते टूल्स से कठिन लगा। इसमें type safety नहीं है: गायब keys पकड़ने के लिए मुझे इसके फ़ंक्शन्स को wrap करना पड़ा। लाइब्रेरी अपेक्षाकृत भारी है (14.3 KB, `next-intlayer` का ~2.8 गुना)।

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

सबसे ट्रेंडी विकल्प और वह जिसे AI एजेंट सबसे अधिक पुश करते हैं, मेरी राय में गलत तरीके से। शुरुआत करना आसान है, लेकिन लीकेज सीमित करना जटिल है: डायनेमिक लोडिंग, नेमस्पेस और TypeScript टाइप्स को जोड़ना डेवलपमेंट को बहुत धीमा कर देता है। `NextIntlClientProvider` और `useTranslations` का वज़न 13.2 KB है (`next-intlayer` का ~2.6 गुना)। यह पहले स्टैटिक रेंडरिंग को ब्लॉक करता था। `setRequestLocale()` हेल्पर `en.json` जैसी केंद्रीकृत फ़ाइलों के लिए इसे ठीक करता लगता है, लेकिन कंटेंट को `en/shared.json` जैसे नेमस्पेस में बाँटने पर स्टैटिक रेंडरिंग अब भी टूट जाती है।

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

शायद सबसे लोकप्रिय विकल्प, क्योंकि यह शुरुआती समाधानों में से था, और इसके कई कम्युनिटी प्लगइन्स हैं। इसकी मुख्य कमियाँ `next-intl` जैसी ही हैं, और `useTranslation` के साथ `I18nProvider` का वज़न 21.3 KB है (`next-intlayer` का ~4.1 गुना)।

मैसेज फॉर्मेट्स भी भिन्न हैं: `next-intl` ICU MessageFormat का उपयोग करता है, जबकि `i18next` अपने स्वयं के फॉर्मेट का उपयोग करता है।

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

यह `next-intl` या `next-i18next` से ज़्यादा अलग नहीं है। एक नेमस्पेस के अनुवादों के लिए इसके `scopedT()` फ़ंक्शन का बंडल साइज़ पर लगभग कोई असर नहीं है।

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

इसकी अक्सर तारीफ़ होती है। मुझे `lingui extract` / `lingui compile` वर्कफ़्लो विकल्पों से ज़्यादा जटिल लगा, बिना किसी स्पष्ट फ़ायदे के। इसके असंगत सिंटैक्स (`t()`, `t''`, `i18n.t()`, `<Trans>`) AI को भी भ्रमित करते हैं।

</Tab>
</Tabs>

### 4 - सिफारिशें

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

अगर आपको `t()` शैली का API पसंद है तो यह मेरी मुख्य सिफारिश है, और सबसे हल्की लाइब्रेरीज़ में से एक है (3.2 KB)। `next-translate-plugin` नेमस्पेस को `getStaticProps` के ज़रिए लोड करता है। उन्हें config में हर पेज के लिए घोषित करना `next-intl` या `next-i18next` की तुलना में मेंटेन करना आसान है। वर्ज़न `3.1.2` में स्टैटिक रेंडरिंग काम नहीं करती थी: Next.js डायनेमिक रेंडरिंग पर वापस चला जाता था।

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

यह मेरा अपना समाधान है, इसलिए मैं इसकी समीक्षा नहीं करूँगा।

</Tab>
</Tabs>

### व्यक्तिगत राय

यह राय व्यक्तिगत है और बेंचमार्क परिणामों को प्रभावित नहीं करती है। ज़्यादातर i18n लाइब्रेरीज़ `const t = useTranslation('xx')` और `<>{t('xx.xx')}</>` पर सहमत हैं।

React में किसी फ़ंक्शन को `ReactNode` के रूप में इंजेक्ट करना, मेरी राय में, एक anti-pattern है। यह टाली जा सकने वाली जटिलता और थोड़ा JavaScript एक्ज़ीक्यूशन जोड़ता है, भले ही वह मुश्किल से महसूस हो।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="Next.js App Router के लिए सबसे अच्छी i18n library कौन सी है?">

यह इस पर निर्भर करता है कि आप किस चीज़ के लिए optimize कर रहे हैं। December 2026 की report में `next-intlayer` और `next-translate` सबसे हल्के pages बनाती हैं, बिना i18n वाले उसी app में 1 से 2 KB जोड़कर। `t()`-style API के लिए `next-translate` एक अच्छा विकल्प है। `next-intl` और `next-i18next` लोकप्रिय हैं, लेकिन उनकी libraries `next-intlayer` से लगभग 2.6 और 4.1 गुना भारी हैं। ध्यान दें कि Intlayer का author मैं ही हूँ।

</Question>

<Question title="next-intl और next-i18next में क्या अंतर है?">

दोनों एक `t()` function देती हैं और unused content को सीमित करने के लिए उन namespaces पर निर्भर करती हैं जिन्हें आप हर page के लिए declare करते हैं। मुख्य अंतर message format और वज़न में हैं: `next-intl` ICU MessageFormat का इस्तेमाल करती है, जबकि `next-i18next` i18next format का। इस benchmark में उनके provider और hook का वज़न `next-intl` के लिए 13.2 KB और `next-i18next` के लिए 21.3 KB है।

</Question>

<Question title="मेरा Next.js page हर भाषा के translations क्यों load करता है?">

`[locale]/page.tsx` और `generateStaticParams` के साथ भी Next.js `locale` को build-time constant नहीं मानता, इसलिए Webpack या Turbopack हर भाषा को हर page में bundle कर सकते हैं। current locale के dynamic import से messages load करें, जिसकी कीमत एक अतिरिक्त request है। Intlayer के साथ, `dictionary.importMode` को `'dynamic'` set करें और `@intlayer/swc` install करें। [bundle optimization](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md) देखें।

</Question>

</FAQ>
