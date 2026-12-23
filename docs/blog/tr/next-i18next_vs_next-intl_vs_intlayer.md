---
createdAt: 2025-08-23
updatedAt: 2026-12-23
priority: 9
title: "next-intl vs next-i18next vs Intlayer (2027 Karşılaştırması)"
description: "Next.js 16 App Router'da next-intl, next-i18next 16 ve Intlayer: Server Components, proxy.ts, bundle boyutu, içerik sızıntısı ve tipli anahtarlar."
keywords:
  - next-intl vs i18next
  - next-intl vs next-i18next
  - next-intl
  - next-i18next
  - Intlayer
  - Next.js i18n
  - Server Components
  - Uluslararasılaştırma
  - Blog
  - Next.js
  - React
slugs:
  - blog
  - next-i18next-vs-next-intl-vs-intlayer
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1465s
---

# next-intl vs next-i18next vs Intlayer: 2027'de hangi Next.js i18n kütüphanesi?

![next-intl vs next-i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/assets/compare/next-i18next_vs_next-intl_vs_intlayer.svg?raw=true)

Üç kütüphane de bir Next.js 16 App Router uygulamasını, Server Components ve `proxy.ts` dahil, çevirebilir. Farkları; içeriğin nerede durduğu, ne kadarının tarayıcıya ulaştığı ve tiplemeyi ve bölmeyi ne kadar kendiniz bağlamanız gerektiğidir.

Tam kurulum için [next-intl eğitimini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-intl.md) veya [next-i18next eğitimini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-i18next.md) izleyin.

- [next-intl eğitimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-intl.md)
- [next-i18next eğitimi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_using_next-i18next.md)

<TOC/>

## Kısaca

- **Zaten next-i18next veya i18next kullanıyorsanız**: next-i18next'te kalın. 16. sürüm, tüm i18next plugin ekosistemiyle birlikte App Router'ı destekler (Server Components'te `getT()`, Client Components'te `useT()`, `proxy.ts` için `createProxy()`).
- **Yeni bir App Router uygulaması, en çok dokümante edilen seçenek**: next-intl. `useTranslations`'ı Client Components'te ve async olmayan Server Components'te çalışır, ICU mesajlarını da yerel olarak okur.
- **Çok sayıda sayfa ve locale var ve her sayfanın ne indirdiği sizin için önemliyse**: Intlayer. Next.js benchmark'ında yalnızca `next-intlayer` ve iki compat adaptörü, mesajları elle bölmeden her sayfayı diğer sayfalardan %0 ve diğer locale'lerden %0 içerikte tuttu. Mesajlar layout'ta yüklendiğinde next-intl ve next-i18next, başka sayfalara ait yaklaşık %90 içerik gönderdi.
- **Bakımını yapmak zorunda olmadığınız tipli anahtarlar**: Intlayer tiplerini içerik dosyalarından üretir. next-intl (`AppConfig` üzerinden) ve i18next (`CustomTypeOptions` üzerinden) anahtarları, senkron tutmanız gereken bir deklarasyondan tipler.
- **Çeviriler bir TMS veya ajans tarafından ICU JSON olarak teslim ediliyorsa**: next-intl. next-i18next, `i18next-icu` plugin'ine ihtiyaç duyar. Intlayer ICU'yu `format: "icu"` ile okur, ama bileşen başına dosyaları, bir çevirmene tek bir katalog verilebilmesi için tooling gerektirir.

Intlayer'ın sınırları: bir build plugin'i gerektirir, ekosistemi daha küçüktür ve bileşenlere dağılmış içeriği bir TMS'e teslim etmek daha zordur. Compat adaptörleri next-intl veya next-i18next API'sini korur, böylece bir migration yeniden yazımla başlamaz (bkz. SSS).

## Özellik karşılaştırması

