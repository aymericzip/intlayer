---
createdAt: 2026-12-23
updatedAt: 2026-12-26
priority: 6
title: "एक्सेस कुंजियाँ: Intlayer Studio क्रेडेंशियल बनाएँ और प्रबंधित करें"
description: "Intlayer Studio की एक्सेस कुंजी बनाएँ, client ID और client secret पाएँ, उसकी अनुमतियाँ चुनें, फिर उसे रीफ़्रेश करें या हटाएँ।"
keywords:
  - एक्सेस कुंजी
  - Client ID
  - Client secret
  - API key
  - अनुमतियाँ
  - Intlayer Studio
  - CLI
slugs:
  - doc
  - concept
  - studio
  - access-keys
author: aymericzip
---

# Intlayer Studio एक्सेस कुंजियाँ

एक्सेस कुंजी एक **client ID** और एक **client secret** होती है, जो आपके एप्लिकेशन, CLI या CI को किसी Studio प्रोजेक्ट से जोड़ती है।

**कहाँ:** प्रोजेक्ट चुनने के बाद [https://studio.intlayer.org/projects#access-keys](https://studio.intlayer.org/projects#access-keys)

## विषय सूची

<TOC/>

## एक्सेस कुंजी बनाना

> सबसे तेज़ तरीका: [`npx intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/login.md) Studio खोलता है और आपको क्रेडेंशियल देता है।

मैन्युअल रूप से:

<Steps>
<Step number={1} title="एक्सेस कुंजियाँ खोलें">

अपना प्रोजेक्ट चुनें, [परियोजना > एक्सेस कुंजियाँ](https://studio.intlayer.org/projects#access-keys) खोलें और **पहुँच कुंजी बनाएं** पर क्लिक करें।

<StudioView page="projects#access-keys" highlight="create" />

</Step>
<Step number={2} title="नाम दें और सीमाएँ तय करें">

- **नाम**: हर उपयोग के लिए अलग कुंजी (`local`, `ci`, `production`) होने से लीक को संभालना आसान होता है।
- **समाप्ति तिथि**: 1 दिन से 3 साल, कोई कस्टम तारीख, या बिना समाप्ति के।
- **अधिकार**: देखें [अधिकार चुनना](#अधिकार-चुनना)।
- **वातावरण का दायरा** और **भाषा का दायरा**: कुंजी को कुछ environments या भाषाओं तक सीमित करते हैं। हर विकल्प तभी दिखता है जब प्रोजेक्ट में एक से अधिक हों। कुछ भाषाओं तक सीमित कुंजी [शब्दकोश नहीं लिख सकती](#अधिकार-चुनना)।
- **अनुमत IP पते** (वैकल्पिक): देखें [IP पते सीमित करना](#ip-पते-सीमित-करना)।

</Step>
<Step number={3} title="क्रेडेंशियल कॉपी करें">

client ID और client secret को अपनी `.env` फ़ाइल में कॉपी करें:

```bash fileName=".env"
INTLAYER_CLIENT_ID=your-client-id
INTLAYER_CLIENT_SECRET=your-client-secret
```

</Step>
<Step number={4} title="अपने कॉन्फ़िगरेशन में उनका उपयोग करें">

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

</Step>
</Steps>

> [!WARNING]
> client secret आपके कंटेंट पर लिखने का एक्सेस दे सकता है। इसे सर्वर पर रखें, कभी commit न करें और कभी ब्राउज़र में उजागर न करें।

## अधिकार चुनना

आप किसी कुंजी को केवल वही अधिकार दे सकते हैं जो आपके पास हैं।

कुछ भाषाओं तक सीमित कुंजी शब्दकोश पढ़ सकती है लेकिन लिख नहीं सकती, क्योंकि `intlayer push` सभी भाषाएँ एक साथ भेजता है। यह कुछ भाषाओं तक सीमित सदस्य की कुंजियों पर भी लागू होता है।

| श्रेणी    | अधिकार        | डिफ़ॉल्ट रूप से चयनित     | किसके लिए ज़रूरी                                                                                                                    |
| ------- | ------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| सामग्री  | **शब्दकोश**    | हाँ                    | शब्दकोश push और pull करना                                                                                                         |
| डेटाबेस   | **टेबल**       | नहीं                   | [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/intlayer_database.md) की टेबल पढ़ना या push करना |
| डेटाबेस   | **रिकॉर्ड**    | नहीं                   | रिकॉर्ड पढ़ना या लिखना                                                                                                             |
| डेवलपमेंट  | **फ़ीचर फ़्लैग**  | **पढ़ना** और **लिखना** | [feature flags](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/feature_flags.md) पढ़ना और push करना                |
| इनसाइट्स | **एनालिटिक्स** | नहीं                   | एनालिटिक्स पढ़ना, जैसे [MCP सर्वर](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/mcp_server.md) के साथ                 |
| सेटिंग्स   | **परियोजना**  | हाँ                    | अपना कॉन्फ़िगरेशन push करना                                                                                                         |

**डेटाबेस**, **डेवलपमेंट** और **इनसाइट्स** श्रेणियाँ साइडबार के अनुसार चलती हैं: यदि सेक्शन वहाँ छिपा है, तो उसके अधिकार देखने के लिए **और विकल्प देखें** पर क्लिक करें। छिपी श्रेणी में पहले से चयनित अधिकार बटन के नीचे दिखते हैं।

## IP पते सीमित करना

यह सीमा वैकल्पिक है: डिफ़ॉल्ट रूप से कुंजी हर पते से काम करती है। इसे सेट करने के लिए **अनुमत IP पते** में हर पंक्ति में एक IPv4 या IPv6 पता, या एक CIDR रेंज दर्ज करें:

```text
203.0.113.7
198.51.100.0/24
2001:db8::/32
```

किसी अन्य पते से आने वाले अनुरोध `ACCESS_KEY_IP_NOT_ALLOWED` त्रुटि के साथ अस्वीकार कर दिए जाते हैं, भले ही secret मान्य हो।

- इसे ऐसे क्लाइंट के लिए उपयोग करें जिनका आउटगोइंग पता स्थिर हो, जैसे प्रोडक्शन सर्वर। अधिकांश CI runner और घरेलू कनेक्शन का पता बदलता रहता है।
- यदि आपके सर्वर का IPv6 पता भी है, तो उसे भी जोड़ें।
- पते कुंजी बनाते समय तय होते हैं। उन्हें बदलने के लिए नई कुंजी बनाएँ।
- होस्ट किया गया MCP सर्वर Studio को अपने पते से कॉल करता है, इसलिए सीमित कुंजी उसके साथ काम नहीं करती।

## कुंजी का उपयोग कौन कर सकता है

कुंजी उसे बनाने वाले सदस्य के रूप में काम करती है। केवल वही सदस्य उसका client secret देख सकता है, उसे रीफ़्रेश कर सकता है या हटा सकता है। एडमिन सहित प्रोजेक्ट के अन्य सदस्य उसका नाम, अधिकार और छिपा हुआ secret देखते हैं।

## कुंजी रीफ़्रेश करना

नया client secret बनाने के लिए कुंजी पर **ताज़ा करें** पर क्लिक करें। पुराना secret और उससे खुले सेशन तुरंत काम करना बंद कर देते हैं, इसलिए जहाँ भी इसका उपयोग होता है वहाँ अपडेट करें। client ID नहीं बदलता।

<StudioView page="projects#access-keys" highlight="refresh" />

## कुंजी हटाना

कुंजी पर **हटाएं** पर क्लिक करें, फिर पुष्टि के लिए बटन दबाए रखें। इसे वापस नहीं लिया जा सकता: इसका उपयोग करने वाले एप्लिकेशन Studio का एक्सेस खो देते हैं।

## अक्सर पूछे जाने वाले प्रश्न

<FAQ>

<Question title="client secret तारांकन के पीछे क्यों छिपा है?">

कुंजी किसी अन्य सदस्य ने बनाई है, या आपके पास प्रोजेक्ट पर लिखने का एक्सेस नहीं है। पूरा secret केवल कुंजी बनाने वाला देखता है। इसके बजाय अपनी कुंजी बनाएँ।

</Question>
<Question title="पहुँच कुंजी बनाएं निष्क्रिय क्यों है?">

आपको प्रोजेक्ट पर लिखने का एक्सेस चाहिए। किसी प्रोजेक्ट एडमिन से [परियोजना > सदस्य](https://studio.intlayer.org/projects#members) में अपनी भूमिका बदलने के लिए कहें।

</Question>
<Question title="intlayer push अनुमति त्रुटि के साथ विफल क्यों होता है?">

हो सकता है कि कुंजी कुछ भाषाओं तक सीमित हो, या ऐसे सदस्य की हो जो सीमित है। सभी भाषाओं के एक्सेस वाले खाते से, भाषा सीमा के बिना कुंजी बनाएँ।

</Question>
<Question title="मुझे ACCESS_KEY_IP_NOT_ALLOWED क्यों मिलता है?">

कुंजी कुछ IP पतों तक सीमित है और आपका अनुरोध किसी अन्य पते से आया है। अपने सर्वर का आउटगोइंग पता जाँचें, फिर उसे अनुमति देने वाली कुंजी बनाएँ।

</Question>
<Question title="मेरा secret लीक हो गया। मुझे क्या करना चाहिए?">

कुंजी रीफ़्रेश करें, या यदि अब कोई उसका उपयोग नहीं करता तो उसे हटाएँ, फिर अपने environment variables अपडेट करें।

</Question>

</FAQ>

## उपयोगी लिंक

- [Studio में सब कुछ कहाँ मिलेगा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md)
- [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md)
- [`intlayer login`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/cli/login.md)
- [ऑथ कॉन्फ़िगरेशन](<https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md#ऑथ-कॉन्फ़िगरेशन-(auth)>)
