---
createdAt: 2025-11-25
updatedAt: 2026-12-26
priority: 8
title: i18n Paket Boyutu ve Performans Optimizasyonu
description: Uluslararasılaştırma (i18n) içeriğini optimize ederek uygulama paket boyutunuzu küçültün. Intlayer ile sözlükler için tree shaking ve lazy loading'i nasıl kullanacağınızı öğrenin.
keywords:
  - Paket Optimizasyonu
  - İçerik Otomasyonu
  - Dinamik İçerik
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - bundle-optimization
history:
  - version: 9.11.0
    date: 2026-12-05
    changes: "Import modunu bileşenler dışında okunan içeriğe de uygulamak için `getIntlayer` await ile çağrılır"
  - version: 9.10.0
    date: 2026-12-03
    changes: "Dinamik mod bölümüne Yükleme Optimizasyonu belgesi bağlantısı eklendi"
  - version: 9.2.1
    date: 2026-08-09
    changes: "`purge` ve `minify` artık `@intlayer/swc` aracılığıyla Next.js'te çalışıyor, `babel.config.js` gerekmiyor"
  - version: 8.12.0
    date: 2026-06-24
    changes: "Babel eklentilerini referans tablolarında gerekli pipeline sırasına göre listeleme (extract → purge → minify → optimize). Babel/Webpack için `intlayerPurgeBabelPlugin` ve `intlayerMinifyBabelPlugin` eklendi; eklenti (plugin) süreci netleştirildi"
  - version: 8.7.0
    date: 2026-04-08
    changes: "Derleme (build) yapılandırmasına `minify` ve `purge` seçenekleri eklendi"
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=260s
---

# i18n Paket Boyutu ve Performans Optimizasyonu

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=260&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

JSON dosyalarına dayanan i18n kütüphanelerinde, içeriği elle namespace'lere ayırmadığınız sürece kullanıcılar tek bir sayfayı görmek için çoğu zaman tüm sayfaların, hatta tüm dillerin çevirilerini indirir.

**Intlayer bunu build sırasında çözer.** Her bileşenin hangi sözlükleri kullandığını tespit eder ve bundle'ınıza yalnızca o içeriği ekler.

## İçindekiler

<TOC />

## Akılda Tutulması Gereken Sorunlar

Bir i18n çözümü, paketinizin (bundle) boyutunu beş farklı şekilde artırır. Intlayer bunların her birini çözer:

1. **Kütüphane kodu.** Intlayer'ın fonksiyonları küçüktür, mantığı paylaşır ve tree-shake edilebilir: bundler kullanmadıklarınızı atar.

