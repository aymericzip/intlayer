---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "अपना Intlayer Studio संगठन प्रबंधित करें: प्लान, बिलिंग और SSO"
description: "अपना Intlayer Studio प्लान बदलें, invoice खोजें, AI क्रेडिट और स्टोरेज पर नज़र रखें, SSO या कस्टम मेलर सेट करें, और संगठन हटाएँ।"
keywords:
  - संगठन
  - बिलिंग
  - प्लान
  - Invoice
  - AI क्रेडिट
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# अपना Intlayer Studio संगठन प्रबंधित करें

संगठन आपके सदस्यों, प्रोजेक्ट और प्लान को एक साथ रखता है। उसकी सेटिंग्स केवल संगठन एडमिन बदल सकते हैं।

**कहाँ:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization)। पेज खोलने पर उसके अनुभाग साइडबार में दिखते हैं।

## विषय सूची

<TOC/>

## संगठन बनाना या बदलना

ऊपरी बार में संगठन मेन्यू खोलें। दूसरा संगठन चुनें, या **नए संगठन का निर्माण करें** पर क्लिक करें। `my-company` जैसा नाम **My Company** बन जाता है।

मौजूदा संगठन का नाम बदलने के लिए [/organization#general](https://studio.intlayer.org/organization#general) खोलें।

<StudioView page="organization#general" highlight="rename" />

## प्लान बदलना और invoice खोजना

**कहाँ:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **अपग्रेड**: [pricing पेज](https://studio.intlayer.org/pricing) खोलता है।
- **बिलिंग देखें**: आपके invoice और भुगतान का तरीका दिखाता है। यह subscribe करने के बाद दिखता है।
- **प्लान रद्द करें**: subscription समाप्त करता है।

Self-hosted instance का कोई प्लान नहीं होता, इसलिए यह अनुभाग केवल AI क्रेडिट दिखाता है।

<StudioView page="organization#plan" highlight="upgrade" />

## AI क्रेडिट और स्टोरेज पर नज़र रखना

- [/organization#plan](https://studio.intlayer.org/organization#plan): इस महीने उपयोग हुए क्रेडिट और संगठन का स्टोरेज।
- [/projects#usage](https://studio.intlayer.org/projects#usage): हर दिन का AI उपयोग। संगठन एडमिन इसे **प्रोजेक्ट** से **संगठन** पर बदल सकते हैं। देखें [प्रोजेक्ट का उपयोग देखना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#प्रोजेक्ट-का-उपयोग-देखना)।
- **व्यक्तिगत उपयोग** मौजूदा प्रोजेक्ट का AI provider, model और API key दिखाता है, जब उसकी अपनी key हो। प्रोजेक्ट एडमिन **मॉडल** के आगे pencil पर क्लिक करके उसे बदल सकता है।
- ऊपरी बार की ring बचा हुआ कोटा दिखाती है।

सारे क्रेडिट खत्म होने पर AI features मासिक reset तक रुक जाते हैं। जारी रखने के लिए अपना प्लान अपग्रेड करें या [अपनी AI API key इस्तेमाल करें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#ai-और-auto-fill-सेट-करना)।

## SSO सेट करना

**कहाँ:** [/organization#security](https://studio.intlayer.org/organization#security)

1. **SSO सक्षम करें** चालू करें और provider का प्रकार चुनें: OIDC या SAML।
2. अपनी कंपनी के ईमेल domain दर्ज करें। इन domain वाले उपयोगकर्ताओं को SSO से साइन इन करना होगा।
3. अपने identity provider का विवरण दर्ज करें: OIDC के लिए issuer URL, client ID और client secret, या SAML के लिए entity ID, SSO URL और certificate।
4. **SSO कॉन्फ़िगरेशन सहेजें** पर क्लिक करें।

## अपने provider से ईमेल भेजना

**कहाँ:** [/organization#email](https://studio.intlayer.org/organization#email)

डिफ़ॉल्ट Intlayer mailer के बजाय SMTP या Resend से आमंत्रण और notifications भेजने के लिए **कस्टम मेलर का उपयोग करें** चालू करें।

## संगठन हटाना

> [!WARNING]
> इसे वापस नहीं लिया जा सकता। उसके सदस्यों के खाते बने रहते हैं।

1. पहले संगठन का [हर प्रोजेक्ट हटाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#प्रोजेक्ट-हटाना)। जिस संगठन में अभी प्रोजेक्ट हैं, उसे हटाया नहीं जा सकता।
2. [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) खोलें, **संगठन हटाएं** पर क्लिक करें, फिर पुष्टि के लिए बटन दबाए रखें।

<StudioView page="organization#danger-zone" highlight="delete" />

## उपयोगी लिंक

- [Studio में सब कुछ कहाँ मिलेगा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md)
- [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md)
- [Self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/self_hosting.md)
