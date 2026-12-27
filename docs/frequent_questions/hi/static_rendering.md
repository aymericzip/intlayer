---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: Next.js में i18n के साथ स्थैतिक बनाम गतिशील रेंडरिंग
description: "next-intl हेल्पर Next.js के i18n रूट को डायनेमिक क्यों बना देते हैं, और स्थानीयकृत पेज को स्टैटिक रेंडरिंग पर कैसे रखें।"
keywords:
  - स्थैतिक
  - गतिशील
  - रेंडरिंग
  - i18n
  - next.js
  - next-intl
  - intlayer
  - फ्रेमवर्क
  - मिडलवेयर
  - कॉन्फ़िगरेशन
slugs:
  - frequent-questions
  - static-rendering
author: aymericzip
---

# Next.js में i18n के साथ स्थैतिक बनाम गतिशील रेंडरिंग

## **next-intl** के साथ समस्या

- **क्या होता है?**
  जब आप `useTranslations`, `getTranslations`, या कोई भी next-intl हेल्पर _सर्वर कंपोनेंट के अंदर_ i18n-रूटेड ऐप (`/en/…`, `/fr/…`) में उपयोग करते हैं, तो Next.js पूरे रूट को **गतिशील** के रूप में चिह्नित कर देता है। ([Next Intl][1])

- **क्यों?**
  next-intl वर्तमान लोकल को केवल अनुरोध-हेडर (`x-next-intl-locale`) से `headers()` के माध्यम से देखता है। क्योंकि `headers()` एक **गतिशील API** है, कोई भी कंपोनेंट जो इसे छूता है, स्थैतिक अनुकूलन खो देता है। ([Next Intl][1], [Next.js][2])

- **आधिकारिक समाधान (बॉयलरप्लेट)**
  1. हर समर्थित लोकल के साथ `generateStaticParams` निर्यात करें।
  2. `useTranslations` कॉल करने से _पहले_ **हर** लेआउट/पेज में `setRequestLocale(locale)` कॉल करें। ([Next Intl][1])
     इससे हेडर पर निर्भरता हट जाती है, लेकिन अब आपको अतिरिक्त कोड बनाए रखना होगा।

## कैसे **intlayer** इस समस्या से बचता है

**डिज़ाइन विकल्प**

1. **केवल रूट-पैरामीटर** – लोकल `[locale]` URL सेगमेंट से आता है जिसे Next.js पहले से ही हर पेज को पास करता है।
2. **कंपाइल-टाइम बंडल्स** – अनुवाद सामान्य ES मॉड्यूल के रूप में आयात किए जाते हैं, इसलिए वे ट्री-शेक किए जाते हैं और बिल्ड-टाइम पर एम्बेड किए जाते हैं।
3. **कोई गतिशील API नहीं** – `useIntlayer()` React संदर्भ से पढ़ता है, न कि `headers()` या `cookies()` से।
4. **बहुत कम अतिरिक्त कॉन्फ़िगरेशन** – पेज `app/[locale]/` के अंतर्गत होने पर `export { generateStaticParams } from "next-intlayer";` जोड़ें ताकि Next.js हर लोकेल के लिए एक HTML फ़ाइल प्री-रेंडर करे।

[1]: https://next-intl.dev/docs/routing/setup#static-rendering
[2]: https://nextjs.org/docs/app/api-reference/functions/headers
