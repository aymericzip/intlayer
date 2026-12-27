---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "अपना Intlayer Studio खाता प्रबंधित करें: पासवर्ड, 2FA और खाता हटाना"
description: "Intlayer Studio में अपना नाम, अवतार या पासवर्ड बदलें, दो-कारक प्रमाणीकरण चालू करें, पासकी जोड़ें, GitHub कनेक्ट करें, या अपना खाता हटाएँ।"
keywords:
  - खाता
  - प्रोफ़ाइल
  - पासवर्ड
  - दो-कारक प्रमाणीकरण
  - पासकी
  - खाता हटाना
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# अपना Intlayer Studio खाता प्रबंधित करें

सभी निजी सेटिंग्स एक ही पेज पर हैं।

**कहाँ:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile), या साइडबार के नीचे अपने ईमेल पर क्लिक करें, फिर **प्रोफ़ाइल देखें**।

## विषय सूची

<TOC/>

## अपना नाम या अवतार बदलना

- **नाम**: **प्रोफ़ाइल संपादित करें** पर क्लिक करें।
- **अवतार**: मौजूदा तस्वीर पर क्लिक करें और कोई JPEG, PNG, WebP या GIF फ़ाइल चुनें।

<StudioView page="profile" highlight="rename" />

## अपना पासवर्ड बदलना या रीसेट करना

- **आपको अपना पासवर्ड पता है**: अपनी प्रोफ़ाइल पर **पासवर्ड बदलें** पर क्लिक करें, या [/auth/password/change](https://studio.intlayer.org/auth/password/change) खोलें। अन्य सेशन बंद करने के लिए **मेरे अन्य डिवाइस से साइन आउट करें** चुनें।
- **आपका अभी कोई पासवर्ड नहीं है**, क्योंकि आपने GitHub, Google या किसी अन्य provider से साइन अप किया था: वही पेज पासवर्ड सेट करने का लिंक आपको ईमेल करता है।
- **आप पासवर्ड भूल गए हैं**: [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) खोलें और अपना ईमेल दर्ज करें। यदि लिंक की अवधि समाप्त हो गई है, तो पेज नया लिंक देता है।

## दो-कारक प्रमाणीकरण चालू करना

1. **दो-कारक प्रमाणीकरण** के अंतर्गत **दो-चरण प्रमाणीकरण सक्षम करें** पर क्लिक करें और अपना पासवर्ड दर्ज करें।
2. अपने authenticator ऐप से QR कोड स्कैन करें, या key उसमें कॉपी करें, और 6 अंकों का कोड दर्ज करें।
3. बैकअप कोड सुरक्षित रखें। यदि आपका डिवाइस खो जाए, तो साइन इन करते समय **बैकअप कोड इस्तेमाल करें** पर क्लिक करें।

<StudioView page="profile" highlight="two-factor" />

## पासकी जोड़ना

**पासकी** के अंतर्गत पासकी जोड़ें, ताकि आप पासवर्ड के बजाय अपने फ़िंगरप्रिंट, चेहरे या security key से साइन इन कर सकें।

## GitHub, GitLab या कोई अन्य खाता कनेक्ट करना

**जुड़े खाते** के अंतर्गत provider के आगे **जोड़ें** पर क्लिक करें: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn या Microsoft।

किसी रिपॉजिटरी को प्रोजेक्ट से लिंक करने के लिए देखें [Git रिपॉजिटरी कनेक्ट करना](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/projects.md#git-रिपॉजिटरी-कनेक्ट-करना)।

## कई खातों का उपयोग करना

साइडबार के नीचे अपने ईमेल पर क्लिक करें, फिर **एक और खाता जोड़ें**। इसी मेन्यू से खातों के बीच स्विच और हर खाते से साइन आउट किया जाता है।

## अपना खाता हटाना

> [!WARNING]
> इसे वापस नहीं लिया जा सकता। आपको हर संगठन और प्रोजेक्ट से भी हटा दिया जाता है।

आपके खाते के साथ आपके संगठन और प्रोजेक्ट नहीं हटते। यदि आप किसी संगठन के अकेले एडमिन हैं, तो पहले [किसी अन्य सदस्य को एडमिन बनाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md#भूमिका-बदलना) या [संगठन हटा दें](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/organization.md#संगठन-हटाना)। अन्यथा उसे कोई प्रबंधित नहीं कर पाएगा।

1. [अपनी प्रोफ़ाइल](https://studio.intlayer.org/profile) खोलें और नीचे खतरनाक क्षेत्र तक स्क्रॉल करें।
2. **खाता हटाएं** पर क्लिक करें।
3. अपना ईमेल पता लिखें, फिर पुष्टि के लिए बटन दबाए रखें।

<StudioView page="profile" highlight="delete" />

## उपयोगी लिंक

- [Studio में सब कुछ कहाँ मिलेगा](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/navigation.md)
- [सदस्य और भूमिकाएँ](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/studio/members.md)
