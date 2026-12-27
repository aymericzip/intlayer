---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: useIntlayer हुक दस्तावेज़ | react-intlayer
description: "React में useIntlayer से डिक्शनरी का स्थानीयकृत कंटेंट key से पढ़ें, जिसके टाइप कंटेंट डिक्लेरेशन फ़ाइलों से आते हैं।"
keywords:
  - useIntlayer
  - शब्दकोश
  - कुंजी
  - Intlayer
  - अंतरराष्ट्रीयकरण
  - दस्तावेज़ीकरण
  - Next.js
  - जावास्क्रिप्ट
  - रिएक्ट
slugs:
  - doc
  - packages
  - react-intlayer
  - useIntlayer
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "प्रारंभिक इतिहास"
author: aymericzip
---

# useIntlayer हुक दस्तावेज़

`useIntlayer` हुक आपको key के ज़रिए किसी डिक्शनरी से स्थानीयकृत content प्राप्त करने देता है। यह `useDictionary` पर आधारित है, लेकिन जनरेट की गई घोषणाओं से डिक्शनरी का optimized संस्करण अपने-आप inject करता है।

## उपयोग

```tsx
import { useIntlayer } from "react-intlayer";

const MyComponent = () => {
  const content = useIntlayer("my-dictionary-key");

  return (
    <div>
      <h1>{content.title}</h1>
      <p>{content.description}</p>
    </div>
  );
};
```

## विवरण

यह हुक निम्नलिखित कार्य करता है:

1. **Locale पहचान**: यह `IntlayerProvider` कॉन्टेक्स्ट से वर्तमान locale का उपयोग करता है।
2. **डिक्शनरी इंजेक्शन**: यह Intlayer compiler द्वारा जनरेट की गई optimized घोषणाओं से दी गई key की डिक्शनरी का content अपने-आप inject करता है।
3. **अनुवाद प्रोसेसिंग**: यह पहचाने गए locale के आधार पर content को resolve करता है और डिक्शनरी की `t()`, `enu()` आदि परिभाषाओं को प्रोसेस करता है।
