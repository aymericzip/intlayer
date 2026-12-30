---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JS ऐप्स के लिए Phrase Strings का ओपन-सोर्स विकल्प"
description: "JavaScript ऐप्स के लिए Phrase Strings और Intlayer की तुलना: प्राइसिंग मॉडल, डेवलपर वर्कफ़्लो, अपनी keys से AI अनुवाद, सेल्फ-होस्टिंग और सीमाएँ।"
keywords:
  - phrase विकल्प
  - phrase strings alternative
  - memsource alternative
  - phrase tms
  - ओपन सोर्स tms
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: प्रारंभिक संस्करण
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# JavaScript ऐप्स के लिए Phrase Strings का एक ओपन-सोर्स विकल्प

Phrase एक ब्रांड के नीचे दो प्रोडक्ट हैं। दस्तावेज़ों के लिए ट्रांसलेशन मैनेजमेंट सिस्टम (TMS) Memsource ने जनवरी 2021 में Phrase को खरीदा, जो सॉफ़्टवेयर strings के लिए key-आधारित टूल था। सितंबर 2022 में ब्रांड्स का विलय हुआ: Memsource बना Phrase TMS, और मूल प्रोडक्ट बना Phrase Strings।

यह इतिहास बताता है कि Phrase किसके लिए बना है: ऐसी लोकलाइज़ेशन टीमें जो अनुवाद को एक अलग विभाग की तरह चलाती हैं, एजेंसियों, translation memory, क्वालिटी स्कोरिंग और दस्तावेज़ों, ऐप्स और मार्केटिंग कंटेंट में फैले workflows के साथ। बहुत सी टीमें बिल्कुल ऐसी नहीं हैं: कुछ डेवलपर एक JavaScript ऐप शिप करते हैं और उसका ज़्यादातर हिस्सा AI से अनुवाद करते हैं।

## विषय सूची

<TOC/>

## छोटा जवाब

Phrase बनाए रखें अगर:

- एक लोकलाइज़ेशन टीम एजेंसियों और फ़्रीलांस अनुवादकों को संभालती है, translation memory और क्वालिटी स्कोरिंग के साथ;
- आप ऐप के साथ-साथ दस्तावेज़, InDesign फ़ाइलें या सबटाइटल भी अनुवाद करते हैं;
- खरीद विभाग को SSO, ऑडिट लॉग और सपोर्ट कॉन्ट्रैक्ट वाला एंटरप्राइज़ वेंडर चाहिए।

Intlayer पर विचार करें अगर:

- अनुवाद की ज़िम्मेदारी डेवलपर्स की है, और कोई लोकलाइज़ेशन विभाग नहीं है जिसे टूल देने हों;
- आपका ऐप React, Next.js, Vue, Nuxt, Svelte, Angular या किसी दूसरे JavaScript फ़्रेमवर्क पर चलता है;
- आप चाहते हैं कि AI अनुवाद का बिल आपका मॉडल प्रोवाइडर दे, और सब कुछ सेल्फ-होस्ट करने का विकल्प हो।

## Phrase पैसे कैसे कमाता है

Phrase अपने प्लान तीन श्रेणियों में बेचता है: बिज़नेस, डेवलपर और डिज़ाइनर, और फ़्रीलांसर और LSP। इसके प्राइसिंग पेज पर प्लेटफ़ॉर्म के ज़रिए प्रोफ़ेशनल अनुवाद भी बिकता है, US$0.06 प्रति शब्द से शुरू (10 दिसंबर 2026 को जाँचा गया)।

यह एक जायज़ बिज़नेस है, और प्लेटफ़ॉर्म इसी के इर्द-गिर्द बना है: AI ड्राफ़्ट, क्वालिटी स्कोर जो इंसानी समीक्षा के लिए segments चिह्नित करते हैं, और एक क्लिक पर वेंडर। अगर आपके ऐप को सिर्फ़ AI अनुवाद चाहिए जिसे फ़ीचर लिखने वाला डेवलपर रिव्यू करे, तो आप एक ऐसी pipeline के पैसे देते हैं जिसका आप इस्तेमाल नहीं करते।

## डेवलपर वर्कफ़्लो की तुलना

Phrase Strings में कोड keys रखता है और प्लेटफ़ॉर्म टेक्स्ट। एक आम चक्र:

1. डेवलपर JSON या YAML फ़ाइल में keys जोड़ता है और उन्हें Phrase CLI या GitHub sync से push करता है।
2. अनुवादक या AI Phrase में बाकी locales भरते हैं।
3. रिलीज़ से पहले डेवलपर अनुवाद वापस pull करता है।

Intlayer में चक्र repo के अंदर रहता है:

1. डेवलपर कॉम्पोनेंट और उसकी `.content.ts` फ़ाइल लिखता है, या `npx intlayer extract` से कॉम्पोनेंट की strings बाहर निकलवाता है।
2. `npx intlayer fill` छूटे हुए locales को आपकी अपनी AI key से अनुवाद करता है।
3. अगर कोई locale अब भी छूटा है, तो `npx intlayer test` CI को फ़ेल कर देता है।

<iframe title="Intlayer का उपयोग करके अपने next-intl JSON अनुवादों को स्वचालित कैसे करें" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

sync step न होने का मतलब है repo और प्लेटफ़ॉर्म के बीच कोई टकराव नहीं, और ऐसा कोई रिलीज़ नहीं जो किसी के pull न चलाने से अटक जाए। गैर-डेवलपर्स को फिर भी एक इंटरफ़ेस मिलता है: विज़ुअल एडिटर चलते हुए ऐप को एडिट करता है और कंटेंट फ़ाइलों में वापस लिखता है, और CMS उस कंटेंट को एडिट करता है जो बिना deploy बदलता है।

