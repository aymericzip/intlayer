---
createdAt: 2026-12-03
updatedAt: 2026-12-23
priority: 8
title: "Yükleme Optimizasyonu - Dinamik Çevirileri Beklemeden Gösterin"
description: "Intlayer'ın dinamik sözlükleri erken yükleyerek ilk açılışta, istemci gezinmesinde ve yerel ayar değişiminde yükleme fallback'i olmadan metni nasıl gösterdiğini öğrenin."
keywords:
  - Yükleme Optimizasyonu
  - Dinamik Sözlükler
  - Suspense
  - Hidrasyon
  - Ön Yükleme
  - Intlayer
  - Next.js
  - TanStack Start
  - React Router
  - Nuxt
  - SolidStart
  - Vite
  - React
slugs:
  - doc
  - concept
  - load-optimization
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Svelte, Lit, vanilla ve Solid sayfaları hidrasyondan önce sözlüklerini bekler; koleksiyonlar ve varyantlar ön yüklenir"
  - version: 9.10.0
    date: 2026-12-03
    changes: "TanStack Start, React Router, Nuxt ve SolidStart için sunucu tarafından bildirilen chunk ön yüklemeleri eklendi. İlk belge: chunk gruplama, erken ön yükleme, gezinmede bekleme ve Next.js sunucudan istemciye aktarımı"
author: aymericzip
---

# Yükleme Optimizasyonu: Dinamik Çevirileri Beklemeden Gösterin

[Bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) kullanıcıların **ne** indireceğini belirler: yalnızca mevcut sayfanın mevcut yerel ayardaki içeriğini. Yükleme optimizasyonu bu içeriğin **ne zaman** ulaşacağını belirler, böylece sayfa beklemez.

- [Bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)

**Yapılandırmanız gereken hiçbir şey yok.** Buradaki her şey üretim build'lerinde otomatik uygulanır. Aynı import üzerinden aynı `useIntlayer` çağrısını kullanırsınız; sayfanın sözlüklerini listelemeniz gerekmez.

## İçindekiler

<TOC />

## Dinamik modda yükleme neden önemlidir?

`importMode: 'static'` (varsayılan) ile bileşen içeriği JavaScript chunk'ına gömülür. Render sırasında metin hazırdır.

`importMode: 'dynamic'` ile sözlük, yerel ayar başına küçük bir JSON chunk'ına ayrılır. İngilizce okuyan ziyaretçi Fransızca içeriği indirmez. Karşılığında metin gösterilmeden önce chunk'ın indirilmesi gerekir.

Optimizasyon yoksa indirme bileşen render edildiğinde başlar. Sayfa şu adımlardan geçer:

<Steps spacing="sm">
<Step number={1}>

Rotanın JavaScript'i indirilir ve çalışır.

</Step>
<Step number={2}>

Bileşen render edilir ve sözlüğünü ister.

</Step>
<Step number={3}>

Sözlük hazır değildir; bileşen askıya alınır, yükleme fallback'i (veya hiçbir şey) gösterilir.

</Step>
<Step number={4}>

Sözlük gelir ve bileşen bu kez metniyle yeniden render edilir.

</Step>
</Steps>

3. adım kullanıcıya görünür. React 19'da en az **300 ms** sürer: Suspense fallback'i gösterilince React, titremeyi önlemek için içeriği 300 ms geciktirir; sözlük 10 ms sonra gelse bile.

Bu bekleme üç anda ortaya çıkabilir:

| An                                | Yükleme optimizasyonu olmadan                                                                                                                              |
| :-------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **İlk yükleme (SSR + hidrasyon)** | Sunucu metni HTML'de render etmiştir, ancak tarayıcı sözlükleri yalnızca kendi JavaScript'i çalışınca fark eder, ardından hidrasyondan önce onları bekler. |
| **İstemci gezinmesi**             | Bağlantıya tıklanınca sayfa sözlüklerinden önce render edilir ve fallback gösterir.                                                                        |
| **Yerel ayar değişimi**           | Metni değiştirmeden önce yeni yerel ayarın sözlükleri indirilmelidir.                                                                                      |

