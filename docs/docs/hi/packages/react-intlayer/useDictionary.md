---
createdAt: 2025-02-07
updatedAt: 2026-12-25
priority: 5
title: useDictionary हुक - React Intlayer दस्तावेज़ीकरण
description: "React में useDictionary से अपना घोषित डिक्शनरी ऑब्जेक्ट व्याख्यायित करें, अनुवाद, एन्यूमरेशन और अन्य के साथ।"
keywords:
  - useDictionary
  - React
  - हुक
  - intlayer
  - स्थानीयकरण
  - i18n
  - शब्दकोश
  - अनुवाद
slugs:
  - doc
  - packages
  - react-intlayer
  - useDictionary
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "इतिहास प्रारंभ किया गया"
author: aymericzip
---

# useDictionary हुक दस्तावेज़

`useDictionary` हुक आपको डिक्शनरी जैसे ऑब्जेक्ट (जिसमें key और content हों) को प्रोसेस करने और उसके अंदर के अनुवाद, enumerations आदि को संभालने देता है। `useIntlayer` जनरेट की गई डिक्शनरी घोषणाओं के लिए बना है, जबकि `useDictionary` अधिक लचीला है और डिक्शनरी संरचना वाले किसी भी ऑब्जेक्ट के साथ उपयोग हो सकता है।

## उपयोग

```tsx
import { useDictionary } from "react-intlayer";
import { t } from "intlayer";

const MyComponent = () => {
  const content = useDictionary({
    key: "my-key",
    content: {
      myTranslation: t({
        en: "Hello",
        fr: "Bonjour",
      }),
    },
  });

  return (
    <div>
      <p>{content.myTranslation}</p>
    </div>
  );
};
```

## विवरण

यह हुक निम्नलिखित कार्य करता है:

1. **Locale पहचान**: यह `IntlayerProvider` कॉन्टेक्स्ट से वर्तमान locale का उपयोग करता है।
2. **अनुवाद प्रोसेसिंग**: यह पहचाने गए locale के आधार पर content को resolve करता है और ऑब्जेक्ट की `t()`, `enu()` आदि परिभाषाओं को प्रोसेस करता है।
3. **लचीला content**: यह दिए गए ऑब्जेक्ट के साथ सीधे काम करता है, इसलिए उन ऑब्जेक्ट्स के लिए उपयुक्त है जो पहले से बनी डिक्शनरी का हिस्सा नहीं हैं। परिणाम डिक्शनरी की `key` और locale पर memoize होता है, इसलिए केवल `content` बदलने से वह दोबारा गणना नहीं होता।