2. **Diğer sayfalardan ve yerel ayarlardan (locales) gelen içerik.** Ortalama bir i18n kütüphanesi 5 KB ile 25 KB ağırlığındadır, oysa bir JS parçasındaki (chunk) bir sayfanın metin içeriği 20 KB ile 60 KB tutar. Asıl maliyet içerik sızıntısıdır: 10 dilde 10 sayfalı bir uygulama, yalnızca **tek bir** sayfaya ihtiyaç duyulduğunda 100 sayfalık içerik gönderebilir. Build sırasında (Babel / SWC / Vite eklentileri) Intlayer yalnızca geçerli sayfanın içeriğini, `dynamic` import modunda ise yalnızca geçerli locale'i yükler.

   ![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

   Grafik, sayfa başına yaklaşık 30 KB metin içeren 1 ila 10 dildeki 1 ila 10 sayfa için bu maliyeti tahmin eder. Dinamik içe aktarmalar dil eksenini kaldırır, bileşen bazında içerik sayfa eksenini kaldırır ve yalnızca ikisinin kombinasyonu yükü sabit tutar.

3. **Kullanılmayan özellikler.** Cookie'ler, local storage, URL önekleri, içerik fallback'i, ICU mesaj formatı: her biri mantık ekler. Intlayer, codebase'inize kod üretmek yerine (Paraglide gibi) build sırasında yapılandırmanızdan ortam değişkenleri enjekte eder, böylece bundler kullanmadığınız özellikleri kaldırır.

4. **Kullanılmayan ve gereksiz uzun içerik.** Vite ve Next.js'te Intlayer, kodunuzun hiç okumadığı sözlük alanlarını [purge edebilir](#purging-kullanılmayan-alanların-silinmesi) ve kalan anahtarları [minify edebilir](#minification-alan-anahtarını-yeniden-adlandırma).

5. **Yinelenen içerik.** İster birden fazla `.content` dosyasından ister yerel ve uzak ([Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)) kaynaklardan gelsin, aynı anahtarı paylaşan sözlükler tek bir sözlükte birleştirilir.

## Nasıl Çalışır

Intlayer, **bileşen başına bir yaklaşım** kullanır. Global JSON dosyalarının aksine, içeriğiniz bileşenlerinizin yanında veya içinde tanımlanır. Derleme işlemi sırasında Intlayer şunları gerçekleştirir:

1. `useIntlayer` çağrılarını bulmak için kodunuzu **analiz eder**.
2. Karşılık gelen sözlük (dictionary) içeriğini **oluşturur**.
3. `useIntlayer` çağrısını, yapılandırmanıza göre optimize edilmiş kod ile **değiştirir**.

Bu şu anlamlara gelir:

- Bir bileşen (component) import edilmezse, içeriği de pakete (bundle) dahil edilmez (Dead Code Elimination).
- Bir bileşen lazy-loaded (tembel yükleme) ile çağrılırsa, içeriği de lazy-loaded olur.

## Platforma Göre Kurulum

<Tabs>
 <Tab value="nextjs">

### Next.js

Next.js, derlemeler için SWC kullandığından `@intlayer/swc` eklentisini gerektirir. **v9.2.1**'den itibaren bu tek paket tüm pipeline'ı kapsar, optimize (import yeniden yazımı), purge ve minify.

> Bu eklenti varsayılan olarak yüklenmez çünkü SWC eklentileri Next.js için hala deneysel aşamadadır. İlerleyen zamanlarda bu durum değişebilir.

> **Next.js 14.2.x ya da 15.2.0 ve üzeri gereklidir.** Bir Wasm eklentisi yalnızca SWC'si kendi biçimini anlayan bir Next.js sürümünde yüklenir; bu yüzden `@intlayer/swc` her sürüm aralığı için bir derleme içerir ve `withIntlayer` doğru olanı seçer. Diğer sürümlerde (14.2 altı, 15.0 ve 15.1) eklenti kaydedilmez. Bu derlemeler yine başarılı olur, yalnızca bundle optimizasyonu olmadan çalışır.

<Tabs>
 <Tab value="npm">

```bash packageManager="npm"
npm install -D @intlayer/swc
```

```bash packageManager="yarn"
yarn add -D @intlayer/swc
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/swc
```

```bash packageManager="bun"
bun add -d @intlayer/swc
```

 </Tab>
 <Tab value="Crates.io (rust)">

```toml fileName="Cargo.toml"
[dependencies]
intlayer-swc-plugin = "*"
```

[View on Crates.io](https://crates.io/crates/intlayer-swc-plugin)

 </Tab>
</Tabs>

Yüklendikten sonra Intlayer eklentiyi otomatik olarak algılar ve kullanır.

**Purge ve minify** geçişleri (alan kaldırma ve alan yeniden adlandırma) ek bir paket veya `babel.config.js` gerektirmez. Yapılandırmanızı `withIntlayer` ile sarın ve bayrakları `intlayer.config.ts` içinde açın:

```typescript fileName="next.config.ts"
import { withIntlayer } from "next-intlayer/server";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {/* yapılandırmanız */};

export default withIntlayer(nextConfig);
```

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // paketlenen JSON'dan kullanılmayan içerik alanlarını kaldırır
    minify: true, // içerik alanı anahtarlarını kısa takma adlara dönüştürür
  },
};

export default config;
```

`next build` sırasında `withIntlayer` kaynaklarınızı analiz eder, derlenmiş sözlükleri yeniden yazar ve elde edilen alan yeniden adlandırma tablolarını `@intlayer/swc` eklentisine iletir; eklenti de kodunuzdaki eşleşen özellik erişimlerini günceller.

> `withIntlayerSync` yerine asenkron `withIntlayer` kullanın. Senkron sürüm analiz pipeline'ını çalıştırmaz, bu nedenle purge ve minify onunla hiçbir etki yaratmaz.

> Purge ve minify yalnızca `next build` sırasında çalışır, optimize pipeline'ı `next dev` sırasında kapalıdır.

**Daha eski sürümler (9.2.1 öncesi)** `@intlayer/babel` paketini ve `intlayerPurgeBabelPlugin` ile `intlayerMinifyBabelPlugin` tanımlayan bir `babel.config.js` dosyasını gerektiriyordu. Bu dosya artık gerekli değildir ve silinebilir.

 </Tab>
 <Tab value="vite">

### Vite

Vite, `vite-intlayer` bağımlılığı olan `@intlayer/babel` kullanır, bu yüzden kaydedilecek bir eklenti yoktur. Import yeniden yazma, production build'lerinde varsayılan olarak çalışır. Purge ve minify siz etkinleştirene kadar kapalıdır.

`intlayer.config.ts` içinde karşılık gelen ayarları ayarlayarak purge ve minify seçeneklerini etkinleştirebilirsiniz:

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true, // derlenmiş paketlenmiş JSON içinden kullanılmayan içerik alanlarını kaldır
    minify: true, // içerik alanı anahtarlarını daha kısa isimlere (alias) yeniden adlandır
  },
};

export default config;
```

 </Tab>
 <Tab value="webpack">

