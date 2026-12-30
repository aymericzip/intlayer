---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "JavaScript ऐप्स के लिए Lokalise का ओपन-सोर्स विकल्प"
description: "Lokalise अब processed words के हिसाब से बिल करता है, AI सहित। Intlayer JS ऐप्स के लिए ओपन-सोर्स विकल्प है: सेल्फ-होस्टेड, आपकी अपनी AI keys, टाइप्ड कंटेंट।"
keywords:
  - lokalise विकल्प
  - lokalise competitors
  - lokalise कीमत
  - ओपन सोर्स lokalise विकल्प
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: प्रारंभिक संस्करण
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript ऐप्स के लिए Lokalise का एक ओपन-सोर्स विकल्प

Lokalise ने उस ट्रांसलेशन मैनेजमेंट सिस्टम (TMS) के रूप में नाम कमाया जिसे इस्तेमाल करने में डेवलपर्स को दिक्कत नहीं होती थी: साफ़ एडिटर, मज़बूत API, Figma प्लगइन, मोबाइल ऐप्स के लिए over-the-air अपडेट। जो प्रोडक्ट टीम एक ही keys के सेट से वेब, iOS और Android शिप करती है, उसके लिए यह आज भी अच्छा काम करता है।

Lokalise अब processed words के हिसाब से बिल करता है, और AI अनुवाद भी उसमें गिना जाता है। अगर आपके ज़्यादातर अनुवाद AI बनाता है, तो आप उस काम के लिए अपने प्लान की प्रति-शब्द दर चुकाते हैं जो मॉडल प्रोवाइडर के यहाँ बहुत सस्ता पड़ता है।

## विषय सूची

<TOC/>

## छोटा जवाब

Lokalise बनाए रखें अगर:

- आप नेटिव iOS और Android ऐप्स शिप करते हैं और strings के over-the-air अपडेट पर निर्भर हैं;
- डेवलपर्स के कोड लिखने से पहले डिज़ाइनर Figma में कॉपी तैयार करते हैं;
- आपको एक होस्टेड प्लेटफ़ॉर्म चाहिए, बिना कोई इन्फ्रास्ट्रक्चर चलाए।

Intlayer पर विचार करें अगर:

- आपका प्रोडक्ट React, Next.js, Vue, Nuxt, Svelte, Angular या किसी दूसरे JavaScript फ़्रेमवर्क पर बना वेब ऐप है;
- ज़्यादातर अनुवाद AI करता है और असल में आप processed words के कोटे के पैसे दे रहे हैं;
- आप codebase में टाइप्ड कंटेंट चाहते हैं, या आपको सेल्फ-होस्ट करना है।

## Lokalise अब कैसे बिल करता है

Lokalise के प्लान keys या सीटों पर नहीं, processed words पर आधारित हैं। इसके हेल्प सेंटर के अनुसार, जब भी कोई ऑपरेशन base या target भाषा में कंटेंट बनाता या अपडेट करता है, चाहे हाथ से, import से, AI से या मशीन अनुवाद से, तो शब्द गिना जाता है। डिलीट की गई key दोबारा import होने पर फिर से गिनी जाती है।

10 दिसंबर 2026 को Lokalise के प्राइसिंग पेज पर दिए गए प्लान:

| प्लान       | कीमत       |
| :--------- | :--------- |
| Explorer   | $149/माह   |
| Growth     | $379/माह   |
| Advanced   | $1,049/माह |
| Enterprise | अनुरोध पर   |

AI-first टीम के लिए, source में हर बदलाव जो नया AI pass चलाता है, शब्दों को फिर से गिनता है, और AI अनुवाद की कीमत मॉडल की असली लागत के बजाय प्लान के हिसाब से तय होती है।

## Intlayer के साथ वही चक्र

<iframe title="आपके वेब ऐप के लिए विज़ुअल एडिटर + CMS: Intlayer की व्याख्या" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer यह चक्र आपके repo और CI के अंदर रखता है:

- हर कॉम्पोनेंट के पास सभी locales वाली एक `.content.ts` या JSON फ़ाइल होती है। टाइप्स जनरेट होते हैं, इसलिए `tsc` छूटी हुई key पकड़ता है और build छूटा हुआ locale।
- `npx intlayer fill` सिर्फ़ नए या बदले हुए फ़ील्ड आपके प्रोवाइडर (OpenAI, Anthropic, Mistral, Gemini) को, या Ollama या LM Studio के ज़रिए लोकल मॉडल को भेजता है। एक journal फ़ाइल रिकॉर्ड रखती है कि क्या पहले से अनुवादित है, इसलिए बिना बदला टेक्स्ट कभी दो बार नहीं भेजा जाता।
- गैर-डेवलपर विज़ुअल एडिटर में टेक्स्ट एडिट करते हैं, जो आपके ऐप के ऊपर चलता है और बदलाव कंटेंट फ़ाइलों में वापस लिखता है। जिस कंटेंट को बिना deploy बदलना है, उसे CMS संभालता है।
- आप Intlayer क्लाउड इस्तेमाल कर सकते हैं, या CMS और एडिटर को Docker से सेल्फ-होस्ट कर सकते हैं। सेल्फ-होस्टेड वर्ज़न Apache-2.0 + Commons Clause है, सीट, शब्द या प्रोजेक्ट की कोई सीमा नहीं।
- `intlayer scan` डिप्लॉय किए गए पेज पर `hreflang`, canonical लिंक, `<html lang>` और JavaScript bundle में लीक हो रहे दूसरे locales के कंटेंट की जाँच करता है। कोई TMS यह जाँच नहीं करता।

