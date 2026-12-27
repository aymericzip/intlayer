---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027'de Vue için En İyi i18n Çözümü - Benchmark Raporu
description: vue-i18n, fluent-vue, Tolgee ve Intlayer gibi Vue uluslararasılaştırma (i18n) kütüphanelerini karşılaştırın. Bundle boyutu, sızıntı ve reaktivite üzerine ayrıntılı performans raporu.
keywords:
  - benchmark
  - i18n
  - intl
  - vue
  - performans
  - intlayer
slugs:
  - doc
  - benchmark
  - vue
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-vue-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Benchmark sonuçları güncellendi"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Benchmark sonuçları güncellendi ve Tolgee eklendi"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Benchmark sonuçları güncellendi"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub yıldız karşılaştırması ekle"
  - version: 8.7.12
    date: 2026-01-06
    changes: "Benchmark başlatıldı"
---

# Vue i18n Kütüphaneleri - 2027 Benchmark Raporu

Aynı Vue uygulamasını (10 sayfa, 10 dil) her i18n kütüphanesiyle kurdum ve tarayıcının ne indirdiğini ölçtüm.

## İçindekiler

<Toc/>

## İnteraktif Benchmark

<I18nBenchmark framework="vite-vue" vertical/>

## Sonuç referansı:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Tam kıyaslama verilerini görün](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-vite_vue.md)
- [Benchmark deposunun tamamını görün](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Giriş

Uluslararasılaştırma çözümleri, bir Vue uygulamasındaki en ağır bağımlılıklar arasındadır. Ana risk, gereksiz içerik göndermektir: tek bir rota paketinde diğer sayfalar ve diğer diller için çeviriler.

Uygulamanız büyüdükçe, bu sorun istemciye gönderilen JavaScript'i hızla büyütebilir ve navigasyonu yavaşlatabilir.

Pratikte, en az optimize edilmiş uygulamalar için, uluslararasılaştırılmış bir sayfa i18n olmayan sürümden birkaç kat daha ağır olabilir.

Diğer etki geliştirici deneyimi (DX) üzerindedir: içeriği nasıl tanımladığınız, tipler, namespace organizasyonu, dinamik yükleme ve dil değiştiğinde reaktivite.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): Aralık raporundaki en küçük kütüphane (5.3 KB gzip); yerel kapsam (scoping) ve dinamik yükleme sunar.
- **Tolgee**: Dinamik modda dil sızıntısı olmayan etkili dinamik yükleme, ancak daha ağır (~2.6× Intlayer) ve derleme zamanında yerleşik tip güvenliğinden yoksundur.
- **vue-i18n**: Zengin bir ekosisteme sahip endüstri standardı, ancak büyük uygulamalarda önemli ölçüde ağırlaşabilir ve kod bölme (code-splitting) için optimize edilmesi zor olabilir.
- **fluent-vue**: Yenilikçi mesaj organizasyonu ancak tip güvenliğinden yoksundur ve son derece ağır bir çözüm olduğu ortaya çıkmıştır.

## Uygulamanızı test edin

Ücretsiz [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner) bu sorunları kendi sayfalarınızda kontrol eder.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Sorun

Çok dilli bir uygulamanın maliyetini sınırlamak için iki kaldıraç esastır:

- İçeriği sayfa / namespace bazında bölün, böylece ihtiyacınız olmadığında tüm sözlükleri yüklemezsiniz.
- Doğru dili dinamik olarak, yalnızca gerektiğinde yükleyin.

Bu yaklaşımların teknik sınırlarını anlamak:

**Dinamik yükleme**

Dinamik yükleme olmadan, çoğu çözüm mesajları ilk render'dan itibaren bellekte tutar ve bu da birçok rota ve dile sahip uygulamalar için önemli bir yük ekler.

Dinamik yükleme ile bir ödünleşimi kabul edersiniz: daha az başlangıç JS'i, ancak bazen dil değiştirirken ek bir istek.

**İçerik bölme (Splitting)**