### Webpack (ve Babel kullanan Next.js)

`@intlayer/babel` paketini yükleyin:

```bash packageManager="npm"
npm install -D @intlayer/babel
```

```bash packageManager="yarn"
yarn add -D @intlayer/babel
```

```bash packageManager="pnpm"
pnpm add -D @intlayer/babel
```

```bash packageManager="bun"
bun add -d @intlayer/babel
```

Dört eklentinin (plugin) tümünü `babel.config.js` dosyasına doğru sırayla ekleyin:

```javascript fileName="babel.config.js"
const {
  intlayerExtractBabelPlugin,
  intlayerPurgeBabelPlugin,
  intlayerMinifyBabelPlugin,
  intlayerOptimizeBabelPlugin,
  getExtractPluginOptions,
  getPurgePluginOptions,
  getMinifyPluginOptions,
  getOptimizePluginOptions,
} = require("@intlayer/babel");

module.exports = {
  plugins: [
    // Extract: hardcoded içeriği sözlüklere taşır (compiler.enabled ise)
    [intlayerExtractBabelPlugin, getExtractPluginOptions()],

    // Purge: kullanılmayan alanları .intlayer/**/*.json dosyalarından kaldırır
    //    (intlayer.config.ts içerisindeki build.purge seçeneğini okur)
    [intlayerPurgeBabelPlugin, getPurgePluginOptions()],

    // Minify: JSON ve kaynak kodundaki alan anahtarlarını kısaltarak yeniden adlandırır
    //    (intlayer.config.ts içerisindeki build.minify seçeneğini okur)
    [intlayerMinifyBabelPlugin, getMinifyPluginOptions()],

    // Optimize: useIntlayer('key') çağrılarını → useDictionary(hash) çağrısına çevirir
    //    Sözlük anahtarını tamamen değiştirdiği için en sonda bulunmalıdır.
    [intlayerOptimizeBabelPlugin, getOptimizePluginOptions()],
  ],
};
```

 </Tab>
</Tabs>

## Eklenti (Plugin) Referansı

Intlayer'ın derleme optimizasyonu, her birinin tek bir sorumluluğu olduğu birkaç ayrı eklentiye bölünmüştür. Her birinin ne işe yaradığını anlamak yapılandırma sırasında karışıklığı önler.

### Babel eklentileri (`@intlayer/babel`)

Bunlar doğrudan Webpack tabanlı yapılandırmalarda (Babel ile kullanılan Next.js, CRA, özel Webpack vb.) `babel.config.js` içinde kullanılır.

Aşağıdaki tablo bunları gerekli pipeline sırasına göre listeler (`babel.config.js` içinde görünmeleri gereken sırayla aynı):

| Eklenti                       | Ne yapar                                                                                                                                    |
| :---------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| `intlayerExtractBabelPlugin`  | Compiler: bileşenlerinizdeki hardcoded içeriği sözlüklere çıkarır (yalnızca `compiler.enabled` ayarlıysa)                                   |
| `intlayerPurgeBabelPlugin`    | Tüm kaynak dosyaları tarar, derlenmiş `.intlayer/**/*.json` sözlük dosyalarından **kullanılmayan içerik alanlarını** temizler               |
| `intlayerMinifyBabelPlugin`   | **İçerik alanı anahtarlarını** kaynak kodda kısa alfabetik alias'lara (`title` → `a`) dönüştürür (JSON dosyalarında bunu purge adımı yapar) |
| `intlayerOptimizeBabelPlugin` | `useIntlayer('key')` çağrısını `useDictionary(hash)` olarak yeniden yazar ve ilgili sözlük için eşleşen bir `import` ifadesi enjekte eder   |

> **Eklenti sırası önemlidir.** `babel.config.js` dosyanızda purge ve minify eklentileri optimize eklentisinden **önce** gelmelidir. Optimize aşaması `useIntlayer('key')` öğesini belirsiz bir `useDictionary(hash)` çağrısı ile değiştirdiğinden, purge ve minify işlemlerinin hangi alanların kullanıldığını tespit edebilmesi için gerekli olan sözlük anahtar bilgisi kaybolur.

