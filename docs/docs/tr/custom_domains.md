---
createdAt: 2026-04-02
updatedAt: 2026-12-26
priority: 8
title: "Özel alan adları: her locale için bir alan adı"
description: Farklı yerel ayarları özel ana makine adlarından sunmak için Intlayer'da alan adı tabanlı yerel ayar yönlendirmesini nasıl yapılandıracağınızı öğrenin.
keywords:
  - Özel Alan Adları
  - Alan Adı Yönlendirme
  - Yönlendirme
  - Uluslararasılaştırma
  - i18n
slugs:
  - doc
  - concept
  - custom_domains
history:
  - version: 9.4.0
    date: 2026-08-22
    changes: "getLocalizedUrl ve getLocalizedPath dönüş türü routing.domains'e göre daraltıldı ve sitemap alan adına duyarlı alternatifler üretiyor."
  - version: 8.7.0
    date: 2026-04-03
    changes: "routing.domains yapılandırması aracılığıyla alan adı tabanlı yerel ayar yönlendirmesi eklendi."
author: aymericzip
---

# Özel Alan Adları

Intlayer, belirli yerel ayarları özel ana makine adlarından sunmanıza olanak tanıyan alan adı tabanlı yerel ayar yönlendirmesini destekler. Örneğin, Çinli ziyaretçiler `intlayer.org/zh` yerine `intlayer.cn` adresine yönlendirilebilir.

## Nasıl Çalışır?

`routing` içindeki `domains` eşlemesi, her yerel ayarı bir ana makine adıyla ilişkilendirir. Intlayer bu eşlemeyi iki yerde kullanır:

1. **URL oluşturma** (`getLocalizedUrl`): Hedef yerel ayar mevcut sayfadan _farklı_ bir alan adındaysa, mutlak bir URL döndürülür (örneğin `https://intlayer.cn/about`). Her iki alan adı da eşleştiğinde, göreli bir URL döndürülür (örneğin `/fr/about`).
2. **Sunucu proxy'si** (Next.js ve Vite): Gelen istekler, ulaştıkları alan adına göre yeniden yönlendirilir veya yeniden yazılır.

### Özel ve paylaşılan alan adları

- **Özel alan adı** - Bu ana makine adına yalnızca bir yerel ayar eşlenir (örneğin `zh → intlayer.cn`). Alan adının kendisi yerel ayarı tanımlar, bu nedenle yola herhangi bir yerel ayar öneki eklenmez. `https://intlayer.cn/about` Çince içerik sunar.
- **Paylaşılan alan adı** - Birden fazla yerel ayar aynı ana makine adına eşlenir (örneğin hem `en` hem de `fr` `intlayer.org` adresine eşlenir). Normal önek tabanlı yönlendirme uygulanır. `intlayer.org/fr/about` Fransızca içerik sunar.

## Yapılandırma

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      Locales.CHINESE,
    ],
    defaultLocale: Locales.ENGLISH,
  },
  routing: {
    mode: "prefix-no-default",
    domains: {
      // Paylaşılan alan adı - en ve fr, intlayer.org'da önek yönlendirmesini kullanır
      en: "intlayer.org",
      // Özel alan adı - zh'nin kendi ana makine adı vardır, /zh/ önekine gerek yoktur
      zh: "intlayer.cn",
    },
  },
};

export default config;
```

`domains` içinde listelenmeyen yerel ayarlar, herhangi bir alan adı geçersiz kılma olmaksızın standart önek yönlendirmesini kullanmaya devam eder.

## URL Oluşturma

### Aynı alan adı yerel ayarı (göreli URL)

```ts
// Mevcut sayfa: intlayer.org/about
getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.org" });
// → "/fr/about"

getLocalizedUrl("/about", "en", { currentDomain: "intlayer.org" });
// → "/about"  (varsayılan yerel ayar, önek yok)
```

### Alan adları arası yerel ayar (mutlak URL)

```ts
// Mevcut sayfa: intlayer.org/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.org" });
// → "https://intlayer.cn/about"  (özel alan adı, /zh/ öneki yok)
```

### Yerel ayarın kendi alan adından sunulması

```ts
// Mevcut sayfa: intlayer.cn/about
getLocalizedUrl("/about", "zh", { currentDomain: "intlayer.cn" });
// → "/about"  (zaten doğru alan adında - göreli URL)

getLocalizedUrl("/about", "fr", { currentDomain: "intlayer.cn" });
// → "https://intlayer.org/fr/about"  (intlayer.org'a geri dönen alan adları arası bağlantı)
```

### Mevcut alan adını otomatik algılama

`currentDomain` isteğe bağlıdır. Atlandığında, `getLocalizedUrl` bunu şu sırayla çözer:

1. Mutlak bir giriş URL'sinin ana makine adı (örneğin `https://intlayer.org/about` → `intlayer.org`).
2. Tarayıcı ortamlarında `window.location.hostname`.
3. Hiçbiri yoksa (SSR, statik üretim), yerel ayarın alan adındaki mutlak URL döndürülür: güvenli geri dönüş budur. Orada göreli bir URL'ye güvenilemez: özel alan adlı yerel ayarın öneki zaten kaldırılmıştır, bu yüzden sayfayı sunan alan adında yanlış yerel ayara çözümlenirdi.

