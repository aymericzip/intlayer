---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JavaScript ऐप्स के लिए Crowdin का ओपन-सोर्स विकल्प"
description: "Crowdin का सस्ता विकल्प खोज रहे हैं? Intlayer ओपन सोर्स है, मुफ़्त में सेल्फ-होस्ट होता है और आपकी अपनी AI keys से अनुवाद करता है।"
keywords:
  - crowdin विकल्प
  - crowdin alternatives
  - ओपन सोर्स crowdin विकल्प
  - crowdin कीमत
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: प्रारंभिक संस्करण
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript ऐप्स के लिए Crowdin का एक ओपन-सोर्स विकल्प

Crowdin एक परिपक्व ट्रांसलेशन मैनेजमेंट सिस्टम (TMS) है। यह लगभग हर फ़ाइल फ़ॉर्मेट पढ़ लेता है, इसके पास अनुवादकों का बड़ा समुदाय है, और सार्वजनिक ओपन-सोर्स प्रोजेक्ट्स के लिए यह मुफ़्त है। अगर आप एक ही जगह मोबाइल ऐप, PHP बैकएंड और हेल्प सेंटर का लोकलाइज़ेशन करते हैं, तो इसे बदलना आसान नहीं है।

यह पेज एक सीमित स्थिति के बारे में है: एक JavaScript या TypeScript ऐप, जिसमें ज़्यादातर अनुवाद अब AI मॉडल बनाता है और डेवलपर उनकी समीक्षा करते हैं। ऐसे में होस्टेड TMS एक sync step, प्रति शब्द का बिल और कोड के पास आपके कंटेंट की दूसरी कॉपी जोड़ देता है।

## विषय सूची

<TOC/>

## छोटा जवाब

Crowdin बनाए रखें अगर:

- आप JavaScript के अलावा भी कंटेंट अनुवाद करते हैं: Android XML, iOS strings, PHP, Office दस्तावेज़;
- स्वयंसेवक या एजेंसी के अनुवादक रोज़ Crowdin के एडिटर में काम करते हैं;
- आपका प्रोजेक्ट सार्वजनिक और ओपन सोर्स है, तो Free प्लान काफ़ी है।

Intlayer पर विचार करें अगर:

- आपका ऐप React, Next.js, Vue, Nuxt, Svelte, Angular, Solid या किसी दूसरे JavaScript फ़्रेमवर्क पर चलता है;
- ज़्यादातर अनुवाद AI करता है, और आप प्रति शब्द वाले प्लेटफ़ॉर्म की जगह सीधे मॉडल प्रोवाइडर को भुगतान करना चाहते हैं;
- आपको सेल्फ-होस्ट करना है, या आप चाहते हैं कि कंटेंट टाइप्ड हो और codebase में ही रिव्यू हो।

## Crowdin की कीमत

Crowdin hosted words के हिसाब से बिल करता है: आपकी source फ़ाइलों के शब्द, लक्ष्य भाषाओं की संख्या से गुणा किए हुए। 10 लक्ष्य भाषाओं वाले प्रोजेक्ट में 500 शब्दों की फ़ाइल 5,000 hosted words इस्तेमाल करती है।

10 दिसंबर 2026 को Crowdin के प्राइसिंग पेज पर दिए गए प्लान:

| प्लान     | कीमत (सालाना बिलिंग) | Hosted words                               |
| :------- | :------------------ | :----------------------------------------- |
| Free     | $0                  | 40,000, एक प्राइवेट प्रोजेक्ट, सार्वजनिक प्रोजेक्ट्स |
| Pro      | $75/माह से           | 80,000                                     |
| Team     | $450/माह से          | 500,000                                    |
| Business | अनुरोध पर            | कस्टम                                       |

10 भाषाओं में 8,000 source शब्दों वाला ऐप ही Pro प्लान भर देता है, और हर नया locale पूरे source को फिर से जोड़ता है।

## Crowdin और i18n लाइब्रेरीज़

Crowdin JavaScript i18n इकोसिस्टम के बड़े हिस्से को फ़ंड करता है:

- `next-intl` ने वर्ज़न 4.15 तक अपने README में Crowdin को पार्टनर के रूप में दिखाया;
- Lingui के README में Crowdin का पार्टनर लोगो है, और इसका दूसरा सबसे सक्रिय committer Crowdin में engineering lead है;
- Crowdin GitHub पर `vue-i18n` के maintainer को स्पॉन्सर करता है।

Crowdin ने ये प्रोजेक्ट नहीं खरीदे, और ये MIT लाइसेंस के तहत ही हैं। यह फ़ंडिंग इन्हें चालू रखती है, और साथ ही इनके roadmap को भी दिशा देती है। Crowdin अपने प्लेटफ़ॉर्म पर स्टोर और प्रोसेस होने वाले शब्दों से कमाता है, इसलिए जो लाइब्रेरी आपके repo में, आपके अपने मॉडल से, आपका ऐप मुफ़्त में अनुवाद कर दे, वह उसके मुख्य प्रोडक्ट से प्रतिस्पर्धा करेगी।

