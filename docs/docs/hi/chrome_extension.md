---
createdAt: 2026-09-22
updatedAt: 2026-12-24
priority: 6
title: Chrome और Firefox एक्सटेंशन, i18n और SEO स्कैनर
description: Intlayer Chrome एक्सटेंशन के साथ किसी भी वेबसाइट के i18n सेटअप का निरीक्षण करें। फ़्रेमवर्क, i18n लाइब्रेरी, लोकेल्स, hreflang और SEO टैग्स का पता लगाएं, और एक पूर्ण i18n SEO ऑडिट चलाएं।
keywords:
  - Chrome एक्सटेंशन
  - i18n स्कैनर
  - hreflang चेकर
  - बहुभाषी SEO
  - Intlayer
  - स्थानीयकरण
  - विकास उपकरण
slugs:
  - doc
  - chrome-extension
history:
  - version: 10.0.0
    date: 2026-12-24
    changes: "साइट के एनालिटिक्स की जाँच, self-hosted Studio से कनेक्शन, लाइव सर्वर की जाँच"
  - version: 9.5.13
    date: 2026-09-30
    changes: "ब्राउज़र AI एजेंट के लिए WebMCP समर्थन जोड़ा गया"
  - version: 9.5.6
    date: 2026-09-22
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# Chrome और Firefox एक्सटेंशन: i18n और SEO स्कैनर

## अवलोकन

[**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) **Intlayer** का आधिकारिक Chrome एक्सटेंशन है। यह देखने के लिए कि कोई वेबसाइट अंतर्राष्ट्रीयकरण (internationalization) को कैसे संभालती है, इसे किसी भी साइट पर खोलें: वह कौन सा फ़्रेमवर्क और i18n लाइब्रेरी का उपयोग करती है, कौन से लोकेल्स प्रदान करती है, और क्या उसके बहुभाषी SEO टैग सही ढंग से सेट किए गए हैं।

यह प्रत्येक वेबसाइट पर काम करता है, चाहे वह Intlayer का उपयोग करती हो या नहीं।

![Intlayer Chrome एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension.png?raw=true)

[Chrome एक्सटेंशन लिंक](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc)

[Firefox ऐड-ऑन लिंक](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/)

## विशेषताएँ

