---
createdAt: 2025-09-07
updatedAt: 2026-12-26
priority: 8
title: "Locale Mapper: localeMap, localeFlatMap, localeRecord"
description: "localeMap, localeFlatMap ve localeRecord ile locale verilerini dönüştürün; rotalar, statik parametreler ve locale başına nesneler oluşturun."
keywords:
  - Yerel Ayar Eşleyici
  - Başlarken
  - Intlayer
  - Uygulama
  - Paketler
slugs:
  - doc
  - locale-mapper
history:
  - version: 5.7.2
    date: 2025-07-27
    changes: "Yerel ayar eşleyici dokümantasyonu eklendi"
author: aymericzip
---

# Yerel Ayar Eşleyici

Yerel Ayar Eşleyici, üç işlevle her yerel ayarınız için veri üretir: `localeMap`, `localeFlatMap` ve `localeRecord`.

## Yerel Ayar Eşleyici Nasıl Çalışır

Yerel Ayar Eşleyici, bir yerel ayar hakkında gerekli tüm bilgileri içeren bir `LocaleData` nesnesi üzerinde çalışır:

```typescript
type LocaleData = {
  locale: LocalesValues; // Geçerli yerel ayar kodu (ör. 'en', 'fr')
  defaultLocale: LocalesValues; // Varsayılan yerel ayar kodu
  isDefault: boolean; // Bunun varsayılan yerel ayar olup olmadığı
  locales: LocalesValues[]; // Kullanılabilir tüm yerel ayarların dizisi
  urlPrefix: string; // Bu yerel ayar için URL öneki (ör. '/fr' veya '')
};
```

Eşleyici işlevleri yapılandırmanızdaki her yerel ayar için bu verileri otomatik olarak oluşturur ve şunları dikkate alır:

- Yapılandırılmış yerel ayarlar listeniz
- Varsayılan yerel ayar ayarı
- Varsayılan yerel ayar URL'lerde öneklenmeli mi

## Temel İşlevler

### `localeMap`

Her yerel ayarı bir eşleyici işlevi kullanarak tek bir nesneye dönüştürür.

```typescript
localeMap<T>(
  mapper: (locale: LocaleData) => T,
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Örnek: Rota nesneleri oluşturma**

```typescript
import { localeMap } from "intlayer";

const routes = localeMap((localizedData) => ({
  path: localizedData.urlPrefix,
  name: localizedData.locale,
  isDefault: localizedData.isDefault,
  locales: localizedData.locales,
  defaultLocale: localizedData.defaultLocale,
}));

// Sonuç:
// [
//   { path: '', name: 'en', isDefault: true, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/fr', name: 'fr', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' },
//   { path: '/es', name: 'es', isDefault: false, locales: ['en', 'fr', 'es'], defaultLocale: 'en' }
// ]
```

### `localeFlatMap`

`localeMap`'e benzer, ancak eşleyici işlevi tek bir diziye düzleştirilen nesneler dizisi döndürür.

```typescript
localeFlatMap<T>(
  mapper: (locale: LocaleData) => T[],
  locales?: LocalesValues[],
  defaultLocale?: LocalesValues,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): T[]
```

**Örnek: Yerel ayar başına birden fazla rota oluşturma**

```typescript
import { localeFlatMap } from "intlayer";

const routes = localeFlatMap((localizedData) => [
  {
    path: localizedData.urlPrefix,
    name: localizedData.locale,
    isDefault: localizedData.isDefault,
  },
  {
    path: `${localizedData.urlPrefix}/about`,
    name: `${localizedData.locale}-about`,
    isDefault: localizedData.isDefault,
  },
]);

// Sonuç:
// [
//   { path: '', name: 'en', isDefault: true },
//   { path: '/about', name: 'en-about', isDefault: true },
//   { path: '/fr', name: 'fr', isDefault: false },
//   { path: '/fr/about', name: 'fr-about', isDefault: false },
//   { path: '/es', name: 'es', isDefault: false },
//   { path: '/es/about', name: 'es-about', isDefault: false }
// ]
```

### `localeRecord`

Her yerel ayar bir anahtar olan ve eşleyici işlevi tarafından dönüştürülen bir değere eşlenen bir kayıt nesnesi oluşturur.

```typescript
localeRecord<T>(
  mapper: (locale: LocaleData) => T,
  locales?: Locales[],
  defaultLocale?: Locales,
  mode?: 'prefix-no-default' | 'prefix-all' | 'no-prefix' | 'search-params'
): Record<Locales, T>
```

**Örnek: Çeviri dosyalarını yükleme**

```typescript
import { localeRecord } from "intlayer";

const translations = localeRecord(({ locale }) =>
  require(`./translations/${locale}.json`)
);