```ts
// Tarayıcı - window.location.hostname === 'intlayer.org'
getLocalizedUrl("/about", "zh");
// → "https://intlayer.cn/about"  (pencereden otomatik algılandı)

// Mutlak bir URL'den - alan adı otomatik olarak algılandı
getLocalizedUrl("https://intlayer.org/about", "zh");
// → "https://intlayer.cn/about"
```

### Alan adları ile `getMultilingualUrls`

`getMultilingualUrls`, her yerel ayar için `getLocalizedUrl` çağırır, bu nedenle çağıranın alan adına bağlı olarak göreli ve mutlak URL'lerin bir karışımını oluşturur:

```ts
// currentDomain: 'intlayer.org'
getMultilingualUrls("/about", { currentDomain: "intlayer.org" });
// {
//   en: "/about",
//   fr: "/fr/about",
//   es: "/es/about",
//   zh: "https://intlayer.cn/about",
// }
```

Bu mutlak URL'ler, SEO için `<link rel="alternate" hreflang="...">` etiketlerinde kullanılmaya hazırdır.

## Tür Çıkarımı

`routing.domains` oluşturulan modül artışına serileştirilir, bu nedenle
`getLocalizedUrl` ve `getLocalizedPath` dönüş tiplerini, bir etki alanı yönlendirmeli locale'in çözümlediği tam URL'ye daraltır, önek bastırma dahil.

```ts
// routing: { mode: 'prefix-no-default', domains: { en: 'intlayer.org', zh: 'intlayer.cn' } }

getLocalizedUrl("/about", "zh");
//     ^? "https://intlayer.cn/about" | "/about"

getLocalizedPath("/about", "zh");
//     ^? "/about"   (hiçbir zaman origin değil ve /zh/ öneki yok)
```

URL türü, işlevin döndürebileceği iki değerin **birleşimidir**: locale'in etki alanında kesin URL ve sayfa zaten o etki alanında yer aldığında döndürdüğü göreli URL. `getLocalizedPath`'in böyle bir belirsizliği yoktur - asla bir origin yayınlamaz - bu nedenle tek bir literal olarak kalır.

Bir etki alanını paylaşan locale'ler, tür içinde normal öneklerini de tutar:

```ts
getLocalizedUrl("/about", "fr");
//     ^? "https://intlayer.org/fr/about" | "/fr/about"
```

> `routing.domains` değiştirdikten sonra türleri yeniden oluşturun (`npx intlayer build` veya herhangi bir geliştirme sunucusu çalışması) - daraltma, yapılandırma dosyasının kendisinden değil, oluşturulan `__RoutingRegistry`'den gelir.

## Proxy Davranışı

### Next.js

`intlayerProxy` ara katman yazılımı, alan adı yönlendirmesini otomatik olarak yönetir. `middleware.ts` dosyanıza ekleyin:

```typescript fileName="middleware.ts"
export { intlayerProxy as default } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|.*\\..*|_next).*)",
};
```

**Yeniden Yönlendirme (Redirect)** - İstek, belirli bir yerel ayar öneki için yanlış alan adına ulaşır:

```
GET intlayer.org/zh/about
→ 307 https://intlayer.cn/about
```

**Yeniden Yazma (Rewrite)** - İstek, önek olmadan yerel ayarın özel alan adına ulaşır:

```
GET intlayer.cn/about
→ /zh/about adresine yeniden yaz (yalnızca dahili Next.js yönlendirmesi, URL temiz kalır)
```

### Vite

`intlayerProxy` Vite eklentisi, geliştirme sırasında aynı mantığı uygular:

> Intlayer v9 itibariyle, `intlayerProxy()` doğrudan `intlayer()` eklentisine paketlenmiş ve `routing.enableProxy` seçeneği aracılığıyla varsayılan olarak etkinleştirilmiştir (`true` varsayılandır). Aşağıda gösterildiği gibi ayrı olarak kaydetmek artık isteğe bağlıdır, geriye dönük uyumluluk ve eklenti sırasını kontrol etmesi gereken kurulumlar için tutulmuştur. Devre dışı bırakmak için `routing.enableProxy: false` olarak ayarlayın.

- [v9 sürüm notlarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v9.md)

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { intlayer } from "vite-intlayer";

export default defineConfig({
  plugins: [
    intlayer({
      proxy: {
        ignore: (req) => req.url?.startsWith("/api"),
      },
    }),
  ],
});
```

> **Not**: Yerel geliştirmede genellikle `localhost` üzerindesinizdir, bu nedenle alan adları arası yeniden yönlendirmeler başka bir yerel bağlantı noktası yerine canlı alan adlarını işaret edecektir. Çoklu alan adı yönlendirmesini yerel olarak test etmeniz gerekiyorsa, bir hosts dosyası geçersiz kılması (örneğin `127.0.0.1 intlayer.cn`) veya bir ters proxy kullanın.

## Yerel Ayar Değiştirici (Locale Switcher)

`next-intlayer` paketindeki `useLocale` kancası, alan adına duyarlı gezinmeyi otomatik olarak yönetir. Bir kullanıcı farklı bir alan adındaki bir yerel ayara geçtiğinde, kanca istemci tarafı yönlendirici itmesi yerine tam sayfa gezinme (`window.location.href`) gerçekleştirir; çünkü Next.js yönlendiricisi kaynakları (origins) aşamaz.

```tsx fileName="components/LocaleSwitcher.tsx"
"use client";

