---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: getLocaleName फ़ंक्शन दस्तावेज़ | intlayer
description: 'getLocaleName से किसी लोकेल का नाम दूसरी भाषा में पाएँ, जैसे "French" या "Français", भाषा स्विचर के लेबल के लिए।'
keywords:
  - getLocaleName
  - अनुवाद
  - Intlayer
  - intlayer
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "नाम हमेशा बड़े अक्षर से शुरू होता है ताकि सर्वर और ब्राउज़र एक जैसा टेक्स्ट रेंडर करें"
  - version: 7.5.0
    date: 2025-12-18
    changes: "React Native और पुराने वातावरण के लिए polyfills जोड़ें"
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# दस्तावेज़: `intlayer` में `getLocaleName` फ़ंक्शन

## विवरण

`getLocaleName` फ़ंक्शन किसी लोकल (`displayLocale`) का नाम `targetLocale` की भाषा में लौटाता है। `targetLocale` न होने पर नाम `displayLocale` की अपनी भाषा में लिखा जाता है।

## पैरामीटर

- `displayLocale: Locales`
  - **विवरण**: वह लोकल जिसका नाम आपको चाहिए।
  - **प्रकार**: वैध लोकल का प्रतिनिधित्व करने वाला Enum या स्ट्रिंग।

- `targetLocale?: Locales`
  - **विवरण**: वह लोकल जिसकी भाषा में नाम लिखा जाता है।
  - **प्रकार**: वैकल्पिक। वैध लोकल का प्रतिनिधित्व करने वाला Enum या स्ट्रिंग।

## रिटर्न

- **प्रकार**: `string`
- **विवरण**: `targetLocale` की भाषा में `displayLocale` का नाम, या `targetLocale` न होने पर उसकी अपनी भाषा में। `"Unknown locale"` तभी लौटता है जब engine कोई नाम न लौटाए।

## उदाहरण उपयोग

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // आउटपुट: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // आउटपुट: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.SPANISH); // आउटपुट: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // आउटपुट: "English"

getLocaleName(Locales.FRENCH); // आउटपुट: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // आउटपुट: "Français"
getLocaleName(Locales.FRENCH, Locales.SPANISH); // आउटपुट: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // आउटपुट: "French"

getLocaleName(Locales.CHINESE); // आउटपुट: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // आउटपुट: "Chinois"
getLocaleName(Locales.CHINESE, Locales.SPANISH); // आउटपुट: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // आउटपुट: "Chinese"

getLocaleName("unknown-locale"); // आउटपुट: "unknown-locale" (Bun, Safari), "Unknown (LOCALE)" (Node.js, Chrome)
```

## किनारे के मामले

- **कोई `targetLocale` प्रदान नहीं किया गया:**
  - फ़ंक्शन डिफ़ॉल्ट रूप से `displayLocale` के अपने नाम को लौटाता है।
- **अक्षरों का केस:**
  - नाम हमेशा बड़े अक्षर से शुरू होता है (`"Русский"`, `"Español"`), और उस लोकेल के केस नियमों का उपयोग करता है जिसमें नाम लिखा गया है। यहाँ JavaScript इंजन अलग-अलग व्यवहार करते हैं: V8 (Node.js, Chrome) `"русский"` लौटाता है, जबकि JavaScriptCore (Bun, Safari) `"Русский"` लौटाता है। अलग-अलग इंजन पर चलने वाले सर्वर और ब्राउज़र अलग टेक्स्ट रेंडर करेंगे और hydration त्रुटि होगी।
- **अनुवाद गायब:**
  - नाम engine के `Intl.DisplayNames` डेटा से आते हैं। किसी कोड का नाम न होने पर engine वही कोड लौटा देता है।

## React Native और पुराने वातावरण के लिए Polyfills

`getLocaleName` फ़ंक्शन `Intl.DisplayNames` API पर निर्भर करता है, जो React Native या पुराने JavaScript वातावरण में उपलब्ध नहीं है। यदि आप इन वातावरणों में `getLocaleName` का उपयोग कर रहे हैं, तो आपको polyfills जोड़ने की आवश्यकता है।

अपने एप्लिकेशन में जल्दी polyfills आयात करें, आदर्श रूप से अपनी प्रवेश बिंदु फ़ाइल में (उदाहरण के लिए, `index.js`, `App.tsx`, या `main.tsx`):

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

अधिक विवरण के लिए, [FormatJS polyfills दस्तावेज़](https://formatjs.io/docs/polyfills/intl-displaynames/) देखें।
