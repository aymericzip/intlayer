---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio नेविगेशन: हर पेज और सेटिंग कहाँ मिलेगी"
description: "हर काम के लिए सही Intlayer Studio URL पाएँ: एक्सेस कुंजी बनाएँ, सदस्य जोड़ें, शब्दकोश प्रबंधित करें, environment बदलें, प्लान बदलें या खाता हटाएँ।"
keywords:
  - Intlayer Studio
  - नेविगेशन
  - डैशबोर्ड
  - एक्सेस कुंजियाँ
  - सदस्य
  - शब्दकोश
  - खाता सेटिंग्स
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio नेविगेशन

[Intlayer Studio](https://studio.intlayer.org) में हर काम का सीधा URL।

Self-hosted? `https://studio.intlayer.org` को अपने URL से बदलें। path वही रहते हैं।

## विषय सूची

<TOC/>

## शुरू करने से पहले: संगठन, प्रोजेक्ट, environment

Studio के तीन स्तर हैं:

- **संगठन** में सदस्य, प्लान और प्रोजेक्ट होते हैं।
- **प्रोजेक्ट** में एक एप्लिकेशन की सामग्री, एक्सेस कुंजियाँ और कॉन्फ़िगरेशन होते हैं।
- **Environment** (`production`, `staging`…) में प्रोजेक्ट की सामग्री का अपना संस्करण होता है।

Studio URL में प्रोजेक्ट का नाम नहीं होता। **हर पेज ऊपरी बार में चुने गए संगठन, प्रोजेक्ट और environment को दिखाता है**: यदि कोई लिंक गलत सामग्री खोले, तो पहले उन्हें जाँचें।

<StudioView page="overview" highlight="projects" />

## काम के अनुसार पेज खोजें

### खाता

| मैं चाहता हूँ…                         | यहाँ जाएँ                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| साइन इन करना                       | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| खाता बनाना                         | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| भूला हुआ पासवर्ड रीसेट करना            | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| अपना नाम, अवतार या पासवर्ड बदलना    | [/profile](https://studio.intlayer.org/profile)                                 |
| 2FA चालू करना या पासकी जोड़ना        | [/profile](https://studio.intlayer.org/profile)                                 |
| GitHub, GitLab या Google कनेक्ट करना | [/profile](https://studio.intlayer.org/profile), **जुड़े खाते**                     |
| अपना खाता हटाना                    | [/profile](https://studio.intlayer.org/profile), नीचे **खाता हटाएं**              |

देखें [अपना खाता प्रबंधित करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/account.md)।

### प्रोजेक्ट

| मैं चाहता हूँ…                                      | यहाँ जाएँ                                                                       |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| प्रोजेक्ट बनाना, खोलना या नाम बदलना                | [/projects](https://studio.intlayer.org/projects)                             |
| एक्सेस कुंजी बनाना, रीफ़्रेश करना या हटाना             | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| प्रोजेक्ट में सदस्य जोड़ना, उसका एक्सेस सीमित करना       | [/projects#members](https://studio.intlayer.org/projects#members)             |
| भाषाएँ या एप्लिकेशन URL बदलना                      | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| environment बनाना, माइग्रेट करना या हटाना         | [/projects#general](https://studio.intlayer.org/projects#general)             |
| अपनी AI API key इस्तेमाल करना, auto-fill चालू करना | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Git रिपॉजिटरी, CI या webhooks कनेक्ट करना         | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| हर दिन का AI उपयोग और स्टोरेज देखना                | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| प्रोजेक्ट हटाना                                    | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

देखें [प्रोजेक्ट प्रबंधित करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md) और [एक्सेस कुंजियाँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md)।

### संगठन

| मैं चाहता हूँ…                                | यहाँ जाएँ                                                                           |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| संगठन का नाम बदलना                         | [/organization#general](https://studio.intlayer.org/organization#general)         |
| सदस्य को आमंत्रित करना या हटाना, भूमिका बदलना | [/organization#members](https://studio.intlayer.org/organization#members)         |
| प्लान बदलना, invoice देखना                  | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| AI क्रेडिट और स्टोरेज देखना                    | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| SSO सेट करना                               | [/organization#security](https://studio.intlayer.org/organization#security)       |
| अपने provider से ईमेल भेजना                   | [/organization#email](https://studio.intlayer.org/organization#email)             |
| संगठन हटाना                                | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

देखें [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md) और [अपना संगठन प्रबंधित करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/organization.md)।

### सामग्री

| मैं चाहता हूँ…                                   | यहाँ जाएँ                                               |
| -------------------------------------------- | ----------------------------------------------------- |
| अनुवाद की प्रगति देखना                          | [/](https://studio.intlayer.org), **अवलोकन** पेज       |
| शब्दकोश बनाना, संपादित करना या हटाना           | [/dictionary](https://studio.intlayer.org/dictionary) |
| एक शब्दकोश खोलना                              | `/dictionary/<dictionary-key>`                        |
| कई शब्दकोशों का साथ-साथ अनुवाद करना             | [/translate](https://studio.intlayer.org/translate)   |
| सीधे अपनी साइट पर सामग्री संपादित करना          | [/editor](https://studio.intlayer.org/editor)         |
| संग्रह प्रबंधित करना                             | [/collection](https://studio.intlayer.org/collection) |
| वेरिएंट प्रबंधित करना                            | [/variants](https://studio.intlayer.org/variants)     |
| टैग से AI को निर्देश देना                         | [/tags](https://studio.intlayer.org/tags)             |
| AI जिस शब्दावली का पालन करे उसे सेट करना         | [/glossary](https://studio.intlayer.org/glossary)     |
| छवियाँ अपलोड करना                             | [/assets](https://studio.intlayer.org/assets)         |
| टेबल और रिकॉर्ड देखना                           | [/database](https://studio.intlayer.org/database)     |
| रिकॉर्ड import या export करना                 | `/database/<table>`                                   |
| कोई भी दूसरी सूची JSON में import या export करना | उसके टूलबार में **JSON इम्पोर्ट करें** और **JSON एक्सपोर्ट करें** |
| टेबल का schema पढ़ना                           | `/database/<table>/schema`                            |
| टेबल खाली करना या हटाना                       | `/database/<table>/settings`                          |

देखें [सामग्री प्रबंधित करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/content.md) और [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md)।

### रिलीज़ और माप

| मैं चाहता हूँ…                               | यहाँ जाएँ                                                                     | गाइड                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| feature flag बदलना                       | [/flags](https://studio.intlayer.org/flags)                                 | [फ़ीचर फ़्लैग](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md)                      |
| A/B test देखना या शुरू करना                 | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)                      |
| A/B test बनाना                           | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md)                      |
| विज़िटर, पेज और भाषाएँ देखना                 | [/analytics](https://studio.intlayer.org/analytics)                         | [एनालिटिक्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md)                         |
| `track()` से भेजे गए goals देखना             | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [एनालिटिक्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md)                         |
| कन्वर्ज़न फ़नल बनाना                         | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [एनालिटिक्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md#फ़नल)                     |
| एनालिटिक्स डेटा हटाना                      | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [एनालिटिक्स](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/analytics.md#डेटा-हटाएं)                |
| किसी A/B टेस्ट के नतीजे रीसेट करना            | `/experiments/<experiment-key>/setup`                                       | [A/B testing](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/ab_testing.md#चल-रहे-प्रयोग-को-बदलना) |
| अपनी साइट की i18n SEO समस्याएँ स्कैन करना    | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                 |
| अपनी GitHub रिपॉजिटरी ऑनलाइन संपादित करना | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                 |

## इंटरफ़ेस में घूमना

### ऊपरी बार

- **संगठन, प्रोजेक्ट और environment मेन्यू**: इनके बीच स्विच करें, या संगठन या प्रोजेक्ट बनाएँ। environment मेन्यू तभी खुलता है जब प्रोजेक्ट में कई environments हों।
- **एप्लिकेशन मेनू**: तब दिखता है जब `auth.applicationURL` में कई URL हों। यह वह URL चुनता है जिसे विज़ुअल एडिटर, स्कैनर और विज़िट लिंक खोलते हैं। Analytics का अपना डोमेन फ़िल्टर रहता है।
- **खोज** (`Ctrl + K` या `⌘ K`): कोई भी पेज, शब्दकोश, डेटाबेस टेबल या टैग खोलता है, और theme बदलता है।
- **Usage ring**: बचे हुए AI क्रेडिट और स्टोरेज।
- **एआई सहायक**: आपके प्रोजेक्ट के बारे में सवालों के जवाब देता है और बदलाव कर सकता है, जिन्हें पहले आप मंज़ूर करते हैं।

पेज किस काम का है यह देखने और उसकी गाइड खोलने के लिए पेज के शीर्षक के पास वाले जानकारी आइकन (**इस पेज के बारे में**) पर क्लिक करें।

Studio की भाषा और theme पेज के नीचे हैं।

<StudioView page="assistant" />

### साइडबार

साइडबार पेजों को **सामग्री**, **डेवलपमेंट**, **इनसाइट्स** और **सेटिंग्स** में समूहित करता है।

- मौजूदा प्रोजेक्ट छोड़कर सूची देखने के लिए **सभी प्रोजेक्ट पर वापस जाएं** पर क्लिक करें। वहाँ से **सभी संगठनों पर वापस जाएं** आपके संगठन दिखाता है।
- अपनी प्रोफ़ाइल खोलने, दूसरा खाता जोड़ने या लॉग आउट करने के लिए नीचे अपने ईमेल पर क्लिक करें।
- किसी शब्दकोश, टैग, टेबल या editor पेज पर कर्सर ले जाएँ और उसे pin करने या नाम बदलने के लिए **और कार्रवाइयाँ** खोलें। क्रम बदलने के लिए आइटम को drag करें।
- कोई शब्दकोश, टैग, टेबल या डेटाबेस रिकॉर्ड खोलें और उसे साइडबार में रखने के लिए pin आइकन (**साइडबार में पिन करें**) पर क्लिक करें।
- साइडबार छोटा करने के लिए `Alt + ←` दबाएँ।

<StudioView page="dictionary" />

### छिपा हुआ अनुभाग दिखाना

डिफ़ॉल्ट रूप से छिपे हुए:

| अनुभाग                           | कैसे दिखाएँ                                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| डेटाबेस, वेरिएंट, फ़ीचर फ़्लैग, A/B टेस्ट | आपके push किए गए configuration में घोषित होने पर दिखते हैं। पहले दिखाने के लिए सेटिंग्स आइकन (**दिखने वाले अनुभाग**) पर क्लिक करें।                                              |
| संग्रह, टैग                        | जब कोई शब्दकोश इन्हें इस्तेमाल करता है तब दिखते हैं। पहले दिखाने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें।                                                                      |
| शब्दावली                         | शुरू में हमेशा छिपा रहता है। दिखाने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें।                                                                                              |
| संपादक                           | आपके push किए गए configuration में `editor.enabled` के `true` होने पर दिखता है। पहले दिखाने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें।                                       |
| IDE                             | [/projects#repository](https://studio.intlayer.org/projects#repository) में GitHub रिपॉजिटरी कनेक्ट होने पर दिखता है। पहले दिखाने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें। |
| एसेट्स                            | प्रोजेक्ट में कोई asset होने पर दिखता है। पहला asset अपलोड करने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें।                                                                   |
| स्कैनर                            | प्रोजेक्ट का एप्लिकेशन URL public होने पर दिखता है। `localhost` URL स्कैन नहीं किया जा सकता।                                                                            |
| एनालिटिक्स                       | आपके push किए गए configuration में `@intlayer/analytics` चालू होने पर, या visits इकट्ठा होने पर दिखता है। पहले दिखाने के लिए **दिखने वाले अनुभाग** इस्तेमाल करें।               |

**शब्दकोश** और **अनुवाद** डिफ़ॉल्ट रूप से दिखते हैं। किसी एक को छिपाने के लिए **दिखने वाले अनुभाग** में उसका चेक हटाएँ।

अपनी `intlayer.config.ts` से ये डिफ़ॉल्ट अपडेट करने के लिए `npx intlayer config push` चलाएँ। आप फिर भी **दिखने वाले अनुभाग** में किसी भी अनुभाग को चेक या अनचेक कर सकते हैं: आपका ब्राउज़र आपकी पसंद याद रखता है, जब तक कोई push डिफ़ॉल्ट न बदल दे।

आपकी भूमिका भी कोई अनुभाग छिपा सकती है: डेटाबेस, फ़ीचर फ़्लैग और A/B टेस्ट के लिए संबंधित read अनुमति चाहिए।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="/projects सूची के बजाय एक प्रोजेक्ट की सेटिंग्स क्यों खोलता है?">

एक प्रोजेक्ट चुना हुआ है। सूची देखने के लिए साइडबार के ऊपर **सभी प्रोजेक्ट पर वापस जाएं** पर क्लिक करें।

</Question>
<Question title="लिंक खोलने पर मैं प्रोजेक्ट या संगठन पेज पर क्यों पहुँचता हूँ?">

पेज को एक प्रोजेक्ट चाहिए और कोई चुना नहीं गया है। एक संगठन, फिर प्रोजेक्ट चुनें और लिंक दोबारा खोलें।

</Question>
<Question title="कोई बटन निष्क्रिय या कोई अनुभाग गायब क्यों है?">

आपकी भूमिका इस कार्रवाई की अनुमति नहीं देती। उदाहरण के लिए, प्रोजेक्ट हटाने का विकल्प केवल प्रोजेक्ट एडमिन को दिखता है। देखें [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md)।

</Question>

</FAQ>
