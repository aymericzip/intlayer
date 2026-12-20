---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027 में React के लिए सबसे अच्छी i18n लाइब्रेरी: कैसे चुनें"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee और Intlayer की तुलना बंडल साइज़, कंटेंट लीक, टाइप सुरक्षा और RSC के आधार पर, बेंचमार्क डेटा के साथ।"
keywords:
  - react के लिए सबसे अच्छी i18n लाइब्रेरी
  - react i18n
  - react internationalization
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - react i18n लाइब्रेरी तुलना
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# React के लिए सबसे अच्छी i18n लाइब्रेरी: 2027 में कैसे चुनें

React में कोई इन-बिल्ट i18n primitive नहीं आता है। पहले दिन आप जो लाइब्रेरी चुनते हैं, वह तय करती है कि अनुवाद कैसे स्टोर होंगे, वे बंडल तक कैसे पहुंचेंगे, और अगले कुछ वर्षों के लिए आपका कितना काम बढ़ जाएगा। अधिकांश टीमें लोकप्रियता के आधार पर चुनाव करती हैं, और फिर 2,000 कुंजियों पर पहुंचने के बाद उन्हें इसके नुकसानों का पता चलता है।

यह गाइड सादे React (Vite, React Router, TanStack Start) पर केंद्रित है। Next.js की अपनी बाधाएं हैं, जिन्हें [Next.js तुलना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) में शामिल किया गया है। आंकड़े 5 दिसंबर 2026 को चलाए गए [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md) से आते हैं: 10 पेज और 10 लोकेल्स वाला एक ही ऐप, हर लाइब्रेरी के साथ बनाया गया।

