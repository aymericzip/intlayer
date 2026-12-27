---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio में सामग्री प्रबंधित करें: शब्दकोश और अनुवाद"
description: "Intlayer Studio में शब्दकोश बनाएँ, संपादित करें, अनुवाद करें, मर्ज करें और हटाएँ, अपनी साइट पर सामग्री संपादित करें, और टैग, संग्रह व वेरिएंट से उसे व्यवस्थित करें।"
keywords:
  - शब्दकोश
  - अनुवाद
  - सामग्री प्रबंधन
  - विज़ुअल एडिटर
  - टैग
  - संग्रह
  - वेरिएंट
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - content
author: aymericzip
---

# Intlayer Studio में सामग्री प्रबंधित करें

सामग्री शब्दकोशों में रहती है। उन्हें सूची से संपादित करें, साथ-साथ अनुवाद करें, या सीधे अपनी साइट पर संपादित करें।

| पेज                                                    | किस काम के लिए                             |
| ----------------------------------------------------- | ----------------------------------------- |
| [/](https://studio.intlayer.org)                      | अनुवाद की प्रगति और क्या छूटा है, देखना         |
| [/dictionary](https://studio.intlayer.org/dictionary) | शब्दकोश खोजना, बनाना, संपादित करना और हटाना |
| [/translate](https://studio.intlayer.org/translate)   | एक ही पेज पर कई शब्दकोशों का अनुवाद करना      |
| [/editor](https://studio.intlayer.org/editor)         | अपनी चल रही साइट पर सामग्री संपादित करना    |

चारों पेज ऊपरी बार में चुने गए environment का उपयोग करते हैं। संपादन से पहले उसे जाँच लें।

> प्रोजेक्ट सदस्य शब्दकोश बना और संपादित कर सकते हैं, लेकिन उन्हें केवल एडमिन हटा सकते हैं। समीक्षक अनुवाद संपादित करते हैं, स्रोत भाषा नहीं। देखें [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md#प्रोजेक्ट-भूमिकाएँ)।

## विषय सूची

<TOC/>

## शब्दकोश जोड़ना

- **अपने कोड से**: [`npx intlayer dictionary push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/push.md) चलाएँ।
- **Studio से**: [/dictionary](https://studio.intlayer.org/dictionary) खोलें, **बनाएं** पर क्लिक करें और एक key दर्ज करें। आपका एप्लिकेशन इसी key से शब्दकोश पढ़ता है।

<StudioView page="dictionary" highlight="create" />

## शब्दकोश संपादित करना

[सूची](https://studio.intlayer.org/dictionary) में किसी शब्दकोश पर क्लिक करें, या `/dictionary/<dictionary-key>` खोलें। पेज में ये टैब हैं:

- **सामग्री**: फ़ील्ड और उनके अनुवाद।
- **विवरण**: शीर्षक, विवरण, टैग, location और प्रकार।
- **मेटाडेटा**: अतिरिक्त डेटा, जैसे slug या तारीख।

फ़ील्ड संपादित करें, फिर **बदलाव सहेजें** पर क्लिक करें। सहेजने से पहले हर बदलाव की समीक्षा के लिए बटन पर कर्सर ले जाएँ। **बदलाव छोड़ें** सहेजे गए संस्करण पर वापस ले जाता है।

आपकी साइट नई सामग्री अगले build पर दिखाती है, या [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/live-sync.md) के साथ तुरंत।

## सामग्री का अनुवाद करना

- **एक शब्दकोश**: **सामग्री** टैब में **अनुपलब्ध** पर फ़िल्टर करें, फिर अनुवाद लिखें या किसी पंक्ति या कॉलम को भरने के लिए AI बटन इस्तेमाल करें। सहेजने से पहले AI के मानों की समीक्षा करें।
- **कई शब्दकोश**: [/translate](https://studio.intlayer.org/translate) खोलें, संपादन करें, फिर **सभी सहेजें** पर क्लिक करें।
- **अपने आप**: [auto-fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#ai-और-auto-fill-सेट-करना) चालू करें। इसके बाद ऊपरी बार में **अनुवाद स्थिति** बटन दिखता है और चल रहे jobs दिखाता है।

AI अनुवाद आपके संगठन के [AI क्रेडिट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/organization.md#ai-क्रेडिट-और-स्टोरेज-पर-नज़र-रखना) इस्तेमाल करता है, जब तक प्रोजेक्ट की अपनी AI API key न हो।

<StudioView page="translate" />

## अपनी साइट पर सामग्री संपादित करना

[/editor](https://studio.intlayer.org/editor) खोलें। Studio आपका एप्लिकेशन दिखाता है: किसी टेक्स्ट का शब्दकोश संपादित करने के लिए उसे देर तक दबाएँ, या `Ctrl`/`⌘` + क्लिक करें।

इस पेज के लिए [प्रोजेक्ट कॉन्फ़िगरेशन](https://studio.intlayer.org/projects#configuration) में एप्लिकेशन URL, और आपके एप्लिकेशन में `@intlayer/editor` package चाहिए। देखें [सेटअप गाइड](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md#एडिटर-और-एनालिटिक्स-पैकेज-इंस्टॉल-करें)।

<StudioView page="editor" />

## शब्दकोश हटाना

- **एक**: उसे खोलें और **शब्दकोश हटाएं** पर क्लिक करें, फिर पुष्टि के लिए बटन दबाए रखें।
- **कई**: [सूची](https://studio.intlayer.org/dictionary) में उन्हें चुनें, **हटाएं** पर क्लिक करें, फिर पुष्टि के लिए बटन दबाए रखें।

Studio में शब्दकोश हटाने से आपके कोड की `.content` फ़ाइल नहीं हटती।

## डुप्लीकेट मर्ज करना

यदि दो शब्दकोशों की key एक ही है, तो [सूची](https://studio.intlayer.org/dictionary) के ऊपर **मर्ज करें** बटन दिखता है। चुनें कि किसे रखना है: उसके मान लागू होते हैं, और दूसरा हटा दिया जाता है।

## टैग, संग्रह और वेरिएंट से व्यवस्थित करना

| पेज                                                    | किस काम के लिए                                                                                                                                               |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [/tags](https://studio.intlayer.org/tags)             | शब्दकोशों का समूह बनाना और AI को निर्देश देना, जैसे कोई tone या glossary                                                                                            |
| [/collection](https://studio.intlayer.org/collection) | एक key साझा करने वाले आइटम की सूचियाँ प्रबंधित करना। देखें [संग्रह](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/collections.md) |
| [/variants](https://studio.intlayer.org/variants)     | एक ही सामग्री के कई संस्करण प्रबंधित करना। देखें [वेरिएंट](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dynamic_dictionaries/variants.md)             |

इन पेजों को साइडबार से छिपाया जा सकता है। देखें [छिपा हुआ अनुभाग दिखाना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md#छिपा-हुआ-अनुभाग-दिखाना)।

## छवियाँ अपलोड करना

[/assets](https://studio.intlayer.org/assets) खोलें, **छवि अपलोड करें** पर क्लिक करें, फिर छवि को अपनी सामग्री में उपयोग करने के लिए **URL कॉपी करें**।

नाम से छवि खोजने के लिए सर्च बार, और grid व सूची के बीच बदलने के लिए **प्रदर्शन मोड** इस्तेमाल करें।

### हर भाषा के लिए अलग छवि दिखाना

बहुभाषी प्रोजेक्ट में हर अपलोड के बाद **भाषाएँ** खुलता है। मौजूदा छवि के लिए उसके कार्ड पर **भाषाएँ** आइकन पर क्लिक करें। किसी भाषा की छवि सेट करने के लिए उसके आगे **छवि जोड़ें** पर क्लिक करें।

किसी छवि के संस्करण देखने के लिए उस पर **बड़ा देखें** पर क्लिक करें: पहले डिफ़ॉल्ट छवि, फिर हर भाषा की, जिसे आप वहीं से बदल या हटा सकते हैं।

सामग्री में उपयोग किया गया URL नहीं बदलता। छवि इस क्रम में चुनी जाती है:

1. `locale` search param: `https://…/image.png?locale=fr`
2. विज़िटर की `INTLAYER_LOCALE` cookie
3. डिफ़ॉल्ट छवि

यदि `fr-CA` की अपनी छवि नहीं है, तो वह `fr` की छवि इस्तेमाल करता है। यदि भाषा जोड़ने से पहले URL उपयोग में था, तो cache एक घंटे तक पुरानी छवि दिखा सकते हैं।

> ब्राउज़र cookie केवल उसी domain को भेजता है जिसके लिए वह सेट की गई थी। यदि आपकी साइट और Intlayer API अलग-अलग domain पर हैं (hosted संस्करण में हमेशा ऐसा होता है), तो URL में `?locale=` जोड़ें।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="मेरा शब्दकोश सूची में क्यों नहीं है?">

ऊपरी बार में प्रोजेक्ट और environment, फिर सूची के फ़िल्टर जाँचें। यदि शब्दकोश केवल आपके कोड में है, तो पहले उसे push करें।

</Question>
<Question title="मैं शब्दकोश को संपादित या सहेज क्यों नहीं पा रहा?">

शब्दकोश बनाने और संपादित करने के लिए प्रोजेक्ट पर **एडमिन** या **सदस्य** भूमिका चाहिए। समीक्षक केवल अनुवाद संपादित कर सकते हैं, स्रोत भाषा नहीं, और कुछ भाषाओं तक सीमित सदस्य केवल उन्हीं को संपादित करता है। कुछ फ़ील्ड read-only भी होते हैं क्योंकि वे आपके कोड से आते हैं।

</Question>
<Question title="मुझे शब्दकोश इस्तेमाल करना चाहिए या डेटाबेस टेबल?">

अपने इंटरफ़ेस के टेक्स्ट के लिए शब्दकोश, और अपने डेटा, जैसे प्रोडक्ट या लेख, के लिए [टेबल](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md#डिक्शनरी-या-टेबल?) इस्तेमाल करें।

</Question>

</FAQ>

## उपयोगी लिंक

- [Studio में सब कुछ कहाँ मिलेगा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md)
- [Intlayer Studio सेटअप](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_studio.md)
- [फ़ीचर फ़्लैग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md)
