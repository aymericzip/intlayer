---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 4
title: "CI/CD'de Intlayer derleme hatalarını düzeltin"
description: "Yalnızca CI/CD'de görülen Server Components render hatalarını, Intlayer sözlüklerinin derleme sırasında oluşturulmasını sağlayarak düzeltin."
keywords:
  - derleme
  - hata
  - ci
  - cd
  - pipeline
  - intlayer
  - sözlük
  - next.js
  - ön-derleme
  - otomasyon
slugs:
  - frequent-questions
  - build-error-ci-cd
author: aymericzip
---

# CI/CD'de Derleme Hatası

Eğer Next.js'de aşağıdaki gibi bir hata alırsanız:

```text
Error: An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details. A digest property is included on this error instance which may provide additional details about the nature of the error
```

İşte bazı çözümler:

## 1. Eksik sözlükler

Derleme aşamasında sözlüklerin oluşturulduğundan emin olun.

Genellikle derleme yerelde çalışırken CI/CD'de çalışmaz. Bunun nedeni, yerelde `.intlayer` klasörünün mevcut olması, ancak CI/CD'de derlemeye dahil edilmemesidir.

Bunu, projenizin `package.json` dosyasına bir ön-derleme (prebuild) script'i ekleyerek çözebilirsiniz.

```json5 fileName=package.json
{
  // ...
  "scripts": {
    "prebuild": "npx intlayer dictionaries build", // Derlemeden önce çalışır
    "build": "next build",
  },
}
```

> `withIntlayer` fonksiyonu veya framework'ünüzün eşdeğer paketleyici eklentisi kullanıldığında sözlükler zaten derlemeden önce oluşturulur, prebuild script'ine gerek yoktur.

## 2. Derleme/çalışma zamanında eksik ortam değişkenleri

Bir konteynerde veya otomatik dağıtım platformunda, `.env` dosyasını derlemeden hariç tutmanız önerilir.

```text fileName=".gitignore veya .dockerignore"
# Ortam değişkenleri
.env
**/.env
.env.*
**/.env.*
```

Ortam değişkenleriniz derleme sırasında mevcut değilse, hata alırsınız.

```ts
import { Metadata } from "next";

export const generateMetadata = async ({ params }): Promise<Metadata> => ({
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL),
});
```

Bu muhtemelen Intlayer ile ilgili değildir. Bu yüzden CI/CD platformunuzda derleme sırasında ortam değişkenlerinizi kontrol edin.
