---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: getLocalizedPath फ़ंक्शन प्रलेखन | intlayer
description: "getLocalizedPath से आंतरिक पाथ को स्थानीयकृत रूप में बदलें, अपने रीराइट नियम और लोकेल प्रीफ़िक्स लागू करते हुए।"
keywords:
  - getLocalizedPath
  - अनुवाद
  - Intlayer
  - intlayer
  - अंतर्राष्ट्रीयकरण
  - प्रलेखन
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "कस्टम URL रीराइट्स लागू किए गए"
author: aymericzip
---

# प्रलेखन: `getLocalizedPath` फ़ंक्शन `intlayer` में

## विवरण

The `getLocalizedPath` फ़ंक्शन एक कैनोनिकल पाथ (आंतरिक एप्लिकेशन पाथ) को दिए गए locale और rewrite नियमों के आधार पर उसके लोकलाइज़्ड समतुल्य में resolve करता है। यह विशेष रूप से उन SEO-friendly URLs को जनरेट करने के लिए उपयोगी है जो भाषा के अनुसार बदलते हैं।

यह [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getLocalizedUrl.md) का सापेक्ष समकक्ष है: एक ही डोमेन पर सापेक्ष इनपुट के लिए दोनों समान मान लौटाते हैं। `getLocalizedUrl` के विपरीत, यह कभी पूर्ण URL नहीं लौटाता: अपने डोमेन से सर्व होने वाले लोकेल का पथ बिना प्रीफ़िक्स का होता है। पूर्ण इनपुट स्वीकार होता है, पर उसका origin हटा दिया जाता है; केवल पथ, query string और hash रखे जाते हैं।

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getLocalizedUrl.md)

**मुख्य विशेषताएँ:**

- `[param]` सिंटैक्स का उपयोग करके डायनामिक रूट पैरामीटर का समर्थन करता है।
- आपकी कॉन्फ़िगरेशन में परिभाषित कस्टम rewrite नियमों के अनुसार पाथ को resolve करता है।
- कॉन्फ़िगर किए गए routing mode का लोकेल प्रीफ़िक्स लगाता है (`prefix-no-default`, `prefix-all`, …)।
- यदि निर्दिष्ट locale के लिए कोई rewrite नियम नहीं मिलता है तो यह स्वचालित रूप से कैनोनिकल पाथ पर fallback संभालता है।
- रिटर्न टाइप को संकुचित करता है: literal पथ compile time पर स्थानीयकृत string literal बन जाता है।

## फ़ंक्शन सिग्नेचर

```typescript
getLocalizedPath(
  canonicalPath: string,     // आवश्यक
  locale?: Locales,          // वैकल्पिक
  options?: {                // वैकल्पिक
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## पैरामीटर

### आवश्यक पैरामीटर

- `canonicalPath: string`
  - **विवरण**: आंतरिक एप्लिकेशन पथ (उदा., `/about`, `/product/[id]`)।
  - **प्रकार**: `string`
  - **आवश्यक**: हाँ

### वैकल्पिक पैरामीटर

- `locale?: Locales`
  - **Description**: वह target locale जिसके लिए path को localize किया जाना चाहिए।
  - **Type**: `Locales`
  - **Default**: आपकी project के configuration का default locale।

- `options?: object`
  - **Description**: routing override। हर प्रविष्टि डिफ़ॉल्ट रूप से आपकी प्रोजेक्ट कॉन्फ़िगरेशन लेती है।
  - **Type**: `object`

  - `options.locales?: Locales[]`: समर्थित लोकेल। **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: डिफ़ॉल्ट लोकेल। **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: पथ में लोकेल कैसे दिखता है। **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: कस्टम rewrite नियम। **Default**: `configuration.routing.rewrite`

## रिटर्न

- **प्रकार**: `string`
- **विवरण**: निर्दिष्ट locale के लिए स्थानीयकृत पथ।

प्रकार आपके कॉन्फ़िगरेशन में घोषित rewrite rules से narrow किया जाता है, इसलिए editor एक bare `string` के बजाय resolved path दिखाता है:

```typescript codeFormat="typescript"
// कॉन्फ़िगरेशन: मोड 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (कोई रीराइट नियम मेल नहीं खाता, केवल प्रीफिक्स लागू किया जाता है)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

यही संकीर्णन [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getLocalizedUrl.md) में बहता है, जो locale को prefix करने से पहले rewrite rules को लागू करता है।

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getLocalizedUrl.md)

दो मामले `string` तक विस्तृत रहते हैं, क्योंकि उन्हें compile time पर resolve नहीं किया जा सकता:

- एक path जो string literal नहीं है (उदाहरण के लिए, एक variable से बनाई गई);
- एक path जो multi-segment या optional parameter का उपयोग करते हुए एक rule से मेल खाती है (`[...slug]`, `[[...slug]]`, `:param?`)।

## उदाहरण उपयोग

### बुनियादी उपयोग (कॉन्फ़िगरेशन के साथ)

यदि आपने अपने `intlayer.config.ts` में कस्टम rewrite नियम कॉन्फ़िगर किए हैं:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// कॉन्फ़िगरेशन: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// आउटपुट: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// आउटपुट: "/about"
```

### डायनामिक राउट्स के साथ उपयोग

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// कॉन्फ़िगरेशन: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// आउटपुट: "/produit/123"
```

### मैन्युअल रीव्राइट नियम

आप फ़ंक्शन को मैन्युअल रीव्राइट नियम भी पास कर सकते हैं:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// आउटपुट: "/fr/contactez-nous"
```

### Locale को छोड़ना

जब कोई locale नहीं दिया जाता है, तो पथ को कॉन्फ़िगर किए गए डिफ़ॉल्ट locale के लिए स्थानीयकृत किया जाता है:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Configuration: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// Output: "/about"
```

## संबंधित फ़ंक्शन

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/getLocalizedUrl.md)