- [Next.js तुलना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [TanStack Start बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)

## संक्षिप्त उत्तर

सही लाइब्रेरी आपके प्रोजेक्ट पर निर्भर करती है। ये डिफ़ॉल्ट विकल्प अधिकांश मामलों को कवर करते हैं।

- **आप पहले से `react-i18next` इस्तेमाल करते हैं और वह ठीक काम करता है**: उसे बनाए रखें। इसका इकोसिस्टम सबसे बड़ा है और ऑनलाइन सबसे ज़्यादा जवाब मौजूद हैं। नेमस्पेस, लेज़ी लोडिंग और कुंजी प्रकारों की योजना खुद बनाएं, क्योंकि इनमें से कोई भी डिफ़ॉल्ट रूप से चालू नहीं है।
- **आपके अनुवाद किसी TMS या एजेंसी से ICU में आते हैं**: `react-intl` या `use-intl`। दोनों ICU को नेटिव रूप से पढ़ते हैं।
- **आप प्रति पेज सबसे कम JavaScript चाहते हैं और `extract` / `compile` चरण स्वीकार करते हैं**: Lingui। इसने i18n के बिना वाले ऐप की तुलना में प्रति पेज 4.5 KB जोड़ा, जो पूरे सेट में सबसे कम है।
- **आप नेमस्पेस को हाथ से बांटे बिना टाइप की गई कुंजियाँ और बिना लीक वाला कंटेंट चाहते हैं**: Intlayer। `importMode: "dynamic"` के साथ, यह बिना किसी नेमस्पेस काम के अन्य पेजों से 0% और अन्य लोकेल्स से 0% कंटेंट वाली एकमात्र लाइब्रेरी थी।

## विषय सूची

<TOC/>

## लाइब्रेरीज़ की तुलना करने से पहले उत्तर देने योग्य छह प्रश्न

यह जाने बिना कि कौन सी पंक्तियाँ आपके लिए महत्वपूर्ण हैं, एक फीचर टेबल बेकार है। पहले इन्हें देखें।

1. **ऐप कैसे रेंडर होता है?** केवल SPA, हाइड्रेशन के साथ SSR, या React Server Components। Context-आधारित hooks SPA में हर जगह काम करते हैं। RSC के साथ, एक hook टेक्स्ट रेंडर करने वाले प्रत्येक घटक पर `"use client"` को बाध्य करता है, इसलिए आपको सर्वर-साइड API की भी आवश्यकता होगी।
2. **अनुवाद कौन लिखता है?** डेवलपर्स, TMS का उपयोग करने वाली एक इन-हाउस टीम, ICU फ़ाइलें देने वाली एक एजेंसी, या एक AI पाइपलाइन। यह किसी भी API विवरण से अधिक कैटलॉग प्रारूप को तय करता है।
3. **कितने लोकेल्स और पेज हैं?** दो लोकेल्स और पाँच पेज सब कुछ शिप करना वहन कर सकते हैं। दस लोकेल्स और पचास रूट्स ऐसा नहीं कर सकते, और लोडिंग रणनीति मुख्य लागत बन जाती है।
4. **क्या आपको कुंजियों पर प्रकारों (types) की आवश्यकता है?** `t("checkout.totl")` में एक टाइपो हर कुंजी-आधारित लाइब्रेरी में तब तक संकलित होता है जब तक कि आप स्वयं प्रकारों को वायर न करें। तय करें कि क्या यह स्वीकार्य है।
5. **स्ट्रिंग में क्या शामिल है?** सादा टेक्स्ट, बहुवचन (plurals), या बीच में `<Link>` वाले वाक्य। रिच सामग्री वह जगह है जहाँ अधिकांश API अजीब हो जाते हैं।
6. **प्रोजेक्ट कितने समय तक चलेगा?** तीन महीने के प्रोटोटाइप और पांच साल के उत्पाद को समान मात्रा में बिल्ड टूलिंग की आवश्यकता नहीं होती है।

उत्तर लिख लें। नीचे सब कुछ उनका संदर्भ देता है।

## एक तस्वीर में पूरा परिदृश्य

JavaScript i18n के पंद्रह वर्ष चार वास्तुकला तरंगों में फिट बैठते हैं, और जिन React लाइब्रेरीज़ की आप तुलना करेंगे वे विभिन्न तरंगों से आती हैं।

![History of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="रनटाइम डिक्शनरी (2011 से 2017): i18next, react-intl">

मेमोरी में लोड किए गए JSON कैटलॉग, रनटाइम पर देखा जाने वाला `t("a.b")`, ब्राउज़र में पार्स किया गया ICU या कस्टम सिंटैक्स। सबसे बड़े इकोसिस्टम, सबसे भारी रनटाइम, और प्रकार (types) वैकल्पिक हैं।

</Accordion>
<Accordion header="कंपाइल-टाइम मैक्रोज़ (2018 से 2021): Lingui, typesafe-i18n">

बिल्ड के समय निकाले गए संदेश, कॉम्पैक्ट कैटलॉग में संकलित, टाइप किए गए तर्क। छोटे बंडलों के बदले में एक अतिरिक्त बिल्ड स्टेप (`extract`, `compile`)।

</Accordion>
<Accordion header="सर्वर-फ़र्स्ट (2022 से 2024): use-intl / next-intl">

SSR और Server Components के आसपास डिज़ाइन किया गया। सर्वर पर रेंडर करें, केवल वही हाइड्रेट करें जो क्लाइंट को चाहिए। अभी भी कुंजी-आधारित और केंद्रीकृत।

</Accordion>
<Accordion header="कंपाइलर और कोलोकेटेड सामग्री (2024 से 2026): Paraglide, Intlayer, wuchale">

सामग्री को ट्री-शेकेबल फ़ंक्शनों या प्रति-घटक डिक्शनरी में संकलित किया जाता है। प्रकार उत्पन्न होते हैं, गायब अनुवाद बिल्ड को विफल कर देते हैं, और AI अनुवाद CLI से चलता है।

</Accordion>
</AccordionGroup>

[JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md) विस्तार से बताता है कि प्रत्येक तरंग ने पिछली समस्याओं का कैसे समाधान किया।

- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)

## वह निर्णय जो सबसे अधिक मायने रखता है: सामग्री कहाँ रहती है और कब लोड होती है

प्रत्येक React i18n लाइब्रेरी का आकार समान होता है: एक स्टोर, एक प्रोवाइडर, एक हुक। प्रोवाइडर जो कुछ भी प्राप्त करता है वह क्लाइंट बंडल में या हाइड्रेशन पेलोड में समाप्त होता है। इसलिए दो संरचनात्मक विकल्प हैं:

- **केंद्रीकृत या स्कोप्ड सामग्री।** ऐप के लिए एक `en.json`, या प्रति घटक (या प्रति नेमस्पेस) एक घोषणा।
- **स्थिर या गतिशील आयात।** स्टार्टअप पर सब कुछ बंडल किया गया, या सक्रिय लोकेल और रूट मांग पर प्राप्त किए गए।

नीचे दिया गया ग्राफ 1 से 10 पृष्ठों के एक सैद्धांतिक ऐप के लिए पेलोड का अनुमान लगाता है, जिसका अनुवाद 1 से 10 लोकेल्स में किया गया है, जिसमें प्रति पृष्ठ लगभग 30 KB टेक्स्ट है।

![Theoretical content leakage by architecture](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

स्थिर आयातों के साथ केंद्रीकृत सामग्री दोनों अक्षों के साथ बढ़ती है: 10 पृष्ठ गुणा 10 लोकेल्स का अर्थ है प्रत्येक पृष्ठ पर 300 KB टेक्स्ट। गतिशील आयात लोकेल अक्ष को हटा देते हैं। स्कोपिंग पेज अक्ष को हटा देती है। केवल संयोजन ही स्थिर रहता है।

यह लाइब्रेरी का गुण नहीं है, यह अनुशासन का गुण है। `react-i18next` को नेमस्पेस और लेज़ी बैकएंड के साथ स्कोप किया जा सकता है। `use-intl` को प्रति रूट विभाजित किया जा सकता है। लेकिन कोई भी इसे लागू नहीं करता है, और एक साझा `<Button>` जो `t("common:cta")` तक पहुंचता है, चुपचाप `common` को प्रत्येक रूट की निर्भरता बना देता है। [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md) इसे "अन्य रूट्स से रिसाव" और "अन्य लोकेल्स से रिसाव" के रूप में मापता है, और यहीं से लाइब्रेरीज़ के बीच अधिकांश अंतर आता है।

- [बेंचमार्क](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)

यदि प्रश्न 3 का आपका उत्तर "कई लोकेल्स, कई पेज" था, तो इस खंड को किसी भी API प्राथमिकता से अधिक महत्व दें। [प्रति-घटक बनाम केंद्रीकृत i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md) पोस्ट उसी विकल्प के रखरखाव पक्ष पर गहराई से जाती है।

- [प्रति-घटक बनाम केंद्रीकृत i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)

## उम्मीदवार

<iframe title="i18n के बारे में सब कुछ: वेब अंतर्राष्ट्रीयकरण की पूरी गाइड" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![React i18n library ecosystem](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| लाइब्रेरी                 | सामग्री मॉडल                  | कुंजी प्रकार                    | संदेश प्रारूप                     | लाइब्रेरी का आकार (gzip) |
| :---------------------- | :--------------------------- | :--------------------------- | :---------------------------- | :--------------------- |
| `react-i18next`         | केंद्रीय JSON, नेमस्पेस            | Opt-in (`CustomTypeOptions`) | i18next (प्रत्यय बहुवचन)         | 20.0 KB                |
| `react-intl` (FormatJS) | केंद्रीय JSON, ICU              | Opt-in (निष्कर्षण + यूनियन)     | ICU                           | 15.8 KB                |
| `@tolgee/react`         | केंद्रीय, इन-कॉन्टेक्स्ट संपादन      | नहीं                          | ICU                           | 13.8 KB                |
| `use-intl`              | केंद्रीय JSON, ICU              | Opt-in (declaration merging) | ICU                           | 13.0 KB                |
| `react-intlayer`        | प्रति घटक `.content.ts`       | जनरेटेड, डिफ़ॉल्ट रूप से चालू       | Intlayer (+ एडेप्टर के ज़रिए ICU) | 4.8 KB                 |
| Lingui                  | कोड में स्रोत टेक्स्ट, संकलित कैटलॉग | कंपाइलर से                     | मैक्रोज़ के माध्यम से ICU           | 3.7 KB                 |
| Paraglide               | जनरेटेड संदेश फ़ंक्शंस               | जनरेटेड                        | स्वयं का                        | 1.7 KB                 |

लाइब्रेरी का आकार एक खाली घटक में प्रोवाइडर और हुक का आकार है, बंडलिंग और मिनिफिकेशन के बाद। अकेले यह संख्या बहुत कुछ नहीं बताती: Paraglide का रनटाइम छोटा है क्योंकि कोड आपकी रिपॉजिटरी में जनरेट होता है। उपयोगकर्ता जो डाउनलोड करते हैं वह लाइब्रेरी और पेज का कंटेंट है, जिसे अगली तालिका मापती है।

### एक पेज असल में कितना भेजता है

वही ऐप, प्रति पेज मापा गया। i18n के बिना ऐप का JavaScript 117.3 KB (gzip) है। "अतिरिक्त JS" चार लोडिंग रणनीतियों में से हर लाइब्रेरी का सबसे अच्छा परिणाम है। दोनों लीक कॉलम बिना नेमस्पेस के डायनामिक लोडिंग का उपयोग करते हैं, जिस तरह से अधिकांश ऐप शुरू होते हैं।

| लाइब्रेरी         | प्रति पेज अतिरिक्त JS (सबसे अच्छी रणनीति) | अन्य पेजों का कंटेंट (बिना नेमस्पेस) | अन्य लोकेल्स का कंटेंट (बिना नेमस्पेस) |
| :-------------- | :----------------------------------- | :-------------------------- | :---------------------------- |
| Lingui          | +4.5 KB                              | 0%                          | 9.3%                          |
| Intlayer        | +10.5 KB                             | 0%                          | 0%                            |
| `use-intl`      | +13.2 KB                             | 89.8%                       | 0%                            |
| Paraglide       | +13.6 KB                             | 0%                          | 49.7% (कोई डायनामिक मोड नहीं)  |
| `react-intl`    | +15.6 KB                             | 89.7%                       | 0%                            |
| `@tolgee/react` | +17.8 KB                             | 90.0%                       | 0%                            |
| `react-i18next` | +19.7 KB                             | 89.7%                       | 23.0%                         |

संस्करण: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0। [कच्चे परिणाम](https://github.com/intlayer-org/benchmark-i18n/tree/main) में हर पेज और लोकेल शामिल हैं।

- [कच्चे परिणाम](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` और Tolgee सभी 0% लीक तक पहुंचते हैं, लेकिन तभी जब आप संदेशों को प्रति रूट नेमस्पेस में बांटें और उन्हें लेज़ी लोड करें। Lingui सबसे कम कोड भेजता है। Intlayer दोनों अक्षों पर 0% तक पहुंचता है क्योंकि कंटेंट पहले से प्रति घटक घोषित होता है। Paraglide में प्रति-लोकेल लोडिंग नहीं है, इसलिए 2 लोकेल्स के साथ पेज पर मौजूद अनुवादित टेक्स्ट का आधा हिस्सा कभी दिखाई नहीं देता।

तालिकाएं दो चीजें नहीं दिखातीं। Paraglide आपकी रिपॉजिटरी में कोड जनरेट करता है, जिसका अर्थ है प्रत्येक कमिट से पहले एक पुनर्जनन चरण और जनरेटेड फ़ाइलों पर मर्ज टकराव। और Intlayer को एक बंडलर प्लगइन (`vite-intlayer` या समकक्ष) की आवश्यकता होती है, इसलिए यह नो-बिल्ड सेटअप में नहीं चल सकता।

## कमिट गतिविधि

कमिट्स दिखाते हैं कि हर प्रोजेक्ट में कितना काम हो रहा है। एक मोनोरेपो अपने हर प्रकाशित पैकेज को गिनता है, इसलिए इस संख्या को गुणवत्ता नहीं, बल्कि गतिविधि का संकेत मानें।

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## npm डाउनलोड

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

डाउनलोड सबसे पुराने समाधानों को पुरस्कृत करते हैं, सबसे अच्छे को नहीं। वर्षों पहले जारी हुई लाइब्रेरी आज भी हर उस प्रोजेक्ट में इंस्टॉल होती है जिसने उसे तब चुना था, हर CI रन में और हर उस पैकेज में जो उस पर निर्भर है। यह संख्या नए चुनाव से ज़्यादा जड़ता को मापती है।

AI असिस्टेंट इस प्रभाव को और बढ़ाते हैं। `next-intl`, `i18next` और `vue-i18n` उस कोड में हर जगह हैं जिस पर वे प्रशिक्षित हुए, इसलिए वे विकल्पों की तुलना किए बिना इन्हें डिफ़ॉल्ट रूप से सुझाते हैं। हर सुझाव डाउनलोड बढ़ाता है, जो अगले सुझाव को बढ़ावा देता है। डाउनलोड की संख्या नहीं, बेंचमार्क के आधार पर तुलना करें।

## अपने उत्तरों को एक लाइब्रेरी से मिलाएँ

<AccordionGroup>
<Accordion header="प्रोटोटाइप, छोटी टीम, कम लोकेल्स">

सबसे सरल विकल्प चुनें जो काम करता है और ज़रूरत से ज़्यादा निवेश न करें। प्रति लोकेल एकल JSON के साथ `react-i18next` ठीक है, और एक दशक के Stack Overflow उत्तर आपका समय बचाएंगे। जब तक आपको उनकी आवश्यकता न हो तब तक नेमस्पेस छोड़ दें। यदि प्रोटोटाइप एक उत्पाद बन जाता है, तो स्कोप्ड सामग्री में माइग्रेशन का बजट बनाएं; [react-i18next कम्पैट एडॉप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md) इसे वृद्धिशील बनाता है।

- [react-i18next कम्पैट एडॉप्टर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md)

</Accordion>
<Accordion header="अनुवाद किसी एजेंसी या ICU बोलने वाले TMS से आते हैं">

आपका कैटलॉग प्रारूप आपके लिए तय किया गया है। `react-intl` ICU-नेटिव है और FormatJS निष्कर्षण टूलिंग उस पाइपलाइन के लिए बनाई गई है। `use-intl` भी ICU पढ़ता है। `react-i18next` को ICU प्लगइन और अन्यथा अपनी बहुवचन कुंजियों की आवश्यकता होती है। Intlayer अपने `react-intl` और `next-intl` एडेप्टर के ज़रिए ICU पढ़ता है, जो आपके कैटलॉग को जैसे हैं वैसे ही रखते हैं। इसका अपना `.content.ts` प्रारूप अपने बहुवचन सिंटैक्स का उपयोग करता है, इसलिए ICU पाइपलाइन को एडेप्टर से होकर जाना चाहिए।

</Accordion>
<Accordion header="बड़ा ऐप, कई रूट्स, बंडल बजट मायने रखता है">

डिफ़ॉल्ट रूप से स्कोप्ड सामग्री और डायनामिक लोडिंग को प्राथमिकता दें, परिपाटी द्वारा नहीं। `Lingui` संकलन के माध्यम से वहां पहुंचता है। Paraglide पेज के हिसाब से बांटता है, लेकिन लोकेल के हिसाब से नहीं। Intlayer प्रति-घटक घोषणाओं के माध्यम से वहां पहुंचता है: एक रूट केवल वही डिक्शनरी इम्पोर्ट करता है जिनका उसके घटक उपयोग करते हैं। `react-i18next` या `use-intl` के साथ, पहले दिन नेमस्पेस और लेज़ी-लोडिंग रणनीति की योजना बनाएं और समीक्षा में इसे लागू करें, क्योंकि टूलिंग ऐसा नहीं करेगी।

</Accordion>
<Accordion header="प्रकार सुरक्षा (Type safety) गैर-परक्राम्य है">

प्रत्येक कुंजी-आधारित लाइब्रेरी को टाइप किया जा सकता है, और लगभग कोई भी डिफ़ॉल्ट रूप से टाइप नहीं होती है। यदि आप घोषणा विलय (declaration merging) को बनाए नहीं रखना चाहते हैं जिसे लेज़ी रूप से लोड किए गए नेमस्पेस में काम करना है, तो ऐसी लाइब्रेरी चुनें जहाँ प्रकार सामग्री से जनरेट होते हैं: `Lingui`, `Paraglide`, या Intlayer। [अनुपस्थित अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md) पोस्ट तुलना करती है कि प्रत्येक बिल्ड समय पर क्या पकड़ता है।

- [अनुपस्थित अनुवादों का पता लगाना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)

</Accordion>
<Accordion header="बहुत सारी रिच सामग्री: मार्कडाउन, वाक्यों के अंदर लिंक, प्रति-लोकेल घटक">

रिच नोड्स वे हैं जहाँ स्ट्रिंग लौटाने वाला `t()` विफल हो जाता है। `react-i18next` और `Lingui` में `<Trans>` है, `react-intl` में रिच टेक्स्ट टैग हैं, जो सभी सादे स्ट्रिंग मामले की तुलना में अधिक जटिल हैं। Intlayer के कंटेंट नोड्स सीधे JSX, मार्कडाउन और नेस्टेड ऑब्जेक्ट्स को स्वीकार करते हैं, जो बेहतर फिट है यदि सामग्री केवल UI लेबल से अधिक है।

</Accordion>
<Accordion header="अनुवाद AI द्वारा तैयार किए जाएंगे, डेवलपर्स द्वारा समीक्षा किए जाएंगे">

तब केंद्रीकृत JSON अब कोई आवश्यकता नहीं है, क्योंकि आयात करने के लिए कोई TMS नहीं है। कोलोकेटेड सामग्री और एक CLI जो गायब लोकेल्स को भरता है, छोटा रास्ता है। Intlayer का `fill` कमांड आपकी अपनी API कुंजी (OpenAI, Anthropic, Mistral, Gemini) या किसी लोकल मॉडल के साथ चलता है और केवल वही अनुवाद करता है जो बदला है। Tolgee और Locize होस्टेड AI अनुवाद बेचते हैं, और Paraglide का README अब इसी काम के लिए General Translation की ओर इशारा करता है।

</Accordion>
<Accordion header="आप बाद में Next.js App Router पर जा सकते हैं">

React context सर्वर/क्लाइंट सीमा को पार नहीं करता है। केवल एक क्लाइंट हुक पर निर्मित लाइब्रेरीज़ (`react-i18next`, `react-intl`) को जिस दिन आप RSC अपनाते हैं, उस दिन एक समानांतर सर्वर API की आवश्यकता होगी। `use-intl` (`next-intl` के रूप में) और Intlayer (`next-intlayer` के रूप में) में पहले से ही वह विभाजन है। एक पैटर्न को मानकीकृत करने से पहले [Next.js i18n पोस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md) पढ़ें।

- [Next.js i18n पोस्ट](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## प्रत्येक लाइब्रेरी कहाँ कम पड़ जाती है

ईमानदार सीमाएँ, क्योंकि हर विकल्प में वे होती हैं।

- **`react-i18next`**: सेट में सबसे भारी, इसका अपना बहुवचन प्रारूप, प्रकारों को बनाए रखने की ज़िम्मेदारी आपकी है, अप्रयुक्त कुंजियाँ चुपचाप जमा होती हैं।
- **`react-intl`**: विस्तृत DX (`useIntl()` फिर `formatMessage({ id })`), कई नोड्स से बंधा वैश्विक इंस्टेंस।
- **`use-intl`**: शुरू करने में सरल, अनुकूलित करने में कष्टदायी। नेमस्पेस, गतिशील लोडिंग और प्रकार एक साथ विकास को बहुत धीमा कर देते हैं।
- **`Lingui`**: अतिरिक्त `extract` / `compile` बिल्ड चरण, कई ओवरलैपिंग सिंटैक्स (`t()`, टैग किए गए टेम्पलेट, `i18n.t()`, `<Trans>`) जो मनुष्यों और AI सहायकों दोनों को भ्रमित करते हैं।
- **`Paraglide`**: रेपो में जनरेट की गई फाइलें, हर संदेश अपने सभी लोकेल्स के साथ भेजा जाता है, और लोकेल को स्टोर से पढ़ने के बजाय हर कॉल पर फिर से तय किया जाता है। नवंबर 2026 से यह प्रोजेक्ट General Translation का है।
- **`Tolgee`**: कोई कुंजी प्रकार नहीं, कठिन ऑनबोर्डिंग, इन-कॉन्टेक्स्ट संपादन इसका मुख्य विक्रय बिंदु है।
- **`Intlayer`**: अनिवार्य बिल्ड प्लगइन, छोटा इकोसिस्टम, ICU केवल कम्पैट एडेप्टर के ज़रिए, डिज़ाइन द्वारा पूरे कोडबेस में फैली सामग्री जिससे एक अनुवादक के लिए एक JSON निर्यात करने के लिए टूलिंग की आवश्यकता होती है।
- **`gt-react`, `lingo.dev`**: बेंचमार्क में अनुशंसित नहीं: बिल्ड पर कोटा त्रुटियां, वेंडर लॉक-इन, और प्रतिक्रियाशीलता समस्याएं जिनके लिए प्रोवाइडर री-रेंडर को बाध्य करना पड़ा।

## प्रत्येक विकल्प कोड में कैसा दिखता है

एक ही घटक, एक शीर्षक और बहुवचन के साथ एक कार्ट सारांश, प्रत्येक उम्मीदवार के साथ लिखा गया। दिलचस्प हिस्सा घटक नहीं है, यह है कि सामग्री कहाँ रहती है और टाइप चेकर इसके बारे में क्या जानता है।

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

बहुवचन प्रत्यय कुंजियाँ हैं जो `Intl.PluralRules` के माध्यम से हल होती हैं। `t` का प्रकार `(key: string) => string` है जब तक कि आप `CustomTypeOptions` घोषित नहीं करते, इसलिए `t("titel")` भी संकलित हो जाता है।

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

शुरुआत से अंत तक ICU, जो कि अधिकांश TMS प्लेटफॉर्म निर्यात करते हैं। `id` पर प्रकार `formatjs` निष्कर्षण चरण और एक जनरेट किए गए यूनियन से आते हैं, न कि आउट ऑफ द बॉक्स।

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Next.js बाइंडिंग के बिना `next-intl` के समान आकार। संदेश प्रकार के साथ `AppConfig` को बढ़ाने के बाद कुंजियाँ टाइप की जाती हैं; नेमस्पेस को विभाजित करना आपका काम है।

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="अंग्रेज़ी">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="फ़्रेंच">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="स्पेनिश">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

स्रोत भाषा घटक में रहती है; अन्य लोकेल्स `lingui extract` के बाद हैशेड आईडी के तहत `.po` फ़ाइलों में रहते हैं। `extract` या `compile` को भूल जाने पर चुपचाप अंग्रेज़ी पर वापस आ जाता है।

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

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

प्रत्येक संदेश एक जनरेटेड, टाइप किया गया फ़ंक्शन है, इसलिए एक गायब कुंजी एक आयात त्रुटि (import error) है। `paraglide/` फ़ोल्डर आपके रेपो में जनरेट होता है और प्रत्येक परिवर्तन पर पुनर्जीवित होता है।

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      hi: "आपकी कार्ट",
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

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

घटक के बगल में एक फ़ाइल में सभी लोकेल्स। बिल्ड के समय प्रकार जनरेट होते हैं, इसलिए `title` स्वतः पूर्ण (autocomplete) होता है और एक टाइपो बिना किसी घोषणा विलय के `tsc` को विफल कर देता है। फ़ोल्डर हटाने से स्ट्रिंग्स हट जाती हैं।

  </Tab>
</Tabs>

पहले से ही `react-i18next`, `react-intl` या `Lingui` पर हैं? कम्पैट एडॉप्टर ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)) बंडलर स्तर पर आयात को एलियास करते हैं ताकि मौजूदा API घटक दर घटक आगे बढ़ते समय काम करता रहे। [माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md) बाकी को कवर करता है।

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/lingui.md)
- [माइग्रेशन गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/migration_from_react-i18next_to_intlayer.md)

## प्रतिबद्ध करने से पहले

एक फीचर टेबल आपको बताती है कि एक लाइब्रेरी आज क्या करती है। ये बिंदु आपको बताते हैं कि इसके साथ रहना कैसा होगा।

**रिपॉजिटरी गतिविधि की जाँच करें।**

कमिट, समस्या प्रतिक्रिया समय, और क्या अंतिम मामूली रिलीज इस वर्ष थी। बिना अनुरक्षक के एक ध्वनि डिजाइन प्रतीक्षा में एक माइग्रेशन है।

**npm डाउनलोड द्वारा चयन न करें।**

सबसे अधिक स्थापित लाइब्रेरी वह है जिसे पहले भेजा गया था, वह नहीं जो 2027 React कोडबेस में फिट बैठती है। डाउनलोड इतिहास को मापते हैं, उपयुक्तता को नहीं।

![Tier list of JavaScript i18n libraries](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**पूछें कि अनुरक्षक को कौन भुगतान करता है, और वे क्या बेचते हैं।**

अधिकांश लोकप्रिय i18n लाइब्रेरीज़ को ऐसी कंपनी फंड करती है जो अनुवाद प्रबंधन बेचती है:

- `i18next`: इसका README Locize को "the official service by i18next's creators" के रूप में प्रस्तुत करता है, और `i18next-cli localize` नए प्रोजेक्ट्स को उससे जोड़ता है।
- Lingui: README में Crowdin पार्टनर लोगो है, और इसका दूसरा सबसे सक्रिय कमिटर Crowdin में इंजीनियरिंग लीड है।
- `next-intl` / `use-intl`: संस्करण 4.15 तक README में Crowdin को पार्टनर के रूप में दिखाया गया था।
- Paraglide: 16 नवंबर 2026 को General Translation से जुड़ा, और इसका README अब संदेश फ़ाइलों के अनुवाद के लिए GT की सिफ़ारिश करता है।
- Tolgee: यह लाइब्रेरी Tolgee के अपने प्लेटफ़ॉर्म का प्रवेश द्वार है।

मेंटेनर्स को फंडिंग की ज़रूरत होती है, और स्पॉन्सरशिप ही वह तरीका है जिससे अधिकांश ओपन सोर्स टिका रहता है। फिर भी यह रोडमैप को प्रभावित करता है: जो कंपनी प्रति होस्टेड शब्द या प्रति प्रोसेस्ड शब्द बिल करती है, उसके पास आपके टूलचेन के अंदर अनुवाद को मुफ़्त बनाने का बहुत कम कारण है। Intlayer प्रति शब्द शुल्क नहीं लेता। `intlayer fill` आपकी अपनी कुंजी से मॉडल को कॉल करता है, और [सेल्फ-होस्टेड CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) में सीट, शब्द या प्रोजेक्ट की कोई सीमा नहीं है।

- [सेल्फ-होस्टेड CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

**क्या यह AI-एजेंट के लिए तैयार है?**

एजेंट अभी भी i18n के साथ संघर्ष करते हैं: वे लोकेल्स भूल जाते हैं, कुंजियों का आविष्कार करते हैं, और संदेश सिंटैक्स को मिलाते हैं। क्या लाइब्रेरी [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md) या एक [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) भेजती है ताकि एजेंट सामग्री को सूचीबद्ध, भर और परीक्षण कर सके? और क्या सामग्री लोडिंग डिफ़ॉल्ट रूप से अनुकूलित है, या किसी को हर तिमाही में नेमस्पेस और लेज़ी आयातों की समीक्षा करनी होगी?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/agent_skills.md)
- [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)

**आउट ऑफ द बॉक्स प्रकार सुरक्षा (Type safety)।**

"अतिरिक्त वायरिंग के साथ टाइप किया जा सकता है" नहीं बल्कि "एक गलत कुंजी एक नए इंस्टॉल पर `tsc` को विफल कर देती है"। जांचें कि उस कुंजी के साथ क्या होता है जो मौजूद नहीं है, और उस लोकेल के साथ जिसमें एक अनुवाद गायब है।

**अप्रयुक्त सामग्री का पता लगाना।**

कैटलॉग केवल बढ़ते हैं। Intlayer का बिल्ड अप्रयुक्त फ़ील्ड्स को हटा देता है और उन्हें लॉग करता है (`build.purge`)। Paraglide वास्तुकला द्वारा वहां पहुंचता है, क्योंकि एक अनकॉल संदेश फ़ंक्शन ट्री-शेक हो जाता है। बाकी सब कुछ सफाई को आप पर छोड़ देता है।

**डेवलपर अनुभव (Developer experience)।**

पहले अनुवादित स्ट्रिंग तक सेटअप का समय, एक [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md) या [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md) जो होवर पर अनुवाद दिखाता है और घोषणा पर कूदता है, भरने, परीक्षण करने और पुश करने के लिए एक [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md), आपके कंपोनेंट्स से हार्ड-कोडेड स्ट्रिंग्स निकालने वाला एक [कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) या एक्सट्रैक्टर ताकि हर स्ट्रिंग को कुंजी-दर-कुंजी प्रबंधित न करना पड़े, और गैर-डेवलपर्स के लिए बिना किसी पुल अनुरोध के सामग्री को संपादित करने का एक तरीका ([विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md) या [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md))।

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/index.md)
- [कंपाइलर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md)
- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या react-i18next अभी भी 2027 में एक अच्छा डिफ़ॉल्ट है?">

अधिकांश टीमों के लिए हाँ। इसके पास सबसे बड़ा इकोसिस्टम और ऑनलाइन सबसे अधिक उत्तर हैं। इसकी लागत वास्तविक लेकिन अनुमानित है: सबसे भारी रनटाइम, एक कस्टम बहुवचन प्रारूप, और प्रकार सुरक्षा प्लस स्कोपिंग जिसे आपको स्वयं सेट अप और डिफेंड करना होगा।

</Question>

<Question title="किस React i18n लाइब्रेरी का बंडल सबसे छोटा है?">

दिसंबर 2026 के TanStack Start बेंचमार्क में, Lingui ने प्रति पेज सबसे कम JavaScript जोड़ा (i18n के बिना वाले ऐप पर +4.5 KB), फिर Intlayer (+10.5 KB), `use-intl` (+13.2 KB) और Paraglide (+13.6 KB)। `react-i18next` ने सबसे ज़्यादा जोड़ा (+19.7 KB)। ये सबसे अच्छी स्थिति के आंकड़े हैं: बिना नेमस्पेस के, अधिकांश लाइब्रेरीज़ हर दूसरे पेज का कंटेंट भी भेजती हैं।

</Question>

<Question title="सबसे ज़्यादा इस्तेमाल होने वाली React i18n लाइब्रेरी कौन सी है?">

npm डाउनलोड में बड़े अंतर से `react-i18next`। डाउनलोड वह दिखाते हैं जो वर्षों पहले चुना गया था और जो AI असिस्टेंट डिफ़ॉल्ट रूप से सुझाते हैं, इसलिए वे किसी नए प्रोजेक्ट के लिए उपयुक्तता के बारे में बहुत कम बताते हैं।

</Question>

<Question title="क्या मुझे कंपाइलर-आधारित लाइब्रेरी की आवश्यकता है?">

केवल तभी जब बंडल आकार, जनरेट किए गए प्रकार या बिल्ड-टाइम अनुपस्थित-कुंजी जांच आपकी आवश्यकताओं में शामिल हों। दो लोकेल्स वाले एक छोटे ऐप के लिए, एक रनटाइम लाइब्रेरी सरल है। [कंपाइलर बनाम घोषणात्मक i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md) पोस्ट बताती है कि कंपाइलर आपको क्या देते हैं और वे क्या गलत कर सकते हैं।

- [कंपाइलर बनाम घोषणात्मक i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)

</Question>

<Question title="क्या मैं प्रत्येक घटक को फिर से लिखे बिना बाद में लाइब्रेरी बदल सकता हूँ?">

आंशिक रूप से। कुंजी-आधारित लाइब्रेरीज़ पर्याप्त आकार साझा करती हैं जिससे कि एक कम्पैट एडॉप्टर एक API को दूसरे के लिए एलियास कर सकता है, जो कि Intlayer एडॉप्टर कैसे काम करते हैं। संदेश प्रारूप (ICU बनाम i18next बनाम हेल्पर्स) स्वचालित रूप से परिवर्तित नहीं होते हैं, इसलिए बहुवचन और इंटरपोलेशन वह हिस्सा हैं जिसे आप स्पर्श करेंगे।

</Question>

<Question title="क्या लाइब्रेरी का चुनाव SEO को प्रभावित करता है?">

अप्रत्यक्ष रूप से। क्रॉलर्स जो देखते हैं वह रूटिंग, `hreflang`, `<html lang>` द्वारा तय किया जाता है और क्या टेक्स्ट सर्वर-रेंडर किए गए HTML में है। कुछ लाइब्रेरीज़ इसके लिए हेल्पर्स भेजती हैं, अधिकांश इसे आप पर छोड़ देती हैं। [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md) देखें।

- [hreflang गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## आगे पढ़ना

<iframe title="Vite और React के लिए सबसे अच्छा i18n समाधान? Intlayer की खोज करें" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n लाइब्रेरी बेंचमार्क: बंडल आकार, रिसाव और लोकेल-स्विच समय](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/index.md)
- [TanStack Start रिपोर्ट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/benchmark/tanstack.md)
- [react-i18next बनाम react-intl बनाम Intlayer, फीचर दर फीचर](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next बनाम next-intl बनाम Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/next-i18next_vs_next-intl_vs_intlayer.md)
- [JavaScript i18n का इतिहास](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/history_of_i18n.md)
- [कंपाइलर बनाम घोषणात्मक i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/compiler_vs_declarative_i18n.md)
- [प्रति-घटक बनाम केंद्रीकृत i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/per-component_vs_centralized_i18n.md)
- [बिल्ड समय पर बंडल अनुकूलन कैसे काम करता है](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/bundle_optimization.md)
- [Vite + React ऐप में i18n सेट अप करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_vite+react.md)
- [GT ने Paraglide को अधिग्रहित किया: क्या आपको माइग्रेट करना चाहिए?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/migrate_from_paraglide_to_intlayer.md)
- [JavaScript ऐप्स के लिए Crowdin का ओपन-सोर्स विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/crowdin.md)
- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_solid_i18n_library.md)
