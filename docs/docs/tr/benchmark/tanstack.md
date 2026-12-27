---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: "TanStack Start için en iyi i18n çözümü: 2027 benchmark"
description: react-i18next, use-intl ve Intlayer gibi TanStack Start uluslararasılaştırma kütüphanelerini karşılaştırın. Bundle boyutu, sızıntı ve reaktivite üzerine ayrıntılı performans raporu.
keywords:
  - benchmark
  - i18n
  - intl
  - tanstack
  - performans
  - intlayer
slugs:
  - doc
  - benchmark
  - tanstack
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n-tanstack-start-template
history:
  - version: 9.5.10
    date: 2026-09-26
    changes: "Benchmark sonuçları güncellendi"
  - version: 9.5.7
    date: 2026-09-23
    changes: "Benchmark sonuçları güncellendi"
  - version: 9.5.1
    date: 2026-09-11
    changes: "Benchmark sonuçları güncellendi"
  - version: 8.9.8
    date: 2026-05-18
    changes: "GitHub yıldız karşılaştırması ekle"
  - version: 8.7.5
    date: 2026-01-06
    changes: "Benchmark başlatıldı"
---

# TanStack Start i18n Kütüphaneleri - 2027 Benchmark Raporu

Aynı TanStack Start uygulamasını (10 sayfa, 10 dil) her i18n kütüphanesiyle kurdum ve tarayıcının ne indirdiğini ölçtüm.

## İçindekiler

<Toc/>

## Etkileşimli Benchmark

<I18nBenchmark framework="tanstack" vertical/>

## Sonuçlar Referansı:

<ClickToOpenIframe
  src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md"
  width="100%"
  height="600px"
  style="border:none;"
/>

