---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027'de En İyi Vue i18n ve Nuxt i18n Kütüphanesi"
description: "Vue 3 ve Nuxt için vue-i18n, @nuxtjs/i18n, fluent-vue, Tolgee, Paraglide ve Intlayer karşılaştırması: bundle boyutu, key tipleri ve SSR, benchmark verileriyle."
keywords:
  - vue için en iyi i18n kütüphanesi
  - vue i18n
  - nuxt i18n
  - vue 3 i18n
  - vue uluslararasılaştırma
  - vue-i18n
  - "@nuxtjs/i18n"
  - fluent-vue
  - Tolgee
  - Paraglide
  - Intlayer
  - vue i18n kütüphane karşılaştırması
slugs:
  - blog
  - how-to-pick-vue-i18n-library
author: aymericzip
---

# En iyi Vue i18n ve Nuxt i18n kütüphanesi: 2027'de nasıl seçilir?

"Vue i18n" hem genel bir terim hem de neredeyse herkesin yüklediği kütüphanenin adıdır. `vue-i18n` iyi bir varsayılandır, ama tek seçenek değildir ve seçimi yönlendirmesi gereken sorular (SSR var mı, kaç sayfa var, çevirileri kim yazıyor) `npm install`'dan önce nadiren sorulur.

Bu rehber Vite + Vue 3 ve Nuxt'ı kapsar. Rakamlar, 5 Aralık 2026'da çalıştırılan [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md) sonuçlarından gelir: her kütüphaneyle build edilen aynı 10 sayfalı Vite + Vue uygulaması.

- [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)

## Kısa cevap

Bu varsayılanlar çoğu Vue ve Nuxt projesini kapsar.

- **Birkaç locale'li Vite + Vue 3 uygulaması**: runtime-only build için `@intlify/unplugin-vue-i18n` ile birlikte Composition API modunda `vue-i18n`. En büyük ekosisteme sahiptir ve bu ölçekte her locale'i `import()` ile lazy-load etmek yeterlidir.
- **Yerelleştirilmiş route'lara, `hreflang`'e ve SEO etiketlerine ihtiyaç duyan Nuxt uygulaması**: `@nuxtjs/i18n`. `vue-i18n`'i sarar ve routing'i, dil tespitini ve head etiketlerini kod yazmadan halleder.
- **Çevirileriniz bir TMS'ten veya bir ajanstan ICU olarak geliyorsa**: Tolgee ICU'yu yerel olarak okur. `vue-i18n` kendi çoğul sözdizimini kullanır ve ICU için özel bir message compiler gerektirir.
- **Bir şemanın bakımını yapmadan tipli key'ler istiyorsanız**: Paraglide veya Intlayer. İkisi de tipleri içerikten üretir.
- **İçeriğiniz UI etiketlerinin ötesine geçiyorsa (markdown, cümle içinde linkler) veya AI ile çevriliyorsa**: Intlayer. İçerik node'ları markdown ve HTML kabul eder, `intlayer fill` de eksik locale'leri kendi API key'inizle çevirir.

## İçindekiler

<TOC/>

## Kütüphaneleri karşılaştırmadan önce yanıtlanması gereken altı soru

1. **Vite + Vue 3 SPA mı, Nuxt mı?** Bir SPA'da katalog maliyeti bir JS bundle sorunudur. Nuxt'ta ise aynı zamanda bir HTML payload sorunudur, çünkü mesajlar SSR state'ine serialize edilip hydrate edilir. "vue-i18n yavaş" şikayetlerinin çoğu bu yüzden Nuxt uygulamalarından gelir.
2. **Çevirileri kim yazıyor?** Geliştiriciler, bir TMS, ICU string'leri teslim eden bir ajans ya da bir AI pipeline'ı. `vue-i18n` ICU değil, pipe ile ayrılmış kendi çoğul sözdizimini kullanır. String'ler dışarıdan geliyorsa bu önemlidir.
3. **Kaç locale ve sayfa var?** İki locale ve beş sayfa her şeyi gönderebilir. On locale ve kırk route gönderemez; yükleme stratejisi ana maliyet haline gelir.
4. **Key'lerde tiplere ihtiyacınız var mı?** Bir message schema generic'i geçmediğiniz sürece `t("cart.totl")` `vue-i18n`'de derlenir; o şema da lazy-load edilen kataloglarla çatışır.
5. **İçerik ne barındırıyor?** Yalnızca UI etiketleri mi, yoksa markdown, cümle içinde linkler ve locale başına bloklar mı? Zengin içerik, string döndüren `t()`'nin hantallaştığı yerdir.
6. **CSP bir kısıt mı?** Varsayılan `vue-i18n` build'i mesajları tarayıcıda `new Function` ile derler. Runtime-only build'ler, build sırasında ön derleme için `@intlify/unplugin-vue-i18n` gerektirir.