`const { t } = useI18n()` + `t('a.b.c')` etrafında inşa edilen söz dizimleri çok kullanışlıdır ancak genellikle çalışma zamanında büyük JSON nesnelerini tutmayı teşvik eder. Bu model, kütüphane sayfa başına gerçek bir bölme stratejisi sunmadıkça tree-shaking'i zorlaştırır.

## Araştırma Metodolojisi

Bu benchmark için aşağıdaki kütüphaneleri karşılaştırdık:

- `Base App` (i18n kütüphanesi yok)
- [`vue-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/vue-intlayer/exports.md) (v9.5.10)
- [`@intlayer/vue-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md) (v9.5.10)
- [`vue-i18n`](https://github.com/intlify/vue-i18n) (v11.4.0)
- [`fluent-vue`](https://github.com/fluent-vue/fluent-vue) (v3.8.2)
- [`@tolgee/vue`](https://github.com/tolgee/tolgee-js) (v7.2.0)

Bunlar değerlendirdiğim sürümler. Aralık raporu daha yeni sürümleri ölçtü.

Framework, **10 sayfa** ve **10 dilden** oluşan çok dilli bir uygulamaya sahip `Vue`'dur.

**Dört yükleme stratejisini** karşılaştırdık:

| Strateji            | Namespace yok (global)                         | Namespace var (kapsamlı/scoped)                                          |
| :------------------ | :--------------------------------------------- | :----------------------------------------------------------------------- |
| **Statik yükleme**  | **Static**: Başlangıçta her şey bellekte.      | **Scoped static**: Namespace'e göre bölünmüş; başlangıçta her şey yüklü. |
| **Dinamik yükleme** | **Dynamic**: Dil başına istek üzerine yükleme. | **Scoped dynamic**: Namespace ve dil başına hassas yükleme.              |

## Strateji özeti

- **Static**: Basit; başlangıç yüklemesinden sonra ağ gecikmesi yok. Dezavantajı: büyük bundle boyutu.
- **Dynamic**: Başlangıç ağırlığını azaltır (lazy-loading). Birçok diliniz olduğunda idealdir.
- **Scoped static**: Karmaşık ek ağ istekleri olmadan kodu düzenli tutar (mantıksal ayrım).
- **Scoped dynamic**: _Kod bölme_ ve performans için en iyi yaklaşım. Yalnızca geçerli görünüm ve aktif dil için gerekenleri yükleyerek belleği minimize eder.

### Neyi ölçtüm:

Her sayfa gerçek bir tarayıcıda açıldı ve boyutlar gzip cinsinden.

- **Uluslararasılaştırma kütüphanesi boyutu**: Paketleme, tree-shaking ve minifikasyondan sonra, i18n kütüphanesinin boyutu boş bir bileşendeki provider'lar + composable'lar kodunun boyutudur. Çeviri dosyalarının yüklenmesini içermez.

- **Sayfa başına JavaScript**: Her benchmark rotası için, tarayıcının o ziyaret için çektiği script miktarı, paketteki sayfalar (ve diller) genelinde ortalaması alınmıştır.

- **Diğer dillerden sızıntı (Leakage)**: Aynı sayfanın ancak denetlenen sayfada yanlışlıkla yüklenecek olan başka bir dildeki içeriğidir. Bu içerik gereksizdir ve kaçınılmalıdır (örneğin: `/en/about` sayfa paketindeki `/fr/about` sayfa içeriği).

- **Diğer rotalardan sızıntı**: Uygulamadaki **diğer ekranlar** için de aynı fikir: yalnızca bir sayfa açtığınızda metinlerinin gelip gelmediği (örneğin: `/en/contact` sayfa paketindeki `/en/about` sayfa içeriği). Yüksek puan, zayıf bölme veya aşırı geniş paketlere işaret eder.

- **Ortalama bileşen bundle boyutu**: Yaygın UI parçaları, devasa bir uygulama sayısının içinde saklanmak yerine **tek tek** ölçülür. Uluslararasılaştırmanın günlük bileşenleri sessizce şişirip şişirmediğini gösterir. Örneğin, bileşeniniz yeniden render edilirse, tüm bu verileri bellekten yükleyecektir. Herhangi bir bileşene devasa bir JSON eklemek, bileşenlerinizin performansını yavaşlatacak büyük bir kullanılmayan veri deposu bağlamak gibidir.

- **Dil değiştirme hızı**: Uygulamanın kendi kontrolünü kullanarak dili değiştiriyorum ve sayfanın net bir şekilde değiştiği ana kadar geçen süreyi ölçüyorum (bir ziyaretçinin fark edeceği şey).

- **Dil değişikliğinden sonra render işi**: Daha hassas bir takip: geçiş başladıktan sonra arayüzün yeni dil için yeniden çizilmek için ne kadar çaba sarf ettiği. "Hissedilen" süre ve framework maliyeti farklılaştığında kullanışlıdır.

- **İlk sayfa yükleme süresi**: Navigasyondan tarayıcının test ettiğim senaryolar için sayfayı tamamen yüklendi kabul ettiği ana kadar. Soğuk başlangıçları karşılaştırmak için iyidir.

- **Hidrasyon süresi (Hydration)**: İstemcinin sunucu HTML'ini etkileşimli bir arayüze dönüştürmek için harcadığı süre. Tablolardaki tire, bu uygulamanın bu benchmark'ta güvenilir bir hidrasyon figürü sağlamadığı anlamına gelir.

## GitHub Yıldızları

GitHub yıldızları, bir projenin popülerliğinin, topluluk güveninin ve uzun vadeli alakasının güçlü bir göstergesidir. Teknik kalitenin doğrudan bir ölçüsü olmasa da, kaç geliştiricinin projeyi yararlı bulduğunu, ilerlemesini takip ettiğini ve benimseme olasılığını yansıtır.

<GithubStars repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

## Commit etkinliği

Yıldızlar popülerliği gösterir. Commit sayısı ise bir projeye ne kadar emek verildiğini gösterir. Bu yazı yazıldığında Intlayer yaklaşık 8.700 commit içeriyor; bu, burada karşılaştırılan kütüphanelerin çoğundan fazla ve `next-intl` ya da `next-i18next` kütüphanesinin yaklaşık 5 katı.

<GithubCommits repositories="intlify/vue-i18n,fluent-vue/fluent-vue,tolgee/tolgee-js,aymericzip/intlayer" />

> Intlayer bir monorepo olduğundan bu sayı her framework paketini, CLI'yi ve dokümantasyonu kapsar. Commit sayısını kalitenin değil, etkinliğin bir göstergesi olarak okuyun.

## npm indirmeleri

<NpmDownloads packages="vue-i18n,fluent-vue,@tolgee/vue,vue-intlayer" period="last-6-months" />

İndirme sayıları en iyi çözümleri değil, en eski çözümleri ödüllendirir. Yıllar önce yayımlanmış bir kütüphane, onu o zaman seçen her proje, her CI çalışması ve ona bağımlı her paket tarafından hâlâ kurulur. Bu sayı yeni bir tercihten çok ataleti ölçer.

Yapay zekâ asistanları bu etkiyi büyütür. `next-intl`, `i18next` ve `vue-i18n` eğitildikleri kodun her yerinde bulunduğu için, alternatifleri karşılaştırmadan bunları varsayılan olarak önerirler. Her öneri indirme sayısını artırır, bu da bir sonraki öneriyi besler. İndirme sayısına değil, benchmark sonuçlarına göre karşılaştırın.

## Detaylı sonuçlar

### 1 - Kaçınılması gereken çözümler

> Vue ekosisteminde kaçınılması gereken net bir çözüm yoktur.

### 2 - Kabul edilebilir çözümler

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/vue@7.2.0`):

`Tolgee`, daha önce bahsedilen sorunların çoğunu ele alarak dil sızıntısını başarıyla ortadan kaldıran dinamik yükleme sunar (sayfa JS boyutunu yaklaşık 60.8kb seviyesine düşürür; sayfa sızıntısı %90'da kalır). Ancak, anahtarlar için derleme zamanında yerleşik tip güvenliği sağlamaz, bu da eksik anahtarların yakalanmasını zorlaştırır. Ayrıca kütüphanenin boyutu nispeten ağırdır (~13.7kb, bu da `vue-intlayer` boyutunun yaklaşık 2.6 katıdır).

</Tab>
<Tab label="vue-i18n" value="vue-i18n">

**(vue-i18n)** (`vue-i18n@11.4.0`):

- **vue-i18n** tartışmasız Vue için en çok kullanılan i18n kütüphanesidir, birçok özelliği ve devasa bir ekosistemi vardır. Ancak kaputun altında çözüm oldukça ağırdır. vue-i18n mesajlar için lazy loading entegre etse bile, kapsam (scoping) özelliği eksiktir. Klasik bir Vue SPA uygulaması durumunda sorun yoktur, ancak @nuxt/i18n kullanan bir nuxt uygulaması için, tüm sayfalardan gelen mesajların tek bir sayfaya dahil edilmesine yol açar. 10'dan fazla sayfa içeren büyük bir nuxt uygulaması için bu gerçekten sorunlu olabilir.

Paket çok ağırdır (~27.3 kb, bu da `vue-intlayer`'ın yaklaşık 5.2 katıdır).

</Tab>
<Tab label="fluent-vue" value="fluent-vue">

**(fluent-vue)** (`fluent-vue@3.8.2`):

- **fluent-vue** .ftl formatı aracılığıyla yenilikçi bir girişim sunar. Mesaj organizasyonu harikadır, başlaması daha kolaydır. Ancak pratikte tip güvenliği eksikliği hata riskini artırır ve hata ayıklaması hızla zaman alıcı hale gelebilir. Dahası, bu çözüm mesajları her sayfada her dildeki tüm içeriğin yüklenmesini zorlayan bir vite eklentisi kullanarak yükler. Ek olarak, bu son derece ağır bir çözümdür (~29.5kb, bu da `vue-intlayer`'ın yaklaşık 5.6 katıdır).

</Tab>
</Tabs>

### 3 - Öneriler

<Tabs>

<Tab label="vue-intlayer" value="vue-intlayer">

**(Intlayer)** (`vue-intlayer@9.5.10`):

Kendi çözümüm olduğu için tarafsızlık adına `vue-intlayer`'ı kişisel olarak yargılamayacağım.

</Tab>
</Tabs>

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Vue 3 için en iyi i18n kütüphanesi hangisi?">

`vue-i18n` birçok özelliği ve geniş ekosistemiyle en çok kullanılan seçenektir, ancak kütüphanesi bu benchmark'ta yaklaşık 27,3 KB ağırlığındadır. `vue-intlayer` yaklaşık 5,3 KB ile en hafifidir; bileşen başına içerik ve dynamic yükleme yerleşik gelir. Yaklaşık 13,7 KB'lık Tolgee, çeviri platformu isteyen ekiplere uyar. Intlayer'ın yazarı olduğumu belirteyim.

</Question>

<Question title="vue-i18n bundle boyutu nasıl küçültülür?">

Mesajları locale başına lazy load edin, böylece ziyaretçiler her dili indirmez. `vue-i18n` mesajları bileşene göre kapsamlamaz, bu yüzden onları sayfaya göre bölmek size kalır; özellikle sayfa mesajlarının tek dosyada toplanabildiği Nuxt'ta. `vue-i18n` API'sini koruyarak Intlayer dictionary'lerine geçmek için [`@intlayer/vue-i18n` adapter'ını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/vue-i18n.md) kullanın.

</Question>

<Question title="Vue'da çevirileri lazy load etmek kullanılmayan tüm içeriği kaldırır mı?">

Hayır. Her seferinde tek locale yüklemek diğer dilleri kaldırır, ancak dosya hâlâ her sayfanın metnini taşıyabilir. Bu benchmark'ta Tolgee'nin dynamic yüklemesi locale sızıntısını ortadan kaldırıyor ve sayfa JavaScript'ini yaklaşık 60,8 KB'a indiriyor, yine de %90 sayfa sızıntısı kalıyor. İkisini de gidermek için içeriği sayfaya veya bileşene göre bölüp locale'e göre yüklemek gerekir.

</Question>

</FAQ>
