---
createdAt: 2026-04-20
updatedAt: 2026-12-23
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

## TL;DR

- **En hafif sayfalar**: `next-intlayer` ve `next-translate`, i18n'siz uygulamaya 1 ila 2 KB ekliyor.
- **En trend**: `next-intl`. Ağır (`next-intlayer` boyutunun ~2,6 katı) ve büyük bir uygulamada optimize etmesi karmaşık.
- **Popüler, çok sayıda plugin'i var**: `next-i18next`. Bu kütüphane de ağır (`next-intlayer`'ın ~4,1 katı).
- **Kaçının**: ciddi performans sorunları, vendor lock-in ve build'i bozan bug'lar nedeniyle `gt-next` ve `lingo.dev`.

![13 Next.js i18n kurulumunda sayfa başına indirilen JavaScript, static ve scoped dynamic: i18n'siz 144,3 KB'a karşılık next-intlayer ile 145,2 KB'tan tolgee ile 281,4 KB'a kadar](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_nextjs.svg?raw=true)

## İçindekiler

<Toc/>

## İnteraktif benchmark

<I18nBenchmark framework="nextjs" vertical/>

Rakamlar 5 Aralık 2026 tarihli rapordan: [tüm veriler](https://intlayer.org/markdown?url=https%3A%2F%2Fraw.githubusercontent.com%2Fintlayer-org%2Fbenchmark-i18n%2Fmain%2Freport%2Fscripts%2Fsummarize-nextjs.md), [kaynak kodu](https://github.com/intlayer-org/benchmark-i18n).

## i18n sayfaları neden ağırlaştırır

Bir sayfanın yalnızca kendi metnine, ziyaretçinin dilinde ihtiyacı vardır. Ama iki tür metin daha çoğu zaman bundle'ına sızar:

- **Diğer diller**: `/en/about` sayfasını açtığınızda `/fr/about` içeriği.
- **Diğer sayfalar**: `/en/about` sayfasını açtığınızda `/en/contact` içeriği.

En kötü durumda sayfa neredeyse 2 kat büyür. Ne kadar sızacağı yükleme stratejisine bağlıdır:

| Strateji           | İndirilen içerik           | Ödünleşim                                   |
| :----------------- | :------------------------- | :------------------------------------------ |
| **Static**         | Her sayfa, her dil         | Basit, ek istek yok, en büyük bundle        |
| **Dynamic**        | Her sayfa, geçerli dil     | Bir ek istek, çok sayıda dil için uygun     |
| **Scoped static**  | Geçerli sayfa, her dil     | İçerik namespace'lere bölünür, ek istek yok |
| **Scoped dynamic** | Geçerli sayfa, geçerli dil | En küçük indirme, bir ek istek              |

![10 dilde 10 sayfa için teorik içerik sızıntısı: içerik scoped ve dinamikse 30 KB, ikisinden yalnızca biri varsa 300 KB, hiçbiri yoksa 3000 KB](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.svg?raw=true)

### Dile göre bölme

Next.js, `[locale]/page.tsx` ve `generateStaticParams` kullanılsa bile build sırasında `locale` değerini sabit olarak ele almaz. Bu yüzden Webpack ve Turbopack her sayfaya tüm dilleri koyabilir. Dinamik import bunu önler:

```ts
const messages = await import(`./locales/${locale}.json`);
```

Next.js o zaman dil başına bir JS dosyası üretir ve tarayıcı onu ek bir HTTP isteğiyle alır. `Tolgee` (`/public` içindeki JSON dosyalarına `fetch()`) ve `next-translate` (`getStaticProps`) de bir ek isteğe mal olur.

### Sayfaya göre bölme

`t('my-object.my-key')` ile kütüphane anahtarı bulmak için genellikle JSON'un tamamına ihtiyaç duyar, dolayısıyla kullanılmayan içerik de gönderilir. Kütüphaneler bunu üç şekilde çözer:

| Yaklaşım                                                                              | Kütüphaneler                                                                  |
| :------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------- |
| Her sayfanın yüklediği namespace'leri siz tanımlarsınız                               | `next-i18next`, `next-intl`, `lingui`, `next-translate`, `next-international` |
| Her anahtar build'den önce bir fonksiyona dönüşür, bundler kullanılmayanları atabilir | `Paraglide`                                                                   |
| Build, `useIntlayer('my-key')` çağrısını içeriğiyle değiştirir                        | `Intlayer`                                                                    |

## Kütüphane değerlendirmeleri

Bunlar, her kütüphaneyi başlıkta belirtilen sürümde entegre ettikten sonraki görüşlerimdir. Boyutlar en son rapordan alınmıştır.

### Kaçınılması gereken çözümler

İkisi de vendor lock-in ile codebase'inizi kirletmeyi birleştiriyor. Saatlerce uğraşmama rağmen ne Next.js'te ne de TanStack Start'ta çalıştırabildim.

#### gt-next (11.1.24)

- 144 KB'lık bir sayfaya yaklaşık 55 KB ekliyor.
- Daha ilk build'de `Quota Exceeded, please upgrade your plan`.
- Çeviriler render edilmiyor: `Error: <T> used on the client-side outside of <GTProvider>`, kütüphanedeki bir bug gibi görünüyor.
- Uygulama `does not provide an export named 'printAST' - @formatjs/icu-messageformat-parser` hatasıyla bozuluyordu. Maintainer, [bildirimimden](https://github.com/generaltranslation/gt/issues/1210#event-24510646961) sonraki 24 saat içinde düzeltti.
- Next.js sayfalarının statik render edilmesini engelliyor.

#### @lingo.dev/compiler (0.4.12)

- Yapay zeka kotasının aşılması build'i engelliyor, yani ödeme yapmadan production'a çıkamazsınız.
- Derleyici içeriğin neredeyse %40'ını atladı. Her `.map`'i düz component bloklarına çevirmek zorunda kaldım.
- CLI hatalı çalışıyor ve config dosyasını sebepsiz yere sıfırlıyordu.
- İçerik eklemek, build sırasında üretilen JSON dosyalarını siliyordu: bir avuç yeni anahtar, mevcut 300'den fazla anahtarı yok edebiliyordu.

### Deneysel çözümler

#### wuchale (0.26.6)

Fikir ilginç ama henüz kullanılabilir değil. Reaktivite sorunları yaşadım ve provider'ı yeniden render etmeye zorlamam gerekti. Dokümantasyon oldukça belirsiz, bu da başlangıcı zorlaştırıyor.

#### @inlang/paraglide-js (2.15.1)

Yaklaşım yenilikçi ve iyi düşünülmüş, ama reklamı yapılan tree-shaking benim Next.js ve TanStack Start kurulumlarımda çalışmadı. İş akışı da diğer seçeneklerden daha karmaşık ve araç Next.js'ten çok Vite'a odaklanmış görünüyor.

- Tüm diller bundle'da kalıyor ve lazy loading imkanı yok, bu yüzden sayfalar eklediğiniz her dille büyüyor.
- Geçerli locale için bir store (React context gibi) yok. Her node onu cookie'den veya localStorage'dan okuyor, bu gereksiz iş component reaktivitesine zarar veriyor.
- Her push'tan önce JS dosyalarını yeniden üretmek zorunda kalmaktan hoşlanmıyorum: sürekli bir merge conflict riski.

Kütüphane boyutu sıfıra yakın, çünkü kod yalnızca kullandığınız mantıkla codebase'inizde üretiliyor. Intlayer, build sırasında enjekte edilen ortam değişkenleriyle benzer bir sonuca ulaşıyor. Sonuçta ikisi de `next-intl` ve `next-i18next`'ten 2,6 ila 9 kat daha hafif. Bkz. [Intlayer, Paraglide'dan daha mı hafif?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/is_intlayer_lighter_than_paraglide.md)

### Kabul edilebilir çözümler

#### @tolgee/react (7.2.0)

Yukarıdaki sorunların çoğunu çözüyor, ama benimsemesi bana benzer araçlardan daha zor geldi. Type safety yok: eksik anahtarları yakalamak için fonksiyonlarına wrapper yazmak zorunda kaldım. Kütüphane nispeten ağır (14,3 KB, `next-intlayer`'ın ~2,8 katı).

#### next-intl (4.14.2)

En trend seçenek ve yapay zeka ajanlarının en çok önerdiği kütüphane, bence haksız yere. Başlaması kolay, ama sızıntıyı sınırlamak karmaşık: dinamik yükleme, namespace'ler ve TypeScript tiplerini birleştirmek geliştirmeyi çok yavaşlatıyor. `NextIntlClientProvider` ve `useTranslations` 13,2 KB ağırlığında (`next-intlayer`'ın ~2,6 katı).

Eskiden statik render'ı engelliyordu. `setRequestLocale()` helper'ı `en.json` gibi merkezi dosyalar için bunu çözmüş görünüyor, ama içerik `en/shared.json` gibi namespace'lere bölündüğünde statik render hâlâ bozuluyor.

#### next-i18next (16.3.0)

İlklerden biri olduğu için muhtemelen en popüler seçenek, çok sayıda topluluk plugin'i var. `next-intl` ile aynı temel dezavantajlara sahip ve `I18nProvider` ile `useTranslation` birlikte 21,3 KB (`next-intlayer`'ın ~4,1 katı). Kendi mesaj formatını kullanıyor, `next-intl` ise ICU MessageFormat kullanıyor.

#### next-international (1.3.1)

`next-intl` veya `next-i18next`'ten pek farklı değil. Tek bir namespace'in çevirileri için sunduğu `scopedT()` fonksiyonunun bundle boyutuna neredeyse hiç etkisi yok.

#### @lingui/core (6.6.0)

Sık sık övülüyor. `lingui extract` / `lingui compile` iş akışını alternatiflerden daha karmaşık buldum, net bir artısı da yok. Tutarsız söz dizimleri (`t()`, `t''`, `i18n.t()`, `<Trans>`) yapay zekaların da kafasını karıştırıyor.

### Öneriler

#### next-translate (3.2.0)

`t()` tarzı bir API seviyorsanız başlıca önerim ve en hafif kütüphanelerden biri (3,2 KB). `next-translate-plugin`, namespace'leri `getStaticProps` üzerinden yüklüyor. Bunları config'de sayfa başına tanımlamak, `next-intl` veya `next-i18next`'e göre bakımı daha kolay bir yöntem.

`3.1.2` sürümünde statik render çalışmıyordu: Next.js dinamik render'a geri dönüyordu.

#### next-intlayer (9.5.10)

Kendi çözümüm olduğu için onu değerlendirmeyeceğim.

### t() hakkında kişisel not

Çoğu i18n kütüphanesi `const t = useTranslation('xx')` ve `<>{t('xx.xx')}</>` üzerinde birleşiyor. React'te bir fonksiyonu `ReactNode` olarak enjekte etmek bence bir anti-pattern. Zar zor fark edilse de önlenebilir bir karmaşıklık ve biraz JavaScript yürütmesi ekliyor.

## Popülerlik ve aktivite

### GitHub yıldızları

<GithubStars repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

### Commit'ler

<GithubCommits repositories="i18next/next-i18next,amannn/next-intl,lingui/js-lingui,aralroca/next-translate,QuiiBz/next-international,opral/paraglide-js,tolgee/tolgee-js,generaltranslation/gt,lingodotdev/lingo.dev,wuchalejs/wuchale,aymericzip/intlayer" />

Intlayer bir monorepo: sayısına tüm framework paketleri, CLI ve dokümantasyon dahil.

### npm indirmeleri

<NpmDownloads packages="next-i18next,next-intl,@lingui/react,next-translate,next-international,@inlang/paraglide-js,@tolgee/react,gt-next,lingo.dev,wuchale,next-intlayer" period="last-6-months" />

İndirmeler en eski kütüphanelerin lehine: yıllar önce onları seçen her proje ve her CI çalıştırması onları hâlâ kuruyor. Yapay zeka asistanları bunu artırıyor: eğitimde en çok onları gördükleri için varsayılan olarak `next-intl` veya `i18next` öneriyorlar. İndirmelere göre değil, benchmark'a göre karşılaştırın.

## Metodoloji

Uygulama, App Router ile Next.js `16.5.0` kullanıyor. Her sayfa gerçek bir tarayıcıda açıldı ve boyutlar gzip cinsinden. Kütüphane boyutu, herhangi bir çeviriden önce, boş bir component içindeki provider ve hook'ların maliyetidir.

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

`wuchale` yukarıda değerlendirildi, ancak raporda Next.js rakamları yok. Hydration süresi eksikse kütüphane güvenilir bir değer vermemiştir.

## Uygulamanızı test edin

Ücretsiz [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner) bu sorunları kendi sayfalarınızda kontrol eder.

<ClickToOpenIframe src="https://intlayer.org/i18n-seo-scanner" width="100%" height="600px" style="border:none;"/>

Diğer benchmark'lar: [TanStack Start](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md), [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/vue.md), [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/solid.md), [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/svelte.md). Bu kütüphanelerin nereden geldiğini görmek için [JavaScript i18n tarihini](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md) okuyun.