Her Babel eklentisi, yapılandırma yüklenme zamanında `intlayer.config.ts`'yi bir kez okuyan ve önceden çözümlenmiş değerler döndüren, kendisine eşlik eden bir opsiyon yardımcısı (options helper) içerir:

| Opsiyon yardımcısı           | Birlikte kullanıldığı eklenti |
| :--------------------------- | :---------------------------- |
| `getExtractPluginOptions()`  | `intlayerExtractBabelPlugin`  |
| `getPurgePluginOptions()`    | `intlayerPurgeBabelPlugin`    |
| `getMinifyPluginOptions()`   | `intlayerMinifyBabelPlugin`   |
| `getOptimizePluginOptions()` | `intlayerOptimizeBabelPlugin` |

### Vite eklentileri (`vite-intlayer`)

Vite kullanıcıları **bunları asla doğrudan yapılandırmaz**. Bunlar `vite.config.ts` içinde `intlayer()` fonksiyonu çağrıldığında otomatik olarak bağlanır. `intlayer.config.ts` içindeki `build.purge` ve `build.minify` bayrakları, ek bir eklenti kaydına (registration) gerek kalmadan karşılık gelen davranışı etkinleştirip kapatır.

| Dahili Vite eklentisi | Eşdeğer davranışı                                                                                |
| :-------------------- | :----------------------------------------------------------------------------------------------- |
| Usage analyzer        | `intlayerPurgeBabelPlugin` analizi ile aynı                                                      |
| Dictionary prune      | `intlayerPurgeBabelPlugin` JSON yazma adımı ile aynı                                             |
| Dictionary minify     | `intlayerPurgeBabelPlugin` JSON yeniden adlandırma adımı ile aynı                                |
| Babel transform       | `intlayerMinifyBabelPlugin` kaynak kod yeniden adlandırması + `intlayerOptimizeBabelPlugin` aynı |

### SWC eklentisi (`@intlayer/swc`)

Next.js kullanıcıları da **bunları asla doğrudan yapılandırmaz**. **v9.2.1**'den itibaren `next.config.ts` içindeki `withIntlayer()`, yalnızca `build.purge` ve `build.minify` bayraklarına dayanarak tüm pipeline'ı (purge, minify ve import yeniden yazımını) çalıştırır.

İş ikiye bölünmüştür, çünkü bir SWC Wasm eklentisi her seferinde tek bir dosyayı dönüştürür ve dosya sistemine erişimi yoktur:

| Geçiş                                               | Nerede çalışır                | Ne yapar                                                                                                                  |
| :-------------------------------------------------- | :---------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| Kullanım analizi + JSON purge/minify                | Node, `withIntlayer()` içinde | Her bileşen kaynak dosyasını okur, `.intlayer/**/*.json` dosyalarını yeniden yazar, yeniden adlandırma tablolarını üretir |
| Kaynak kodu yeniden yazımı (`content.title` → `.a`) | `@intlayer/swc` (Wasm)        | Yeniden adlandırma tablolarını kodunuzdaki eşleşen özellik erişimlerine uygular                                           |
| Import yeniden yazımı (`useIntlayer` → dict)        | `@intlayer/swc` (Wasm)        | `intlayerOptimizeBabelPlugin` ile aynı                                                                                    |

_Hangi_ alanların kullanılmadığına ve her birinin _hangi_ takma adı alacağına karar vermek dosyalar arası durum ve dosya G/Ç gerektirir; bu nedenle bu yarısı Node'da çalışır ve SWC eklentisi yalnızca ortaya çıkan tabloları alır.

## Yapılandırma

Intlayer'ın paketinizi (bundle) nasıl optimize edeceğini `intlayer.config.ts` dosyanızdaki `build` özelliği aracılığıyla kontrol edebilirsiniz.

```typescript fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.TURKISH],
    defaultLocale: Locales.ENGLISH,
  },
  dictionary: {
    importMode: "dynamic",
  },
  build: {
    // Derleme zamanında useIntlayer() çağrılarını doğrudan sözlük içe aktarmalarıyla (import) değiştirir.
    // undefined = otomatik (üretim/production ortamında etkin), true = daima, false = asla.
    optimize: undefined,

    // Derlenmiş sözlüklerdeki içerik alanı anahtarlarını kısa alfabetik isimlerle (alias) yeniden
    // adlandırır (örneğin title → a). JSON boyutunu küçültür; optimize işlemi (optimize: true) gerektirir.
    minify: true,

    // Kaynak kodda asla erişilmeyen içerik alanlarını kaldırır.
    // optimize işlemi gerektirir.
    purge: true,
  },
};

export default config;
```