Yükleme optimizasyonu ilk iki beklemeyi kaldırır, üçüncüyü olabildiğince kısaltır.

![Yükleme optimizasyonu olmadan sözlük, bileşen render edildikten sonra bir fallback arkasında indirilir. Optimizasyonla route JavaScript'iyle birlikte indirilir ve fallback görünmez](https://github.com/aymericzip/intlayer/blob/main/docs/assets/how_works/load_timeline.svg?raw=true)

## Intlayer ne yapar?

Framework ne olursa olsun üç ilke uygulanır:

1. **İndirmeyi erken başlatmak:** Render anını beklemeden, sözlüğü kullanan kod yüklenir yüklenmez.
2. **Sayfayı göstermeden içeriği beklemek:** Sayfanın metinsiz render edilmesini önlemek için.
3. **Sunucunun bildiğini kullanmak:** Sayfayı sunucu render ettiği için okuduğu sözlükleri gönderebilir (Next.js) veya tarayıcıya hangilerini hemen indireceğini söyleyebilir (Vite sunucu framework'leri).

Temel, her dinamik sözlük için üretilen dosyalardır: yerel ayar başına bir JSON ve yerel ayarları loader'larına eşleyen giriş dosyası.

```js fileName=".intlayer/dynamic_dictionary/about-page.mjs (generated, simplified)"
const content = {
  en: () =>
    import("./json/about-page/en.json").then((module) => module.default),
  fr: () =>
    import("./json/about-page/fr.json").then((module) => module.default),
};

export default content;
```

Build sırasında `useIntlayer` çağrınız bu girişi okuyacak şekilde yeniden yazılır:

```tsx
// Your code
const content = useIntlayer("about-page");

// After the build (simplified)
import aboutPage from ".intlayer/dynamic_dictionary/about-page.mjs";

const content = useDictionaryDynamic(aboutPage, "about-page");
```

Framework, loader'ların ne zaman çağrılacağını ve sayfanın ne zaman render edileceğini belirler. Yaklaşımlar burada ayrılır.

<Tabs>
 <Tab label="Vite" value="vite">

### Vite (tek sayfalı uygulamalar)

Vite ile oluşturulan React, Vue, Svelte, Solid, Preact, Lit ve vanilla uygulamalar için geçerlidir.

**1. Sayfa bölümü başına bir istek.** Build sırasında Intlayer, lazy yüklenen her sayfanın sözlüklerini yerel ayar başına tek chunk'ta toplar. Ortak sözlükler ana chunk'a veya yalnızca ilgili sayfaların paylaştığı chunk'a gider. Hiçbir sayfa diğerinin içeriğini indirmez.

```bash
# Without grouping: one request per dictionary
assets/about-page.en-a1b2.js
assets/about-hero.en-c3d4.js
assets/about-team.en-e5f6.js

# With grouping: one request for the whole page
assets/about.en-g7h8.js
```

**2. İndirme sayfa koduyla başlar.** Her sözlük girişi değerlendirilir değerlendirilmez ziyaretçinin yerel ayarını yükler:

```js fileName="about-page.mjs (after the Intlayer build, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// Starts loading the current locale now, without blocking the module
registerDictionaryPreload(import.meta.url, content);

export default content;
```

**3. Router içeriği bekler.** Intlayer uygulamanızın `import()` çağrılarını sarar: sayfayla birlikte sözlükler de yüklenir ve Promise yalnızca sözlükler bellekte hazır olduğunda çözülür:

```tsx
// Your code
const AboutPage = lazy(() => import("./pages/AboutPage"));

// After the build (simplified)
const AboutPage = lazy(() =>
  awaitDictionaryPreloads(
    import("./pages/AboutPage"), // the page code
    aboutPageDictionaryChunks // its dictionary chunks, per locale
  )
);
```

Sözlük chunk'ları ve sayfa kodu aynı anda istenir. İkisi de hazır olduğunda sayfa fallback olmadan render edilir. Router hover sırasında sayfayı prefetch ediyorsa sözlükler de alınır.

**4. İlk sayfa HTML'den ön yüklenir.** Intlayer `index.html` içine yerel ayarı algılayıp ilk sayfanın sözlüklerini ana JavaScript ile paralel yükleyen küçük bir script ekler:

```html fileName="dist/index.html (simplified)"
<script>
  // Resolves the locale (URL, cookie, browser language), then:
  // <link rel="modulepreload" href="/assets/home.fr-k9l0.js">
</script>
<script type="module" src="/assets/index-m1n2.js"></script>
```

**5. Svelte, Lit, vanilla ve Solid ilk render'dan önce bekler.** React, Preact ve Vue, bir sözlük yüklenirken sunucunun metnini ekranda tutar. Diğer framework'ler bu metni silerdi; bu yüzden ana dosyanız, HTML'in zaten istediği ilk sayfa sözlüklerini bekler:

```js fileName="src/main.ts (after the Intlayer build, simplified)"
await awaitStartupDictionaries(); // dictionaries of the first page

mount(App, { target: document.getElementById("app") });
```

Bu bekleme, Vite'ın varsayılan `build.target` değerinin desteklediği üst düzey bir `await` kullanır. Daha eski bir target ile (örneğin `es2020`) sayfa hemen render edilir ve metni sözlükler gelince dolar.

**6. Koleksiyonlar ve varyantlar da ön yüklenir.** Her girdinin kendi chunk'ı vardır. Svelte, Lit, vanilla ve Solid uygulamalarında Intlayer, `useIntlayer("hero", { variant: "promo" })` gibi kodunuzda adı geçen girdileri ön yükler. Seçici yalnızca çalışma zamanında biliniyorsa, örneğin `() => ({ variant })`, şunları ön yükler:

- varsa `default` varyantını;
- yoksa en fazla beş olmak üzere tüm varyantları;
- koleksiyon öğesi için hiçbir şey: tek bir öğe hiçbir zaman tüm koleksiyonu indirmez.

 </Tab>
 <Tab label="TanStack Start" value="tanstack-start">

### TanStack Start

TanStack Start, Vite tabanlıdır; **Vite** sekmesindeki gruplama, kodla başlayan indirme ve sözlükleri bekleyen `import()` optimizasyonlarını alır.

TanStack Router her rotayı ayrı chunk'a böler ve `import()` ile yükler. Intlayer bu çağrıyı sararak rotanın yalnızca sözlükler yüklendikten sonra çözülmesini sağlar:

```tsx fileName="src/routes/{-$locale}/about.tsx"
export const Route = createFileRoute("/{-$locale}/about")({
  component: AboutPage,
});

const AboutPage = () => {
  const content = useIntlayer("about-page"); // read synchronously, no Suspense
  return <h1>{content.title}</h1>;
};
```

```tsx fileName="Generated by the router, after the Intlayer build (simplified)"
const AboutPage = lazyRouteComponent(() =>
  awaitDictionaryPreloads(
    import("./about.tsx?tsr-split=component"),
    aboutRouteDictionaryChunks
  )
);
```

**İstemci gezinmesi.** `defaultPreload: "intent"` ile bağlantı üzerine gelmek rota kodunu ve sözlüklerini ön yükler. Tıklama sayfayı anında gösterir.

```tsx fileName="src/router.tsx"
export const getRouter = () =>
  createRouter({
    routeTree,
    defaultPreload: "intent", // preloads code and dictionaries on hover
  });
```

**İlk yükleme.** Sunucu sayfayı metniyle render eder ve sayfanın okuduğu sözlük chunk'larını ziyaretçinin yerel ayarında `<head>` içinde bildirir:

```html fileName="HTML sent by the server (simplified)"
<head>
  <link
    rel="modulepreload"
    href="/assets/intlayer-about-194f8g-fr-Cm4jlUiY.js"
  />
  <link
    rel="modulepreload"
    href="/assets/index-ntXB9wJr.js"
    fetchpriority="low"
  />
</head>
```

Tarayıcı bunları route koduyla paralel indirir, böylece hydration onları hazır bulur: fazladan round trip yok, fallback yok. Maliyeti chunk başına bir HTML etiketidir, tarayıcıya JavaScript eklenmez.

 </Tab>
 <Tab label="React Router, Nuxt, SolidStart" value="vite-ssr">

### React Router, Nuxt, SolidStart

Bu framework'ler Vite tabanlıdır; bu yüzden **Vite** sekmesindeki build optimizasyonlarını alırlar: gruplama ve sayfa kodu yüklenir yüklenmez başlayan indirme.

**İlk yükleme.** TanStack Start'ta olduğu gibi sunucu, sayfanın okuduğu sözlük chunk'larını ziyaretçinin yerel ayarında framework'ün kendi head mekanizmasıyla bildirir:

| Framework        | Kanal                                                    |
| :--------------- | :------------------------------------------------------- |
| **React Router** | React 19 `preloadModule`, `<head>` içine taşınır         |
| **Nuxt**         | Nuxt'ın head yöneticisi, `cdnURL` veya `app.baseURL` ile |
| **SolidStart**   | Solid'in sunucu asset'leri, `<head>` içine eklenir       |

Tarayıcı chunk'ları sayfanın JavaScript'iyle birlikte indirir, bu yüzden hidrasyon onları beklemez.

**İstemci navigasyonu.** Nuxt ve SolidStart her sayfayı Intlayer'ın sardığı bir `import()` ile yükler, böylece sayfa sözlükleriyle birlikte render edilir. React Router route modüllerini kendi runtime'ından yükler, bu yüzden sözlükler route modülü çalışınca istenir. Bu bir round trip ekler, bu sırada önceki sayfa ekranda kalır: fallback yok.

> Astro sunucuyu istemciden önce build eder, bu yüzden sunucu istemci chunk adlarını bilemez: sayfaları eskisi gibi hidrate olur ve sözlükleri island kodu çalışınca indirir. SvelteKit'te henüz sunucu tarafı bildirim yoktur, ancak sayfaları hidrasyondan önce sözlüklerini bekler: bu fazladan bir gidiş dönüşe mal olur ve metin ekranda kalır.

 </Tab>
 <Tab label="Next.js" value="nextjs">

### Next.js

`withIntlayer` her şeyi ayarlar. Bileşen veya layout'lara ekleme yapmanız gerekmez.

```ts fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";

export default withIntlayer({/* your config */});
```

**1. İstemci gezinmesi.** Yalnızca tarayıcı bundle'ında, her sözlük girişi yüklemeyi tamamlamadan önce mevcut yerel ayarı bekler:

```js fileName="about-page.mjs (browser bundle, simplified)"
const content = { en: /* ... */, fr: /* ... */ };

// The module finishes loading once the current locale is in memory
await awaitDynamicEntry(content, "about-page");

export default content;
```

Next.js, prefetch dahil, sonraki sayfanın modüllerini göstermeden önce bekler. Sayfa metniyle, fallback olmadan render edilir. `<Link>` prefetch'iyle sözlükler tıklamadan önce indirilir.

**2. İlk yükleme (sunucudan istemciye aktarım).** Sunucu HTML için istemci bileşenlerinin sözlüklerini okur. Intlayer bunları HTML akışında göndererek tarayıcının yeniden indirmesini önler:

1. Sunucu render'ı sırasında Intlayer, istemci bileşenlerinin mevcut yerel ayarda okuduğu dinamik sözlükleri kaydeder.
2. Bunları kullanan markup'tan önce küçük bir inline script'e yazar.
3. Tarayıcı bileşenleri içeriği buradan okur. Hidrasyon sözlük isteği olmadan başlar.

```html fileName="HTML sent by the server (simplified)"
<script>
  (self.__INTLAYER_DICTIONARIES__ ||= []).push({
    "about-page.fr": { title: "À propos", description: "..." },
  });
</script>
<h1>À propos</h1>
```

Script yalnızca sayfanın gerçekten okuduğu mevcut yerel ayar içeriğini taşır. Sunucu bileşenlerinin sözlükleri dahil edilmez; metinleri zaten HTML'dedir. Bayttan değil, istekten tasarruf edersiniz.

> Bu optimizasyonlar için webpack ile Next.js 15 ya da webpack veya Turbopack ile Next.js 16 gerekir. Next.js 14 ve Turbopack kullanan Next.js 15 bunların hiçbirinden yararlanmaz.

 </Tab>
</Tabs>

## Framework desteği

| Framework                                                  | Gruplama | Erken indirme | Fallback olmadan gezinme | Beklemeden ilk yükleme |
| :--------------------------------------------------------- | :------: | :-----------: | :----------------------: | :--------------------: |
| **Vite** (React, Vue, Svelte, Solid, Preact, Lit, vanilla) |    ✅    |      ✅       |            ✅            |           ➖           |
| **TanStack Start**                                         |    ✅    |      ✅       |            ✅            | ✅ (chunk ön yükleme)  |
| **React Router**                                           |    ✅    |      ✅       |    ✅ (+1 round trip)    | ✅ (chunk ön yükleme)  |
| **Nuxt**                                                   |    ✅    |      ✅       |            ✅            | ✅ (chunk ön yükleme)  |
| **SolidStart**                                             |    ✅    |      ✅       |            ✅            | ✅ (chunk ön yükleme)  |
| **Astro**                                                  |    ✅    |      ✅       |            ➖            |           ❌           |
| **Next.js 16** (Turbopack ve webpack)                      |    ➖    |      ✅       |            ✅            |  ✅ (içerik HTML'de)   |
| **Next.js 15** (webpack)                                   |    ➖    |      ✅       |            ✅            |  ✅ (içerik HTML'de)   |
| **Next.js 14** ve Turbopack ile **15**                     |    ➖    |      ❌       |            ❌            |           ❌           |

- ➖: uygulanamaz. Vite SPA'larında sunucu render'ı yoktur, Astro siteleri tam sayfalar arasında gezinir, Next.js chunk'ları kendisi gruplar.
- SvelteKit, **Vite** sekmesindeki build optimizasyonlarını alır ve sayfaları, sözlükleri bellekte hazır olunca hidrate olur. Bunun ne kadar sürdüğü henüz ölçülmedi.
- **Chunk ön yükleme**: sunucu sayfanın sözlük chunk'larını bildirir, tarayıcı da bunları sayfanın JavaScript'iyle birlikte indirir. **İçerik HTML'de**: sunucu içeriğin kendisini gönderir, tarayıcı hiç istek yapmaz.

## Ölçülen sonuçlar

50 ms ağ gecikmesiyle üretim build'lerinde ölçüldü:

| Senaryo                            | Önce                          | Sonra                   |
| :--------------------------------- | :---------------------------- | :---------------------- |
| Next.js 16, istemci gezinmesi      | 307 ms, fallback var          | 4–10 ms, fallback yok   |
| Next.js 16, SSR sayfası hidrasyonu | ~345 ms, sözlük istekleri var | ~262 ms, istek yok      |
| Vite SPA, istemci gezinmesi        | 361 ms, fallback var          | 58 ms, fallback yok     |
| TanStack Start, hidrasyon          | 210 ms                        | 168 ms (statik: 170 ms) |
| React Router, hidrasyon            | 181 ms                        | 137 ms (statik: 135 ms) |
| Nuxt, hidrasyon                    | 241 ms                        | 185 ms (statik: 184 ms) |
| SolidStart, hidrasyon              | 192 ms                        | 133 ms (statik: 128 ms) |

Vite sunucu framework'lerinin hidrasyonu HTTP/2 üzerinden ölçüldü. Çalışma zamanı maliyeti dinamik modda sayfa başına yaklaşık **100–170 bayt** JavaScript, statik modda **sıfırdır**. Vite sunucu framework'lerindeki chunk ön yüklemeleri hiç JavaScript eklemez, yalnızca HTML'de chunk başına bir `<link>` etiketi ekler.

## Yerel ayar değişimi

Ziyaretçi yerel ayarı değiştirince Intlayer mevcut sayfanın yeni sözlüklerini bölüm başına bir istekle indirir ve metni günceller.

Diğer yerel ayarlar önceden yüklenmez. Ziyaretçilerin çoğu dil değiştirmez. Tümünü ön yüklemek, yalnızca ziyaretçinin yerel ayarını indirmenin avantajını ortadan kaldırır.

Next.js'te önceki locale için aktarılan içerik HTML'de kalır ama hiç gösterilmez: her sözlük anahtarı **ve** locale'i altında saklanır (`about-page.fr`, `about-page.es`), bu yüzden İspanyolca bir bileşen yalnızca İspanyolca içeriği okur.

## En iyi uygulamalar

- **Küçük bileşen yerine sayfa bölümüne göre gruplayın.** Header, fiyat tablosu, FAQ başına bir sözlük az istek ve anlamlı chunk'lar sağlar. Aynı anahtarlı `.content` dosyaları birleştirilir.
- **Küçük ortak içeriği statik tutun.** Her sayfadaki gezinme ve footer dinamik moddan az fayda görür. Onlarda `importMode: 'static'`, uzun içerikte ve çok yerel ayarlı uygulamalarda `'dynamic'` kullanın.
- **Router'ın prefetch yapmasına izin verin.** Hover veya görünürlükte prefetch sözlükleri de indirir, tıklama anında render edilir.
- **Ağ sekmesini kontrol edin.** Üretimde gezinme sırasında sözlük chunk'ları sayfanın JavaScript'iyle birlikte indirilmeli. Sunucuda render edilen Next.js sayfası sözlük isteği olmadan hidrate olmalı; TanStack Start, React Router, Nuxt veya SolidStart sayfası ise sözlük chunk'larını HTML'inde `<link rel="modulepreload">` olarak listelemeli.
- **HTTP/2 ile sunun.** HTTP/1.1'de tarayıcılar host başına altı bağlantı açar. Zaten altı script ön yükleyen bir sayfa (Nuxt'ta sık görülür) yedinci isteği, ne olursa olsun, bir round trip geciktirir.

## SSS

<FAQ>

<Question title="Kodumu veya yapılandırmamı değiştirmem gerekiyor mu?">

Hayır. Aynı package'tan `useIntlayer` çağırın. Next.js'te yapılandırmayı `withIntlayer` ile sarmak burada anlatılanların tümünü kurar.

</Question>
<Question title="Geliştirmede de geçerli mi?">

Hayır. Optimizasyonlar üretim build'lerinde çalışır. Geliştirmede hızlı rebuild için sözlükler ihtiyaç anında yüklenir.

</Question>
<Question title="Sunucudan istemciye aktarım HTML boyutunu artırır mı?">

Biraz, ancak tarayıcının zaten indireceği içerik kadar. Yalnızca sunucu render'ında istemci bileşenlerinin okuduğu mevcut yerel ayarın dinamik sözlükleri eklenir. Next.js sunucu bileşenlerinin sözlükleri dahil değildir; metinleri zaten HTML'dedir.

</Question>
<Question title="Nuxt veya TanStack Start sayfam ilk yüklemede neden hâlâ sözlüklerini istiyor?">

Sunucu onları duyurur ama içeriklerini göndermez. Sayfanın JavaScript'iyle birlikte indirilirler, bu yüzden hydration onları beklemez. İçeriği Next.js'teki gibi HTML'de göndermek, sunucunun tarayıcının okuduğu chunk'ın aynısına sahip olmasını gerektirirdi; Vite sunucu build'leri ise sözlüğün tamamını okur.

</Question>
<Question title="Bu, `getStaticProps` ile aynı mı?">

İlke aynı: sunucu kullandığı veriyi tarayıcıya verir, tekrar istek gerekmez. Burada kod yazmazsınız. Intlayer render sırasında okunan sözlükleri belirler ve yalnızca onları gönderir.

</Question>
<Question title="Statik modda faydası var mı?">

Statik modun buna ihtiyacı yoktur: içerik bileşenin JavaScript'inde hazırdır. Yükleme optimizasyonu, daha küçük indirmeleri koruyarak dinamik modun ekranda statik gibi davranmasını sağlar.

</Question>

</FAQ>