// Sonuç:
// {
//   en: { welcome: 'Welcome', hello: 'Hello' },
//   fr: { welcome: 'Bienvenue', hello: 'Bonjour' },
//   es: { welcome: 'Bienvenido', hello: 'Hola' }
// }
```

## Yerel Ayar Eşleyici'yi Kurma

Yerel Ayar Eşleyici otomatik olarak Intlayer yapılandırmanızı kullanır, ancak parametreler geçirerek varsayılanları geçersiz kılabilirsiniz:

### Varsayılan Yapılandırmayı Kullanma

```typescript
import { localeMap } from "intlayer";

// intlayer.config.ts'deki yapılandırmayı kullanır
const routes = localeMap((data) => ({
  path: data.urlPrefix,
  locale: data.locale,
}));
```

### Yapılandırmayı Geçersiz Kılma

```typescript
import { localeMap } from "intlayer";

// Yerel ayarları ve varsayılan yerel ayarı geçersiz kıl
const customRoutes = localeMap(
  (data) => ({ path: data.urlPrefix, locale: data.locale }),
  ["en", "fr", "de"], // Özel yerel ayarlar
  "en", // Özel varsayılan yerel ayar
  "prefix-all" // Yönlendirme modu: varsayılan dahil her yerel ayara önek ekle
);
```

## Gelişmiş Kullanım Örnekleri

### Navigasyon Menüleri Oluşturma

```typescript
import { localeMap } from "intlayer";

const navigationItems = localeMap((data) => ({
  label: data.locale.toUpperCase(),
  href: data.urlPrefix || "/",
  isActive: data.isDefault,
  flag: `/flags/${data.locale}.svg`,
}));
```

### Site Haritası Verisi Oluşturma

```typescript
import { localeFlatMap } from "intlayer";

const sitemapUrls = localeFlatMap((data) => [
  {
    url: `${data.urlPrefix}/`,
    lastmod: new Date().toISOString(),
    changefreq: "daily",
    priority: data.isDefault ? 1.0 : 0.8,
  },
  {
    url: `${data.urlPrefix}/about`,
    lastmod: new Date().toISOString(),
    changefreq: "monthly",
    priority: data.isDefault ? 0.8 : 0.6,
  },
]);
```

### Dinamik Çeviri Yükleme

```typescript
import { localeRecord } from "intlayer";

const translationModules = localeRecord(({ locale }) => ({
  messages: import(`./locales/${locale}/messages.json`),
  validation: import(`./locales/${locale}/validation.json`),
  metadata: {
    locale,
    direction: ["ar", "he", "fa"].includes(locale) ? "rtl" : "ltr",
  },
}));
```

## Yapılandırma Entegrasyonu

Yerel Ayar Eşleyici Intlayer yapılandırmanızı okur:

- **Yerel Ayarlar**: Otomatik olarak `configuration.internationalization.locales` kullanır
- **Varsayılan Yerel Ayar**: `configuration.internationalization.defaultLocale` kullanır
- **URL Önekleme**: `configuration.routing.mode` değerini dikkate alır

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Next.js App Router'da her locale için static params nasıl üretilir?">

`[locale]` layout'unuzda veya sayfanızda `next-intlayer`'ın hazır fonksiyonunu yeniden export edin:

```ts
export { generateStaticParams } from "next-intlayer";
```

Yapılandırılmış her locale için bir `{ locale }` nesnesi döndürür. Listeyi filtrelemeniz veya diğer route parametreleriyle birleştirmeniz gerektiğinde `intlayer`'dan `localeMap(({ locale }) => ({ locale }))` kullanın.

</Question>

<Question title="Uygulamamın tüm dilleri kendi adlarıyla nasıl listelenir?">

`localeMap`'i `getLocaleName` ile birleştirin; tek argüman verdiğinizde locale adını o dilin kendisinde yazılmış olarak döndürür:

```ts
import { getLocaleName, localeMap } from "intlayer";

const languages = localeMap(({ locale }) => ({
  locale,
  label: getLocaleName(locale), // "English", "Français", "Español"
}));
```

</Question>

<Question title="Çok dilli sitemap için localeFlatMap mi yoksa generateSitemap mi kullanmalıyım?">

XML sitemap için `intlayer`'dan `generateSitemap` kullanın. Kanonik yollarınızı ve bir `siteUrl` alır, ardından routing modunuza, rewrite'larınıza ve domain'lerinize uyarak `hreflang` alternatiflerini ve `x-default` kaydını yazar. `localeFlatMap`, route tablosu veya framework'ünüzün kendi formatındaki bir sitemap nesnesi gibi özel yapılara uyar. [Next.js rehberine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md) bakın.

</Question>

<Question title="Varsayılan locale'imde urlPrefix neden boş?">

Varsayılan routing modu `prefix-no-default`, varsayılan locale'i öneksiz sunar, bu yüzden `urlPrefix`'i `''` olur. `/en` elde etmek için `routing.mode`'u `prefix-all` yapın veya onu mapper fonksiyonunun dördüncü argümanı olarak verin. `no-prefix` ve `search-params` modlarında `urlPrefix` her locale için boştur.

</Question>

</FAQ>
