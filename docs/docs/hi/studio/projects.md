---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio प्रोजेक्ट प्रबंधित करें: Environments, Git और सेटिंग्स"
description: "Intlayer Studio प्रोजेक्ट बनाएँ, उसकी भाषाएँ और एप्लिकेशन URL बदलें, environments जोड़ें, Git रिपॉजिटरी कनेक्ट करें, AI सेट करें और प्रोजेक्ट हटाएँ।"
keywords:
  - प्रोजेक्ट
  - Environments
  - Git रिपॉजिटरी
  - कॉन्फ़िगरेशन
  - Webhooks
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Intlayer Studio में प्रोजेक्ट प्रबंधित करें

प्रोजेक्ट में एक एप्लिकेशन की सामग्री, एक्सेस कुंजियाँ और कॉन्फ़िगरेशन होते हैं।

हर एप्लिकेशन के लिए एक प्रोजेक्ट रखने से एनालिटिक्स, feature flags और एक्सेस कुंजियाँ अलग रहती हैं। प्रोजेक्ट [शब्दकोश साझा कर सकते हैं](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/content_file.md#projectids-string)।

**कहाँ:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects)। यह चुने गए प्रोजेक्ट की सेटिंग्स दिखाता है, जिनके अनुभाग साइडबार में होते हैं, या कोई प्रोजेक्ट न चुना हो तो प्रोजेक्ट सूची। सूची पर लौटने के लिए साइडबार में **सभी प्रोजेक्ट पर वापस जाएं** पर क्लिक करें।

## विषय सूची

<TOC/>

## प्रोजेक्ट खोजना

सूची में नाम से खोजें, फिर प्रोजेक्ट खोलने के लिए उस पर क्लिक करें। किसी अन्य पेज से स्विच करने के लिए ऊपरी बार में प्रोजेक्ट मेन्यू खोलें।

नाम के आगे का logo प्रोजेक्ट का framework है। TanStack Start के लिए यह UI library होती है: React या Solid। Studio इसे पहचानता है, और एप्लिकेशन URL सेट या बदलने पर प्रोजेक्ट का screenshot लेता है। [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/configuration.md) इसे आपके `package.json` से पढ़ता है। तब तक Studio नाम का पहला अक्षर दिखाता है।

## प्रोजेक्ट बनाना

सूची में **परियोजना बनाएं** पर क्लिक करें, या ऊपरी बार में प्रोजेक्ट मेन्यू खोलकर **नए प्रोजेक्ट का निर्माण करें** पर क्लिक करें। फिर इनमें से कोई एक चुनें:

- **Git रिपॉजिटरी import करें**: Studio आपकी `intlayer.config` खोजता है और उससे प्रोजेक्ट बनाता है।
- **एक खाली प्रोजेक्ट से शुरू करें**: एक नाम दर्ज करें।