Cevapları not edin. Aşağıdaki her şey onlara geri döner.

## Tek bir resimde genel görünüm

Vue ekosisteminde React'tekinden daha az i18n kütüphanesi vardır ve bunlar farklı mimari dalgalardan gelir.

![JavaScript i18n kütüphanelerinin tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime sözlükleri (2015 - 2019): vue-i18n, @nuxt/i18n">

`vue-i18n` 2015'te ortaya çıktı ve o günden beri varsayılan oldu. `@nuxt/i18n` onu locale routing, SEO etiketleri ve locale başına lazy loading ile sarar. Mesajlar render fonksiyonlarına derlenir: unplugin'i eklerseniz build sırasında, aksi halde tarayıcıda.

</Accordion>
<Accordion header="Alternatif formatlar (2020): fluent-vue">

Mozilla Fluent `.ftl` dosyaları, dilbilgisine duyarlı varyantlarla daha dostane bir mesaj sözdizimi getirdi. Key tipleri yok ve Vite plugin'i her locale'i her sayfaya yükler.

</Accordion>
<Accordion header="Compiler ve colocated içerik (2024 - 2026): Paraglide, Intlayer">

Paraglide her mesaj için bir fonksiyon üretir ve gerisini bundler'ın tree-shake etmesine bırakır. Intlayer içeriği bileşen başına `.content.ts` dosyalarında tanımlar ve tipleri ondan üretir.

</Accordion>
</AccordionGroup>

[JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md) her dalgayı ayrıntılı olarak ele alır.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## En önemli karar: içeriğin nerede durduğu ve ne zaman yüklendiği

Kurulumlar arasındaki bundle farkının çoğunu iki yapısal tercih açıklar:

- **Merkezi veya kapsamlı (scoped) içerik.** Uygulama için tek bir `locales/en.json` ya da bileşen başına bir deklarasyon.
- **Statik veya dinamik import.** Başlangıçta her şey ya da aktif locale (ve ideal olarak aktif route) ihtiyaç anında getirilir.

Grafik, 1 ila 10 sayfalık, 1 ila 10 locale'e çevrilmiş ve sayfa başına yaklaşık 30 KB metin içeren teorik bir uygulamanın payload'unu tahmin eder.

![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

`vue-i18n` dinamik ekseni destekler: bir `import()` sonrasında `setLocaleMessage`, kimsenin okumadığı dokuz locale'i göndermeyi bırakmanız demektir. Size vermediği şey sayfa eksenidir. Bir locale kataloğu tek bir nesnedir ve onu yüklemek her sayfanın metnini yükler. Bir SPA'da kimse fark etmez. Nuxt'ta ise `@nuxtjs/i18n` ve ondan fazla sayfayla her route, diğer her route'un string'lerini iki kez taşır: JS chunk'ında ve SSR payload'unda.

[Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md) bunu "diğer route'lardan sızıntı" ve "diğer locale'lerden sızıntı" olarak ölçer. 3. soruya cevabınız "çok sayfa" ise, bu bölüm herhangi bir API tercihinden daha ağır basar. [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) yazısı aynı ödünleşimin bakım tarafını ele alır.

- [Vue benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)
- [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)

## Adaylar

![Vue i18n kütüphane ekosistemi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Kütüphane      | İçerik modeli                                                        | Key tipleri                      | Mesaj formatı                           | Kütüphane boyutu (gzip) |
| :------------- | :------------------------------------------------------------------- | :------------------------------- | :-------------------------------------- | :---------------------- |
| Paraglide      | Üretilen mesaj fonksiyonları                                         | Üretilir                         | Kendine ait                             | 59.2 KB                 |
| `fluent-vue`   | `.ftl` dosyaları (Mozilla Fluent)                                    | Hayır                            | Fluent                                  | 29.5 KB                 |
| `vue-i18n`     | Locale başına merkezi kataloglar, isteğe bağlı SFC `<i18n>` blokları | İsteğe bağlı (schema generic)    | Kendine ait (pipe çoğulları)            | 27.3 KB                 |
| `@nuxtjs/i18n` | `vue-i18n` ile aynı, artı routing ve SEO etiketleri                  | `vue-i18n` ile aynı              | `vue-i18n` ile aynı                     | `vue-i18n` artı modül   |
| `@tolgee/vue`  | Merkezi, in-context düzenleme                                        | Hayır                            | ICU                                     | 13.7 KB                 |
| `vue-intlayer` | Bileşen başına `.content.ts`                                         | Üretilir, varsayılan olarak açık | Intlayer (+ `format` ile ICU, vue-i18n) | 5.3 KB                  |

Kütüphane boyutu, bundling ve minification sonrasında boş bir bileşendeki plugin artı composable'dır. Paraglide'ın rakamını dikkatle okuyun: kodu reponuza üretilir, bu yüzden kütüphane ile içerik arasındaki sınır diğerlerindekiyle aynı değildir.

Sürümler: `vue-i18n` 11.4.25, `fluent-vue` 3.8.3, `@tolgee/vue` 7.4.0, Paraglide 3.5.0, `vue-intlayer` 9.10.0. `@nuxtjs/i18n` benchmark'ta yok.

### Bir sayfa gerçekte ne gönderiyor?

Kütüphane boyutu tek başına pek bir şey söylemez. Kullanıcıların indirdiği şey kütüphane artı sayfanın içeriğidir. Aynı çalıştırmada i18n'siz uygulama sayfa başına 43.4 KB JavaScript (gzip) yükler.

- **`vue-i18n`**: route başına namespace'ler ve dinamik yükleme ile sayfa başına 65.3 KB ve diğer sayfalardan veya diğer locale'lerden %0 içerik. Namespace'ler olmadan, bir sayfanın bundle'ındaki çevrilmiş içeriğin %90'ı başka sayfalara aittir.
- **`@tolgee/vue`**: dinamik yükleme ile 60.8 KB. Diğer locale'ler %0'a düşer, diğer sayfalar %90'da kalır.
- **`fluent-vue`**: varsayılan kurulumuyla 174.0 KB; her bundle'da her locale ve her sayfa var, çalıştırmanın en ağır sayfası.
- **Intlayer**: dinamik build'i statik olanla aynı ölçüldü, her sayfa ve locale bundle'lanmış halde 141.4 KB; Eylül'den beri test edilen dört sürümün hepsinde. Benchmark henüz Vue'da route başına bölmeyi doğrulamadı, bu yüzden kendi uygulamanızda ölçün.
- **Paraglide**: eksik çalıştırma, sayfa seviyesinde rakam yok.

Birkaç Vue uygulaması yalnızca kısmen çalıştı; [ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main) bunu metrik bazında işaretler.

- [ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Commit aktivitesi

Commit'ler her projeye ne kadar emek harcandığını gösterir. Monorepo'lar yayımladıkları her paketi sayar, bu yüzden sayıyı bir kalite değil, bir aktivite sinyali olarak okuyun.

<GithubCommits repositories="intlify/vue-i18n,nuxt-modules/i18n,fluent-vue/fluent-vue,opral/paraglide-js,aymericzip/intlayer" />

## npm indirmeleri

<NpmDownloads packages="vue-i18n,@nuxtjs/i18n,fluent-vue,@inlang/paraglide-js,vue-intlayer" period="last-6-months" />

İndirmeler en iyi çözümleri değil, en eskileri ödüllendirir. Yıllar önce yayımlanmış bir kütüphane, o zaman onu seçen her proje, her CI çalıştırması ve ona bağımlı her paket tarafından hâlâ yüklenir. Sayı, yeni bir tercihten çok ataleti ölçer. AI asistanları da buna katkıda bulunur: eğitildikleri kodu doldurduğu için varsayılan olarak `vue-i18n` önerirler.

## Cevaplarınızı bir kütüphaneyle eşleştirin

<AccordionGroup>
<Accordion header="Vite SPA, küçük ekip, az sayıda locale">

Composition modunda (`legacy: false`) `vue-i18n`; runtime-only build için `@intlify/unplugin-vue-i18n` ve `import()` ile lazy-load edilen locale'lerle. SFC `<i18n>` blokları mesajları bileşenle colocate eder, ama etraflarındaki extraction ve TMS tooling'i JSON kataloglarınkinden daha zayıftır; bu yüzden ekibin hangisini kullanacağına erkenden karar verin.

</Accordion>
<Accordion header="Çeviriler bir TMS'ten veya ICU teslim eden bir ajanstan geliyorsa">

`vue-i18n`'in çoğul sözdizimi (`"no item | one item | {count} items"`) ICU değildir ve taşınabilir değildir. Bir TMS export'u onu üretmez ve çevirmenlere bundan bahsetmek gerekir. `vue-i18n` ICU'yu özel bir message compiler ile okuyabilir, Tolgee onu yerel olarak okur, Intlayer ise ICU veya `vue-i18n` string'lerini `format` seçeneğiyle okur. İlk katalog oluşmadan önce format üzerinde anlaşın.

</Accordion>
<Accordion header="Büyük uygulama, çok sayıda route, bundle veya SSR payload bütçesi">

Kapsamlı içeriği ve dinamik yüklemeyi ilk günden planlayın. `vue-i18n` benchmark'ta %0 sızıntıya ulaştı, ama yalnızca elle kurduğunuz route başına namespace'lerle ve hiçbir şey bunları zorunlu kılmaz: global bir namespace import eden paylaşılan bir bileşen, bölmeyi sessizce geri alır. Intlayer içeriği bileşen başına tanımlar, böylece bir route yalnızca kullandığı sözlükleri import eder; ancak Vue benchmark'ı bunu henüz doğrulamadı. Paraglide üretilen fonksiyonların tree-shaking'ine dayanır ve locale başına yüklemesi yoktur.

</Accordion>
<Accordion header="Tip güvenliği vazgeçilmezse">

`vue-i18n`, `createI18n`'e bir schema generic'i geçilerek tiplenebilir. Çalışır, ama kataloglar lazy-load edildiği anda bozulur, çünkü şema henüz orada olmayabilecek mesajları tanımlar. Bunun bakımını yapmak istemiyorsanız, tipleri içerikten üretilen bir kütüphane seçin: Paraglide veya Intlayer. [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md) yazısı, her birinin build sırasında neyi yakaladığını karşılaştırır.

- [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)

</Accordion>
<Accordion header="İçerik UI etiketlerinden fazlasıysa">

Markdown sayfaları, ortasında bir `<RouterLink>` olan cümleler, locale başına bileşenler. `vue-i18n`'in bileşen interpolasyonu için `<i18n-t>`'si vardır; çalışır ama uzun yazılır. Intlayer'ın içerik node'ları markdown, HTML ve iç içe nesneleri doğrudan kabul eder; uygulama içerik ağırlıklıysa bu daha iyi oturur.

</Accordion>
<Accordion header="Çeviriler AI tarafından üretilecekse">

O zaman merkezi JSON'u haklı çıkaracak bir tüketici kalmaz. Colocated içerik artı eksik locale'leri dolduran bir CLI daha kısa yoldur. Intlayer'ın `fill` komutu kendi API key'inizle (OpenAI, Anthropic, Mistral, Gemini) çalışır ve yalnızca değişeni yeniden çevirir.

</Accordion>
</AccordionGroup>

## Nuxt i18n: @nuxtjs/i18n neler ekler?

`@nuxtjs/i18n`, `vue-i18n` artı bir Nuxt sitesinin etrafında ihtiyaç duyduğu şeylerdir:

- Yerelleştirilmiş route'lar: bir routing stratejisi (`prefix`, `prefix_except_default`, `prefix_and_default` veya `no_prefix`) ve `useLocalePath`, `useSwitchLocalePath` ve `<NuxtLinkLocale>` gibi yardımcılar.
- Tarayıcıdan dil tespiti, bir cookie'de saklanır.
- SEO etiketleri: `useLocaleHead`, `hreflang` linklerini, `og:locale`'i ve `<html lang>`'i üretir.
- Locale dosyaları başlangıçta hepsi birden değil, locale başına yüklenir.

Bu bile, birkaç sayfalık bir içerik sitesi için modülü haklı çıkarır. `vue-i18n` ile aynı sınırı paylaşır: bir katalog bütün bir locale'i kapsar, bu yüzden on kadar sayfadan sonra SSR payload'u her route'un metnini taşır. Bunu bölmek, route başına mesajları elle bağlamak ya da kapsamlı içeriğe geçmek demektir.

Intlayer içeriği sunarken `@nuxtjs/i18n` API'sini korumak için [`@intlayer/nuxt-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md) onun routing composable'larını yansıtır. [Nuxt rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md) sıfırdan bir kurulumu ele alır.

- [`@intlayer/nuxt-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/nuxtjs-i18n.md)
- [Nuxt rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)

## Her kütüphanenin eksik kaldığı yerler

- **`vue-i18n`**: ağır runtime, kendine ait çoğul formatı, isteğe bağlı ve lazy loading ile kırılgan tipler, varsayılan olarak route başına kapsamlama yok, ölü key'ler sessizce birikir. Bir Vue 3 uygulamasında `legacy: true` bırakmak Vue 2 uyumluluk katmanını tutar ve `useI18n()` tiplemesini kaybettirir.
- **`fluent-vue`**: hoş bir mesaj sözdizimi, key tipleri yok ve varsayılan Vite kurulumu her dili her sayfaya bundle'lar.
- **`@tolgee/vue`**: key tipleri yok; onu seçmenin ana nedeni in-context düzenleme.
- **Paraglide**: repoya commit edilen üretilmiş dosyalar, her push öncesinde yeniden üretim ve locale reaktif bir store'dan okunmak yerine her mesaj çağrısında çözülür. Proje Kasım 2026'da General Translation'a katıldı.
- **Intlayer**: zorunlu build plugin'i, daha küçük ekosistem, yerel sözdizimi ICU değil (ICU, `format` seçeneği veya compat adaptörleri üzerinden geçer), route başına bölme Vue benchmark'ında henüz doğrulanmadı ve tasarım gereği codebase'e yayılmış içerik; bu yüzden bir çevirmen için tek bir JSON export etmek tooling gerektirir.

## Her seçenek kodda nasıl görünüyor?

Aynı bileşen, başlığı ve bir çoğulu olan bir sepet özeti, her adayla yazıldı. İlginç olan template değil; içeriğin nerede durduğu ve `vue-tsc`'nin onun hakkında ne bildiği.

<Tabs defaultTab="vue-i18n">
  <Tab label="vue-i18n" value="vue-i18n">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="src/locales/en.json"
{
  "cart": {
    "title": "Your cart",
    "items": "no item | one item | {count} items"
  }
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="src/locales/fr.json"
{
  "cart": {
    "title": "Votre panier",
    "items": "aucun article | un article | {count} articles"
  }
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```json fileName="src/locales/es.json"
{
  "cart": {
    "title": "Tu carrito",
    "items": "ningún artículo | un artículo | {count} artículos"
  }
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useI18n } from "vue-i18n";

const props = defineProps<{ count: number }>();
const { t } = useI18n();
</script>

<template>
  <section>
    <h2>{{ t("cart.title") }}</h2>
    <p>{{ t("cart.items", { count: props.count }, props.count) }}</p>
  </section>
</template>
```

Pipe ile ayrılmış çoğullar vue-i18n'in kendi formatıdır, ICU değildir; `{count}` ise isimli bir interpolasyondur. Template'ler global `$t`'yi de çağırabilir. `createI18n`'e bir message schema generic'i geçmediğiniz sürece `t` herhangi bir string kabul eder.

  </Tab>
  <Tab label="fluent-vue" value="fluent-vue">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```ftl fileName="src/locales/en.ftl"
cart-title = Your cart
cart-items = { $count ->
    [one] { $count } item
   *[other] { $count } items
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```ftl fileName="src/locales/fr.ftl"
cart-title = Votre panier
cart-items = { $count ->
    [one] { $count } article
   *[other] { $count } articles
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```ftl fileName="src/locales/es.ftl"
cart-title = Tu carrito
cart-items = { $count ->
    [one] { $count } artículo
   *[other] { $count } artículos
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useFluent } from "fluent-vue";

const props = defineProps<{ count: number }>();
const { $t } = useFluent();
</script>

<template>
  <section>
    <h2>{{ $t("cart-title") }}</h2>
    <p>{{ $t("cart-items", { count: props.count }) }}</p>
  </section>
</template>
```

Fluent'in sözdizimi çoğulları ve dilbilgisel varyantları iyi yönetir. Mesaj id'leri tipsiz string'lerdir ve Vite plugin'i her locale'i her sayfaya bundle'lar.

  </Tab>
  <Tab label="Paraglide" value="paraglide">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="messages/en.json"
{
  "cart_title": "Your cart",
  "cart_items": "{count} items"
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="messages/fr.json"
{
  "cart_title": "Votre panier",
  "cart_items": "{count} articles"
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```json fileName="messages/es.json"
{
  "cart_title": "Tu carrito",
  "cart_items": "{count} artículos"
}
```

  </Tab>
  </Tabs>

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { m } from "../paraglide/messages.js";

const props = defineProps<{ count: number }>();
</script>

<template>
  <section>
    <h2>{{ m.cart_title() }}</h2>
    <p>{{ m.cart_items({ count: props.count }) }}</p>
  </section>
</template>
```

Her mesaj üretilmiş, tipli bir fonksiyondur, bu yüzden eksik bir key bir import hatasıdır. `paraglide/` klasörü reponuza üretilir ve her değişiklikte yeniden üretilir.

  </Tab>
  <Tab label="Intlayer" value="intlayer">

```ts fileName="src/components/cartSummary.content.ts"
import { plural, t, type Dictionary } from "intlayer";

const cartSummaryContent = {
  key: "cart-summary",
  content: {
    title: t({
      tr: "Sepetiniz",
      en: "Your cart",
      fr: "Votre panier",
      es: "Tu carrito",
    }),
    items: t({
      tr: plural({ one: "{{count}} ürün", other: "{{count}} ürün" }),
      en: plural({ one: "{{count}} item", other: "{{count}} items" }),
      fr: plural({ one: "{{count}} article", other: "{{count}} articles" }),
      es: plural({ one: "{{count}} artículo", other: "{{count}} artículos" }),
    }),
  },
} satisfies Dictionary;

export default cartSummaryContent;
```

```vue fileName="src/components/CartSummary.vue"
<script setup lang="ts">
import { useIntlayer } from "vue-intlayer";

const props = defineProps<{ count: number }>();
const { title, items } = useIntlayer("cart-summary");
</script>

<template>
  <section>
    <h2><title /></h2>
    <p>{{ items(props.count) }}</p>
  </section>
</template>
```

Tüm locale'ler bileşenin yanındaki tek bir dosyada. Tipler build sırasında üretilir, böylece `title` otomatik tamamlanır ve bir yazım hatası `vue-tsc`'yi başarısız kılar. `<title />`, görsel editörün hedefleyebileceği bir node render eder; `{{ items(props.count) }}` ise düz string'i verir.

  </Tab>
</Tabs>

Zaten `vue-i18n` mi kullanıyorsunuz? [`@intlayer/vue-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md) paketi bundler seviyesinde alias'lar; böylece Intlayer içeriği sunarken `useI18n()`, `$t`, pipe çoğulları ve `v-t` çalışmaya devam eder. [Migration rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_vue-i18n_to_intlayer.md) sonrasında adaptörden çıkmayı anlatır; bir de [Nuxt'a özel olanı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_nuxtjs_i18n_to_intlayer.md) var.

- [`@intlayer/vue-i18n` compat adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md)
- [Migration rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_vue-i18n_to_intlayer.md)
- [Nuxt'a özel olanı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_nuxtjs_i18n_to_intlayer.md)

## Karar vermeden önce

Bir özellik tablosu, bir kütüphanenin bugün ne yaptığını söyler. Bu noktalar ise onunla yaşamanın nasıl olacağını söyler.

**Repository aktivitesini kontrol edin.**

Commit'ler, issue'lara yanıt süresi ve son minor sürümün bu yıl çıkıp çıkmadığı. Bakımcısı olmayan sağlam bir tasarım, sırada bekleyen bir migration'dır.

![JavaScript i18n kütüphaneleri tier list'i](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Bakımcıya kimin ödeme yaptığını ve ne sattığını sorun.**

Birkaç Vue i18n kütüphanesi, çeviri yönetimi satan bir şirkete bağlıdır:

- `vue-i18n`: Crowdin, bakımcısının GitHub sponsorudur.
- `@tolgee/vue`: kütüphane, Tolgee'nin kendi platformunun giriş kapısıdır.
- Paraglide: 16 Kasım 2026'da General Translation'a katıldı ve README'si artık mesaj dosyalarını çevirmek için GT'yi öneriyor.

Bakımcıların finansmana ihtiyacı var ve açık kaynağın çoğu sponsorlukla ayakta kalır. Yine de bu, yol haritasını şekillendirir: barındırılan veya işlenen kelime başına fatura kesen bir şirketin, çeviriyi sizin toolchain'iniz içinde ücretsiz kılmak için pek bir nedeni yoktur. Intlayer kelime başına ücret almaz. `intlayer fill` modeli kendi key'inizle çağırır ve [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) için koltuk, kelime veya proje sınırı yoktur.

- [self-hosted CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

**AI agent'larına hazır mı?**

Agent'lar i18n'de hâlâ zorlanıyor: locale'leri unutuyor, key uyduruyor ve mesaj sözdizimlerini karıştırıyorlar. Kütüphane, agent'ın içeriği listeleyebilmesi, doldurabilmesi ve test edebilmesi için [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) veya bir [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) sunuyor mu? İçerik yükleme varsayılan olarak optimize mi, yoksa birinin her çeyrekte namespace'leri ve lazy import'ları gözden geçirmesi mi gerekiyor?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)
- [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)

**Kullanılmayan içeriğin tespiti.**

Kataloglar yalnızca büyür. Intlayer'ın build'i kullanılmayan alanları purge eder ve loglar (`build.purge`). Paraglide oraya mimarisiyle ulaşır, çünkü çağrılmayan bir mesaj fonksiyonu tree-shake edilir. Geri kalan her şey temizliği size bırakır.

**Geliştirici deneyimi.**

Çevirileri hover'da gösteren bir [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md) veya [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md), içeriği doldurmak ve test etmek için bir [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md), hardcoded string'leri dışarı çıkaran bir [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) ve geliştirici olmayanların pull request açmadan içeriği düzenleyebileceği bir yol ([görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) veya [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)) arayın.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="vue-i18n 2027'de hâlâ doğru varsayılan mı?">

Çoğu Vue uygulaması için evet. Ekosistemi en büyüğüdür, dokümantasyonu kapsamlıdır ve maliyetleri öngörülebilirdir: ağır bir runtime, özel bir çoğul formatı ve kendiniz kurup savunmanız gereken route başına kapsamlama.

</Question>

<Question title="Hangi vue-i18n sürümü Vue 3 ile çalışır?">

9. sürüm ve sonrası Vue 3'ü hedefler, 8. sürüm Vue 2 içindir. Vue 3'te Composition API'yi (`legacy: false`) ve `<script setup>` içinde `useI18n()`'i kullanın.

</Question>

<Question title="Nuxt'ta @nuxtjs/i18n mi kullanmalıyım, yoksa vue-i18n'i elle mi bağlamalıyım?">

Modülü kullanın; elle bağlamak yalnızca routing'iniz alışılmadıksa veya uygulamanız birkaç sayfadan ibaretse mantıklıdır. Bu, locale route'larını, middleware'i, `hreflang`'i ve sitemap'i kendiniz yeniden kurmak demektir ve bunlar göründüklerinden daha uğraştırıcıdır.

</Question>

<Question title="Compiler tabanlı bir kütüphaneye ihtiyacım var mı?">

Yalnızca bundle boyutu, SSR payload'u, üretilen tipler veya build sırasında eksik key kontrolleri gerçek gereksinimlerse. [Compiler ve deklaratif i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md) yazısı, compiler'ların size ne kazandırdığını ve nerede yanılabileceklerini açıklar.

- [Compiler ve deklaratif i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Kütüphane seçimi SEO'yu etkiler mi?">

Dolaylı olarak. Crawler'lar routing'e, `hreflang`'e, `<html lang>`'e ve metnin sunucuda render edilen HTML'de olup olmadığına bakar. Bkz. [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md).

- [hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Daha fazlası

- [Vue i18n benchmark: bundle boyutu, sızıntı ve locale değiştirme süreleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md)
- [vue-i18n vs Intlayer, özellik özellik](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/vue-i18n_vs_intlayer.md)
- [vue-i18n eskidi mi?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_vue-i18n_outdated.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
- [Compiler ve deklaratif i18n karşılaştırması](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)
- [Bileşen başına ve merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)
- [Vite + Vue uygulamasında i18n kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+vue.md)
- [Nuxt uygulaması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nuxt.md)

Aynı rehber şunlar için de var

- [React](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_solid_i18n_library.md)
