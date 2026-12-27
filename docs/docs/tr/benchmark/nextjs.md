---
createdAt: 2026-04-20
updatedAt: 2026-12-26
priority: 8
title: 2027'de Next.js için En İyi i18n Çözümü - Benchmark Raporu
description: next-intl, next-i18next ve Intlayer gibi Next.js uluslararasılaştırma (i18n) kütüphanelerini karşılaştırın. Bundle boyutu, sızıntı ve reaktivite üzerine ayrıntılı performans raporu.
keywords:
  - benchmark
  - i18n
  - intl
  - nextjs
  - performans
  - intlayer
slugs:
  - doc
  - benchmark
  - nextjs
author: aymericzip
applicationTemplate: https://github.com/intlayer-org/benchmark-i18n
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

# Next.js i18n Kütüphaneleri - 2027 Benchmark Raporu

Aynı Next.js uygulamasını (10 sayfa, 10 dil) her i18n kütüphanesiyle kurdum ve tarayıcının ne indirdiğini ölçtüm.

## İçindekiler

<Toc/>

## Etkileşimli Benchmark

<I18nBenchmark framework="nextjs" vertical/>

## Sonuçlar Referansı:

<ClickToOpenIframe
src="https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md"
width="100%"
height="600px"
style="border:none;"
/>

- [Tam kıyaslama verilerini görün](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md) (5 Aralık 2026)
- [Benchmark deposunun tamamını görün](https://github.com/intlayer-org/benchmark-i18n)

## Giriş

Uluslararasılaştırma kütüphanelerinin uygulamanız üzerinde ağır bir etkisi vardır. Ana risk, kullanıcı tek bir sayfayı ziyaret ettiğinde her sayfa ve her dil için içerik yüklenmesidir.

Örnek olarak, en kötü durumlarda, uluslararasılaştırıldıktan sonra sayfanız neredeyse 2 kat daha büyük hale gelebilir.

i18n kütüphanelerinin bir başka etkisi de geliştirme sürecinin yavaşlamasıdır. Bileşenleri farklı dillerde çok dilli içeriğe dönüştürmek zaman alıcı bir iştir.

Sorun zor olduğu için birçok çözüm mevcuttur; bazıları DX'e (geliştirici deneyimi) odaklanırken, diğerleri performans veya ölçeklenebilirliğe odaklanır. Intlayer tüm bu boyutlarda optimizasyon yapmaya çalışır.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## TL;DR

- **En hafif sayfalar**: `next-intlayer` ve `next-translate`, i18n'siz uygulamaya 1 ila 2 KB ekliyor.
- **En trend**: `next-intl`. Ağır (`next-intlayer` boyutunun ~2,6 katı) ve büyük bir uygulamada optimize etmesi karmaşık.
- **Popüler, çok sayıda plugin'i var**: `next-i18next`. Bu kütüphane de ağır (`next-intlayer`'ın ~4,1 katı).
- **Kaçının**: ciddi performans sorunları, vendor lock-in ve build'i bozan bug'lar nedeniyle `gt-next` ve `lingo.dev`.

