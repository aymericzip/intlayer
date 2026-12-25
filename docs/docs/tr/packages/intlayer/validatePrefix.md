---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: validatePrefix Fonksiyon Dokümantasyonu | intlayer
description: "Bir URL segmentinin Intlayer yapılandırmanıza göre geçerli bir locale öneki olup olmadığını kontrol etmek için validatePrefix kullanın."
keywords:
  - validatePrefix
  - translation
  - Intlayer
  - intlayer
  - Internationalization
  - Documentation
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

# validatePrefix Fonksiyon Dokümantasyonu

`validatePrefix` fonksiyonu, bir URL segmentinin yapılandırmaya göre geçerli bir locale öneki olup olmadığını kontrol eder.

## Kullanım

```ts
import { validatePrefix } from "intlayer";

validatePrefix("fr");
// Output: { isValid: true, localePrefix: "fr" }

validatePrefix("de");
// Output: { isValid: false, localePrefix: undefined }
```

## Parametreler

| Parametre | Tür      | Açıklama                                                                                                                                              |
| --------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `locale`  | `string` | Eğik çizgiler olmadan kontrol edilecek segment (`'fr'`). İsteğe bağlı ikinci argüman `locales`, `defaultLocale` ve `mode` değerlerini geçersiz kılar. |

## Döndürülen Değer

`{ isValid, localePrefix }` nesnesi. `isValid`, `no-prefix` ve `search-params` modlarında ve locale koduna benzemeyen segmentlerde her zaman `true` olur.