- [Tam kıyaslama verilerini görün](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-tanstack.md)
- [Benchmark deposunun tamamını görün](https://github.com/intlayer-org/benchmark-i18n/tree/main)

## Giriş

Uluslararasılaştırma çözümleri, bir React uygulamasındaki en ağır bağımlılıklardan biridir. TanStack Start'ta ana risk, gereksiz içerik gönderilmesidir: tek bir rotanın paketinde diğer sayfaların ve diğer yerel ayarların (locale) çevirilerinin bulunması.

Siteniz büyüdükçe, bu sorun istemciye gönderilen JavaScript miktarını hızla artırabilir ve navigasyonu yavaşlatabilir.

En az optimize edilmiş kurulumlarda, çok dilli bir sayfa i18n'siz haline göre iki kattan daha ağırdır.

Diğer bir etki ise geliştirici deneyimidir (DX): içeriği nasıl tanımladığınız, tipler, ad alanı (namespace) organizasyonu, dinamik yükleme ve yerel ayar değiştiğinde verilen reaktif yanıt.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## TL;DR

- **Intlayer** (v9.5.10): TanStack Start'ta en iyi performans ve eşdeğer özelliklerle en hafif sayfa (127,8 KB); diğer sayfalardan veya locale'lerden sızıntı yok. Daha hafif üç kurulum ya daha eksiktir ya da bedelini başka yerde öder: `lingo.dev` içeriğin neredeyse %40'ını kaçırdı, `wuchale` hâlâ diğer sayfaların içeriğini gönderiyor, `lingui` ise dili 42,1 ms'de değiştiriyor (Intlayer: 6,0 ms).
- **react-i18next** & **use-intl**: Geniş ekosistemlere sahip olgun alternatiflerdir, ancak optimize edilmeleri önemli ölçüde daha ağır ve karmaşıktır.
- **Paraglide**: Kağıt üzerinde yenilikçi bir tree-shaking fikridir ancak pratikte çalışmaz. TanStack Start'ta karmaşık DX ve reaktivite ek yükü oluşturur.
- **Kaçının**: Ciddi performans sorunları, AI kota sınırları ve satıcı kilidi (vendor lock-in) nedeniyle **General Translation (GT)** ve **Lingo.dev**.

![13 TanStack Start i18n kurulumunda sayfa başına indirilen JavaScript, static ve scoped dynamic: i18n'siz 117,3 KB'a karşılık lingo.dev ile 120,8 KB'tan @intlayer/use-intl ile 199,3 KB'a kadar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

## Uygulamanızı Test Edin

Ücretsiz [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner) bu sorunları kendi sayfalarınızda kontrol eder.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Sorun

Çok dilli bir uygulamanın maliyetini sınırlamak için iki kaldıraç esastır:

- İçeriği sayfa / ad alanı bazında bölün, böylece ihtiyacınız olmadığında tüm sözlükleri yüklemezsiniz.
- Doğru yerel ayarı yalnızca gerektiğinde dinamik olarak yükleyin.

Bu yaklaşımların teknik sınırlarını anlamak:

**Dinamik yükleme**

Dinamik yükleme olmadan, çoğu çözüm mesajları ilk render'dan itibaren bellekte tutar ve bu da çok sayıda rota ve yerel ayara sahip uygulamalar için önemli bir ek yük oluşturur.

Dinamik yükleme ile bir ödün vermeyi kabul edersiniz: daha az başlangıç JS'i, ancak bazen dil değiştirirken ek bir istek.

**İçerik bölme (Content splitting)**

`const t = useTranslation()` + `t('a.b.c')` etrafında oluşturulan sözdizimleri çok kullanışlıdır ancak genellikle çalışma zamanında büyük JSON nesnelerinin tutulmasını teşvik eder. Kütüphane gerçek bir sayfa başına bölme stratejisi sunmadığı sürece bu model tree-shaking işlemini zorlaştırır.

## Metodoloji

Bu benchmark için aşağıdaki kütüphaneleri karşılaştırdık:

- `Base App` (i18n kütüphanesi yok)
- [`react-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/react-intlayer/exports.md) (v9.5.10)
- [`@intlayer/use-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md) (v9.5.10)
- [`@intlayer/lingui`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md) (v9.5.10)
- [`@intlayer/react-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md) (v9.5.10)
- [`react-i18next`](https://github.com/i18next/react-i18next) (v17.0.13)
- [`use-intl`](https://github.com/amannn/next-intl/tree/main/packages/use-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`react-intl`](https://github.com/formatjs/formatjs) (v10.1.26)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-react`](https://github.com/generaltranslation/gt) (v10.18.3)
- [`lingo.dev`](https://github.com/lingodotdev/lingo.dev) (v0.138.7)

Bunlar değerlendirdiğim sürümler. Aralık raporu daha yeni sürümleri ölçtü.

Framework, **10 sayfa** ve **10 dilden** oluşan çok dilli bir uygulamaya sahip `TanStack Start`tır.

**Dört yükleme stratejisini** karşılaştırdık:

| Strateji            | Ad alanı yok (global)                         | Ad alanı var (scoped)                                              |
| :------------------ | :-------------------------------------------- | :----------------------------------------------------------------- |
| **Statik yükleme**  | **Static**: Başlangıçta her şey bellekte.     | **Scoped static**: Ad alanına bölünmüş; her şey başlangıçta yüklü. |
| **Dinamik yükleme** | **Dynamic**: İstek üzerine dile göre yükleme. | **Scoped dynamic**: Ad alanına ve dile göre ayrıntılı yükleme.     |

## Strateji özeti

- **Static**: Basit; ilk yüklemeden sonra ağ gecikmesi yok. Dezavantajı: büyük bundle boyutu.
- **Dynamic**: Başlangıç ağırlığını azaltır (lazy-loading). Çok sayıda yerel ayara sahip olduğunuzda idealdir.
- **Scoped static**: Karmaşık ek ağ istekleri olmadan kodu düzenli tutar (mantıksal ayrım).
- **Scoped dynamic**: Kod bölme (code-splitting) ve performans için en iyi yaklaşım. Yalnızca geçerli görünümün ve aktif dilin ihtiyaç duyduğu şeyi yükleyerek bellek kullanımını en aza indirir.

### Ne Ölçtüm:

Her sayfa gerçek bir tarayıcıda açıldı ve boyutlar gzip cinsinden.

- **Uluslararasılaştırma kütüphanesi boyutu**: Paketleme, tree-shaking ve küçültme işlemlerinden sonra i18n kütüphanesinin boyutu; yani boş bir bileşendeki sağlayıcılar (örneğin `NextIntlClientProvider`) + hook'lar (örneğin `useTranslations`) kodunun boyutudur. Çeviri dosyalarının yüklenmesini içermez.

- **Sayfa başına JavaScript**: Benchmark rotasının her biri için tarayıcının o ziyaret için çektiği script miktarı; paketteki sayfaların (ve raporun bunları birleştirdiği dillerdeki) ortalamasıdır.

- **Diğer localer'den sızıntı**: Denetlenen sayfada yanlışlıkla yüklenecek başka bir dilde aynı sayfanın içeriğidir. Bu içerik gereksizdir ve kaçınılmalıdır. (örn. `/en/about` sayfasında `/fr/about` sayfa içeriği paketi)

- **Diğer rotalardan sızıntı**: Aynı fikir **uygulamadaki diğer ekranlar** için: yalnızca bir sayfa açtığınızda bunların kopyasının birlikte olup olmadığı. (örn. `/en/contact` sayfası paketinde `/en/about` sayfa içeriği). Yüksek bir puan zayıf bölme veya çok geniş paketleri gösterir.

- **Ortalama bileşen paketi boyutu**: Ortak UI parçaları **birer birer** ölçülür, bir dev uygulama numarasının içinde gizlenmek yerine. Uluslararasılaştırmanın gündelik bileşenleri sessizce şişirip şişirmediğini gösterir. Örneğin, bileşeniniz yeniden oluşturursa, tüm bu verileri bellekten yükler. Herhangi bir bileşene dev bir JSON eklemek, bileşenlerinizin performansını yavaşlatacak kullanılmayan verilerin büyük bir deposuna bağlanmak gibidir.

- **Dil değiştirme duyarlılığı**: Uygulamanın kendi kontrolünü kullanarak dili değiştirir ve sayfanın ne kadar sürede açıkça değiştiği, bir ziyaretçinin fark edeceği, bir laboratuvar mikro-adımı değil, zamanı kaydederim.

- **Dil değişikliğinden sonra işleme çalışması**: Dar bir takip: yeni dil için değiştirme uçuştayken arabirim ne kadar yeniden boyamak için çaba harcadı. "Hissedilen" zaman ve çerçeve maliyeti farklı olduğunda yararlıdır.

- **İlk sayfa yükleme süresi**: Gezintiden tarayıcıya test ettiğim senaryolar için sayfanın tamamen yüklenmiş olduğunu düşünüyor. Soğuk başlangıçları karşılaştırmak için iyidir.

- **Hidrasyon süresi**: Uygulama bunu ortaya çıkardığında, istemcinin sunucu HTML'sini aslında tıklayabileceğiniz bir şeye dönüştürmek için harcadığı zaman. Tablolardaki bir tire, o uygulamanın bu kıyaslamada güvenilir bir hidrasyon rakamı sağlamadığı anlamına gelir.

## GitHub Yıldızları

GitHub yıldızları, bir projenin popülerliğinin, topluluk güveninin ve uzun vadeli alakasının güçlü bir göstergesidir. Teknik kalitenin doğrudan bir ölçüsü olmasa da, kaç geliştiricinin projeyi yararlı bulduğunu, ilerlemesini takip ettiğini ve benimseme olasılığını yansıtır.

<GithubStars repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Commit etkinliği

Yıldızlar popülerliği gösterir. Commit sayısı ise bir projeye ne kadar emek verildiğini gösterir. Bu yazı yazıldığında Intlayer yaklaşık 8.700 commit içeriyor; bu, burada karşılaştırılan kütüphanelerin çoğundan fazla ve `next-intl` ya da `next-i18next` kütüphanesinin yaklaşık 5 katı.

<GithubCommits repositories="formatjs/formatjs,i18next/react-i18next,lingui/js-lingui,amannn/next-intl,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer bir monorepo olduğundan bu sayı her framework paketini, CLI'yi ve dokümantasyonu kapsar. Commit sayısını kalitenin değil, etkinliğin bir göstergesi olarak okuyun.

## npm indirmeleri

<NpmDownloads packages="react-intl,react-i18next,@lingui/react,use-intl,@inlang/paraglide-js,@tolgee/react,gt-react,lingo.dev,wuchale,react-intlayer" period="last-6-months" />

İndirme sayıları en iyi çözümleri değil, en eski çözümleri ödüllendirir. Yıllar önce yayımlanmış bir kütüphane, onu o zaman seçen her proje, her CI çalışması ve ona bağımlı her paket tarafından hâlâ kurulur. Bu sayı yeni bir tercihten çok ataleti ölçer.

Yapay zekâ asistanları bu etkiyi büyütür. `next-intl`, `i18next` ve `vue-i18n` eğitildikleri kodun her yerinde bulunduğu için, alternatifleri karşılaştırmadan bunları varsayılan olarak önerirler. Her öneri indirme sayısını artırır, bu da bir sonraki öneriyi besler. İndirme sayısına değil, benchmark sonuçlarına göre karşılaştırın.

## Sonuçlar Detaylı

### 1 - Kaçınılması gereken çözümler

`gt-react` veya `lingo.dev` gibi bazı çözümler den kaçınılması gereken seçeneklerdir. Bu çözümler satıcı kısıtlamasını kod tabanınızı kirletmekle birleştirir. Daha da kötüsü: uygulamak için saatler harcanmasına rağmen TanStack Start üzerinde düzgün çalıştıklarını göremedim (Next.js'teki `gt-next`e benzer şekilde).

Karşılaşılan sorunlar:

<Tabs>

<Tab label="gt-react" value="gt-react">

**(General Translation)** (`gt-react@10.18.3`):

- 117 KB'lık bir sayfaya yaklaşık 64 KB ekler (statik yükleme), bu `react-intlayer`'ın eklediği 18 KB'ın yaklaşık 3.6× katıdır. Developer experience tarafında ciddi bir kalite sorunu var.
- General Translation ile yapılan ilk derlemede `Quota Exceeded, please upgrade your plan` mesajı.
- Çeviriler render edilmiyor; kütüphanede bir hata gibi görünen `Error: <T> used on the client-side outside of <GTProvider>` hatası alıyorum.
- **gt-tanstack-start-react** uygulanırken kütüphaneyle ilgili bir [sorun](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) ile de karşılaştım: `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` hatası uygulamayı bozdu. Bildirildikten sonra 24 saat içinde düzeltildi.
- Bu kütüphaneler `initializeGT()` fonksiyonu aracılığıyla bir antipaten (anti-pattern) kullanarak paketin temiz bir şekilde tree-shake edilmesini engeller.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`lingo.dev@0.138.7`):

- AI kotası aşıldı (veya sunucu bağımlılığını engelliyor), bu da ödeme yapmadan derleme / yayınlamayı riskli hale getiriyor.
- Derleyici, çevrilmiş içeriğin neredeyse %40'ını kaçırıyordu. Çalışması için tüm `.map` yapılarını düz bileşen bloklarına yeniden yazmak zorunda kaldım.
- CLI'ları hatalı ve yapılandırma dosyasını sebepsiz yere sıfırlıyordu.
- Derleme sırasında, yeni içerik eklendiğinde oluşturulan JSON'ları tamamen siliyordu. Sonuç olarak, birkaç anahtarın yüzlerce mevcut anahtarı sildiği bir durumla karşılaşabilirsiniz.
- TanStack Start üzerinde kütüphane ile reaktivite sorunları yaşadım: yerel ayar değiştiğinde çalışması için sağlayıcının (provider) zorla yeniden render edilmesini gerektirdi.

</Tab>
</Tabs>

### 2 - Deneysel çözümler

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

`Wuchale`'nin arkasındaki fikir ilginç ancak henüz uygulanabilir bir çözüm değil. Reaktivite sorunlarıyla karşılaştım ve TanStack Start üzerinde uygulamanın çalışması için sağlayıcının zorla yeniden render edilmesini gerektirdi. Dokümantasyon da oldukça belirsiz, bu da alışma sürecini zorlaştırıyor.

</Tab>
</Tabs>

### 3 - Kabul edilebilir çözümler

<Tabs>

<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

`Paraglide` yenilikçi ve iyi düşünülmüş bir yaklaşım sunuyor. Buna rağmen, bu benchmark'ta şirketlerinin reklamını yaptığı tree-shaking benim Next.js uygulamamda veya TanStack Start için çalışmadı. İş akışı ve DX de diğer seçeneklerden daha karmaşık. Şahsen her push öncesinde JS dosyalarını yeniden oluşturmak zorunda kalmaktan hoşlanmıyorum, bu da PR'ler üzerinden geliştiriciler için sürekli merge çelişkisi riski yaratıyor.
Geçerli locale için bir store (React context gibi) yok. Her node onu cookie'den veya localStorage'dan okuyor, bu gereksiz iş component reaktivitesine zarar veriyor.

> paraglide üzerine not: Bu çözüm, içe aktarmalar (imports) için kod tabanınıza kod enjekte eder; sonuç olarak, benchmark raporundaki 'lib size' metriği neredeyse 0'dır. Kod üretimi (Code generation) iyi bir şeydir, porque kullanılan fonksiyon yalnızca gerekli mantığı (her yerde ön ek vs. ön ek yok, çerez vs. depolama vb.) içerecektir. Buna karşılık Intlayer, mantığa bağlı olarak paketleyicinin (bundler) içeriği tree-shake etmesini sağlamak için derleme sırasında ortam değişkeni enjeksiyonları yoluyla bu filtrelemeyi gerçekleştirir. Bu sayede paraglide ve intlayer, react-i18next veya use-intl'den 2.7 ila 12 kat daha hafif çözümler haline gelir.

</Tab>
<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

`Tolgee` daha önce bahsedilen sorunların çoğunu ele alıyor. Benzer yaklaşımlara sahip diğer araçlara göre başlamasının daha zor olduğunu gördüm. Tip güvenliği sağlamıyor, bu da eksik anahtarların build zamanında yakalanmasını çok zorlaştırıyor. Eksik anahtar algılama özelliği eklemek için Tolgee'nin API'larını kendi API'larımla sarmak zorunda kaldım.

Package oldukça ağır (~13.8 kb, bu `react-intlayer`'ın 2.9× katından fazladır).

TanStack Start üzerinde de reaktivite problemlerim oldu: yerel ayar değiştiğinde, sağlayıcıyı yeniden render etmeye zorlamam ve yerel ayar değişikliği olaylarına abone olmam gerekiyordu, böylece başka bir dildeki yükleme düzgün davrandı.

</Tab>
<Tab label="use-intl" value="use-intl">

**(use-intl)** (`use-intl@4.14.2`):

`use-intl`, React ekosistemindeki en popüler "intl" parçasıdır ( `next-intl` ile aynı aileden) ve genellikle AI asistanları tarafından önerilir; ancak bence performans odaklı bir ortamda bu yanlış bir yaklaşımdır. Başlamak oldukça basittir. Pratikte, sızıntıyı optimize etme ve sınırlama süreci oldukça karmaşıktır. Aynı şekilde, dinamik yükleme + ad alanı oluşturma + TypeScript tiplerini birleştirmek geliştirmeyi çok yavaşlatır. Paket ayrıca oldukça ağır (~13.0 kb, bu yaklaşık 2.7× `react-intlayer`).

TanStack Start'ta Next.js'e özgü tuzaklardan ( `setRequestLocale`, statik render) kaçınırsınız, ancak temel sorun aynıdır: sıkı disiplin olmazsa, paket hızla çok fazla mesaj taşır ve rota başına ad alanı bakımı zahmetli hale gelir.

</Tab>
<Tab label="react-i18next" value="react-i18next">

**(react-i18next)** (`react-i18next@17.0.13`):

`react-i18next` muhtemelen en popüler seçenektir çünkü JavaScript uygulama i18n ihtiyaçlarını karşılayan ilklerden biridir. Ayrıca belirli sorunlar için geniş bir topluluk eklenti setine sahiptir.

Yine de, `t('a.b.c')` üzerine kurulu teknoloji yığınlarıyla aynı büyük dezavantajları paylaşır: optimizasyonlar mümkündür ancak çok zaman alıcıdır ve büyük projeler kötü uygulamalara (ad alanları + dinamik yükleme + tipler) düşme riski taşır.

Paket özellikle ağır (~20.0kb, bu `react-intlayer`'ın yaklaşık 4.2× kadarı).

Mesaj formatları da farklıdır: `use-intl` ICU MessageFormat kullanırken, `i18next` kendi formatını kullanır - bu da bunları karıştırdığınızda araçları veya geçişleri karmaşıklaştırır.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

`Lingui` sık sık övülür. Şahsen `lingui extract` / `lingui compile` iş akışını diğer yaklaşımlardan daha karmaşık buldum ve bu TanStack Start benchmark'ında net bir avantaj göremedim. Ayrıca AI'ları şaşırtan tutarsız sözdizimleri fark ettim (örneğin `t()`, `t''`, `i18n.t()`, `<Trans>`).

</Tab>
<Tab label="react-intl" value="react-intl">

**(react-intl)** (`react-intl@10.1.26`):

`react-intl`, Format.js ekibinin performans odaklı bir uygulamasıdır. DX "verbose" kalır: `const intl = useIntl()` + `intl.formatMessage({ id: "xx.xx" })` karmaşıklık, ek JavaScript yükü ekler ve global i18n örneğini React ağacındaki birçok düğüme bağlar.

Paket ayrıca ağırdır (~15.8kb, bu yaklaşık 3.3× `react-intlayer`).

</Tab>
</Tabs>

### 4 - Öneriler

Bu TanStack Start benchmark'ının `next-translate` (Next.js eklentisi + `getStaticProps`) için doğrudan bir karşılığı yoktur. Gerçekten olgun bir ekosisteme sahip bir `t()` API'si isteyen ekipler için `react-i18next` ve `use-intl` "makul" seçenekler olmaya devam ediyor, ancak sızıntıyı önlemek için optimizasyon yapmaya çok zaman ayırmaya hazırlıklı olun.

<Tabs>

<Tab label="react-intlayer" value="react-intlayer">

**(Intlayer)** (`react-intlayer@9.5.10`):

Nesnellik adına kendi çözümüm olan `react-intlayer` hakkında kişisel olarak yorum yapmayacağım.

</Tab>
</Tabs>

### Kişisel Not

Bu not kişiseldir ve benchmark sonuçlarını etkilemez. Yine de i18n dünyasında, çevrilmiş içerik için genellikle `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` gibi bir desen etrafında fikir birliği görülür.

React uygulamalarında, bir React düğümü (ReactNode) olarak bir fonksiyon enjekte etmek bence bir antipatendir. Ayrıca, kaçınılabilir bir karmaşıklık ve (zar zor fark edilse bile) JavaScript yürütme yükü ekler.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="TanStack Start ile hangi i18n kütüphanesini kullanmalıyım?">

Aralık 2026 raporunda, içerik sayfa ve dil bazında bölündüğünde sayfalar `react-intlayer` ile 127,8 KB, `use-intl` ile 130,5 KB ve `react-i18next` ile 137,0 KB; i18n'siz ise 117,3 KB. `react-i18next` ve `use-intl` geniş ekosisteme sahip olgun seçimlerdir, ancak optimize etmek daha fazla iş ister. `react-intlayer` benim kendi kütüphanem, önerimi buna göre değerlendirin.

</Question>

<Question title="TanStack Start'ta react-i18next ile use-intl arasındaki fark nedir?">

`use-intl` ICU MessageFormat kullanır, `react-i18next` ise i18next formatını; birinden diğerine geçiyorsanız bu önemlidir. `use-intl` daha da hafiftir: kütüphane için yaklaşık 20,0 KB'a karşı 13,0 KB. İkisi de bir `t()` fonksiyonu kullanır ve diğer sayfaları ve locale'leri bir route'un bundle'ı dışında tutmak için elle yönetilen namespace'lere ve dynamic yüklemeye ihtiyaç duyar.

</Question>

<Question title="TanStack Start'ta çeviriler locale'e göre nasıl lazy load edilir?">

Intlayer'da `intlayer.config.ts` içinde `dictionary.importMode` değerini `'dynamic'` yapın. Böylece her dictionary yalnızca geçerli locale için yüklenir. `t()` tarzı bir kütüphanede mesajları her locale ve namespace için ayrı dosyaya bölün, ardından her route için dynamic olarak import edin.

```ts
dictionary: {
  importMode: "dynamic";
}
```

[Bundle optimizasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) bakın.

</Question>

</FAQ>
