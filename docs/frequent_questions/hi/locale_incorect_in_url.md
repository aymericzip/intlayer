---
createdAt: 2025-05-20
updatedAt: 2026-12-26
priority: 4
title: URL से गलत लोकल प्राप्त हुआ
description: 'Next.js में URL से गलत लोकेल पढ़े जाने की समस्या ठीक करें, जैसे "en" की जगह "about", Intlayer के अपेक्षित [locale] फ़ोल्डर ढाँचे से।'
keywords:
  - locale
  - url
  - intlayer
  - next.js
  - vite
  - framework
  - middleware
  - configuration
  - prefixDefault
  - noPrefix
slugs:
  - frequent-questions
  - locale-incorect-in-url
author: aymericzip
---

# URL से गलत लोकल प्राप्त हुआ

## समस्या का विवरण

जब आप URL से locale पैरामीटर को एक्सेस करने की कोशिश करते हैं, तो आपको एक समस्या का सामना करना पड़ सकता है जहाँ locale का मान गलत होता है:

```js
const { locale } = await params;
console.log(locale); // अपेक्षित locale के बजाय "about" लौटाता है
```

## समाधान

### 1. फ़ाइल संरचना सत्यापित करें

सुनिश्चित करें कि आपका Next.js ऐप राउटर पथ इस संरचना का पालन करता है:

```bash
src/app/[locale]/about/page.tsx
```

### 2. मिडलवेयर कॉन्फ़िगरेशन जांचें

यह समस्या अक्सर तब होती है जब मिडलवेयर मौजूद नहीं होता या सक्रिय नहीं होता। मिडलवेयर फ़ाइल इस स्थान पर होनी चाहिए:

```bash
src/proxy.ts      # Next.js 16+
src/middleware.ts # Next.js 15 and below
```

डिफ़ॉल्ट `prefix-no-default` मोड में यह मिडलवेयर बिना प्रीफ़िक्स वाले रूट्स को पुनः लिखता है। उदाहरण के लिए, यह `/about` को आंतरिक रूप से `/en/about` में बदलता है।

### 3. कॉन्फ़िगरेशन के आधार पर URL पैटर्न

#### डिफ़ॉल्ट कॉन्फ़िगरेशन (`routing.mode: 'prefix-no-default'`)

- अंग्रेज़ी: `/about`
- फ्रेंच: `/fr/about`
- स्पेनिश: `/es/about`

#### `routing.mode: 'prefix-all'` के साथ

- अंग्रेज़ी: `/en/about`
- फ्रेंच: `/fr/about`
- स्पेनिश: `/es/about`

#### `routing.mode: 'no-prefix'` के साथ

- अंग्रेज़ी: `/about`
- फ्रेंच: `/about`
- स्पेनिश: `/about`

For more details about these configuration options, see the [Configuration Documentation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/configuration.md).
