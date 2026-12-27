---
createdAt: 2025-09-07
updatedAt: 2026-12-25
priority: 5
title: getTranslation Fonksiyonu Dokümantasyonu | intlayer
description: "getTranslation ile bir çeviri haritasından belirli bir locale'in içeriğini, isteğe bağlı bir fallback locale ile seçin."
keywords:
  - getTranslation
  - çeviri
  - Intlayer
  - intlayer
  - Uluslararasılaştırma
  - Dokümantasyon
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - packages
  - intlayer
  - getTranslation
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Kullanımdan kaldırılan export'lar silindi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Dokümantasyon: `intlayer` Paketinde `getTranslation` Fonksiyonu

## Açıklama

`getTranslation` fonksiyonu (`t`'nin çalışma zamanı karşılığı), özelleştirilebilir dil içeriği kümesinden belirli bir yerel ayarın içeriğini alır. Yerel ayar bulunamazsa `fallback` yerel ayarının içeriğini, o da verilmemişse `undefined` döndürür.

Çevirileri nasıl bildireceğiniz hakkında daha fazla ayrıntı için bkz. [Çeviri belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/translation.md).

- [Çeviri belgeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/translation.md)

## Parametreler

- `languageContent: CustomizableLanguageContent<Content>`
  - **Açıklama**: Çeşitli yerel ayarlar için çeviriler içeren bir nesne. Her anahtar bir yerel ayarı temsil eder ve değeri karşılık gelen içeriktir.
  - **Tür**: `CustomizableLanguageContent<Content>`
    - `Content` herhangi bir tür olabilir, varsayılan olarak `string`.

- `locale: Locales`
  - **Açıklama**: İçeriğin alınacağı yerel ayar.
  - **Tür**: `Locales`

- `fallback?: Locales`
  - **Açıklama**: `locale` için içerik olmadığında kullanılacak yerel ayar.
  - **Tür**: `Locales`

## Döndürür

- **Tür**: `Content`
- **Açıklama**: Belirtilen yerel ayarın içeriği, yoksa `fallback` yerel ayarınınki.

## Kullanım Örneği

### Temel Kullanım

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.FRENCH
);

console.log(content); // Çıktı: "Bonjour"
```

### Eksik Yerel Ayar:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const content = getTranslation(
  {
    en: "Hello",
    fr: "Bonjour",
  },
  Locales.SPANISH,
  Locales.ENGLISH
);

console.log(content); // Çıktı: "Hello" (fallback locale içeriği)
```

### Özel İçerik Türlerini Kullanma:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getTranslation, Locales } from "intlayer";

const customContent = getTranslation<Record<string, string>>(
  {
    en: { greeting: "Hello" },
    fr: { greeting: "Bonjour" },
  },
  Locales.FRENCH
);

console.log(customContent.greeting); // Çıktı: "Bonjour"
```

## Kenar Durumları

- **Yerel Ayar Bulunamadı:**
  - `locale` (ve temel dili, `fr-CA` için `fr`) `languageContent` içinde yoksa fonksiyon `fallback` yerel ayarının içeriğini döndürür.
- **Eksik Dil İçeriği:**
  - Kısmi nesneler, temel dil ve `fallback` yerel ayarı ile derinlemesine birleştirilir (deep merge).
- **TypeScript Zorlaması:**
  - `languageContent`'teki yerel ayarlar proje yapılandırmasıyla eşleşmezse, TypeScript tüm gerekli yerel ayarların tanımlanmasını zorunlu kılar, böylece içerik tam ve tür açısından güvenli olur.
