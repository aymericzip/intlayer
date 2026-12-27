---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getTranslation फ़ंक्शन दस्तावेज़ीकरण | intlayer
description: "translation map से किसी लोकेल की सामग्री चुनने के लिए getTranslation का उपयोग करें, वैकल्पिक fallback लोकेल के साथ।"
keywords:
  - getTranslation
  - अनुवाद
  - Intlayer
  - intlayer
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "deprecated exports हटाए गए"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# दस्तावेज़ीकरण: `intlayer` में `getTranslation` फ़ंक्शन

## विवरण

`getTranslation` फ़ंक्शन (`t` का runtime समकक्ष) अनुकूलन योग्य भाषा सामग्री के सेट से किसी विशिष्ट लोकल की सामग्री प्राप्त करता है। लोकल न मिलने पर यह `fallback` लोकल की सामग्री लौटाता है, या कोई पास न होने पर `undefined`।

अनुवाद घोषित करने के तरीके के बारे में अधिक विवरण के लिए, [अनुवाद दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md) देखें।

- [अनुवाद दस्तावेज़](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/dictionary/translation.md)

## पैरामीटर

- `languageContent: CustomizableLanguageContent<Content>`
  - **विवरण**: विभिन्न लोकलों के लिए अनुवादों वाला एक ऑब्जेक्ट। प्रत्येक कुंजी एक लोकल का प्रतिनिधित्व करती है, और इसका मान संबंधित सामग्री होती है।
  - **प्रकार**: `CustomizableLanguageContent<Content>`
    - `Content` किसी भी प्रकार का हो सकता है, डिफ़ॉल्ट रूप से `string`।

- `locale: Locales`
  - **विवरण**: वह लोकल जिसके लिए सामग्री प्राप्त करनी है।
  - **प्रकार**: `Locales`

- `fallback?: Locales`
  - **विवरण**: `locale` के लिए सामग्री न होने पर उपयोग होने वाला लोकल।
  - **प्रकार**: `Locales`

## रिटर्न

- **प्रकार**: `Content`
- **विवरण**: निर्दिष्ट लोकल की सामग्री, अन्यथा `fallback` लोकल की।

## उदाहरण उपयोग

### बुनियादी उपयोग

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // आउटपुट: "Bonjour"
```

### गायब लोकल:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // आउटपुट: "Hello" (fallback लोकल की सामग्री)
```

### कस्टम कंटेंट प्रकारों का उपयोग:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // आउटपुट: "Bonjour"
```

## एज केस

- **लोकल नहीं मिला:**
  - जब `locale` (और उसकी मूल भाषा, `fr-CA` के लिए `fr`) `languageContent` में नहीं होता, तो फ़ंक्शन `fallback` लोकल की सामग्री लौटाता है।
- **अधूरी भाषा सामग्री:**
  - आंशिक ऑब्जेक्ट मूल भाषा और `fallback` लोकल के साथ deep merge किए जाते हैं।
- **TypeScript प्रवर्तन:**
  - यदि `languageContent` में लोकल प्रोजेक्ट कॉन्फ़िगरेशन से मेल नहीं खाते हैं, तो TypeScript सभी आवश्यक लोकल को परिभाषित करने के लिए प्रवर्तन करेगा, जिससे सामग्री पूरी और टाइप-सुरक्षित होगी।