![13 Next.js i18n kurulumunda sayfa başına indirilen JavaScript, static ve scoped dynamic: i18n'siz 144,3 KB'a karşılık next-intlayer ile 145,2 KB'tan tolgee ile 281,4 KB'a kadar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## Uygulamanızı Test Edin

Ücretsiz [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner) bu sorunları kendi sayfalarınızda kontrol eder.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

## Sorun

Çok dilli bir uygulamanın paketiniz üzerindeki etkisini sınırlamanın iki ana yolu vardır:

- JSON'unuzu (veya içeriğinizi) dosyalar / değişkenler / ad alanları (namespaces) arasında bölmek, böylece paketleyici (bundler), belirli bir sayfa için kullanılmayan içeriği "tree-shake" yaparak temizleyebilir.
- Sayfa içeriğinizi dinamik olarak yalnızca kullanıcının dilinde yüklemek.

Bu yaklaşımların teknik sınırları:

**Dinamik yükleme**

Next.js, `[locale]/page.tsx` ve `generateStaticParams` kullanılsa bile build sırasında `locale` değerini sabit olarak ele almaz. Bu yüzden Webpack ve Turbopack her sayfaya tüm dilleri koyabilir. Bunu sınırlamanın temel yolu dinamik import kullanmaktır (örn. `import(`./locales/${locale}.json`)`).

Next.js o zaman dil başına bir JS dosyası üretir ve tarayıcı onu ek bir HTTP isteğiyle alır.

> `Tolgee` (`/public` içindeki JSON dosyalarına `fetch()`) ve `next-translate` (`getStaticProps`) de bir ek isteğe mal olur.

**İçerik bölme (Content splitting)**

`t('my-object.my-key')` ile kütüphane anahtarı bulmak için genellikle JSON'un tamamına ihtiyaç duyar, dolayısıyla kullanılmayan içerik de gönderilir.

Bunu hafifletmek için bazı kütüphaneler sayfa başına hangi ad alanlarının yükleneceğini belirtmenizi ister - örneğin `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international`.

Buna karşılık `Paraglide`, derlemeden önce JSON'u `const en_my_var = () => 'değerim'` gibi düz sembollere dönüştürmek için ek bir adım ekler. Teorik olarak bu, sayfadaki kullanılmayan içeriğin tree-shake edilmesini sağlar. Göreceğimiz gibi bu yöntemin hala ödün vermesi gereken yanları vardır.

Son olarak `Intlayer`, build zamanı (build-time) optimizasyonu uygulayarak `useIntlayer('key')` ifadesinin doğrudan ilgili içerikle değiştirilmesini sağlar.

## Metodoloji

Bu benchmark için aşağıdaki kütüphaneleri karşılaştırdık:

- `Base App` (i18n kütüphanesi yok)
- [`next-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/next-intlayer/exports.md) (v9.5.10)
- [`@intlayer/next-intl`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-intl.md) (v9.5.10)
- [`@intlayer/next-i18next`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/next-i18next.md) (v9.5.10)
- [`next-i18next`](https://github.com/i18next/next-i18next) (v16.3.0)
- [`next-intl`](https://github.com/amannn/next-intl) (v4.14.2)
- [`@lingui/core`](https://github.com/lingui/js-lingui) (v6.6.0)
- [`next-translate`](https://github.com/aralroca/next-translate) (v3.2.0)
- [`next-international`](https://github.com/QuiiBz/next-international) (v1.3.1)
- [`@inlang/paraglide-js`](https://github.com/opral/paraglide-js) (v2.15.1)
- [`@tolgee/react`](https://github.com/tolgee/tolgee-js) (v7.2.0)
- [`@lingo.dev/compiler`](https://github.com/lingodotdev/lingo.dev) (v0.4.12)
- [`wuchale`](https://github.com/wuchalejs/wuchale) (v0.26.6)
- [`gt-next`](https://github.com/generaltranslation/gt) (v11.1.24)

Bunlar değerlendirdiğim sürümler. Aralık raporu daha yeni sürümleri ölçtü.

Uygulama, App Router ile Next.js `16.5.0` kullanıyor.

**10 sayfa** ve **10 dilden** oluşan çok dilli bir uygulama geliştirdim.

**Dört yükleme stratejisini** karşılaştırdım:

| Strateji            | Ad alanı yok (global)                         | Ad alanı var (scoped)                                              |
| :------------------ | :-------------------------------------------- | :----------------------------------------------------------------- |
| **Statik yükleme**  | **Static**: Başlangıçta her şey bellekte.     | **Scoped static**: Ad alanına bölünmüş; her şey başlangıçta yüklü. |
| **Dinamik yükleme** | **Dynamic**: İstek üzerine dile göre yükleme. | **Scoped dynamic**: Ad alanına ve dile göre ayrıntılı yükleme.     |

![10 dilde 10 sayfa için teorik içerik sızıntısı: içerik scoped ve dinamikse 30 KB, ikisinden yalnızca biri varsa 300 KB, hiçbiri yoksa 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

## Strateji özeti

- **Static**: Basit; ilk yüklemeden sonra ağ gecikmesi yok. Dezavantajı: büyük bundle boyutu.
- **Dynamic**: Başlangıç ağırlığını azaltır (lazy-loading). Çok sayıda dile sahip olduğunuzda idealdir.
- **Scoped static**: Karmaşık ek ağ istekleri olmadan kodu düzenli tutar (mantıksal ayrım).
- **Scoped dynamic**: Kod bölme (code-splitting) ve performans için en iyi yaklaşım. Yalnızca geçerli görünümün ve aktif dilin ihtiyaç duyduğu şeyi yükleyerek bellek kullanımını en aza indirir.

### Neleri ölçtüm:

Her sayfa gerçek bir tarayıcıda açıldı ve boyutlar gzip cinsinden.

- **Uluslararasılaştırma kütüphanesi boyutu**: Paketleme, tree-shaking ve küçültme işlemlerinden sonra i18n kütüphanesinin boyutu; yani boş bir bileşendeki sağlayıcılar (örneğin `NextIntlClientProvider`) + hook'lar (örneğin `useTranslations`) kodunun boyutudur. Çeviri dosyalarının yüklenmesini içermez.
- **Sayfa başına JavaScript**: Benchmark rotasının her biri için tarayıcının o ziyaret için çektiği script miktarı; paketteki sayfaların (ve raporun bunları birleştirdiği dillerdeki) ortalamasıdır.
- **Diğer dillerden sızıntı (Leakage from other locales)**: Aynı sayfanın ancak başka bir dildeki içeriğinin, incelenen sayfada yanlışlıkla yüklenmesidir. Bu içerik gereksizdir ve kaçınılmalıdır (örneğin `/en/about` sayfası paketinde bulunan `/fr/about` sayfası içeriği).
- **Diğer rotalardan sızıntı**: Uygulamadaki **diğer ekranlar** için aynı kavram: sadece bir sayfa açtığınızda diğer sayfaların metinlerinin gelip gelmediği (örneğin `/en/contact` sayfası paketindeki `/en/about` sayfası içeriği). Yüksek puan, zayıf bölme veya aşırı geniş paketlere işaret eder.
- **Ortalama bileşen bundle boyutu**: Ortak UI parçaları, tek bir devasa uygulama numarası içinde saklanmak yerine **tek tek** ölçülür. Uluslararasılaştırmanın günlük bileşenleri sessizce şişirip şişirmediğini gösterir. Örneğin, bileşeniniz yeniden render edilirse tüm bu verileri bellekten yükleyecektir.
- **Dil değiştirme reaktivity'si**: Uygulamanın kendi kontrolünü kullanarak dili değiştiriyorum ve sayfa net bir şekilde değişene kadar geçen süreyi tutuyorum; bir laboratuvar mikro-adımı değil, ziyaretçinin fark edeceği süredir.
- **Dil değişikliğinden sonra render çalışması**: Daha dar kapsamlı bir takip: geçiş başladıktan sonra arayüzün yeni dil için yeniden çizilmesinin ne kadar çaba gerektirdiği. "Hissedilen" zaman ile framework maliyeti farklılaştığında kullanışlıdır.
- **İlk sayfa yükleme süresi**: Navigasyondan tarayıcının sayfayı tamamen yüklendi kabul etmesine kadar geçen süredir.
- **Hidrasyon (Hydration) süresi**: Uygulama bunu sunduğunda, istemcinin sunucu HTML'ini gerçekten tıklanabilir bir şeye dönüştürmek için harcadığı süre. Tablolardaki tire işareti (-), bu uygulamanın benchmark içinde güvenilir bir hidrasyon figürü sağlamadığı anlamına gelir.

## GitHub Yıldızları

GitHub yıldızları, bir projenin popülerliğinin, topluluk güveninin ve uzun vadeli alakasının güçlü bir göstergesidir. Teknik kalitenin doğrudan bir ölçüsü olmasa da, kaç geliştiricinin projeyi yararlı bulduğunu, ilerlemesini takip ettiğini ve benimseme olasılığını yansıtır.

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

## Commit etkinliği

Yıldızlar popülerliği gösterir. Commit sayısı ise bir projeye ne kadar emek verildiğini gösterir. Bu yazı yazıldığında Intlayer yaklaşık 8.700 commit içeriyor; bu, burada karşılaştırılan kütüphanelerin çoğundan fazla ve `next-intl` ya da `next-i18next` kütüphanesinin yaklaşık 5 katı.

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

> Intlayer bir monorepo olduğundan bu sayı her framework paketini, CLI'yi ve dokümantasyonu kapsar. Commit sayısını kalitenin değil, etkinliğin bir göstergesi olarak okuyun.

## npm indirmeleri

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

İndirmeler en eski kütüphanelerin lehine: yıllar önce onları seçen her proje ve her CI çalıştırması onları hâlâ kuruyor.

Yapay zeka asistanları bunu artırıyor: eğitimde en çok onları gördükleri için varsayılan olarak `next-intl` veya `i18next` öneriyorlar. İndirmelere göre değil, benchmark'a göre karşılaştırın.

## Sonuçlar Detaylı

### 1 - Kaçınılması gereken çözümler

`gt-next` veya `lingo.dev` gibi bazı çözümlerden açıkça kaçınılmalıdır. Bu çözümler, satıcı kısıtlamasını (vendor lock-in) kod tabanınızı kirletmekle birleştirir. Uygulamak için saatler harcanmasına rağmen, ne TanStack Start'ta ne de Next.js'te düzgün çalıştıklarını göremedim.

Karşılaşılan sorunlar:

<Tabs>

<Tab label="gt-next" value="gt-next">

**(General Translation)** (`gt-next@11.1.24`):

- 144 KB'lık bir sayfaya yaklaşık 55 KB ekliyor.
- General Translation ile yapılan ilk derlemede `Quota Exceeded, please upgrade your plan` mesajı.
- Çeviriler render edilmiyor: `Error: <T> used on the client-side outside of <GTProvider>`, kütüphanedeki bir bug gibi görünüyor.
- Uygulama `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` hatasıyla bozuluyordu. Maintainer, [bildirimimden](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) sonraki 24 saat içinde düzeltti.
- Next.js sayfalarının statik render edilmesini engelliyor.

</Tab>
<Tab label="lingo.dev" value="lingo.dev">

**(Lingo.dev)** (`@lingo.dev/compiler@0.4.12`):

- Yapay zeka kotasının aşılması build'i engelliyor, yani ödeme yapmadan production'a çıkamazsınız.
- Derleyici içeriğin neredeyse %40'ını atladı. Her `.map`'i düz component bloklarına çevirmek zorunda kaldım.
- CLI hatalı çalışıyor ve config dosyasını sebepsiz yere sıfırlıyordu.
- İçerik eklemek, build sırasında üretilen JSON dosyalarını siliyordu: bir avuç yeni anahtar, mevcut 300'den fazla anahtarı yok edebiliyordu.

</Tab>
</Tabs>

### 2 - Deneysel çözümler

<Tabs>

<Tab label="wuchale" value="wuchale">

**(Wuchale)** (`wuchale@0.26.6`):

Fikir ilginç ama henüz kullanılabilir değil. Reaktivite sorunları yaşadım ve provider'ı yeniden render etmeye zorlamam gerekti. Dokümantasyon oldukça belirsiz, bu da başlangıcı zorlaştırıyor. Raporda bu kütüphane için Next.js verisi yok.

</Tab>
<Tab label="paraglide" value="paraglide">

**(Paraglide)** (`@inlang/paraglide-js@2.15.1`):

Yaklaşım yenilikçi ve iyi düşünülmüş, ama reklamı yapılan tree-shaking benim Next.js ve TanStack Start kurulumlarımda çalışmadı. İş akışı da diğer seçeneklerden daha karmaşık ve araç Next.js'ten çok Vite'a odaklanmış görünüyor.

Her push'tan önce JS dosyalarını yeniden üretmek zorunda kalmaktan hoşlanmıyorum: sürekli bir merge conflict riski.

Tüm diller bundle'da kalıyor ve lazy loading imkanı yok, bu yüzden sayfalar eklediğiniz her dille büyüyor.

Geçerli locale için bir store (React context gibi) yok. Her node onu cookie'den veya localStorage'dan okuyor, bu gereksiz iş component reaktivitesine zarar veriyor.

> Kütüphane boyutu sıfıra yakın, çünkü kod yalnızca kullandığınız mantıkla codebase'inizde üretiliyor. Intlayer, build sırasında enjekte edilen ortam değişkenleriyle benzer bir sonuca ulaşıyor. Sonuçta ikisi de `next-intl` ve `next-i18next`'ten 2,6 ila 9 kat daha hafif.

</Tab>
</Tabs>

### 3 - Kabul edilebilir çözümler

<Tabs>

<Tab label="tolgee" value="tolgee">

**(Tolgee)** (`@tolgee/react@7.2.0`):

Yukarıdaki sorunların çoğunu çözüyor, ama benimsemesi bana benzer araçlardan daha zor geldi. Type safety yok: eksik anahtarları yakalamak için fonksiyonlarına wrapper yazmak zorunda kaldım. Kütüphane nispeten ağır (14,3 KB, `next-intlayer`'ın ~2,8 katı).

</Tab>
<Tab label="next-intl" value="next-intl">

**(Next Intl)** (`next-intl@4.14.2`):

En trend seçenek ve yapay zeka ajanlarının en çok önerdiği kütüphane, bence haksız yere. Başlaması kolay, ama sızıntıyı sınırlamak karmaşık: dinamik yükleme, namespace'ler ve TypeScript tiplerini birleştirmek geliştirmeyi çok yavaşlatıyor. `NextIntlClientProvider` ve `useTranslations` 13,2 KB ağırlığında (`next-intlayer`'ın ~2,6 katı). Eskiden statik render'ı engelliyordu. `setRequestLocale()` helper'ı `en.json` gibi merkezi dosyalar için bunu çözmüş görünüyor, ama içerik `en/shared.json` gibi namespace'lere bölündüğünde statik render hâlâ bozuluyor.

</Tab>
<Tab label="next-i18next" value="next-i18next">

**(Next I18next)** (`next-i18next@16.3.0`):

İlklerden biri olduğu için muhtemelen en popüler seçenek, çok sayıda topluluk plugin'i var. `next-intl` ile aynı temel dezavantajlara sahip ve `I18nProvider` ile `useTranslation` birlikte 21,3 KB (`next-intlayer`'ın ~4,1 katı).

Mesaj formatları da farklıdır: `next-intl` ICU MessageFormat kullanırken, `i18next` kendi formatını kullanır.

</Tab>
<Tab label="next-international" value="next-international">

**(Next International)** (`next-international@1.3.1`):

`next-intl` veya `next-i18next`'ten pek farklı değil. Tek bir namespace'in çevirileri için sunduğu `scopedT()` fonksiyonunun bundle boyutuna neredeyse hiç etkisi yok.

</Tab>
<Tab label="lingui" value="lingui">

**(Lingui)** (`@lingui/core@6.6.0`):

Sık sık övülüyor. `lingui extract` / `lingui compile` iş akışını alternatiflerden daha karmaşık buldum, net bir artısı da yok. Tutarsız söz dizimleri (`t()`, `t''`, `i18n.t()`, `<Trans>`) yapay zekaların da kafasını karıştırıyor.

</Tab>
</Tabs>

### 4 - Öneriler

<Tabs>

<Tab label="next-translate" value="next-translate">

**(Next Translate)** (`next-translate@3.2.0`):

`t()` tarzı bir API seviyorsanız başlıca önerim ve en hafif kütüphanelerden biri (3,2 KB). `next-translate-plugin`, namespace'leri `getStaticProps` üzerinden yüklüyor. Bunları config'de sayfa başına tanımlamak, `next-intl` veya `next-i18next`'e göre bakımı daha kolay bir yöntem. `3.1.2` sürümünde statik render çalışmıyordu: Next.js dinamik render'a geri dönüyordu.

</Tab>
<Tab label="next-intlayer" value="next-intlayer">

**(Intlayer)** (`next-intlayer@9.5.10`):

Kendi çözümüm olduğu için onu değerlendirmeyeceğim.

</Tab>
</Tabs>

### Kişisel Not

Bu not kişiseldir ve benchmark sonuçlarını etkilemez. i18n dünyasında, çevrilmiş içerik için genellikle `const t = useTranslation('xx')` + `<>{t('xx.xx')}</>` gibi bir desen etrafında fikir birliği görülür. Çoğu i18n kütüphanesi `const t = useTranslation('xx')` ve `<>{t('xx.xx')}</>` üzerinde birleşiyor.

React'te bir fonksiyonu `ReactNode` olarak enjekte etmek bence bir anti-pattern. Zar zor fark edilse de önlenebilir bir karmaşıklık ve biraz JavaScript yürütmesi ekliyor.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Next.js App Router için en iyi i18n kütüphanesi hangisi?">

Neyi optimize ettiğinize bağlı. Aralık 2026 raporunda `next-intlayer` ve `next-translate` en hafif sayfaları üretiyor; i18n'siz aynı uygulamaya 1-2 KB ekliyorlar. `t()` tarzı bir API istiyorsanız `next-translate` iyi bir seçim. `next-intl` ve `next-i18next` popüler, ancak kütüphaneleri `next-intlayer`'dan yaklaşık 2,6 ve 4,1 kat daha ağır. Intlayer'ın yazarı olduğumu belirteyim.

</Question>

<Question title="next-intl ile next-i18next arasındaki fark nedir?">

İkisi de bir `t()` fonksiyonu sunar ve kullanılmayan içeriği sınırlamak için sayfa başına bildirdiğiniz namespace'lere dayanır. Temel farklar mesaj formatı ve ağırlıktır: `next-intl` ICU MessageFormat kullanır, `next-i18next` ise i18next formatını. Bu benchmark'ta provider ve hook'ları `next-intl` için 13,2 KB, `next-i18next` için 21,3 KB ağırlığındadır.

</Question>

<Question title="Next.js sayfam neden her dilin çevirilerini yüklüyor?">

Next.js, `[locale]/page.tsx` ve `generateStaticParams` ile bile `locale`'i build-time sabiti olarak ele almaz, bu yüzden Webpack veya Turbopack her dili her sayfaya bundle edebilir. Mesajları geçerli locale'in dynamic import'u ile yükleyin; bunun bedeli fazladan bir istektir. Intlayer'da `dictionary.importMode` değerini `'dynamic'` yapın ve `@intlayer/swc` paketini kurun. [Bundle optimizasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) bakın.

</Question>

</FAQ>