- [fill कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [सेल्फ-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
- [scan कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/scan.md)

## आमने-सामने

|                  | Lokalise                               | Intlayer                                  |
| :--------------- | :------------------------------------- | :---------------------------------------- |
| लाइसेंस            | प्रोप्राइटरी                             | MIT (Studio: Apache 2.0 + Commons Clause) |
| होस्टिंग           | Lokalise क्लाउड                         | मुफ़्त सेल्फ-होस्टिंग, या Intlayer क्लाउड         |
| बिलिंग            | Processed words, प्लान के अनुसार          | सेल्फ-होस्टेड पर मुफ़्त, सिर्फ़ मॉडल का बिल        |
| AI अनुवाद         | बिल्ट-इन, processed words में गिना जाता है | आपकी अपनी key या लोकल मॉडल                |
| सच्चाई का स्रोत    | Lokalise प्रोजेक्ट, repo के साथ sync       | repo, वैकल्पिक रूप से CMS                     |
| टाइप सेफ़्टी        | आपकी i18n लाइब्रेरी पर निर्भर             | कंटेंट से जनरेट                                |
| डिज़ाइन टूल्स       | Figma प्लगइन                            | कोई नहीं                                   |
| मोबाइल           | iOS और Android SDK, over-the-air       | सिर्फ़ React Native और Expo                 |
| प्लेटफ़ॉर्म          | सभी                                    | सिर्फ़ JavaScript फ़्रेमवर्क                    |
| i18n और SEO ऑडिट | नहीं                                    | `intlayer scan`, Chrome एक्सटेंशन            |

## Intlayer कहाँ पीछे है

- यह सिर्फ़ JavaScript फ़्रेमवर्क्स को कवर करता है: नेटिव iOS या Android नहीं, PHP, Ruby, Python, Java या .NET नहीं।
- डिज़ाइन टूल्स के साथ कोई इंटीग्रेशन नहीं है, इसलिए Figma में लिखी कॉपी हाथ से ले जानी पड़ती है।
- कोई translation memory या glossary मैनेजर नहीं है। शब्दावली और टोन `applicationContext` प्रॉम्प्ट में जाते हैं।
- सेल्फ-होस्टिंग को चलाने में समय लगता है। अगर आप कुछ भी ऑपरेट नहीं करना चाहते, तो क्लाउड वर्ज़न इस्तेमाल करें या होस्टेड TMS पर बने रहें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="डेवलपर-नेतृत्व वाली टीम के लिए ओपन-सोर्स i18n लाइब्रेरी बेहतर है या TMS?">

जिस टीम में डेवलपर ही कॉपी लिखते और रिव्यू करते हैं, वहाँ CLI में AI अनुवाद वाली लाइब्रेरी आमतौर पर बेहतर रहती है: एक ही सच्चाई का स्रोत, कोई sync नहीं, और हर key पर टाइप्स। TMS तब काम का है जब ज़्यादातर कंटेंट गैर-डेवलपर अनुवाद करते हैं, या प्रोडक्ट ऐसे प्लेटफ़ॉर्म्स तक फैला है जिन्हें लाइब्रेरी कवर नहीं करती।

</Question>

<Question title="Lokalise के मुख्य प्रतिस्पर्धी कौन हैं?">

होस्टेड TMS: Crowdin, Phrase, Transifex, Smartling। ओपन सोर्स: GPL के तहत Weblate, और Tolgee, जो open core है। AI से अनुवाद करने वाले JavaScript ऐप्स के लिए Intlayer, TMS की जगह एक लाइब्रेरी, एक CLI और सेल्फ-होस्ट किए जा सकने वाले CMS से लेता है।

</Question>

<Question title="बिना ops टीम वाले स्टार्टअप के लिए कौन सा अनुवाद प्लेटफ़ॉर्म ठीक है?">

होस्टेड। Intlayer के साथ इसका मतलब है क्लाउड वर्ज़न, या सिर्फ़ CLI: `fill` और `test` बिना सर्वर के आपके मौजूदा CI में चलते हैं। सेल्फ-होस्टिंग मुफ़्त है, लेकिन तब बैकअप और अपग्रेड की ज़िम्मेदारी आपकी होती है।

</Question>

<Question title="क्या मैं अपने कॉम्पोनेंट्स दोबारा लिखे बिना Lokalise से माइग्रेट कर सकता हूँ?">

हाँ। Lokalise से अपनी फ़ाइलें डाउनलोड करें, फिर अपनी लाइब्रेरी का compat adapter (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) या JSON sync प्लगइन इस्तेमाल करें। आपके कॉम्पोनेंट्स अपना मौजूदा API बनाए रखते हैं।

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)
- [sync JSON प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)

</Question>

</FAQ>

## आगे पढ़ें

- [Crowdin विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/crowdin.md)
- [Phrase विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/phrase.md)
- [CI/CD में अनुवाद ऑटोमेट करना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_in_ci_cd_pipelines.md)
- [छूटे हुए अनुवाद पकड़ना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/detecting_missing_translations.md)