| Özellik                          | `next-intl`                                            | `next-i18next` 16                  | Intlayer (`next-intlayer`)                               |
| :------------------------------- | :----------------------------------------------------- | :--------------------------------- | :------------------------------------------------------- |
| İçeriğin durduğu yer             | Locale başına bir JSON                                 | Locale ve namespace başına JSON    | Bileşenlerin yanında `.content.ts` (veya JSON, Markdown) |
| Server Components                | `useTranslations` (sync), `getTranslations` (async)    | `getT()` (await ile)               | `useIntlayer` (sync)                                     |
| Client Components                | `useTranslations`                                      | `useT()`                           | `useIntlayer`, sunucudakiyle aynı import                 |
| `proxy.ts` içinde locale routing | `createMiddleware(routing)`                            | `createProxy(config)`              | `intlayerProxy`                                          |
| Sayfa başına içerik yükleme      | Manuel: route başına mesajların bir alt kümesini geçin | Manuel: sayfa başına namespace'ler | Otomatik, build plugin'i tarafından yapılır              |
| Tipli anahtarlar                 | İsteğe bağlı (`AppConfig`)                             | İsteğe bağlı (`CustomTypeOptions`) | Varsayılan olarak üretilir                               |
| Eksik çeviriler                  | Runtime fallback                                       | Runtime fallback                   | Build uyarıları, CI'da `npx intlayer content test`       |
| ICU mesajları                    | Yerel                                                  | `i18next-icu` plugin'i             | `format: "icu"`                                          |
| Zengin metin                     | `t.rich`                                               | `<Trans>`                          | İçerikte JSX, Markdown ve HTML                           |
| hreflang / sitemap               | Alternatif `Link` header'ı, sitemap elle               | Elle                               | `getMultilingualUrls` yardımcısı                         |
| AI çevirisi                      | Yerleşik değil                                         | Yerleşik değil                     | Kendi API anahtarınızla `intlayer fill`                  |
| Görsel düzenleme                 | Harici bir TMS üzerinden                               | Harici bir TMS üzerinden           | Yerel görsel editör, isteğe bağlı CMS                    |
| Ekosistem                        | Büyük                                                  | En büyük (i18next)                 | Daha küçük                                               |

## Bundle boyutu ve içerik sızıntısı

[Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md), aynı 10 sayfalı ve 10 locale'li App Router uygulamasını her kütüphaneyle build eder ve bir sayfanın ne indirdiğini ölçer. Bu çalıştırmadaki sürümler: Next.js 16.3.4, `next-intl` 4.14.2, `next-i18next` 16.3.0, Intlayer 9.5.10.

- [Next.js benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/nextjs.md)

<I18nBenchmark framework="nextjs" packages="next-i18next,next-intl,next-intlayer" vertical/>

Temel rakamlar (gzip):

| Kurulum                           | Kütüphane boyutu | Ort. sayfa JS | Diğer locale sızıntısı | Diğer sayfa sızıntısı | Ort. bileşen |
| :-------------------------------- | ---------------: | ------------: | ---------------------: | --------------------: | -----------: |
| Temel (i18n yok)                  |                - |      141.0 KB |                   0.0% |                  0.0% |       0.9 KB |
| `next-intl` (static)              |          14.7 KB |      153.6 KB |                   4.2% |                 89.8% |      21.8 KB |
| `next-intl` (dynamic)             |          14.7 KB |      153.6 KB |                   9.7% |                 89.9% |      21.8 KB |
| `@intlayer/next-intl` (compat)    |           8.0 KB |      148.7 KB |                   0.0% |                  0.0% |       8.1 KB |
| `next-i18next` (static)           |          19.7 KB |      218.5 KB |                   0.0% |                 89.8% |      78.5 KB |
| `next-i18next` (dynamic)          |          19.7 KB |      169.5 KB |                  50.0% |                 89.8% |      26.1 KB |
| `@intlayer/next-i18next` (compat) |           9.4 KB |      150.7 KB |                   0.0% |                  0.0% |       9.7 KB |
| `next-intlayer` (yerel Intlayer)  |           5.5 KB |      141.3 KB |                   0.0% |                  0.0% |       6.9 KB |

"Diğer sayfa sızıntısı", bir sayfadaki çevrilmiş içeriğin başka route'lara ait olan payıdır. "Diğer locale sızıntısı" ise başka dillerde yazılmış olan payıdır. 10 sayfalı, 10 locale'li bir uygulamada her şeyi göndermek, bir ziyaretin render ettiği içeriğin 100 katına kadarını indirmesi demektir.