Intlayer प्रति शब्द कुछ नहीं बेचता। `fill` कमांड आपकी अपनी key से मॉडल को कॉल करती है, और सेल्फ-होस्टेड CMS वही कोड है जो क्लाउड वर्ज़न में है, बिना किसी सीमा के।

## Intlayer अलग क्या करता है

<iframe title="आपके वेब ऐप के लिए विज़ुअल एडिटर + CMS: Intlayer की व्याख्या" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer एक i18n लाइब्रेरी के रूप में शुरू हुआ और उसके चारों ओर एक CMS बना। जो हिस्से TMS की जगह लेते हैं:

- हर कॉम्पोनेंट अपने पास रखी `.content.ts` या JSON फ़ाइल में अपना कंटेंट घोषित करता है। टाइप्स उसी कंटेंट से जनरेट होते हैं, इसलिए कोई locale छूटने पर build फ़ेल होता है, और sync करने के लिए कोई रिमोट प्रोजेक्ट नहीं होता।
- `npx intlayer fill` नए या बदले हुए फ़ील्ड्स का अनुवाद आपकी अपनी OpenAI, Anthropic, Mistral या Gemini key से, या Ollama या LM Studio के ज़रिए लोकल मॉडल से करता है। भुगतान सीधे प्रोवाइडर को होता है।
- CMS और विज़ुअल एडिटर Docker images के रूप में आते हैं, या तो एक all-in-one कंटेनर या एक Compose stack। सब कुछ Apache-2.0 + Commons Clause है, सीट, शब्द या प्रोजेक्ट की कोई सीमा नहीं।
- विज़ुअल एडिटर में आप चलते हुए ऐप में किसी टेक्स्ट पर क्लिक करके उसे एडिट करते हैं। बदलाव सही कंटेंट फ़ाइल में वापस लिखा जाता है और आपके सामान्य रिव्यू से गुज़रता है।
- CI में `intlayer test` छूटे हुए अनुवादों की सूची देता है, और `intlayer scan` डिप्लॉय किए गए पेज का ऑडिट करता है: `hreflang`, canonical लिंक, `<html lang>`, और JavaScript में दूसरे locales का कितना कंटेंट जा रहा है।
- Compat adapters `next-intl`, `vue-i18n`, Lingui, `react-i18next` और `react-intl` के API बनाए रखते हैं, और आपकी JSON या PO फ़ाइलें जहाँ हैं वहीं रहती हैं।