- [extract कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/extract.md)
- [fill कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/fill.md)
- [test कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/test.md)
- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)

## आमने-सामने

|                        | Phrase Strings                         | Intlayer                                  |
| :--------------------- | :------------------------------------- | :---------------------------------------- |
| किसके लिए               | लोकलाइज़ेशन टीमें, एजेंसियाँ, बड़ी कंपनियाँ      | JavaScript ऐप्स शिप करने वाले डेवलपर          |
| लाइसेंस                  | प्रोप्राइटरी                             | MIT (Studio: Apache 2.0 + Commons Clause) |
| होस्टिंग                 | Phrase क्लाउड                           | मुफ़्त सेल्फ-होस्टिंग, या Intlayer क्लाउड         |
| AI अनुवाद               | बिल्ट-इन, Phrase के प्लान्स पर             | आपकी अपनी key या लोकल मॉडल                |
| मानव अनुवाद             | प्लेटफ़ॉर्म पर बिकता है, US$0.06 प्रति शब्द से | आपके अपने रिव्यूअर                            |
| Translation memory, QA | हाँ                                     | नहीं                                       |
| सच्चाई का स्रोत          | Phrase प्रोजेक्ट, repo के साथ sync         | repo, वैकल्पिक रूप से CMS                     |
| टाइप सेफ़्टी              | आपकी i18n लाइब्रेरी पर निर्भर             | कंटेंट से जनरेट                                |
| AI एजेंट                 | MCP सर्वर                               | MCP सर्वर, Agent Skills, LSP               |
| दस्तावेज़                 | हाँ, Phrase TMS के ज़रिए                  | सिर्फ़ Markdown (`intlayer doc translate`)  |
| प्लेटफ़ॉर्म                | सभी                                    | सिर्फ़ JavaScript फ़्रेमवर्क                    |
| i18n और SEO ऑडिट       | नहीं                                    | `intlayer scan`, Chrome एक्सटेंशन            |

## Intlayer कहाँ पीछे है

- इसमें वे कोई टूल नहीं हैं जिन पर लोकलाइज़ेशन टीम निर्भर रहती है: न translation memory, न glossary मैनेजर, न क्वालिटी स्कोरिंग, न वेंडर मैनेजमेंट। शब्दावली और टोन `applicationContext` प्रॉम्प्ट में जाते हैं।
- Markdown ही एकमात्र दस्तावेज़ फ़ॉर्मेट है। Word, InDesign और सबटाइटल सपोर्टेड नहीं हैं।
- यह सिर्फ़ JavaScript फ़्रेमवर्क्स को कवर करता है: PHP, Ruby, Python, Java, .NET, नेटिव iOS या नेटिव Android नहीं। React Native और Expo सपोर्टेड हैं।
- सेल्फ-होस्ट करने पर बैकअप, अपग्रेड और मॉडल का बिल आपकी ज़िम्मेदारी हैं।

## "मुफ़्त" में क्या शामिल है

Intlayer शुरू से अंत तक MIT (Studio: Apache 2.0 + Commons Clause) है: लाइब्रेरी, CLI, विज़ुअल एडिटर, CMS बैकएंड और डैशबोर्ड। सेल्फ-होस्टेड मोड में बैकएंड बिलिंग पूरी तरह बंद कर देता है: सीट, प्रोजेक्ट या स्टोरेज की कोई सीमा नहीं, और AI आपके अपने प्रोवाइडर कॉन्फ़िगरेशन पर चलता है। होस्टेड Intlayer क्लाउड में उन टीमों के लिए पेड प्लान हैं जो सर्वर नहीं चलाना चाहतीं।

फिर भी आप दो चीज़ों के पैसे देते हैं: वह मशीन जिस पर यह चलता है, और आपके मॉडल द्वारा खर्च किए गए tokens।

- [सेल्फ-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Phrase और Memsource एक ही हैं?">

Memsource ने जनवरी 2021 में Phrase खरीदा, और सितंबर 2022 में दोनों ब्रांड्स का विलय हुआ। Memsource TMS बना Phrase TMS, और मूल Phrase प्रोडक्ट बना Phrase Strings।

</Question>

<Question title="क्या Phrase का कोई ओपन-सोर्स विकल्प है?">

JavaScript ऐप्स के लिए Intlayer, Phrase Strings की जगह ले सकता है और Apache-2.0 + Commons Clause के तहत सेल्फ-होस्ट किया जा सकता है। दस्तावेज़ अनुवाद और पारंपरिक TMS workflows के लिए Weblate GPL के तहत पूरी तरह ओपन सोर्स है। Tolgee open core है: ज़्यादातर कोड Apache-2.0 है, और एंटरप्राइज़ फ़ीचर्स के लिए लाइसेंस key चाहिए।

</Question>

<Question title="क्या Intlayer मौजूदा स्टैक में इंटीग्रेट हो सकता है?">

हाँ, अगर स्टैक JavaScript है। Compat adapters `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` और Lingui के API बनाए रखते हैं, और sync प्लगइन आपकी JSON या PO फ़ाइलों को जैसा है वैसा रखते हैं।

- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

</Question>

<Question title="क्या मैं Phrase और Intlayer साथ इस्तेमाल कर सकता हूँ?">

हाँ। Intlayer अपना कंटेंट JSON या PO फ़ाइलों में लिख सकता है, जिन्हें Phrase Strings इम्पोर्ट करता है। आप मार्केटिंग दस्तावेज़ों के लिए Phrase रख सकते हैं और ऐप को डेवलपर्स Intlayer से संभाल सकते हैं।

</Question>

</FAQ>

## आगे पढ़ें

- [Crowdin विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/crowdin.md)
- [Lokalise विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/Lokalise.md)
- [CI/CD में अनुवाद ऑटोमेट करना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
