---
createdAt: 2025-09-07
updatedAt: 2026-12-25
priority: 5
title: getLocalizedUrl Fonksiyonu Dokümantasyonu | intlayer
description: "getLocalizedUrl ile göreli veya mutlak bir URL'ye, yönlendirme modunuza ve varsayılan locale ayarlarınıza göre locale öneki ekleyin."
keywords:
  - getLocalizedUrl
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
  - getLocalizedUrl
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Dokümantasyon: `intlayer` Paketinde `getLocalizedUrl` Fonksiyonu

## Açıklama

`getLocalizedUrl` fonksiyonu, verilen URL'yi belirtilen yerel ayar ile önekleyerek yerelleştirilmiş bir URL oluşturur. Hem mutlak hem de göreli URL'leri işler ve yapılandırmaya göre doğru yerel ayar önekini uygular.

**Ana Özellikler:**

- Yalnızca `url` zorunludur; `currentLocale` varsayılan olarak yapılandırılan varsayılan locale olur
- `locales`, `defaultLocale` ve `mode` ile isteğe bağlı `options` nesnesi
- Varsayılan olarak projenizin uluslararasılaştırma yapılandırmasını kullanır
- Basit durumlar için minimum parametrelerle veya karmaşık senaryolar için tamamen özelleştirilmiş olarak kullanılabilir
- Birden fazla yönlendirme modunu destekler: `prefix-no-default`, `prefix-all`, `no-prefix` ve `search-params`

## Fonksiyon İmzası

```typescript
getLocalizedUrl(
  url: string,                   // Gerekli
  currentLocale?: Locales,        // İsteğe bağlı, varsayılanı defaultLocale
  options?: {                    // İsteğe bağlı
    locales?: Locales[];
    defaultLocale?: Locales;
    mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params';
  }
): string
```

## Parametreler

### Gerekli Parametreler

- `url: string`
  - **Açıklama**: Yerel ayar ile öneklenecek orijinal URL dizesi.
  - **Tür**: `string`
  - **Gerekli**: Evet

- `currentLocale: Locales`
  - **Açıklama**: URL'nin yerelleştirildiği mevcut yerel ayar.
  - **Tür**: `Locales`
  - **Gerekli**: Hayır

### İsteğe Bağlı Parametreler

- `options?: object`
  - **Description**: URL yerelleştirme davranışı için yapılandırma nesnesi.
  - **Type**: `object`
  - **Required**: No (İsteğe Bağlı)

  - `options.locales?: Locales[]`
    - **Description**: Desteklenen locale'lerin dizisi. Sağlanmazsa, proje yapılandırmanızdan yapılandırılmış locale'leri kullanır.
    - **Type**: `Locales[]`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#middleware)

  - `options.defaultLocale?: Locales`
    - **Description**: Uygulama için varsayılan locale. Sağlanmazsa, proje yapılandırmanızdan yapılandırılmış varsayılan locale'yi kullanır.
    - **Type**: `Locales`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#middleware)

  - `options.mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Description**: Locale işleme için URL yönlendirme modu. Sağlanmazsa, proje yapılandırmanızdan yapılandırılmış modu kullanır.
    - **Type**: `'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'`
    - **Default**: [`Project Configuration`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#middleware)
    - **Modes**:
      - `prefix-no-default`: Varsayılan locale için ön ek yok, diğerleri için ön ek
      - `prefix-all`: Varsayılan dahil tüm locale'ler için ön ek
      - `no-prefix`: URL'de locale ön eki yok
      - `search-params`: Locale için sorgu parametreleri kullan (örn. `?locale=fr`)

### Döndürür

- **Tür**: `string`
- **Açıklama**: Belirtilen yerel ayar için yerelleştirilmiş URL.

## Kullanım Örneği

### Temel Kullanım (Sadece Gerekli Parametreler)

Projenizi uluslararasılaştırma ayarları ile yapılandırdığınızda, fonksiyonu sadece gerekli parametrelerle kullanabilirsiniz:

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// locales, defaultLocale ve mode için proje yapılandırmanızı kullanır
getLocalizedUrl("/about", Locales.FRENCH);
// Çıktı: "/fr/about" (Fransızcanın desteklendiği ve modun 'prefix-no-default' olduğu varsayılır)

getLocalizedUrl("/about", Locales.ENGLISH);
// Çıktı: "/about" veya "/en/about" (mode ayarınıza bağlı)
```

### Gelişmiş Kullanım (İsteğe Bağlı Parametrelerle)

İsteğe bağlı parametreler sağlayarak varsayılan yapılandırmayı geçersiz kılabilirsiniz:

### Göreli URL'ler (Tüm Parametreler Belirtilmiş)

```typescript codeFormat={["typescript", "esm", "commonjs"]}
import { getLocalizedUrl, Locales } from "intlayer";

// Tüm isteğe bağlı parametreleri açıkça verme
getLocalizedUrl("/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Çıktı: "/fr/about" Fransızca locale için

getLocalizedUrl("/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Çıktı: "/about" varsayılan (İngilizce) locale için
```

