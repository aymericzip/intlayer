---
createdAt: 2025-09-07
updatedAt: 2026-12-01
priority: 5
title: getLocaleName Fonksiyonu Dokümantasyonu | intlayer
description: "getLocaleName ile bir locale'in adını başka bir dilde alın, örneğin 'French' veya 'Français'; dil seçici etiketleri için."
keywords:
  - getLocaleName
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
  - getLocaleName
history:
  - version: 9.10.0
    date: 2026-12-01
    changes: "Ad her zaman büyük harfle başlar, böylece sunucu ve tarayıcı aynı metni gösterir"
  - version: 7.5.0
    date: 2025-12-18
    changes: "React Native ve eski ortamlar için polyfills ekle"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Dokümantasyon: `intlayer` Paketinde `getLocaleName` Fonksiyonu

## Açıklama

`getLocaleName` fonksiyonu, verilen bir yerel ayar (`targetLocale`) adını görüntü yerel ayarında (`displayLocale`) döndürür. `targetLocale` sağlanmazsa, `displayLocale`'un kendi dilindeki adını döndürür.

## Parametreler

- `displayLocale: Locales`
  - **Açıklama**: Hedef yerel ayar adının görüntüleneceği yerel ayar.
  - **Tür**: Geçerli yerel ayarları temsil eden enum veya dize.

- `targetLocale?: Locales`
  - **Açıklama**: Adının yerelleştirileceği yerel ayar.
  - **Tür**: İsteğe bağlı. Geçerli yerel ayarları temsil eden enum veya dize.

## Döndürür

- **Tür**: `string`
- **Açıklama**: `targetLocale`'un `displayLocale`'daki yerelleştirilmiş adı veya `targetLocale` sağlanmazsa `displayLocale`'un kendi adı. Çeviri bulunamazsa, `"Unknown locale"` döndürür.

## Kullanım Örneği

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, getLocaleName } from "intlayer";

getLocaleName(Locales.ENGLISH); // Çıktı: "English"
getLocaleName(Locales.ENGLISH, Locales.FRENCH); // Çıktı: "Anglais"
getLocaleName(Locales.ENGLISH, Locales.ESPANOL); // Çıktı: "Inglés"
getLocaleName(Locales.ENGLISH, Locales.ENGLISH); // Çıktı: "English"

getLocaleName(Locales.FRENCH); // Çıktı: "Français"
getLocaleName(Locales.FRENCH, Locales.FRENCH); // Çıktı: "Français"
getLocaleName(Locales.FRENCH, Locales.ESPANOL); // Çıktı: "Francés"
getLocaleName(Locales.FRENCH, Locales.ENGLISH); // Çıktı: "French"

getLocaleName(Locales.CHINESE); // Çıktı: "中文"
getLocaleName(Locales.CHINESE, Locales.FRENCH); // Çıktı: "Chinois"
getLocaleName(Locales.CHINESE, Locales.ESPANOL); // Çıktı: "Chino"
getLocaleName(Locales.CHINESE, Locales.ENGLISH); // Çıktı: "Chinese"

getLocaleName("unknown-locale"); // Çıktı: "Unknown locale"
```

## Kenar Durumları

- **`targetLocale` sağlanmadı:**
  - Fonksiyon varsayılan olarak `displayLocale`'un kendi adını döndürür.
- **Büyük/küçük harf:**
  - Ad her zaman büyük harfle başlar (`"Русский"`, `"Español"`) ve yazıldığı yerel ayarın büyük harf kurallarını kullanır. JavaScript motorları burada farklı davranır: V8 (Node.js, Chrome) `"русский"` döndürürken JavaScriptCore (Bun, Safari) `"Русский"` döndürür. Farklı motorlarda çalışan bir sunucu ve tarayıcı farklı metin gösterir ve bir hydration hatasına yol açar.
- **Eksik çeviriler:**
  - `localeNameTranslations` `targetLocale` veya belirli `displayLocale` için bir giriş içermezse, fonksiyon `ownLocalesName`'e geri döner veya `"Unknown locale"` döndürür.

## React Native ve Eski Ortamlar için Polyfills

`getLocaleName` fonksiyonu `Intl.DisplayNames` API'sine bağımlıdır ve bu API React Native veya eski JavaScript ortamlarında mevcut değildir. Bu ortamlarda `getLocaleName` kullanıyorsanız, polyfills eklemeniz gerekir.

Polyfills'i uygulamanızın başında, tercihen giriş noktası dosyanızda (örneğin, `index.js`, `App.tsx` veya `main.tsx`) içe aktarın:

```typescript
import "intl";
import "@formatjs/intl-locale/polyfill";
import "@formatjs/intl-displaynames/polyfill";
```

Daha fazla ayrıntı için [FormatJS polyfills belgelerine](https://formatjs.io/docs/polyfills/intl-displaynames/) bakın.
