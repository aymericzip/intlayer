---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "@intlayer/next-i18next: next-i18next için uyumluluk adaptörü"
description: "next-i18next kodunuzu koruyun ve Intlayer ile sunun: @intlayer/next-i18next paketini kurun, import'lar için alias tanımlayın ve adaptörün arka planda neyi değiştirdiğini görün."
keywords:
  - next-i18next
  - nextjs
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `createNextI18n()` olarak yeniden adlandırıldı"
  - version: 9.13.0
    date: 2026-12-22
    changes: "Next.js 14 ve 15'te `getT` dil algılaması ile `getT`, `useT` ve `<Trans>` için build caller'ları belgelendi"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# @intlayer/next-i18next: next-i18next için uyumluluk adaptörü

Kapsamlı ve ayrıntılı adım adım eğitim için lütfen tam [next-i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-i18next_to_intlayer.md) bakın.

- [next-i18next Göç Kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-i18next_to_intlayer.md)

Adaptör hem Pages Router'ı hem App Router'ı kapsar ve `next-i18next` kodunuz olduğu gibi kalır.

## Ne yapmalı

Başlamak için şunu çalıştırın:

```bash
npx intlayer init --interactive
```

Bu, gerekli Intlayer setup dosyasını oluşturur. Arka Planda Intlayer'a geçmek için `next.config.ts` dosyasını güncelleyin:

```diff fileName="next.config.ts"
  import type { NextConfig } from "next";
+ import { createNextI18n } from "@intlayer/next-i18next/plugin";

+ const withIntlayer = createNextI18n();
+
  const nextConfig: NextConfig = {}; // Pages Router: { i18n }

- export default nextConfig;
+ export default withIntlayer(nextConfig);
```

## Arka Planda Neler Olur

`createNextI18n`, Next.js'nin yerel davranışını core `next-intlayer` plugin'iyle birlikte oluşturmakta, `next-i18next`, `react-i18next` ve `i18next` için tüm gerekli Webpack/Turbopack takma adlarını enjekte etmektedir.

- **`serverSideTranslations` & `appWithTranslation`:** `appWithTranslation`, `App` bileşeninizi `IntlayerProvider` ile sarar. Sözlükler build sırasında derlendiği için `serverSideTranslations` sayfa props'una hiçbir JSON yüklemez: yalnızca sayfalarınızın beklediği `_nextI18Next` yapısını döndürür.
- **Client Hook'ları:** Tüm biçimlendirme, çoğullaştırma ve iç içe ad alanı özelliklerini koruyarak `@intlayer/react-i18next`'e hemen delege eder.
- **`getT` (App Router):** dil önce `lng` seçeneğinden, sonra `localeParamName` root param'ından, `headerName` header'ından, `cookieName` cookie'sinden, `next-intlayer`'ın çözdüğü locale'den (`x-intlayer-locale` header'ı, locale cookie'si, `Accept-Language`) ve son olarak `fallbackLng`'den gelir. Plugin, root param'ları yalnızca Next.js'in `next/root-params` sağladığı yerde açar: Next.js 16 veya `experimental.rootParams` / `cacheComponents` ile Next.js 15. Next.js 14'te ve bu flag olmadan 15'te `getT` bu modülü hiç import etmez, bu yüzden build herhangi bir geçici çözüm gerektirmez: `lng` verin ya da locale header'ını proxy'nin ayarlamasına izin verin.
- **Build optimizasyonu:** build, `next-i18next/server` ve `next-i18next/client` içindeki `getT`, `useT` ve `<Trans>`'ı tanır ve sözlüklerini `useIntlayer`'da olduğu gibi korur ve budar.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer ile `public/locales` ve `next-i18next.config.js` hâlâ gerekli mi?">

İkisini de koruyabilirsiniz. `format: "i18next"` içeren bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md), `public/locales` içindeki JSON dosyalarını build zamanında okur. Plugin; `next-i18next.config.js` dosyasından `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` ve `interpolation.escapeValue` değerlerini okuyup inline eder, böylece sayfalarınız bu ayarları korur.

</Question>

<Question title="`@intlayer/next-i18next` ile App Router'da dil nasıl değiştirilir?">

Eskisi gibi `next-i18next/client`'tan `useChangeLanguage` kullanın. Dil cookie'sini (varsayılan olarak `i18next`) yazar, client dilini değiştirir ve Server Components'in yeniden render edilmesi için `router.refresh()` çağırır. URL değişmez.

```tsx
const changeLanguage = useChangeLanguage();

<button onClick={() => changeLanguage("de")}>Deutsch</button>;
```

</Question>

<Question title="`next-i18next` adapter'ı Turbopack ve webpack ile çalışır mı?">

Evet. `createNextI18n()`, `next-i18next`, `react-i18next` ve `i18next` alias'larını hem `turbopack.resolveAlias`'a hem de webpack `resolve.alias`'ına yazar ve bu paketleri `transpilePackages`'e ekler. Pages Router bu son adıma ihtiyaç duyar, aksi halde Node sunucuda orijinal kütüphaneyi yükler. Mevcut `webpack` fonksiyonunuz çalışmaya devam eder.

</Question>

</FAQ>