![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

- **next-intl ve next-i18next**: mesajlar layout'ta yüklendiğinde, bir sayfanın aldığı içeriğin yaklaşık %90'ı başka sayfalara aittir. Route başına kapsamlama bunu ortadan kaldırır (`NextIntlClientProvider`'dan önce `pick`, next-i18next'te namespace'ler), ama hiçbir şey bunu zorunlu kılmaz. Bir `common` anahtarı okuyan paylaşılan bir bileşen, `common`'ı her route'un bağımlılığı haline getirir.
- **Dinamik yüklemeli next-i18next**, bu çalıştırmada hâlâ diğer locale'lerden %50 içerik gönderdi. Layout'ta `getResources(i18n, namespaces, languages)`'i açık argümanlarla çağırın: bunlar olmadan her dil HTML'e serialize edilir.
- **Intlayer** içeriği build sırasında bileşen başına çözer, böylece bir sayfa yalnızca kendi içeriğini kendi locale'inde taşır, başka hiçbir şeyi değil. Bedeli, build plugin'i (`@intlayer/swc` veya `@intlayer/babel`) ve config'teki `importMode: "dynamic"`'tir.

Ham sonuçlar [benchmark deposunda](https://github.com/intlayer-org/benchmark-i18n).

## Server Components ve proxy.ts

Üç kütüphane de App Router Server Components'i yerel olarak destekler. API'nin biçiminde ayrışırlar:

- **next-intl**: `useTranslations` async olmayan Server Components'te çalışır. `getTranslations` async olanları ve `generateMetadata`'yı kapsar.
- **next-i18next 16**: `next-i18next/server`'dan gelen `getT()` Server Components'te await edilir, `next-i18next/client`'tan gelen `useT()` ise Client Components'e hizmet eder. İki ağaç tarafından paylaşılan bir bileşenin birini seçmesi gerekir.
- **Intlayer**: `useIntlayer` sunucuda senkrondur. 9.4'ten beri `next-intlayer`'dan aynı import hem sunucu hem istemci bileşenlerinde çalışır.

Her kütüphanede aynı sunucu bileşeni:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```json fileName="messages/en.json"
{
  "about": {
    "counter": { "label": "Counter" }
  }
}
```

```tsx fileName="src/components/CounterLabel.tsx"
import { useTranslations } from "next-intl";

export const CounterLabel = () => {
  const t = useTranslations("about.counter");

  return <p>{t("label")}</p>;
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```json fileName="app/i18n/locales/en/about.json"
{
  "counter": { "label": "Counter" }
}
```

```tsx fileName="app/[lng]/about/CounterLabel.tsx"
import { getT } from "next-i18next/server";

export const CounterLabel = async () => {
  const { t } = await getT("about");

  return <p>{t("counter.label")}</p>;
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/components/CounterLabel/counter.content.ts"
import { t, type Dictionary } from "intlayer";

const counterContent = {
  key: "counter",
  content: {
    label: t({ tr: "Sayaç", en: "Counter", fr: "Compteur" }),
  },
} satisfies Dictionary;

export default counterContent;
```

```tsx fileName="src/components/CounterLabel/index.tsx"
import { useIntlayer } from "next-intlayer";

export const CounterLabel = () => {
  const { label } = useIntlayer("counter");

  return <p>{label}</p>;
};
```

  </Tab>
</Tabs>

Next.js 16, `middleware.ts`'in adını `proxy.ts` olarak değiştirdi. Her kütüphanede locale tespiti ve yönlendirmeler:

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```ts fileName="src/i18n/routing.ts"
import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "fr"],
  defaultLocale: "en",
});
```

```ts fileName="src/proxy.ts"
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```ts fileName="proxy.ts"
import { createProxy } from "next-i18next/proxy";
import i18nConfig from "./i18n.config";

export const proxy = createProxy(i18nConfig);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```ts fileName="src/proxy.ts"
export { intlayerProxy as proxy } from "next-intlayer/proxy";

export const config = {
  matcher: "/((?!api|static|assets|robots|sitemap|_next|.*\\..*).*)",
};
```

Locale'ler ve routing modu `intlayer.config.ts` içinde ayarlanır.

  </Tab>
</Tabs>

## İçerik organizasyonu ve TMS iş akışı

<Tabs defaultTab="next-intl" group='techno'>
  <Tab label="next-intl" value="next-intl">

```bash
.
├── messages
│   ├── en.json
│   └── fr.json
└── src
    ├── proxy.ts
    ├── i18n
    │   ├── routing.ts
    │   └── request.ts
    └── app
        └── [locale]
            ├── layout.tsx
            └── about
                └── page.tsx
```

  </Tab>
  <Tab label="next-i18next" value="next-i18next">

```bash
.
├── i18n.config.ts
├── proxy.ts
└── app
    ├── i18n
    │   └── locales
    │       ├── en
    │       │   ├── common.json
    │       │   └── about.json
    │       └── fr
    │           ├── common.json
    │           └── about.json
    └── [lng]
        ├── layout.tsx
        └── about
            └── page.tsx
```

  </Tab>
  <Tab label="intlayer" value="intlayer">

```bash
.
├── intlayer.config.ts
└── src
    ├── proxy.ts
    ├── app
    │   └── [locale]
    │       ├── layout.tsx
    │       └── about
    │           ├── page.tsx
    │           └── page.content.ts
    └── components
        └── Navbar
            ├── index.tsx
            └── index.content.ts
```

  </Tab>
</Tabs>

Merkezi kataloglar (next-intl, next-i18next), Crowdin, Phrase veya Lokalise gibi bir TMS'e kolayca export edilir ve entegrasyonlar zaten mevcuttur. Bedeli uygulama büyüdükçe ortaya çıkar: locale başına tek bir paylaşılan dosya, kimsenin silmeye cesaret edemediği anahtarlar ve elle sürdürülen route başına kapsamlama.

Intlayer her sözlüğü kendi bileşeninin yanına koyar, böylece içerik kodla birlikte taşınır ve silinir. Ödünleşim TMS tarafındadır: locale başına tek bir düz JSON bekleyen bir araç, bir export adımına ihtiyaç duyar. Intlayer bu iş akışını kendisi karşılar: `intlayer fill` (kendi anahtarınızla AI çevirisi), bir görsel editör ve eksik çevirileri CI'da raporlayan bir CLI.

## Popülerlik ve aktivite

[![Star History Chart](https://api.star-history.com/chart?repos=i18next/next-i18next%2Camannn/next-intl%2Caymericzip/intlayer&type=date&legend=top-left)](https://star-history.com/#i18next/next-i18next&amannn/next-intl&aymericzip/intlayer)

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,aymericzip/intlayer" />

Intlayer bir monorepo'dur, bu yüzden commit sayısı her framework paketini, CLI'ı ve dokümanları içerir. Bunu bir kalite göstergesi olarak değil, bir aktivite göstergesi olarak okuyun.

<NpmDownloads packages="next-i18next,next-intl,next-intlayer" period="last-6-months" />

İndirmeler, ilk çıkan kütüphanelerin lehinedir: yıllar önce onları seçen her proje, her CI çalıştırmasında onları hâlâ yükler. AI asistanları da buna katkıda bulunur, çünkü eğitimde en çok gördükleri kütüphaneleri önerirler.

## Sonuç

Üç kütüphane de App Router'ı kapsar. next-i18next, i18next ekosistemini ve onunla gelen ekip alışkanlıklarını korur. next-intl, uygulama küçük veya orta boyutluysa ve kataloglar merkeziyse, en basit ve iyi dokümante edilmiş seçim olmaya devam eder. Intlayer ise sayfa başına bölmeyi, anahtar tiplerini ve eksik çeviri kontrollerini kendisi yapar; bedeli bir build plugin'i ve daha genç bir ekosistemdir.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Next.js App Router için next-intl mi, i18next mi?">

İkisi de çalışır. next-intl, App Router için tasarlandı: tek bir request config, iki tarafta da `useTranslations` ve ICU mesajları. i18next ise next-i18next 16 aracılığıyla daha büyük bir plugin ekosistemi ve `react-i18next` ile aynı API'yi getirir. Ekibiniz veya diğer uygulamalarınız zaten i18next kullanıyorsa onu seçin.

</Question>

<Question title="next-i18next, Server Components'i destekliyor mu?">

Evet, 16. sürümden beri yerel olarak. Server Components'te `next-i18next/server`'dan `getT()`, Client Components'te `next-i18next/client`'tan `useT()` ve `I18nProvider`, routing için de `next-i18next/proxy`'den `createProxy()` kullanın. Pages Router API'si `next-i18next/pages` altına taşındı. 16. sürümden önce yazılmış rehberler `i18next` ve `react-i18next`'i elle bağlar; buna artık gerek yok.

</Question>

<Question title="En küçük bundle hangisinde?">

Yukarıdaki benchmark'ta i18n runtime'ı `next-intlayer` için 5.5 KB, next-intl için 14.7 KB ve next-i18next için 19.7 KB (gzip) ağırlığındaydı. Sayfalar en iyi durumda ortalama 141.3 KB, 153.6 KB ve 169.5 KB idi; i18n olmadan 141.0 KB. İçerik kapsamlaması runtime boyutundan daha önemlidir: sızıntı sütunlarına bakın.

</Question>

<Question title="Bileşenleri yeniden yazmadan next-intl veya next-i18next'ten geçiş yapabilir miyim?">

Büyük ölçüde evet. `@intlayer/next-intl`, `useTranslations` ve `getTranslations`'ı; `@intlayer/next-i18next` ise `getT`, `useT` ve `createProxy`'yi korur. İkisi de mevcut mesajlarınızı okur ve benchmark'ta ikisi de orijinal kütüphaneden daha küçük bir runtime ile %0 sızıntıya ulaştı.

- [`@intlayer/next-intl` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md)
- [`@intlayer/next-i18next` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md)

</Question>

<Question title="Hangi kütüphaneler Next.js 16 proxy.ts'i destekliyor?">

Üçü de. next-intl'in `createMiddleware`'i `proxy.ts`'ten olduğu gibi export edilir. next-i18next 16, `createProxy`'yi sağlar ve `createMiddleware`'i Next.js 15 ve öncesi için korur. Intlayer, `intlayerProxy`'yi export eder.

</Question>

</FAQ>

## Daha fazlası

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1465&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n benchmark genel bakışı, tüm framework'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
- [Next.js 16'da Intlayer kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_16.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-intl_vs_intlayer.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18next_vs_intlayer.md)
- [React i18n kütüphanesi nasıl seçilir](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
