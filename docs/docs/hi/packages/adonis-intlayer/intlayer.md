---
createdAt: 2026-01-30
updatedAt: 2026-12-25
priority: 5
title: intlayer AdonisJS मिडलवेयर दस्तावेज़ीकरण | adonis-intlayer
description: "AdonisJS के लिए intlayer मिडलवेयर उपयोगकर्ता का लोकेल पहचानता है और रिक्वेस्ट कॉन्टेक्स्ट से अनुवाद फ़ंक्शन देता है।"
keywords:
  - intlayer
  - adonisjs
  - middleware
  - Intlayer
  - अंतर्राष्ट्रीयकरण
  - दस्तावेज़ीकरण
slugs:
  - doc
  - packages
  - adonis-intlayer
  - intlayer
history:
  - version: 8.0.0
    date: 2026-01-30
    changes: "प्रारंभिक दस्तावेज़ीकरण"
author: aymericzip
---

# intlayer AdonisJS मिडलवेयर दस्तावेज़ीकरण

AdonisJS के लिए `intlayer` मिडलवेयर उपयोगकर्ता के लोकेल का पता लगाता है और अनुरोध संदर्भ के माध्यम से अनुवाद फ़ंक्शन प्रदान करता है। यह अनुरोध प्रवाह के भीतर वैश्विक अनुवाद फ़ंक्शंस के उपयोग को भी सक्षम बनाता है।

## उपयोग

```ts fileName="start/kernel.ts"
router.use([() => import("adonis-intlayer/middleware")]);
```

```ts fileName="start/routes.ts"
import router from "@adonisjs/core/services/router";
import { t } from "adonis-intlayer";

router.get("/", async () => {
  return t({
    en: "Hello",
    fr: "Bonjour",
  });
});
```

## विवरण

मिडलवेयर निम्नलिखित कार्य करता है:

1. **लोकेल डिटेक्शन**: यह उपयोगकर्ता के पसंदीदा लोकेल को निर्धारित करने के लिए अनुरोध (हेडर, कुकीज़, आदि) का विश्लेषण करता है।
2. **संदर्भ सेटअप**: यह लोकेल जानकारी के साथ अनुरोध संदर्भ भरता है।

> नोट: मिडलवेयर `ctx.request.cookie()` और `ctx.request.plainCookie()` के ज़रिए कुकीज़ पढ़ता है, इसलिए किसी अतिरिक्त पैकेज की ज़रूरत नहीं है।