### Kısmi Yapılandırma Geçersiz Kılma

İsteğe bağlı parametrelerin sadece bazılarını sağlayabilirsiniz. Fonksiyon, belirtmediğiniz parametreler için proje yapılandırmanızı kullanacaktır:

```typescript codeFormat="typescript"
import { getLocalizedUrl, Locales } from "intlayer";

// Yalnızca locales'i geçersiz kıl, defaultLocale ve mode proje yapılandırmasından
getLocalizedUrl("/about", Locales.SPANISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
});

// Yalnızca mode'u geçersiz kıl, locales ve defaultLocale proje yapılandırmasından
getLocalizedUrl("/about", Locales.ENGLISH, {
  mode: "prefix-all", // Varsayılan dahil tüm locale'ler için öneki zorla
});

// Birden fazla seçeneği geçersiz kıl
getLocalizedUrl("/about", Locales.FRENCH, {
  defaultLocale: Locales.ENGLISH,
  mode: "search-params", // Sorgu parametrelerini kullan: /about?locale=fr
});
```

### Mutlak URL'ler

```typescript
getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Çıktı: "https://example.com/fr/about" Fransızca için

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Çıktı: "https://example.com/about" İngilizce için (varsayılana önek yok)

getLocalizedUrl("https://example.com/about", Locales.ENGLISH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-all",
});
// Çıktı: "https://example.com/en/about" İngilizce için (hepsine önek)

getLocalizedUrl("https://example.com/about", Locales.FRENCH, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "search-params",
});
// Çıktı: "https://example.com/about?locale=fr" (sorgu parametreleriyle)
```

### Desteklenmeyen Yerel Ayar

```typescript
getLocalizedUrl("/about", Locales.ITALIAN, {
  locales: [Locales.ENGLISH, Locales.FRENCH],
  defaultLocale: Locales.ENGLISH,
  mode: "prefix-no-default",
});
// Çıktı: "/about" (desteklenmeyen locale için önek uygulanmaz)
```

## Kenar Durumları

- **Yerel Ayar Segmenti Yok:**
  - URL herhangi bir yerel ayar segmenti içermezse, fonksiyon uygun yerel ayarı güvenli bir şekilde öneklendirir.

- **Varsayılan Yerel Ayar:**
  - `mode` `'prefix-no-default'` olduğunda fonksiyon varsayılan locale'in URL'sine önek eklemez.
  - `mode` `'prefix-all'` olduğunda fonksiyon varsayılan dahil tüm locale'lere önek ekler.

- **Desteklenmeyen Yerel Ayarlar:**
  - `locales`'te listelenmeyen yerel ayarlar için fonksiyon herhangi bir önek uygulamaz.

- **Yönlendirme Modları:**
  - `'prefix-no-default'`: Varsayılan yerel ayarın öneki yoktur, diğerlerinin var (ör: `/about`, `/fr/about`)
  - `'prefix-all'`: Tüm yerel ayarların önekleri var (ör: `/en/about`, `/fr/about`)
  - `'no-prefix'`: URL'lerde yerel ayar öneki yoktur (yerel ayar başka yerde işlenir)
  - `'search-params'`: Sorgu parametresi aracılığıyla belirtilen yerel ayar (ör: `/about?locale=fr`)

## Uygulamalarda Kullanım

Çok dilli bir uygulamada, doğru dilin görüntülenmesini sağlamak için uluslararasılaştırma ayarlarını `locales` ve `defaultLocale` ile yapılandırmak kritiktir. Aşağıda `getLocalizedUrl`'un uygulama kurulumunda nasıl kullanılabileceğine dair bir örnek verilmiştir:

```tsx codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

// Desteklenen yerel ayarlar ve varsayılan yerel ayar için yapılandırma
const config = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
} satisfies IntlayerConfig;

export default config;
```

Yukarıdaki yapılandırma, uygulamanın `ENGLISH`, `FRENCH` ve `SPANISH`'i desteklenen diller olarak tanımasını ve `ENGLISH`'i geri dönüş dili olarak kullanmasını sağlar.

Bu yapılandırmayı kullanarak, `getLocalizedUrl` fonksiyonu kullanıcının dil tercihine göre dinamik olarak yerelleştirilmiş URL'ler oluşturabilir:

```typescript
getLocalizedUrl("/about", Locales.FRENCH); // Çıktı: "/fr/about"
getLocalizedUrl("/about", Locales.SPANISH); // Çıktı: "/es/about"
getLocalizedUrl("/about", Locales.ENGLISH); // Çıktı: "/about"
```

`getLocalizedUrl`'ü entegre ederek, geliştiriciler birden fazla dilde tutarlı URL yapıları koruyabilir, hem kullanıcı deneyimini hem de SEO'yu geliştirebilir.
