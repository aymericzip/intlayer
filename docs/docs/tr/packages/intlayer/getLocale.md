---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: getLocale Fonksiyon Dokümantasyonu | intlayer
description: "Bir isteğin locale'ini çerezinden veya başlıklarından algılamak için getLocale kullanın; bulunamazsa varsayılan locale'e döner."
keywords:
  - getLocale
  - çeviri
  - Intlayer
  - intlayer
  - Uluslararasılaştırma
  - Dokümantasyon
slugs:
  - doc
  - packages
  - intlayer
  - getLocale
history:
  - version: 8.0.0
    date: 2026-01-21
    changes: "Doküman başlatıldı"
author: aymericzip
---

# getLocale Fonksiyon Dokümantasyonu

`getLocale` fonksiyonu bir isteğin locale'ini algılar. Saklanan locale'i (çerez veya başlık), ardından `Accept-Language` değerini okur, son olarak varsayılan locale'e döner. Locale'i bir URL veya yoldan okumak için [`getLocaleFromPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/exports.md) kullanın.

## Kullanım

```ts
import { getLocale } from "intlayer";

const locale = await getLocale({
  getHeader: (name) => request.headers.get(name),
});

// Çıktı: 'fr'
```

## Parametreler

| Parametre   | Tür                                             | Açıklama                                       |
| ----------- | ----------------------------------------------- | ---------------------------------------------- |
| `getHeader` | `(name: string) => string \| null \| undefined` | Bir istek başlığını adıyla okur. İsteğe bağlı. |
| `getCookie` | `(name: string) => string \| null \| undefined` | Bir istek çerezini adıyla okur. İsteğe bağlı.  |

## Döndürülen Değer

Algılanan locale'i veya varsayılan locale'i çözümleyen bir `Promise`.
