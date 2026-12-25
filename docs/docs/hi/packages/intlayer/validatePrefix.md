---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix फ़ंक्शन दस्तावेज़ | intlayer
description: "validatePrefix से जाँचें कि कोई URL segment आपकी Intlayer configuration के अनुसार valid locale prefix है या नहीं।"
keywords:
  - validatePrefix
  - अनुवाद
  - Intlayer
  - intlayer
  - Internationalization
  - दस्तावेज़
slugs:
  - doc
  - packages
  - intlayer
  - validatePrefix
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# validatePrefix फ़ंक्शन दस्तावेज़

`validatePrefix` फ़ंक्शन जाँचता है कि कोई URL segment configuration के अनुसार valid locale prefix है या नहीं।

## उपयोग

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// आउटपुट: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// आउटपुट: { isValid: false, localePrefix: undefined }
```

## पैरामीटर

| Parameter | Type     | Description                                                                                                                 |
| --------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | जाँचा जाने वाला segment, बिना slash के (`'fr'`)। वैकल्पिक दूसरा argument `locales`, `defaultLocale` और `mode` को override करता है। |

## रिटर्न

एक object `{ isValid, localePrefix }`। `no-prefix` और `search-params` mode में, और locale code जैसे न दिखने वाले segments के लिए `isValid` हमेशा `true` होता है।