- [सेल्फ-होस्टिंग गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
- [विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_visual_editor.md)
- [scan कमांड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/scan.md)
- [compat adapters](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compat/index.md)

## आमने-सामने

|                   | Crowdin                                       | Intlayer                                  |
| :---------------- | :-------------------------------------------- | :---------------------------------------- |
| लाइसेंस             | प्रोप्राइटरी प्लेटफ़ॉर्म, ओपन-सोर्स CLI और SDKs      | MIT (Studio: Apache 2.0 + Commons Clause) |
| होस्टिंग            | Crowdin क्लाउड                                 | मुफ़्त सेल्फ-होस्टिंग, या Intlayer क्लाउड         |
| बिलिंग             | Hosted words, प्लान के अनुसार                    | सेल्फ-होस्टेड पर मुफ़्त, सिर्फ़ मॉडल का बिल        |
| AI अनुवाद          | बिल्ट-इन, Crowdin के प्लान्स पर                   | आपकी अपनी key या लोकल मॉडल                |
| सच्चाई का स्रोत     | Crowdin प्रोजेक्ट, repo के साथ sync               | repo, वैकल्पिक रूप से CMS                     |
| टाइप सेफ़्टी         | आपकी i18n लाइब्रेरी पर निर्भर                    | कंटेंट से जनरेट                                |
| इन-कॉन्टेक्स्ट एडिटिंग | हाँ                                            | हाँ, कंटेंट फ़ाइलों में वापस लिखता है              |
| फ़ाइल फ़ॉर्मेट        | दर्जनों: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| प्लेटफ़ॉर्म           | सभी                                           | सिर्फ़ JavaScript फ़्रेमवर्क                    |
| मानव अनुवादक       | वेंडर मार्केटप्लेस और समुदाय                         | आपके अपने रिव्यूअर                            |
| i18n और SEO ऑडिट  | नहीं                                           | `intlayer scan`, Chrome एक्सटेंशन            |

## Intlayer कहाँ पीछे है

- यह सिर्फ़ JavaScript फ़्रेमवर्क्स को कवर करता है। PHP, Ruby, Python, Java, .NET, नेटिव iOS या नेटिव Android का सपोर्ट नहीं है। React Native और Expo सपोर्टेड हैं।
- कोई translation memory, glossary मैनेजर या वेंडर मार्केटप्लेस नहीं है। शब्दावली और टोन AI कॉन्फ़िगरेशन के `applicationContext` प्रॉम्प्ट में जाते हैं।
- सेल्फ-होस्टिंग में लाइसेंस का कोई खर्च नहीं, लेकिन बैकअप, अपग्रेड, मेल सर्वर और मॉडल का बिल आपकी ज़िम्मेदारी हैं।
- इकोसिस्टम छोटा है। Crowdin के पास डिज़ाइन टूल्स, हेल्प सेंटर्स और अनुवाद एजेंसियों के साथ सालों के इंटीग्रेशन हैं।

## Crowdin से माइग्रेट करना

<Steps>
<Step number={1} title="आख़िरी बार अपने अनुवाद डाउनलोड करें">

`crowdin download` चलाएँ ताकि आपके repo में हर locale का नया वर्ज़न हो।

</Step>
<Step number={2} title="अपनी मौजूदा लाइब्रेरी रखें">

अपनी लाइब्रेरी का compat adapter, या JSON या PO sync प्लगइन इंस्टॉल करें। कॉम्पोनेंट्स और मैसेज फ़ाइलें जैसी हैं वैसी रहती हैं।

- [sync JSON प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-json.md)
- [sync PO प्लगइन](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/plugins/sync-po.md)

</Step>
<Step number={3} title="पहले अपनी मशीन से, फिर CI से अनुवाद करें">

`intlayer.config.ts` में एक AI प्रोवाइडर जोड़ें, `npx intlayer fill` चलाएँ और diff रिव्यू करें। फिर हर pull request पर CI में वही कमांड चलाएँ।

- [CI/CD गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)

</Step>
<Step number={4} title="ज़रूरत हो तो गैर-डेवलपर्स को एडिटर दें">

डेवलपर्स के कंटेंट के लिए विज़ुअल एडिटर चलाएँ, या मार्केटिंग टीम के कंटेंट के लिए CMS सेल्फ-होस्ट करें।

</Step>
</Steps>

<iframe title="Intlayer का उपयोग करके अपने next-intl JSON अनुवादों को स्वचालित कैसे करें" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="क्या Crowdin ओपन सोर्स है?">

नहीं। प्लेटफ़ॉर्म प्रोप्राइटरी है। इसकी CLI और कई SDKs GitHub पर ओपन सोर्स हैं, और सार्वजनिक ओपन-सोर्स प्रोजेक्ट्स प्लेटफ़ॉर्म मुफ़्त में इस्तेमाल कर सकते हैं।

</Question>

<Question title="क्या Crowdin का कोई मुफ़्त विकल्प है?">

JavaScript ऐप्स के लिए, सेल्फ-होस्टेड Intlayer मुफ़्त है और इस्तेमाल की कोई सीमा नहीं है, आप सिर्फ़ अपने AI प्रोवाइडर को भुगतान करते हैं। किसी भी फ़ाइल फ़ॉर्मेट के लिए, Weblate GPL के तहत पूरी तरह ओपन-सोर्स TMS है, जो Crowdin के काम करने के तरीके के ज़्यादा क़रीब है। Tolgee open core है: ज़्यादातर कोड Apache-2.0 है, और एंटरप्राइज़ फ़ीचर्स के लिए लाइसेंस key चाहिए।

</Question>

<Question title="क्या Crowdin का कोई सस्ता विकल्प है जो मानव अनुवादकों की जगह AI इस्तेमाल करता है?">

हाँ। Intlayer में AI कॉल सीधे आपकी मशीन या CI से आपके प्रोवाइडर तक जाती है, इसलिए अनुवाद की लागत उतनी ही होती है जितना मॉडल tokens के लिए लेता है, प्रति शब्द कोई मार्कअप नहीं।

</Question>

<Question title="Crowdin या Lokalise?">

दोनों होस्टेड TMS हैं जो शब्दों के हिसाब से बिल करते हैं, लेकिन गिनती अलग है। Crowdin hosted words गिनता है, यानी स्टोर किए गए शब्द गुणा लक्ष्य भाषाएँ। Lokalise processed words गिनता है, यानी हर बनाया या अपडेट किया गया शब्द, AI या मशीन अनुवाद से भी। स्थिर कंटेंट में Lokalise का मॉडल फ़ायदेमंद है, बार-बार अपडेट में Crowdin का। [Lokalise विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/Lokalise.md) देखें।

- [Lokalise विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="क्या मैं next-intl, Lingui या vue-i18n रख सकता हूँ?">

हाँ। Compat adapters उनका API बनाए रखते हैं, इसलिए आप पहले CLI, एडिटर और CMS अपना सकते हैं, और कॉम्पोनेंट्स बाद में चाहें तो माइग्रेट कर सकते हैं।

</Question>

</FAQ>

## आगे पढ़ें

- [Phrase विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/phrase.md)
- [Lokalise विकल्प](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/l10n_platform_alternative/Lokalise.md)
- [CI/CD में अनुवाद ऑटोमेट करना](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [React के लिए सबसे अच्छी i18n लाइब्रेरी](https://github.com/aymericzip/intlayer/blob/main/docs/blog/hi/how_to_pick_react_i18n_library.md)