- **प्रौद्योगिकी पहचान (Technology detection)**: फ़्रेमवर्क (Next.js, Nuxt, Astro, SvelteKit, Angular, Vue.js, Qwik, React, Gatsby, WordPress) और i18n लाइब्रेरी (Intlayer, i18next, Vue I18n, @nuxtjs/i18n, Angular @angular/localize, next-intl / next-i18next, Weglot, Localize, WPML, Polylang) की पहचान करता है। प्रत्येक पहचान उन साक्ष्यों को दिखाती है जिन्होंने इसे ट्रिगर किया, जैसे कि एक ग्लोबल वेरिएबल, कुकी या DOM मार्कर।
- **लोकेल्स (Locales)**: `lang` एट्रिब्यूट, hreflang और `og:locale` टैग्स, URL लोकेल प्रीफ़िक्स, और लोकेल कुकीज़ या स्टोरेज प्रविष्टियों में पाए गए लोकेल्स को सूचीबद्ध करता है।
- **SEO i18n टैग्स**: `html lang`, `html dir`, विहित (canonical) लिंक, hreflang टैग्स, `x-default`, `og:locale` और स्थानीयकृत आंतरिक लिंक के अनुपात की जांच करता है।
- **Locales के बीच नेविगेशन**: hreflang टैग्स के आधार पर, वर्तमान पेज को एक क्लिक में उसके किसी भी स्थानीयकृत संस्करण पर ले जाता है।
- **Sitemap में खोज**: साइट के sitemap में सूचीबद्ध सभी पेज खोजता है और उन्हें वर्तमान टैब में खोलता है।
- **पूर्ण ऑडिट**: [i18n SEO Scanner](https://intlayer.org/i18n-seo-scanner) के समान ऑडिट चलाता है और लाइव स्कोर दिखाता है।
- **एनालिटिक्स की जाँच**: Intlayer से बनी साइट पर जाँचता है कि उसका एनालिटिक्स Studio में आपके प्रोजेक्ट तक पहुँच रहा है।
- **लाइव सर्वर की जाँच**: Intlayer से बनी साइट पर उसके लाइव सर्वर से आने वाले feature flags और Studio में किया गया हर बदलाव पहुँचते ही दिखाता है।
- **AI एजेंट टूल (WebMCP)**: ब्राउज़र में चलने वाले AI एजेंट को आपकी ओर से वर्तमान वेबसाइट का निरीक्षण, नेविगेशन और ऑडिट करने देता है।

## इंस्टॉलेशन

<Tabs group="browser">
  <Tab label="Chrome" value="chrome">

Chrome वेब स्टोर से [**Intlayer i18n Scanner**](https://chromewebstore.google.com/detail/intlayer_i18n_scanner/pmlehcgmjmfimmjnembihbakhnheiabc) इंस्टॉल करें, फिर इसे अपने टूलबार में पिन करें।

यह एक्सटेंशन Chrome और Chrome वेब स्टोर एक्सटेंशन का समर्थन करने वाले किसी भी Chromium आधारित ब्राउज़र (Edge, Brave, Arc, Opera) में काम करता है।

  </Tab>
  <Tab label="Firefox" value="firefox">

Firefox ऐड-ऑन से [**Intlayer i18n Scanner**](https://addons.mozilla.org/en-US/firefox/addon/intlayer-i18n-scanner/) इंस्टॉल करें, फिर इसे अपने टूलबार में पिन करें।

  </Tab>
</Tabs>

## उपयोग

### किसी पेज का निरीक्षण करना

1. वह वेबसाइट खोलें जिसका आप निरीक्षण करना चाहते हैं।
2. टूलबार में **Intlayer i18n Scanner** आइकन पर क्लिक करें।
3. पॉपअप वर्तमान पेज के लिए **पहचानी गई प्रौद्योगिकियां**, **लोकेल्स** और **SEO i18n टैग्स** अनुभाग दिखाता है।

पहचान प्रक्रिया आपके ब्राउज़र में स्थानीय रूप से, केवल वर्तमान टैब पर चलती है।

### Locales के बीच नेविगेट करना

![Intlayer Chrome एक्सटेंशन नेविगेशन](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_navigation.png?raw=true)

**नेविगेट करें** सेक्शन वर्तमान पेज के hreflang टैग्स से पढ़े गए **स्थानीयकृत संस्करण** दिखाता है। किसी locale पर क्लिक करके उस संस्करण को वर्तमान टैब में खोलें।

**साइटमैप पेज** में, साइट के sitemap के URLs खोजें और किसी परिणाम पर क्लिक करके उसे खोलें।

### पूर्ण ऑडिट चलाना

![Intlayer Chrome एक्सटेंशन ऑडिट स्कोर](https://github.com/aymericzip/intlayer/blob/main/docs/assets/chrome_extension_audit_score.png?raw=true)

**पूर्ण ऑडिट** अनुभाग तक स्क्रॉल करें और **पूर्ण i18n ऑडिट चलाएं** पर क्लिक करें। प्रत्येक जांच पूरी होने के साथ परिणाम स्ट्रीम होते हैं, जिन्हें निम्नानुसार समूहीकृत किया गया है:

- **पेज**: `html lang` और `dir` एट्रिब्यूट्स, वर्तमान लोकेल, hreflang टैग्स, `x-default`, विहित लिंक, स्थानीयकृत आंतरिक लिंक, भाषा चयनकर्ता, ध्वज आइकन, और जावास्क्रिप्ट बंडल में भेजी गई अप्रयुक्त लोकेल सामग्री।
- **Robots.txt**: उपस्थिति, और क्या लोकेल पाथ क्रॉल करने योग्य बने रहते हैं।
- **साइटमैप**: उपस्थिति, सूचीबद्ध प्रत्येक लोकेल, वैकल्पिक लिंक और `x-default`।
- **डोमेन**: पूरी साइट में खोजे गए लोकेल्स की संख्या।

प्रत्येक जांच को पास, चेतावनी या असफल के रूप में चिह्नित किया जाता है, और स्कोर पेज के समग्र i18n SEO स्वास्थ्य को सारांशित करता है।

### अपनी साइट का एनालिटिक्स जाँचें

1. अपनी साइट खोलें। Intlayer का पता चलने पर, पहचानी गई तकनीकों में **एनालिटिक्स** की पंक्ति दिखती है।
2. अगर आप साइन इन नहीं हैं, तो **Studio में साइन इन करें** पर क्लिक करें, फिर पैनल पर लौटें।
3. **एनालिटिक्स जाँचें** पर क्लिक करें। इसमें एक मिनट तक लग सकता है।

Intlayer आपके प्रोजेक्ट में से वह ढूँढता है जिसका `auth.applicationURL` साइट को कवर करता है, फिर अपने सर्वर से उस URL पर जाकर देखता है कि साइट कौन सी एक्सेस कुंजी इस्तेमाल करती है। पैनल दिखाता है कि Studio को आखिरी पेज व्यू कब मिला, या क्या ठीक करना है। यह विज़िट आपके आँकड़ों में नहीं गिनी जाती।

### लाइव सर्वर जाँचें

Intlayer का पता चलने पर दिखने वाली **लाइव कंटेंट** पंक्ति में **लाइव सर्वर जाँचें** पर क्लिक करें। साइन इन की ज़रूरत नहीं है। पैनल उन feature flags की सूची दिखाता है जो साइट को [`intlayer live`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) से मिलते हैं। Studio में कोई flag या कंटेंट बदलें: बदलाव साइट तक पहुँचने पर उसका नाम पैनल में दिखता है। जाँच विफल होने पर पैनल बताता है कि लाइव सर्वर मौजूद नहीं है या उसकी इवेंट स्ट्रीम रुकी हुई है, जैसे रिस्पॉन्स बफ़र करने वाले प्रॉक्सी से।

### self-hosted Studio से कनेक्ट करें

खाता मेनू खोलें, **Studio इंस्टेंस** को विस्तृत करें, अपने [self-hosted इंस्टेंस](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md) के `STUDIO_URL` और `BACKEND_URL` दर्ज करें, फिर **कनेक्ट करें** पर क्लिक करें। ब्राउज़र API होस्ट की अनुमति माँगता है। इसके बाद खाता और एनालिटिक्स की जाँच आपके इंस्टेंस का उपयोग करते हैं; पूर्ण ऑडिट `back.intlayer.org` पर ही चलते हैं।

### AI एजेंट के साथ उपयोग करें (WebMCP)

यह एक्सटेंशन [WebMCP](https://webmachinelearning.github.io/webmcp/) का समर्थन करता है, जो एक ब्राउज़र मानक है जिससे वेबसाइटें और एक्सटेंशन ब्राउज़र में चलने वाले AI एजेंटों को टूल उपलब्ध करा सकते हैं। जब तक पॉपअप खुला है, एजेंट एक्सटेंशन का उपयोग आपकी तरह ही कर सकता है, उदाहरण के लिए:

- यह समझाना कि वर्तमान वेबसाइट अंतर्राष्ट्रीयकरण को कैसे संभालती है, और उसकी i18n लाइब्रेरी के लिए कौन सी Intlayer माइग्रेशन गाइड उपयुक्त है।
- साइट ब्राउज़ करना: पेज के किसी स्थानीयकृत संस्करण पर जाना, या साइटमैप में सूचीबद्ध पेज ढूँढकर खोलना।
- पूर्ण ऑडिट चलाना, विफल जाँचों का सारांश देना और उन्हें ठीक करने के सुझाव देना।
- Intlayer के दस्तावेज़ के आधार पर उससे जुड़े प्रश्नों के उत्तर देना।

## गोपनीयता और अनुमतियाँ

एक्सटेंशन न्यूनतम अनुमतियों का अनुरोध करता है:

- **activeTab** और **scripting**: डिटेक्टर केवल उस टैब पर चलता है जिसे आप देख रहे हैं, और केवल तभी जब आप पॉपअप खोलते हैं।
- **back.intlayer.org**: जाँचे गए पेज का URL और पहचानी गई तकनीकें, पूर्ण ऑडिट चलाने पर स्कैन किया जाने वाला URL, और एनालिटिक्स जाँचने पर साइट का origin प्राप्त करता है। यह आपका Studio सेशन भी पढ़ता है। सेशन और एनालिटिक्स की जाँच के लिए self-hosted इंस्टेंस इसकी जगह लेता है।
- **mcp.intlayer.org**: केवल तब संपर्क किया जाता है जब कोई WebMCP ब्राउज़र एजेंट उपलब्ध हो, ताकि Intlayer के दस्तावेज़ टूल लोड किए जा सकें।

कोई ब्राउज़िंग इतिहास एकत्र नहीं किया जाता है और बैकग्राउंड में कुछ भी नहीं चलता है।

## अक्सर पूछे जाने वाले प्रश्न (FAQ)

<FAQ>

<Question title="क्या वेबसाइट को Intlayer का उपयोग करने की आवश्यकता है?">

नहीं। एक्सटेंशन किसी भी वेबसाइट का निरीक्षण करता है, चाहे वह किसी भी फ़्रेमवर्क या i18n लाइब्रेरी का उपयोग करती हो।

</Question>
<Question title="किसी तकनीक का पता क्यों नहीं चल पाता है?">

पहचान इस बात पर निर्भर करती है कि पेज ब्राउज़र में क्या प्रदर्शित करता है: ग्लोबल वेरिएबल्स, कुकीज़, मेटा टैग और DOM मार्कर। कुछ प्रोडक्शन बिल्ड इन मार्करों को हटा देते हैं, इसलिए कोई लाइब्रेरी दृश्यमान निशान छोड़े बिना उपयोग में हो सकती है।

</Question>
<Question title="मैं ऑडिट द्वारा पाई गई समस्याओं को कैसे ठीक करूँ?">

अधिकांश जांचें रूटिंग या मेटाडेटा सेटिंग से संबंधित होती हैं। Intlayer के साथ, hreflang, विहित लिंक, `x-default`, स्थानीयकृत लिंक, साइटमैप और robots.txt आपके [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md) से स्वचालित रूप से उत्पन्न होते हैं। अपने फ़्रेमवर्क के लिए एकीकरण मार्गदर्शिका देखें, उदाहरण के लिए [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md), [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md) या [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)।

- [कॉन्फ़िगरेशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
- [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nextjs_16.md)
- [Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_nuxt.md)
- [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_with_tanstack.md)

</Question>

</FAQ>

## संबंधित उपकरण

- [VS Code एक्सटेंशन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/vs_code_extension.md)
- [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md)
- [LSP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/lsp.md)
