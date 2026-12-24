---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **सबसे हल्के पेज**: `next-intlayer` और `next-translate` बिना i18n वाले ऐप में 1 से 2 KB जोड़ते हैं।
- **सबसे ट्रेंडी**: `next-intl`। यह भारी है (`next-intlayer` के आकार का ~2.6 गुना) और बड़े ऐप में इसे ऑप्टिमाइज़ करना जटिल है।
- **लोकप्रिय, ढेर सारे प्लगइन्स के साथ**: `next-i18next`। यह लाइब्रेरी भी भारी है (`next-intlayer` का ~4.1 गुना)।
- **इनसे बचें**: गंभीर परफॉरमेंस समस्याओं, वेंडर लॉक-इन और बिल्ड तोड़ने वाले बग्स के कारण `gt-next` और `lingo.dev`।

![Next.js के 13 i18n सेटअप में प्रति पेज डाउनलोड होने वाला JavaScript, static और scoped dynamic: next-intlayer के साथ 145.2 KB से tolgee के साथ 281.4 KB तक, जबकि बिना i18n के 144.3 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## विषय सूची

<Toc/>

## इंटरैक्टिव बेंचमार्क

<I18nBenchmark framework="nextjs" vertical/>

आँकड़े 5 दिसंबर 2026 की रिपोर्ट से हैं: [पूरा डेटा](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [सोर्स कोड](https://github.com/intlayer-org/benchmark-i18n)।

## i18n पेज को भारी क्यों बनाता है

एक पेज को सिर्फ़ अपना टेक्स्ट चाहिए, विज़िटर की भाषा में। लेकिन दो और तरह के टेक्स्ट अक्सर उसके बंडल में लीक हो जाते हैं:

- **दूसरी भाषाएँ**: `/en/about` खोलने पर `/fr/about` का कंटेंट।
- **दूसरे पेज**: `/en/about` खोलने पर `/en/contact` का कंटेंट।

सबसे ख़राब स्थिति में पेज लगभग 2 गुना बड़ा हो जाता है। कितना लीक होगा, यह लोडिंग रणनीति पर निर्भर करता है:

| रणनीति             | डाउनलोड होने वाला कंटेंट   | ट्रेड-ऑफ़                                           |
| :----------------- | :--------------------- | :----------------------------------------------- |
| **Static**         | हर पेज, हर भाषा         | सरल, कोई अतिरिक्त रिक्वेस्ट नहीं, सबसे बड़ा बंडल         |
| **Dynamic**        | हर पेज, वर्तमान भाषा     | एक अतिरिक्त रिक्वेस्ट, कई भाषाओं के लिए अच्छा           |
| **Scoped static**  | वर्तमान पेज, हर भाषा     | कंटेंट नेमस्पेस के अनुसार बँटा हुआ, कोई अतिरिक्त रिक्वेस्ट नहीं |
| **Scoped dynamic** | वर्तमान पेज, वर्तमान भाषा | सबसे छोटा डाउनलोड, एक अतिरिक्त रिक्वेस्ट              |

![10 भाषाओं में 10 पेजों के लिए सैद्धांतिक कंटेंट लीकेज: कंटेंट scoped और डायनेमिक होने पर 30 KB, दोनों में से केवल एक होने पर 300 KB, दोनों न होने पर 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### भाषा के अनुसार बाँटें

`[locale]/page.tsx` और `generateStaticParams` के साथ भी, Next.js बिल्ड के समय `locale` को कॉन्स्टेंट नहीं मानता। इसलिए Webpack और Turbopack हर पेज में सारी भाषाएँ डाल सकते हैं। डायनेमिक इम्पोर्ट इससे बचाता है:

```ts
const messages = await import(`./locales/${locale}.json`);
```

तब Next.js हर भाषा के लिए एक JS फ़ाइल बनाता है, और ब्राउज़र उसे एक अतिरिक्त HTTP रिक्वेस्ट से लाता है। `Tolgee` (`/public` की JSON फ़ाइलों पर `fetch()`) और `next-translate` (`getStaticProps`) में भी एक अतिरिक्त रिक्वेस्ट लगती है।

### पेज के अनुसार बाँटें

`t('my-object.my-key')` के साथ, लाइब्रेरी को key ढूँढने के लिए आमतौर पर पूरा JSON चाहिए, इसलिए अप्रयुक्त कंटेंट भी साथ चला जाता है। लाइब्रेरीज़ इसे तीन तरीकों से हल करती हैं:

| तरीका                                                           | लाइब्रेरीज़                                                                      |
| :-------------------------------------------------------------- | :---------------------------------------------------------------------------- |
| आप घोषित करते हैं कि हर पेज कौन से नेमस्पेस लोड करेगा                    | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| बिल्ड से पहले हर key एक फ़ंक्शन बन जाती है, ताकि बंडलर अप्रयुक्त को हटा सके | `Paraglide`                                                                   |
| बिल्ड `useIntlayer('my-key')` को उसके कंटेंट से बदल देता है             | `Intlayer`                                                                    |

## लाइब्रेरी समीक्षाएँ

ये हर लाइब्रेरी को शीर्षक में दिए गए वर्ज़न में इंटीग्रेट करने के बाद की मेरी राय हैं। आकार नवीनतम रिपोर्ट से लिए गए हैं।

### जिन समाधानों से बचना चाहिए

दोनों वेंडर लॉक-इन के साथ आपके कोडबेस को भी प्रदूषित करते हैं। कई घंटे लगाने के बाद भी मैं इन्हें Next.js या TanStack Start पर कभी चला नहीं पाया।

#### gt-next (11.1.24)

- यह 144 KB के पेज में लगभग 55 KB जोड़ता है।
- पहले ही बिल्ड पर `Quota Exceeded, please upgrade your plan`।
- अनुवाद रेंडर नहीं होते: `Error: <T> used on the client-side outside of <GTProvider>`, जो लाइब्रेरी का बग लगता है।
- ऐप `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` पर टूट गया। [मेरी रिपोर्ट](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) के 24 घंटे के भीतर मेंटेनर ने इसे ठीक कर दिया।
- यह Next.js पेजों की स्टैटिक रेंडरिंग को ब्लॉक करता है।

#### @lingo.dev/compiler (0.4.12)

- AI कोटा पार होने पर बिल्ड रुक जाता है, इसलिए बिना भुगतान किए आप प्रोडक्शन में नहीं जा सकते।
- कंपाइलर ने लगभग 40% कंटेंट छोड़ दिया। मुझे हर `.map` को फ़्लैट कंपोनेंट ब्लॉक्स में फिर से लिखना पड़ा।
- CLI में बग्स हैं और यह बिना किसी कारण कॉन्फ़िगरेशन फ़ाइल को रीसेट कर देता था।
- कंटेंट जोड़ने पर बिल्ड के समय जेनरेट की गई JSON फ़ाइलें मिट जाती थीं: कुछ नई keys 300 से अधिक मौजूदा keys मिटा सकती थीं।

### प्रयोगात्मक समाधान

#### wuchale (0.26.6)

विचार दिलचस्प है लेकिन अभी व्यवहारिक नहीं है। मुझे रिएक्टिविटी की समस्याएँ मिलीं और provider को ज़बरदस्ती रीरेंडर करना पड़ा। डॉक्यूमेंटेशन काफ़ी अस्पष्ट है, जिससे शुरुआत करना कठिन हो जाता है।

#### @inlang/paraglide-js (2.15.1)

तरीका इनोवेटिव और सोच-समझकर बनाया गया है, लेकिन विज्ञापित tree-shaking मेरे Next.js और TanStack Start सेटअप में काम नहीं किया। इसका वर्कफ़्लो भी दूसरे विकल्पों से ज़्यादा जटिल है, और टूल Next.js की तुलना में Vite पर ज़्यादा केंद्रित लगता है।

- हर भाषा बंडल में रहती है और उसे lazy-load करने का कोई तरीका नहीं है, इसलिए हर नई भाषा के साथ पेज बड़े होते जाते हैं।
- वर्तमान locale के लिए कोई store (जैसे React context) नहीं है। हर नोड उसे cookie या localStorage से पढ़ता है, और यह अनावश्यक काम कंपोनेंट की रिएक्टिविटी को नुकसान पहुँचाता है।
- मुझे हर push से पहले JS फ़ाइलें फिर से जेनरेट करना पसंद नहीं: इससे मर्ज कॉन्फ्लिक्ट का जोखिम हमेशा बना रहता है।

इसकी लाइब्रेरी का आकार लगभग शून्य है क्योंकि कोड आपके कोडबेस में जेनरेट होता है, सिर्फ़ इस्तेमाल होने वाले लॉजिक के साथ। Intlayer बिल्ड के समय इंजेक्ट किए गए एनवायरनमेंट वेरिएबल्स से मिलता-जुलता नतीजा पाता है। आख़िर में दोनों `next-intl` और `next-i18next` से 2.6 से 9 गुना हल्के हैं। देखें [क्या Intlayer, Paraglide से हल्का है?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/is_intlayer_lighter_than_paraglide.md)

### स्वीकार्य समाधान

#### @tolgee/react (7.2.0)

यह ऊपर की कई समस्याएँ हल करता है, लेकिन मुझे इसे अपनाना मिलते-जुलते टूल्स से कठिन लगा। इसमें type safety नहीं है: गायब keys पकड़ने के लिए मुझे इसके फ़ंक्शन्स को wrap करना पड़ा। लाइब्रेरी अपेक्षाकृत भारी है (14.3 KB, `next-intlayer` का ~2.8 गुना)।

#### next-intl (4.14.2)

सबसे ट्रेंडी विकल्प और वह जिसे AI एजेंट सबसे अधिक पुश करते हैं, मेरी राय में गलत तरीके से। शुरुआत करना आसान है, लेकिन लीकेज सीमित करना जटिल है: डायनेमिक लोडिंग, नेमस्पेस और TypeScript टाइप्स को जोड़ना डेवलपमेंट को बहुत धीमा कर देता है। `NextIntlClientProvider` और `useTranslations` का वज़न 13.2 KB है (`next-intlayer` का ~2.6 गुना)।

यह पहले स्टैटिक रेंडरिंग को ब्लॉक करता था। `setRequestLocale()` हेल्पर `en.json` जैसी केंद्रीकृत फ़ाइलों के लिए इसे ठीक करता लगता है, लेकिन कंटेंट को `en/shared.json` जैसे नेमस्पेस में बाँटने पर स्टैटिक रेंडरिंग अब भी टूट जाती है।

#### next-i18next (16.3.0)

शायद सबसे लोकप्रिय विकल्प, क्योंकि यह शुरुआती समाधानों में से था, और इसके कई कम्युनिटी प्लगइन्स हैं। इसकी मुख्य कमियाँ `next-intl` जैसी ही हैं, और `useTranslation` के साथ `I18nProvider` का वज़न 21.3 KB है (`next-intlayer` का ~4.1 गुना)। यह अपना मैसेज फ़ॉर्मेट इस्तेमाल करता है, जबकि `next-intl` ICU MessageFormat इस्तेमाल करता है।

#### next-international (1.3.1)

यह `next-intl` या `next-i18next` से ज़्यादा अलग नहीं है। एक नेमस्पेस के अनुवादों के लिए इसके `scopedT()` फ़ंक्शन का बंडल साइज़ पर लगभग कोई असर नहीं है।

#### @lingui/core (6.6.0)

इसकी अक्सर तारीफ़ होती है। मुझे `lingui extract` / `lingui compile` वर्कफ़्लो विकल्पों से ज़्यादा जटिल लगा, बिना किसी स्पष्ट फ़ायदे के। इसके असंगत सिंटैक्स (`t()`, `t''`, `i18n.t()`, `<Trans>`) AI को भी भ्रमित करते हैं।

### सिफारिशें

#### next-translate (3.2.0)

अगर आपको `t()` शैली का API पसंद है तो यह मेरी मुख्य सिफारिश है, और सबसे हल्की लाइब्रेरीज़ में से एक है (3.2 KB)। `next-translate-plugin` नेमस्पेस को `getStaticProps` के ज़रिए लोड करता है। उन्हें config में हर पेज के लिए घोषित करना `next-intl` या `next-i18next` की तुलना में मेंटेन करना आसान है।

वर्ज़न `3.1.2` में स्टैटिक रेंडरिंग काम नहीं करती थी: Next.js डायनेमिक रेंडरिंग पर वापस चला जाता था।

#### next-intlayer (9.5.10)

यह मेरा अपना समाधान है, इसलिए मैं इसकी समीक्षा नहीं करूँगा।

### t() पर व्यक्तिगत टिप्पणी

ज़्यादातर i18n लाइब्रेरीज़ `const t = useTranslation('xx')` और `<>{t('xx.xx')}</>` पर सहमत हैं। React में किसी फ़ंक्शन को `ReactNode` के रूप में इंजेक्ट करना, मेरी राय में, एक anti-pattern है। यह टाली जा सकने वाली जटिलता और थोड़ा JavaScript एक्ज़ीक्यूशन जोड़ता है, भले ही वह मुश्किल से महसूस हो।

## लोकप्रियता और गतिविधि

### GitHub स्टार्स

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### कमिट्स

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer एक monorepo है: इसकी गिनती में हर फ्रेमवर्क के पैकेज, CLI और डॉक्स शामिल हैं।

### npm डाउनलोड

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

डाउनलोड सबसे पुरानी लाइब्रेरीज़ के पक्ष में जाते हैं, जिन्हें सालों पहले चुनने वाला हर प्रोजेक्ट और हर CI रन अब भी इंस्टॉल करता है। AI असिस्टेंट इसे और बढ़ाते हैं: वे डिफ़ॉल्ट रूप से `next-intl` या `i18next` सुझाते हैं क्योंकि ट्रेनिंग में उन्होंने इन्हें सबसे ज़्यादा देखा है। डाउनलोड के बजाय बेंचमार्क पर तुलना करें।

## कार्यप्रणाली

ऐप App Router के साथ Next.js `16.5.0` पर चलता है। हर पेज को असली ब्राउज़र में खोला गया, और आकार gzip में हैं। लाइब्रेरी का आकार, किसी भी अनुवाद से पहले, एक खाली कंपोनेंट में provider और hooks की लागत है।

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

`wuchale` की समीक्षा ऊपर है, लेकिन रिपोर्ट में इसके Next.js आँकड़े नहीं हैं। हाइड्रेशन समय न होने का मतलब है कि लाइब्रेरी ने कोई भरोसेमंद मान नहीं दिया।

## अपने ऐप का परीक्षण करें

मुफ़्त [i18n SEO स्कैनर](https://intlayer.org/i18n-seo-scanner) आपके अपने पेजों में इन समस्याओं की जाँच करता है।

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

और बेंचमार्क: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/svelte.md)। ये लाइब्रेरीज़ कहाँ से आईं, यह जानने के लिए [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) पढ़ें।