रिपॉजिटरी जैसा नाम पढ़ने योग्य नाम बन जाता है: `intlayer-vite-react-template` से **Intlayer Vite React Template** बनता है। प्रोजेक्ट का नाम बदलने के लिए [/projects#general](https://studio.intlayer.org/projects#general) खोलें।

प्रोजेक्ट की संख्या आपके [प्लान](https://studio.intlayer.org/pricing) पर निर्भर करती है। इसके बाद अपना एप्लिकेशन कनेक्ट करने के लिए [एक्सेस कुंजी बनाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md)।

## कॉन्फ़िगरेशन बदलना

**कहाँ:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

इस अनुभाग में प्रोजेक्ट की भाषाएँ, एप्लिकेशन URL और AI सेटिंग्स होती हैं। इन्हें अपडेट करने के लिए:

- अपने कोड से [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/configuration.md) के साथ push करें।
- प्रोजेक्ट एडमिन के रूप में अनुभाग के बटन इस्तेमाल करें: **कॉन्फ़िगरेशन संपादित करें**, **कॉन्फ़िगरेशन फ़ाइल अपलोड करें** या **रिपॉजिटरी से आयात करें**। ये प्रोजेक्ट में कॉन्फ़िगरेशन होने पर दिखते हैं।

<StudioView page="projects#configuration" highlight="locales" />

[विज़ुअल एडिटर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/content.md#अपनी-साइट-पर-सामग्री-संपादित-करना) को एप्लिकेशन URL चाहिए।

## Environments का उपयोग करना

**कहाँ:** [/projects#general](https://studio.intlayer.org/projects#general), **परिवेश** के अंतर्गत

हर environment की अपनी सामग्री होती है। `production` हमेशा मौजूद रहता है और हटाया नहीं जा सकता। Environment केवल प्रोजेक्ट एडमिन बना, माइग्रेट या हटा सकते हैं।

- **बनाना**: **परिवेश जोड़ें** पर क्लिक करें, `staging` जैसा नाम दर्ज करें, फिर **बनाएं** पर क्लिक करें।
- **बदलना**: सूची में उसे चुनें, या ऊपरी बार के environment मेन्यू का उपयोग करें।
- **URL सेट करना**: pencil आइकन पर क्लिक करें और वह पता दर्ज करें जहाँ ऐप चलता है, जैसे `https://my-app-staging.vercel.app`। तब एनालिटिक्स, विज़ुअल एडिटर और public key वाले ब्राउज़र requests उस domain पर काम करते हैं। URL न होने पर environment प्रोजेक्ट का URL इस्तेमाल करता है।
- **सामग्री कॉपी करना**: **माइग्रेट करें** पर क्लिक करें, source और target चुनें, फिर क्या कॉपी करना है। **केवल लापता भरें** target की मौजूदा सामग्री बनाए रखता है, **सभी को ओवरराइट करें** उसे बदल देता है।
- **हटाना**: trash आइकन पर क्लिक करें, फिर पुष्टि के लिए बटन दबाए रखें। Environment की सामग्री और सेटिंग्स खो जाती हैं।

CLI में `--env staging` से `.env.staging` लोड होती है:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging` कॉन्फ़िगरेशन को environment पर सहेजता है, जिसमें `auth.applicationURL` शामिल है। प्रोजेक्ट की सेटिंग्स नहीं बदलतीं।

<StudioView page="projects#general" highlight="environments" />

## AI और auto-fill सेट करना

**कहाँ:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **OpenRouter का उपयोग करें**: AI features को अपनी OpenRouter API key और model पर चलाएँ। वे आपके प्लान के AI क्रेडिट इस्तेमाल करना बंद कर देते हैं।
- **पुश पर स्वतः भरें**: शब्दकोश बदलने पर छूटी हुई सामग्री का अपने आप अनुवाद करें।

<StudioView page="projects#ai" highlight="auto-fill" />

अपने codebase से अनुवाद करने के लिए [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/autoFill.md) देखें।

## Git रिपॉजिटरी कनेक्ट करना

**कहाँ:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio GitHub, GitLab (self-hosted सहित), Bitbucket, Codeberg और Gitee को support करता है। किसी provider पर क्लिक करें: यदि आपका खाता अभी कनेक्ट नहीं है, तो उसका authorization पेज तुरंत खुलता है। फिर रिपॉजिटरी चुनें। यदि उसमें Intlayer की एक ही कॉन्फ़िगरेशन फ़ाइल है, तो Studio बिना पूछे उसका उपयोग करता है।

कनेक्ट होने के बाद, यदि प्रोजेक्ट में कोई [एक्सेस कुंजी](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md) नहीं है, तो एक dialog उसे बनाने का सुझाव देता है।

आप यह भी कर सकते हैं:

- **ब्रांच बदलना**: कनेक्टेड रिपॉजिटरी में **ब्रांच** संपादित करें, फिर **सहेजें** पर क्लिक करें। ब्रांच में कॉन्फ़िगरेशन फ़ाइल होनी चाहिए।
- **Studio संपादनों को रिपॉज़िटरी में कमिट करें**: जब `hybrid` location वाला शब्दकोश Studio में संपादित होता है, तो उसकी `.content` फ़ाइल अपडेट और commit की जाती है।
- **कंपोनेंट कोड को अनुवाद संदर्भ के रूप में उपयोग करें**: जब Studio [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/compiler.md) द्वारा extract किए गए शब्दकोश का अनुवाद करता है, तो AI को रिपॉजिटरी से component का source मिलता है, इसलिए उसे पता होता है कि हर टेक्स्ट कहाँ दिखता है। CSS classes हटा दी जाती हैं और पहचाने गए secrets छिपा दिए जाते हैं। डिफ़ॉल्ट रूप से चालू।
- **CI कॉन्फ़िगर करें**: जाँचें कि रिपॉजिटरी में CI workflow है या नहीं, और ऐसा workflow जोड़ें जो सामग्री बदलने पर आपका एप्लिकेशन build करे।
- **वेबहुक जोड़ें**: सामग्री बदलने पर Vercel, Netlify या अपनी pipeline को कॉल करें।

<StudioView page="projects#repository" highlight="provider" />

देखें [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/CI_CD.md)।

## प्रोजेक्ट का उपयोग देखना

**कहाँ:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **एआई उपयोग**: पिछले 7, 30 या 90 दिनों के क्रेडिट, tokens और requests, दिन के हिसाब से। आपकी अपनी AI API key पर हुए calls tokens में गिने जाते हैं, क्रेडिट में नहीं।
- **सुविधाएँ**, **मॉडल** और **एक्सेस कुंजियाँ** इस उपयोग को बाँटकर दिखाते हैं। सदस्य केवल अपनी बनाई हुई एक्सेस कुंजियाँ देखते हैं।
- **सदस्य** हर सदस्य का उपयोग दिखाता है, केवल एडमिन को।
- **स्टोरेज**: प्रोजेक्ट की डेटाबेस टेबल और assets का आकार, और संगठन के प्लान में बचा कोटा। Self-hosted instance में स्टोरेज की कोई सीमा नहीं होती, इसलिए यह छिपा रहता है।

संगठन एडमिन सभी प्रोजेक्ट एक साथ देखने के लिए **प्रोजेक्ट** से **संगठन** पर स्विच कर सकते हैं।

<StudioView page="projects#usage" />

## प्रोजेक्ट हटाना

> [!WARNING]
> इसे वापस नहीं लिया जा सकता। प्रोजेक्ट की हर चीज़, हर environment में, हटा दी जाती है: शब्दकोश, टैग, assets और उनकी फ़ाइलें, डेटाबेस टेबल, feature flags, experiments, एनालिटिक्स, एक्सेस कुंजियाँ और सेटिंग्स।

यह अनुभाग केवल प्रोजेक्ट एडमिन को दिखता है।

1. [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) खोलें और **प्रोजेक्ट हटाएं** पर क्लिक करें।
2. प्रोजेक्ट के साथ हटने वाली चीज़ों की सूची जाँचें।
3. प्रोजेक्ट का नाम लिखें, या बटन से कॉपी करके पेस्ट करें।
4. पुष्टि के लिए **हटाएं** दबाए रखें।

दूसरे प्रोजेक्ट के साथ साझा किया गया शब्दकोश बना रहता है। उसे केवल इस प्रोजेक्ट से हटाया जाता है। प्रोजेक्ट सदस्यों के खाते भी बने रहते हैं।

<StudioView page="projects#danger-zone" highlight="delete" />

## उपयोगी लिंक

- [Studio में सब कुछ कहाँ मिलेगा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md)
- [एक्सेस कुंजियाँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/access_keys.md)
- [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md)
- [कॉन्फ़िगरेशन संदर्भ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md)