import { useLocale } from "next-intlayer";

export const LocaleSwitcher = () => {
  const { availableLocales, locale, setLocale } = useLocale();

  return (
    <ul>
      {availableLocales.map((localeEl) => (
        <li key={localeEl}>
          <button
            onClick={() => setLocale(localeEl)}
            aria-current={localeEl === locale ? "true" : undefined}
          >
            {l.toUpperCase()}
          </button>
        </li>
      ))}
    </ul>
  );
};
```

Ek yapılandırma gerekmez - `useLocale` dahili olarak `window.location.hostname` algılar ve `router.replace` (aynı alan adı) ile `window.location.href` (alan adları arası) arasında karar verir.

## SEO: `hreflang` Alternatif Bağlantılar

Alan adı tabanlı yönlendirme, arama motorlarına her dil için hangi URL'yi dizine ekleyeceklerini söylemek için genellikle `hreflang` ile birlikte kullanılır. Tam alternatif URL setini oluşturmak için `getMultilingualUrls` kullanın:

```tsx fileName="app/[locale]/layout.tsx"
import { getMultilingualUrls } from "intlayer";
import type { Metadata } from "next";

export const generateMetadata = (): Metadata => {
  const alternates = getMultilingualUrls("/", {
    currentDomain: process.env.NEXT_PUBLIC_DOMAIN, // örneğin "intlayer.org"
  });

  return {
    alternates: {
      languages: alternates,
    },
  };
};
```

Bu şunları oluşturur:

```html
<link rel="alternate" hreflang="en" href="https://intlayer.org/" />
<link rel="alternate" hreflang="fr" href="https://intlayer.org/fr/" />
<link rel="alternate" hreflang="es" href="https://intlayer.org/es/" />
<link rel="alternate" hreflang="zh" href="https://intlayer.cn/" />
```

## Temel Yardımcı Programlar

| Yardımcı Program                                  | Açıklama                                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `getLocalizedUrl(url, locale, { currentDomain })` | Hedef yerel ayarın mevcut alan adında olup olmadığına bağlı olarak göreli veya mutlak URL döndürür.          |
| `getMultilingualUrls(url, { currentDomain })`     | Gerektiğinde göreli ve mutlak URL'leri karıştırarak yerel ayarlı bir yerelleştirilmiş URL haritası döndürür. |
| `getPrefix(locale, { domains })`                  | Özel alan adı yerel ayarları için boş bir önek, aksi takdirde normal önek döndürür.                          |
| `getLocalizedPath(path, locale, { domains })`     | Yerel ayarın alan adında sunulan yolu öneksiz döndürür; asla origin içermez.                                 |
| `generateSitemap(entries, { domains })`           | Her yerel ayarın kendi alan adını gösteren `hreflang` alternatifleri üretir.                                 |

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer'da her dil için fr.example.com gibi subdomain'ler kullanabilir miyim?">

Evet. `routing.domains`'in her değeri bir hostname'dir, yani subdomain ayrı bir domain gibi çalışır. `{ en: "example.com", fr: "fr.example.com" }` ile Fransızca sayfalar `/fr` öneki olmadan `fr.example.com`'dan sunulur, çünkü o hostname tek bir locale'e aittir. Her subdomain'i aynı uygulamaya yönlendirin; Intlayer proxy locale'i istek hostname'inden okur.

</Question>

<Question title="Çok dilli bir site için ayrı domain, subdomain veya alt klasör mü kullanmalıyım?">

Intlayer üçünü de destekler. Alt klasörler (`/fr/about`) varsayılandır ve tek hostname gerektirir. Subdomain'ler (`fr.example.com`) ve ülke domain'leri (`example.fr`) `routing.domains` üzerinden yapılır ve her hostname için DNS ve hosting kurulumu gerektirir. Sayfalar `hreflang` alternatiflerini bildirdiğinde arama motorları her düzeni kabul eder. Karıştırabilirsiniz de: bir locale'e kendi domain'ini verin, diğerlerini öneklerde tutun. [Routing yapılandırmasına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakın.

</Question>

<Question title="Kullanıcının seçtiği dil locale domain'leri arasında taşınır mı?">

Önekli routing'de tek bir locale'e eşlenen domain kendi başına karar verir: daha önce hangi locale saklanmış olursa olsun `intlayer.cn/about` Çince sunar. Tarayıcılar cookie ve `localStorage`'ı kendi host'una da bağlar, bu yüzden `intlayer.org`'da kaydedilen seçim `intlayer.cn`'de okunamaz. Hedef domain'e link veren bir dil değiştirici kullanın; `next-intlayer`'ın `useLocale`'i bunu sizin için yapar.

</Question>

</FAQ>
