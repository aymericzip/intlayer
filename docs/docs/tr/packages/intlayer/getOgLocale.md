---
createdAt: 2027-01-01
updatedAt: 2027-01-01
priority: 5
title: getOgLocale Fonksiyonu Dokümantasyonu | intlayer
description: "en-GB veya fr gibi bir locale'i Open Graph'ın gerektirdiği og:locale biçimine dönüştürmek için getOgLocale kullanın: en_GB, fr_FR."
keywords:
  - getOgLocale
  - og:locale
  - Open Graph
  - SEO
  - Intlayer
  - intlayer
  - Uluslararasılaştırma
  - Dokümantasyon
  - JavaScript
slugs:
  - doc
  - packages
  - intlayer
  - getOgLocale
history:
  - version: 10.1.0
    date: 2027-01-01
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Dokümantasyon: `intlayer` Paketinde `getOgLocale` Fonksiyonu

## Açıklama

`getOgLocale` fonksiyonu, bir locale'i `og:locale` meta etiketinin değerine dönüştürür. Open Graph `language_TERRITORY` biçimini gerektirir: `en_GB` geçerlidir, `en-GB` ve `en` geçerli değildir.

Locale bir ülke içermiyorsa fonksiyon, dilin en olası ülkesini ekler.

## Parametreler

- `locale?: LocalesValues`
  - **Açıklama**: Dönüştürülecek locale (örneğin, `Locales.ENGLISH_UNITED_KINGDOM`, `"fr"`).
  - **Tür**: `LocalesValues` (isteğe bağlı)

## Döndürür

- **Tür**: `string`
- **Açıklama**: Open Graph locale'i. Locale verilmezse veya geçersizse Open Graph'ın varsayılan değeri olan `en_US` döndürülür.

## Kullanım Örneği

### Locale'leri Dönüştürme

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, Locales } from "intlayer";

getOgLocale(Locales.ENGLISH_UNITED_KINGDOM); // Output: "en_GB"
getOgLocale(Locales.ENGLISH); // Output: "en_US"
getOgLocale(Locales.FRENCH); // Output: "fr_FR"
getOgLocale(Locales.JAPANESE); // Output: "ja_JP"
```

### Alternatif Locale'leri Ekleme

`og:locale:alternate`, sayfanın diğer dillerini aynı biçimde listeler:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getOgLocale, locales, type LocalesValues } from "intlayer";

const getOgLocaleTags = (currentLocale: LocalesValues) => [
  { property: "og:locale", content: getOgLocale(currentLocale) },
  ...locales
    .filter((locale) => locale !== currentLocale)
    .map((locale) => ({
      property: "og:locale:alternate",
      content: getOgLocale(locale),
    })),
];
```

### Next.js Metadata

```typescript fileName="app/[locale]/layout.tsx" codeFormat="typescript"
import { getOgLocale, locales } from "intlayer";
import type { Metadata } from "next";
import type { LocalPromiseParams } from "next-intlayer";

export const generateMetadata = async ({
  params,
}: LocalPromiseParams): Promise<Metadata> => {
  const { locale } = await params;

  return {
    openGraph: {
      locale: getOgLocale(locale),
      alternateLocale: locales
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => getOgLocale(alternateLocale)),
    },
  };
};
```

## Kenar Durumları

- **Birden fazla ülkede konuşulan diller:**
  - Ülkesi belirtilmemiş bir dil tek bir ülke alır: `pt`, `pt_BR` döndürür; `zh`, `zh_CN` döndürür. Başka bir ülkeyi hedeflemek için `pt-PT` gibi tam locale'i verin.

- **Open Graph'a özgü kodlar:**
  - `ar`, `ar_AR` döndürür; `es-419`, `es_LA` döndürür.

- **Yazı sistemi içeren locale'ler:**
  - Yazı sistemi sonuçtan çıkarılır: `zh-Hant`, `zh_TW` döndürür.
