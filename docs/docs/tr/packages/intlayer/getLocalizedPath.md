---
createdAt: 2026-01-22
updatedAt: 2026-12-25
priority: 5
title: getLocalizedPath Fonksiyon Dokümantasyonu | intlayer
description: "getLocalizedPath ile dahili bir yolu, yeniden yazma kurallarınızı ve locale önekini uygulayarak yerelleştirilmiş hâline dönüştürün."
keywords:
  - getLocalizedPath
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
  - getLocalizedPath
history:
  - version: 8.0.0
    date: 2026-01-22
    changes: "Özel URL yeniden yazımları uygulandı"
author: aymericzip
---

# Dokümantasyon: `intlayer` İçindeki `getLocalizedPath` Fonksiyonu

## Açıklama

getLocalizedPath fonksiyonu, verilen locale ve yeniden yazma (rewrite) kurallarına göre bir canonical path'i (uygulama içi yol) hedef dildeki karşılığına çözer. Dil bazlı olarak değişen, SEO dostu URL'ler üretmek için özellikle faydalıdır.

[`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md) fonksiyonunun göreli karşılığıdır: tek alan adında göreli bir girdi için ikisi de aynı değeri döndürür. `getLocalizedUrl`'den farklı olarak asla mutlak URL döndürmez: kendi alan adından sunulan bir locale öneksiz bir yol verir. Mutlak girdi kabul edilir, ancak origin atılır; yalnızca yol, sorgu dizesi ve hash korunur.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md)

**Temel Özellikler:**

- `[param]` sözdizimini kullanarak dinamik rota parametrelerini destekler.
- Yapılandırmanızda tanımlı özel rewrite kurallarına göre yolları çözer.
- Yapılandırılan yönlendirme modunun locale önekini uygular (`prefix-no-default`, `prefix-all`, …).
- Belirtilen locale için herhangi bir rewrite kuralı bulunmazsa otomatik olarak canonical path'e geri dönüşü (fallback) yönetir.
- Dönüş tipini daraltır: sabit bir yol, derleme zamanında yerelleştirilmiş dize sabitine çözülür.

## Fonksiyon İmzası

```typescript
getLocalizedPath(
  canonicalPath: string,     // Gerekli
  locale?: Locales,          // İsteğe bağlı
  options?: {                // İsteğe bağlı
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
    rewrite?: RoutingConfig['rewrite'];
  }
): string
```

## Parametreler

### Gerekli Parametreler

- `canonicalPath: string`
  - **Açıklama**: Dahili uygulama yolu (ör. `/about`, `/product/[id]`).
  - **Tür**: `string`
  - **Gerekli**: Evet

### İsteğe Bağlı Parametreler

- `locale?: Locales`
  - **Description**: Yolun yerelleştirilmesi gereken hedef locale.
  - **Type**: `Locales`
  - **Default**: Projenizin yapılandırmasının varsayılan locale'i.

- `options?: object`
  - **Description**: Yönlendirme geçersiz kılmaları. Her girdi varsayılan olarak proje yapılandırmanızı kullanır.
  - **Type**: `object`

  - `options.locales?: Locales[]`: desteklenen locale'ler. **Default**: `configuration.internationalization.locales`
  - `options.defaultLocale?: Locales`: varsayılan locale. **Default**: `configuration.internationalization.defaultLocale`
  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`: locale'in yolda nasıl göründüğü. **Default**: `configuration.routing.mode`
  - `options.rewrite?: RoutingConfig['rewrite']`: özel yeniden yazma kuralları. **Default**: `configuration.routing.rewrite`

## Dönüş Değeri

- **Tür**: `string`
- **Açıklama**: Belirtilen yerel için yerelleştirilmiş yol.

Tür, yapılandırmanızda bildirilen yeniden yazma kurallarından daraltılır, bu nedenle düzenleyici çıplak `string` yerine çözülmüş yolu gösterir:

```typescript codeFormat="typescript"
// Yapılandırma: mod 'prefix-no-default', defaultLocale 'en',
//                { '/about': { fr: '/a-propos' }, '/product/[id]': { fr: '/produit/[id]' } }
const about = getLocalizedPath("/about", Locales.FRENCH);
//    ^? '/fr/a-propos'
const product = getLocalizedPath("/product/123", Locales.FRENCH);
//    ^? '/fr/produit/123'
const contact = getLocalizedPath("/contact", Locales.FRENCH);
//    ^? '/fr/contact'  (eşleşen yeniden yazma kuralı yok, sadece önek uygulanır)
const home = getLocalizedPath("/", Locales.FRENCH);
//    ^? '/fr'
```

Aynı daraltma [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md) içine akar, bu da locale'i ön ekleme yapmadan önce yeniden yazma kurallarını uygular.

- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md)

İki durumun `string`'e genişletilmesi gerekir, çünkü bunlar derleme zamanında çözümlenemez:

- string literal olmayan bir yol (örneğin bir değişkenden oluşturulan);
- çok segmentli veya isteğe bağlı bir parametre kullanan bir kuralla eşleşen bir yol (`[...slug]`, `[[...slug]]`, `:param?`).

## Örnek Kullanım

### Temel Kullanım (Yapılandırma ile)

Eğer `intlayer.config.ts` dosyanızda özel yeniden yazma kuralları yapılandırdıysanız:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Configuration: { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about", Locales.FRENCH);
// Output: "/a-propos"

getLocalizedPath("/about", Locales.ENGLISH);
// Output: "/about"
```

### Dinamik Rotalarla Kullanım

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

// Configuration: { '/product/[id]': { en: '/product/[id]', fr: '/produit/[id]' } }
getLocalizedPath("/product/123", Locales.FRENCH);
// Output: "/produit/123"
```

### Manuel Yeniden Yazma Kuralları

Ayrıca fonksiyona manuel yeniden yazma kuralları da geçebilirsiniz:

```typescript codeFormat="typescript"
import { getLocalizedPath, Locales } from "intlayer";

const manualRules = {
  "/contact": {
    en: "/contact-us",
    fr: "/contactez-nous",
  },
};

getLocalizedPath("/contact", Locales.FRENCH, { rewrite: manualRules });
// Çıktı: "/fr/contactez-nous"
```

### Yerel Ayarı Atlamak

Yerel ayar verilmediğinde, yol yapılandırılan varsayılan yerel ayar için yerelleştirilir:

```typescript codeFormat="typescript"
import { getLocalizedPath } from "intlayer";

// Yapılandırma: defaultLocale = Locales.ENGLISH, { '/about': { en: '/about', fr: '/a-propos' } }
getLocalizedPath("/about");
// Çıktı: "/about"
```

## İlgili Fonksiyonlar

- [`getCanonicalPath`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getCanonicalPath.md)
- [`getPathWithoutLocale`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getPathWithoutLocale.md)
- [`getLocalizedUrl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md)