> Çoğu durumda `optimize` ayarı için varsayılan değeri (`undefined`) korumak önerilir.

> Tüm seçenekler için yapılandırma referansına bakın: [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

- [Configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

### Derleme (Build) Seçenekleri

| Özellik        | Tip                   | Varsayılan  | Açıklama                                                                                                                                                                                                                               |
| :------------- | :-------------------- | :---------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`optimize`** | `boolean / undefined` | `undefined` | İçe aktarma (import) yeniden yazma işlemini etkinleştirir. `undefined` = yalnızca production derlemelerinde aktiftir. `false` olarak ayarlanırsa purge ve minify işlemleri de devre dışı kalır.                                        |
| **`minify`**   | `boolean`             | `false`     | Derlenmiş JSON dosyalarındaki içerik alanlarının anahtar isimlerini kısa alfabetik adlara dönüştürür. Kaynak kodundaki eşleşen özellikleri de buna uygun şekilde yeniden adlandırır. `optimize` ayarı `false` ise hiçbir etkisi olmaz. |
| **`purge`**    | `boolean`             | `false`     | Derlenmiş JSON dosyalarından, kaynak kodda erişilmeyen statik içerik alanlarını kaldırır. `optimize` ayarı `false` ise hiçbir etkisi olmaz.                                                                                            |

### Minification (alan anahtarını yeniden adlandırma)

`build.minify` komutu JavaScript paketinizi minify **etmez**, bunu bundler'ınız (Webpack, Rollup vb.) halleder. Bunun yerine, kullanıcı tarafından tanımlanmış her içerik alanının adını kısa bir harfe çevirerek derlenmiş olan JSON sözlük dosyalarını küçültür:

```
// Minify öncesi
{ "title": "Merhaba", "subtitle": "Dünya" }

// Minify sonrası
{ "a": "Merhaba", "b": "Dünya" }
```

Aynı yeniden adlandırma işlemi kaynak kodunuzdaki erişim özelliklerine de yansır; bu nedenle derlenmiş kodda `content.title` erişimi `content.a` haline gelir. Çalışma zamanı (runtime) davranışı tamamen aynı kalır.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    minify: true,
  },
};

export default config;
```

> `optimize` `false` olduğunda minification atlanır. `editor.enabled` `true` olduğunda yine çalışır, ancak alan adı değiştirme adımı olmadan, görsel düzenleyici düzenlemeleri `keyPath` üzerinden çözer, bu yüzden orijinal alan adlarının korunması gerekir.

> Next.js'te minifikasyon, `@intlayer/swc` kurulu değilse veya yüklenemiyorsa (Next.js < 14.2, 15.0, 15.1) da atlanır. Eklenti, kaynak kodundaki erişimleri yeniden yazan yarıdır; onsuz sözlükleri yeniden adlandırmak kodunuzun artık var olmayan alan adlarını okumasına yol açardı.

> Ayrıca, JSON'ların orijinal isimleriyle uzak (remote) API'den getirildiği durumlarda, yani sözlüklerin `importMode: 'fetch'` ile yüklendiği durumlarda da atlanır, istemci tarafındaki (client-side) isimleri değiştirmek sunucu/istemci sözleşmesini bozacaktır.

### Purging (kullanılmayan alanların silinmesi)

`build.purge`, kaynak kodunuzda gerçekte hangi içerik alanlarına erişildiğini analiz eder ve derlenen JSON dosyalarından diğer tüm kullanılmayan alanları kaldırır.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  build: {
    purge: true,
  },
};

export default config;
```

**Örnek:** Beş alanı olan ve sadece ikisinin kullanıldığı bir sözlük:

```
// Purge öncesi
{ "title": "…", "subtitle": "…", "cta": "…", "footer": "…", "badge": "…" }

// Purge sonrası (kaynak kodda sadece title + subtitle kullanılıyor)
{ "title": "…", "subtitle": "…" }
```

> `optimize` `false` olduğunda Purge işlemi atlanır. `editor.enabled` `true` olduğunda etkin kalmaya devam eder, temizlenen bir alan hiçbir bileşen tarafından okunmaz, bu yüzden düzenleyici onu asla render etmez. Next.js'te `@intlayer/swc` kullanılamadığında da atlanır. Compat adaptörü caller'ları purge'ü devre dışı bırakmaz.

