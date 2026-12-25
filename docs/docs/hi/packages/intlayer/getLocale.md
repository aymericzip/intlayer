---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale फ़ंक्शन दस्तावेज़ | intlayer
description: "getLocale से किसी request की cookie या headers से locale पता करें, न मिलने पर default locale पर fallback होता है।"
keywords:
  - getLocale
  - अनुवाद
  - Intlayer
  - intlayer
  - Internationalization
  - डॉक्यूमेंटेशन
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Init doc"
author: aymericzip
---

# getLocale फ़ंक्शन दस्तावेज़

`getLocale` फ़ंक्शन किसी request का locale पता करता है। यह पहले stored locale (cookie या header), फिर `Accept-Language` पढ़ता है, और अंत में default locale पर fallback करता है। URL या path से locale पढ़ने के लिए [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/hi/packages/intlayer/exports.md) का उपयोग करें।

## उपयोग

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// आउटपुट: 'fr'
```

## पैरामीटर

| पैरामीटर     | प्रकार                                           | विवरण                                |
| ----------- | ----------------------------------------------- | ------------------------------------ |
| `getHeader` | `(name: string) => string \| null \| undefined` | नाम से request header पढ़ता है। वैकल्पिक। |
| `getCookie` | `(name: string) => string \| null \| undefined` | नाम से request cookie पढ़ता है। वैकल्पिक। |

## लौटने वाला मान

एक `Promise` जो पता चला locale या default locale लौटाता है।