> Ayrıca, bir kaynak dosyasının ayrıştırılamadığı veya `useIntlayer` sonucunun bir değişkene atanıp (örneğin objeye yayılması, parçalama (destructuring) yapılmadan bir prop olarak iletilmesi gibi) statik analiz aracının takip edemeyeceği yollarla gönderildiği durumlarda Purge işlemi tedbir amaçlı olarak atlanır. Bu durumlarda tüm sözlük bozulmadan korunur.

### İçe Aktarım Modu (Import Mode)

Birden fazla sayfa ve locale olduğunda JSON, bundle'ınızın büyük bir bölümünü oluşturabilir. `importMode` seçeneği sözlüklerin nasıl yükleneceğini belirler.

### Global tanımlama

İçe aktarım modu (import mode), genel kullanım için `intlayer.config.ts` dosyanızda tanımlanabilir.

```typescript fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  dictionary: {
    importMode: "dynamic", // Varsayılan değer 'static'
  },
};

export default config;
```

### Sözlük bazlı (Per-dictionary) tanımlama

Ayrıca tek bir sözlüğün içe aktarma modunu (import mode), kendisine ait olan `.content.{{ts|tsx|js|jsx|mjs|cjs|json|jsonc|json5|md|mdx|yaml|yml}}` dosyasında kolayca üzerine yazabilirsiniz (override).

```ts
import { type Dictionary, t } from "intlayer";

const appContent: Dictionary = {
  key: "app",
  importMode: "dynamic", // Sözlüğün varsayılan import modunu ezer
  content: {
    // ...
  },
};

export default appContent;
```

| Özellik          | Tür                                | Varsayılan | Açıklama                                                  |
| :--------------- | :--------------------------------- | :--------- | :-------------------------------------------------------- |
| **`importMode`** | `'static'`, `'dynamic'`, `'fetch'` | `'static'` | Sözlüklerin nasıl yükleneceğini belirler (aşağıya bakın). |

`importMode`, sözlük içeriğinin bileşeninize nasıl ulaşacağını belirler. Bunu `intlayer.config.ts` içinde `dictionary` altında global olarak veya sözlük bazında `.content` dosyasında ayarlayın.

### 1. Static Mode (`default`)

Statik modda Intlayer, `useIntlayer` kullanımını `useDictionary` ile değiştirir ve sözlüğü doğrudan JavaScript paketi içerisine koyar.

- **Artıları:** Anında işleme (senkron), hydration işlemi sırasında hiç fazladan ağ (network) isteği gerektirmez.
- **Eksileri:** Paket, bileşen için desteklenen **tüm** dillerdeki (locales) içerikleri beraberinde yükler.
- **Kullanım Senaryosu:** Tek Sayfalı Uygulamalar (Single Page Applications - SPA).

**Dönüştürülmüş Kod Örneği:**

```tsx
// Yazdığınız kod
const content = useIntlayer("my-key");

// (Statik Mod için) dönüştürülmüş en iyi kodun temsili
// Bu sadece temsili bir gösterimdir; asıl kod yapılandırma ve optimizasyona bağlı olarak farklı olabilir.
const content = useDictionary({
  key: "my-key",
  content: {
    $t: {
      en: "My title",
      tr: "Benim başlığım",
    },
  },
});
```

### 2. Dynamic Mode

Dinamik modda Intlayer, `useIntlayer` işlevini `useDictionaryDynamic` işleviyle değiştirir. Bu, mevcut geçerli dile (locale) ait JSON verisini özel olarak ve sonradan yüklemek için `import()` işlevini (Suspense benzeri bir mekanizma) kullanır.

- **Artıları:** **Yerel (locale) seviyesinde tree shaking sağlar.** Türkçe sürümü görüntüleyen bir kullanıcı _yalnızca_ Türkçe sözlüğü indirir. İngilizce sözlük ise hiçbir zaman indirilmez veya yüklenmez.
- **Eksileri:** Hydration sırasında sözlük başına bir ağ isteği (Vite bunları sayfa bölümüne göre gruplar).
- **Kullanım Senaryosu:** Büyük metin blokları barındıran uygulamalar, makaleler veya paket boyutunun (bundle size) oldukça kritik olduğu çok fazla dilli projeler.

**Dönüştürülmüş Kod Örneği:**

```tsx
// Yazdığınız kod
const content = useIntlayer("my-key");

// (Dinamik Mod için) dönüştürülmüş en iyi kodun temsili
// Bu sadece temsili bir gösterimdir; asıl kod optimizasyon nedenleriyle değişebilir
const content = useDictionaryDynamic(
  {
    en: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/en.json").then(
        (mod) => mod.default
      ),
    tr: () =>
      import(".intlayer/dynamic_dictionary/json/my-key/tr.json").then(
        (mod) => mod.default
      ),
  },
  "my-key"
);
```

> Üretim build'lerinde Intlayer bu indirmeleri erken başlatır ve sayfayı göstermeden önce tamamlanmalarını bekler. Böylece dinamik mod yükleme fallback'i olmadan render edilir. Next.js 14 ile Turbopack kullanan Next.js 15 istisnadır. Bkz. [Yükleme Optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/load_optimization.md).

> `importMode: 'dynamic'` seçeneği kullanıyorken bir bileşende (component) `useIntlayer` kullanan 100 ayrı alanınız varsa, sistem bu alanlara ayrı ayrı olarak ulaşmak için 100 adet istek yapmaya çalışacaktır. Bu tür karmaşık olan istek (request) trafiğinden ve performans kaybından kaçınmak için atom parçalar (atom component) yerine içeriği genel alanlara ayırarak `.content` (örneğin sayfa bölümüne özel bir sözlük dosyası) gruplandırmalarına koyun. Ek olarak aynı isme sahip birkaç `.content` dosyasını kullanmak da mümkündür. İsimler (keyler) aynı ise Intlayer bunları tamamen tek bir sözlük dosyası altında gruplandıracaktır.

### 3. Fetch Mode

Dinamik modla fazlasıyla benzer şekilde çalışır ancak ilk olarak uzak sözlükleri bulup almak için Intlayer Live Content API'ye başvurmaya çalışır. Uzak (Remote API) isteği başarısız olursa veya içeriğin anlık senkronizasyona tabi (live updates) olmadığı belirlenirse yedek (fallback) olan statik duruma, yani dinamik içe aktarım işlemine (dynamic import) geçer.

**Dönüştürülmüş Kod Örneği:**

```tsx
// Yazdığınız kod
const content = useIntlayer("my-key");

// Optimize Edilmiş Kod Örneği (Fetch - İçe Aktarım İçin)
const content = useDictionaryDynamic(
  {
    en: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/en"
      ).then((res) => res.json()),
    tr: () =>
      fetch(
        "https://intlayer.my-domain.com/_intlayer/dictionaries/my-key/tr"
      ).then((res) => res.json()),
  },
  "my-key"
);
```

> Studio (İçerik Yönetim Sistemi) için doküman detayına bakın: [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

> Fetch modu, uzak API'nin sunduğu JSON'u purge etmez ve yeniden adlandırmaz; JSON özgün alan adlarını korur.

### Bileşenler dışında içerik okuma

İstemci tarafı fonksiyonların yüklediği içeriği optimize etmek için `getIntlayer("my-key", locale)` çağrısını async bir çağrıya, `await getIntlayer("my-key", locale)` biçimine dönüştürün. `dynamic` ve `fetch` modlarında yalnızca gereken içerik yüklenir.

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getIntlayer.md#await-ile-icerik-okuma)

## Özet: Static (Statik) vs Dynamic (Dinamik)

| Özellik              | Static Mode (Statik Mod)                                       | Dynamic Mode (Dinamik Mod)                   |
| :------------------- | :------------------------------------------------------------- | :------------------------------------------- |
| **JS Paketi Boyutu** | Büyük (Bileşen için kullanılan tüm dil dosyalarını barındırır) | Küçük (Sadece kod tabanı vardır)             |
| **İlk Yükleme Hızı** | Anlık (Sözlük, genel paketin içindedir)                        | Küçük Gecikme ile (JSON sonradan indirilir)  |
| **Ağ İstekleri**     | 0 Eksta İstek Gerektirmez                                      | 1 Sözlük için anahtar isteği alır            |
| **Tree Shaking**     | Bileşen Seviyesinde                                            | Bileşen ve Dil Seviyesinde                   |
| **En İyi Senaryo**   | UI ve Arayüz Bileşenleri, Küçük Uygulamalar                    | Büyük Yazılar içeren Siteler, Çok Sayıda Dil |

## Paketinizi analiz edin

Bir bundle analyzer, derlenmiş kodunuzun treemap'ini çizer. Hangi JSON dosyalarının ağır olduğunu, hangi kütüphanelerin en çok yer kapladığını ve kodu nereden bölebileceğinizi gösterir.

<Tabs>
 <Tab value="vite">

### Vite / Rollup

Vite, arka planda Rollup kullanır. `rollup-plugin-visualizer` eklentisi, grafiğinizdeki her modülün boyutunu gösteren etkileşimli bir HTML dosyası üretir.

```bash
npm install -D rollup-plugin-visualizer
```

```typescript fileName="vite.config.ts"
import { defineConfig } from "vite";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  plugins: [
    visualizer({
      open: true, // Raporu otomatik olarak tarayıcınızda açar
      filename: "stats.html",
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

 </Tab>
 <Tab value="nextjs (turbopack)">

### Next.js (Turbopack)

App Router ve Turbopack kullanan projelerde, Next.js ekstra bir bağımlılığa ihtiyaç duymayan yerleşik, deneysel bir analizör sağlar.

```bash packageManager='npm'
npx next experimental-analyze
```

```bash packageManager='yarn'
yarn next experimental-analyze
```

```bash packageManager='pnpm'
pnpm next experimental-analyze
```

```bash packageManager='bun'
bun next experimental-analyze
```

 </Tab>
 <Tab value="nextjs (Webpack)">

### Next.js (Webpack)

Next.js'i Webpack ile build ediyorsanız, build sırasında bir ortam değişkeniyle etkinleştirilen resmi bundle analyzer'ı kullanın.

```bash packageManager='npm'
npm install -D @next/bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D @next/bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D @next/bundle-analyzer
```

```bash packageManager='bun'
bun add -d @next/bundle-analyzer
```

```javascript fileName="next.config.js"
const withBundleAnalyzer = require("@next/bundle-analyzer")({
  enabled: process.env.ANALYZE === "true",
});

module.exports = withBundleAnalyzer({
  // Next.js yapılandırmanız
});
```

**Kullanımı:**

```bash
ANALYZE=true npm run build
```

 </Tab>
 <Tab value="Webpack (CRA / Angular / etc)">

### Standart Webpack

Create React App (ejected), Angular veya özel Webpack yapılandırmaları için endüstri standardı olan `webpack-bundle-analyzer`ı kullanın.

```bash packageManager='npm'
npm install -D webpack-bundle-analyzer
```

```bash packageManager='yarn'
yarn add -D webpack-bundle-analyzer
```

```bash packageManager='pnpm'
pnpm add -D webpack-bundle-analyzer
```

```bash packageManager='bun'
bun add -d webpack-bundle-analyzer
```

```typescript fileName="webpack.config.ts"
import { BundleAnalyzerPlugin } from "webpack-bundle-analyzer";

export default {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: "static",
      reportFilename: "bundle-analyzer.html",
      openAnalyzer: false,
    }),
  ],
};
```

 </Tab>
</Tabs>

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Çeviri JSON dosyaları nasıl tree-shake edilir?">

Bir bundler, string aramalarıyla okunan bir JSON dosyasındaki kullanılmayan key'leri atamaz. Intlayer bunun yerine build zamanında çalışır: her `useIntlayer('key')` çağrısını yalnızca o dictionary'nin import'u ile değiştirir, böylece import etmediğiniz bileşenler içerik getirmez. Kullanılmayan alanları da kaldırmak için `build.purge: true`, her seferinde tek locale yüklemek için `dictionary.importMode: 'dynamic'` ayarlayın.

</Question>

<Question title="Purge'ü etkinleştirdikten sonra kullanılmayan çeviri alanları neden hâlâ bundle'ımda?">

Bir production build'ine baktığınızdan ve `build.optimize` değerinin `false` olmadığından emin olun. Next.js'te `@intlayer/swc` paketini kurun ve `withIntlayerSync` değil, `withIntlayer` kullanın. Purge ayrıca bir kaynak dosya parse edilemediğinde veya `useIntlayer` sonucu static analizin izleyemeyeceği şekilde aktarıldığında (örneğin bir nesneye spread edildiğinde) dictionary'nin tamamını korur.

</Question>

<Question title="Bundle'ımın ihtiyaç duymadığı çevirileri gönderip göndermediğini nasıl kontrol ederim?">

Production için build alın, ardından bir bundle analyzer açın: Vite için `rollup-plugin-visualizer`, Turbopack için `next experimental-analyze`, Webpack için `@next/bundle-analyzer` ve `webpack-bundle-analyzer`. Sonra bir sayfanın yüklediği chunk'larda başka bir sayfadan bir cümleyi ve başka bir dildeki bir çeviriyi arayın. Birini bulmanız içeriğin sızdığı anlamına gelir.

</Question>

</FAQ>
