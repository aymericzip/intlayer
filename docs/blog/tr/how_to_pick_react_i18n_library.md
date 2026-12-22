---
createdAt: 2026-09-16
updatedAt: 2026-12-20
priority: 8
title: "2027'de React İçin En İyi i18n Kütüphanesi: Nasıl Seçilir"
description: "react-i18next, react-intl, use-intl, Lingui, Paraglide, Tolgee ve Intlayer; bundle boyutu, içerik sızıntısı, tip güvenliği ve RSC açısından benchmark verileriyle karşılaştırıldı."
keywords:
  - react için en iyi i18n kütüphanesi
  - react i18n
  - react uluslararasılaştırma
  - react-i18next
  - react-intl
  - Lingui
  - use-intl
  - Paraglide
  - Intlayer
  - react i18n kütüphaneleri karşılaştırması
slugs:
  - blog
  - how-to-pick-react-i18n-library
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=2081s
---

# React için en iyi i18n kütüphanesi: 2027'de nasıl seçilir

React yerleşik bir i18n primitive'i sunmaz. İlk gün seçtiğiniz kütüphane, çevirilerin nasıl saklanacağını, bundle'a nasıl ulaşacağını ve önümüzdeki birkaç yıl boyunca iş yükünün ne kadarının size kalacağını belirler. Çoğu ekip popülariteye göre seçim yapar, ardından 2.000 anahtara ulaştığında trade-off'ları keşfeder.

Bu rehber saf React'e (Vite, React Router, TanStack Start) odaklanır. Next.js'in kendi kısıtları vardır ve bunlar [Next.js karşılaştırmasında](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) ele alınır. Rakamlar, 5 Aralık 2026'da çalıştırılan [TanStack Start benchmark'ından](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) gelir: her kütüphaneyle kurulmuş, 10 sayfalı ve 10 locale'li aynı uygulama.

- [Next.js karşılaştırması](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)

## Kısa cevap

Doğru kütüphane projenize bağlıdır. Bu varsayılan seçimler çoğu durumu kapsar.

- **Zaten `react-i18next` kullanıyorsunuz ve çalışıyor**: onda kalın. En geniş ekosisteme ve internette en çok cevaba sahip. Namespace'leri, lazy loading'i ve key tiplerini kendiniz planlayın, çünkü hiçbiri varsayılan olarak açık değil.
- **Çevirileriniz bir TMS'ten veya ajanstan ICU olarak geliyor**: `react-intl` veya `use-intl`. İkisi de ICU'yu doğal olarak okur.
- **Sayfa başına en az JavaScript'i istiyor ve bir `extract` / `compile` adımını kabul ediyorsunuz**: Lingui. i18n'siz uygulamaya göre sayfa başına 4,5 KB ekledi, grubun en düşük değeri.
- **Namespace'leri elle bölmeden tipli key'ler ve hiç fazla içerik istemiyorsunuz**: Intlayer. `importMode: "dynamic"` ile, hiçbir namespace çalışması yapmadan diğer sayfaların içeriğinde %0 ve diğer locale'lerin içeriğinde %0'a ulaşan tek kütüphaneydi.

## İçindekiler

<TOC/>

## Kütüphaneleri karşılaştırmadan önce yanıtlanması gereken altı soru

Hangi satırların sizin için önemli olduğunu bilmeden bir özellik tablosu işe yaramaz. Öncelikle bunları gözden geçirin.

1. **Uygulama nasıl render ediliyor?** Yalnızca SPA, hydration ile SSR veya React Server Components. Context tabanlı hook'lar bir SPA'da her yerde çalışır. RSC ile bir hook, metin render eden her bileşende `"use client"` kullanımını zorunlu kılar, bu nedenle sunucu tarafı bir API'ye de ihtiyacınız olacaktır.
2. **Çevirileri kim yazıyor?** Geliştiriciler, bir TMS kullanan şirket içi bir ekip, ICU dosyaları teslim eden bir ajans veya bir AI pipeline'ı. Bu durum, herhangi bir API detayından çok katalog formatını belirler.
3. **Kaç locale ve sayfa var?** İki locale ve beş sayfa her şeyi tek seferde sunabilir. On locale ve elli route bunu kaldıramaz ve yükleme stratejisi ana maliyet haline gelir.
4. **Anahtarlarda type kontrolüne ihtiyacınız var mı?** `t("checkout.totl")` ifadesindeki bir yazım hatası, typeları kendiniz bağlamadığınız sürece her anahtar tabanlı kütüphanede derlenir. Bunun kabul edilebilir olup olmadığına karar verin.
5. **Dize ne içeriyor?** Düz metin, çoğullar veya ortasında bir `<Link>` bulunan cümleler. Zengin içerik, çoğu API'nin hantallaştığı yerdir.
6. **Proje ne kadar süre yaşayacak?** Üç aylık bir prototip ile beş yıllık bir ürün aynı miktarda build aracına ihtiyaç duymaz.

Yanıtları bir yere not edin. Aşağıdaki her şey bunlara atıfta bulunacaktır.

## Tek bir resimde genel görünüm

JavaScript i18n dünyasının on beş yılı dört mimari dalgaya sığar ve karşılaştıracağınız React kütüphaneleri bu farklı dalgalardan gelir.

![JavaScript i18n kütüphanelerinin tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/history_i18n.webp?raw=true)

<AccordionGroup>
<Accordion header="Runtime sözlükleri (2011 - 2017): i18next, react-intl">

Belleğe yüklenen JSON katalogları, çalışma zamanında aranan `t("a.b")`, tarayıcıda ayrıştırılan ICU veya özel bir sözdizimi. En büyük ekosistemler, en ağır runtime'lar, typelar ise isteğe bağlı (opt-in).

</Accordion>
<Accordion header="Compile-time makroları (2018 - 2021): Lingui, typesafe-i18n">

Build sırasında ayıklanan mesajlar, kompakt kataloglara derleme, type güvenli argümanlar. Daha küçük bundle'lar karşılığında ekstra bir derleme adımı (`extract`, `compile`).

</Accordion>
<Accordion header="Server-first (2022 - 2024): use-intl / next-intl">

SSR ve Server Components etrafında tasarlanmıştır. Sunucuda render edin, client'a yalnızca ihtiyaç duyduğu kısmı hydrate edin. Hâlâ anahtar tabanlı ve merkezi.

</Accordion>
<Accordion header="Derleyici ve birlikte konumlandırılmış (colocated) içerik (2024 - 2026): Paraglide, Intlayer, wuchale">

İçerik, tree-shakable fonksiyonlara veya bileşen başına sözlüklere derlenir. Typelar otomatik oluşturulur, eksik çeviriler derlemeyi durdurur ve AI çevirisi CLI üzerinden çalışır.

</Accordion>
</AccordionGroup>

[JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md), her dalganın bir öncekinin sorunlarına nasıl yanıt verdiğini ayrıntılı olarak açıklamaktadır.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

## En önemli karar: içerik nerede yaşar ve ne zaman yüklenir

Her React i18n kütüphanesi aynı yapıya sahiptir: bir store, bir provider, bir hook. Provider ne alırsa alsın, client bundle'ında veya hydration payload'ında son bulur. Dolayısıyla iki yapısal seçenek şunlardır:

- **Merkezi veya kapsamlı (scoped) içerik.** Uygulama için tek bir `en.json` ya da bileşen başına (veya namespace başına) bir bildirim.
- **Statik veya dinamik import.** Başlangıçta paketlenen her şey veya isteğe bağlı olarak yüklenen aktif locale ve route.

Aşağıdaki grafik, sayfa başına yaklaşık 30 KB metin içeren, 1 ila 10 sayfadan oluşan ve 1 ila 10 dile çevrilmiş teorik bir uygulamanın payload boyutunu tahmin etmektedir.

![Mimariye göre teorik içerik sızıntısı](https://github.com/aymericzip/intlayer/blob/main/docs/assets/theorical_content_leakage.webp?raw=true)

Statik import'lara sahip merkezi içerik her iki eksende de büyür: 10 sayfa çarpı 10 locale, her sayfada 300 KB metin demektir. Dinamik import'lar locale eksenini ortadan kaldırır. Scoping sayfa eksenini ortadan kaldırır. Yalnızca bu ikisinin kombinasyonu grafiği sabit tutar.

Bu bir kütüphane özelliği değil, bir disiplin özelliğidir. `react-i18next` namespace'ler ve lazy backend'ler ile sınırlandırılabilir. `use-intl` route başına bölünebilir. Ancak hiçbir şey bunu zorlamaz ve `t("common:cta")` çağıran paylaşılan bir `<Button>`, `common` namespace'ini sessizce her route'un bağımlılığı haline getirir. [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md) bunu "diğer route'lardan sızıntı" ve "diğer locale'lerden sızıntı" olarak ölçer ve kütüphaneler arasındaki farkın çoğu buradan kaynaklanır.

- [Benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)

3. soruya yanıtınız "çok sayıda locale, çok sayıda sayfa" olduysa, bu bölüme herhangi bir API tercihinden daha fazla önem verin. [Bileşen bazlı vs merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md) yazısı, aynı tercihin bakım tarafını daha derinlemesine inceler.

## Adaylar

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=2081&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

![React i18n kütüphane ekosistemi](https://github.com/aymericzip/intlayer/blob/main/docs/assets/cloud_i18n_logo.webp?raw=true)

| Kütüphane               | İçerik modeli                              | Key tipleri                        | Mesaj formatı                 | Kütüphane boyutu (gzip) |
| :---------------------- | :----------------------------------------- | :--------------------------------- | :---------------------------- | :---------------------- |
| `react-i18next`         | Merkezi JSON, namespace'ler                | İsteğe bağlı (`CustomTypeOptions`) | i18next (son ekli çoğullar)   | 20,0 KB                 |
| `react-intl` (FormatJS) | Merkezi JSON, ICU                          | İsteğe bağlı (çıkarma + union)     | ICU                           | 15,8 KB                 |
| `@tolgee/react`         | Merkezi, in-context düzenleme              | Hayır                              | ICU                           | 13,8 KB                 |
| `use-intl`              | Merkezi JSON, ICU                          | İsteğe bağlı (declaration merging) | ICU                           | 13,0 KB                 |
| `react-intlayer`        | Bileşen başına `.content.ts`               | Üretilir, varsayılan olarak açık   | Intlayer (+ adaptörlerle ICU) | 4,8 KB                  |
| Lingui                  | Koddaki kaynak metin, derlenmiş kataloglar | Derleyiciden                       | Macro'larla ICU               | 3,7 KB                  |
| Paraglide               | Üretilmiş mesaj fonksiyonları              | Üretilir                           | Kendi formatı                 | 1,7 KB                  |

Kütüphane boyutu, boş bir bileşendeki provider ile hook'un bundling ve minification sonrası boyutudur. Tek başına pek bir şey söylemez: Paraglide'ın runtime'ı küçüktür çünkü kod repo'nuza üretilir. Kullanıcıların indirdiği şey kütüphane artı sayfanın içeriğidir ve sonraki tablo bunu ölçer.

### Bir sayfa gerçekte ne gönderir

Aynı uygulama, sayfa başına ölçüldü. i18n'siz uygulama 117,3 KB JavaScript (gzip) ağırlığında. "Ek JS", her kütüphanenin dört yükleme stratejisi içinde ulaştığı en iyi sonuçtur. İki sızıntı sütunu, çoğu uygulamanın başladığı şekilde, namespace'siz dinamik yüklemeyi kullanır.

| Kütüphane       | Sayfa başına ek JS (en iyi strateji) | Diğer sayfaların içeriği (namespace'siz) | Diğer locale'lerin içeriği (namespace'siz) |
| :-------------- | :----------------------------------- | :--------------------------------------- | :----------------------------------------- |
| Lingui          | +4,5 KB                              | %0                                       | %9,3                                       |
| Intlayer        | +10,5 KB                             | %0                                       | %0                                         |
| `use-intl`      | +13,2 KB                             | %89,8                                    | %0                                         |
| Paraglide       | +13,6 KB                             | %0                                       | %49,7 (dinamik mod yok)                    |
| `react-intl`    | +15,6 KB                             | %89,7                                    | %0                                         |
| `@tolgee/react` | +17,8 KB                             | %90,0                                    | %0                                         |
| `react-i18next` | +19,7 KB                             | %89,7                                    | %23,0                                      |

Sürümler: `react-i18next` 18.0.3, `react-intl` 12.2.3, `use-intl` 4.15.1, `@tolgee/react` 7.4.0, Lingui 6.12.0, Paraglide 3.5.0, `react-intlayer` 9.10.0. [Ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main) her sayfayı ve her locale'i içerir.

- [ham sonuçlar](https://github.com/intlayer-org/benchmark-i18n/tree/main)

`react-i18next`, `react-intl`, `use-intl` ve Tolgee'nin hepsi %0 sızıntıya ulaşır, ama ancak mesajları route başına namespace'lere bölüp lazy olarak yükledikten sonra. Lingui en az kodu gönderir. Intlayer iki eksende de %0'a ulaşır çünkü içerik zaten bileşen başına tanımlanmıştır. Paraglide'ın locale başına yüklemesi yoktur, bu yüzden 2 locale ile bir sayfadaki çevrilmiş metnin yarısı hiç gösterilmez.

Tabloların göstermediği iki şey var. Paraglide repo'nuza kod üretir; bu, her commit'ten önce bir yeniden üretim adımı ve üretilmiş dosyalarda merge çakışmaları demektir. Intlayer ise bir bundler eklentisi gerektirir (`vite-intlayer` veya eşdeğeri), bu yüzden build adımı olmayan bir kurulumda çalışamaz.

## Commit etkinliği

Commit'ler her projeye ne kadar emek harcandığını gösterir. Bir monorepo yayımladığı her paketi sayar, bu yüzden bu sayıyı kalite değil, aktivite sinyali olarak okuyun.

<GithubCommits repositories="i18next/react-i18next,formatjs/formatjs,amannn/next-intl,tolgee/tolgee-js,lingui/js-lingui,opral/paraglide-js,aymericzip/intlayer" />

## npm indirmeleri

<NpmDownloads packages="react-i18next,react-intl,use-intl,@tolgee/react,@lingui/react,@inlang/paraglide-js,react-intlayer" period="last-6-months" />

İndirme sayıları en iyi çözümleri değil, en eski çözümleri ödüllendirir. Yıllar önce yayımlanmış bir kütüphane, onu o zaman seçen her proje, her CI çalışması ve ona bağımlı her paket tarafından hâlâ kurulur. Bu sayı yeni bir tercihten çok ataleti ölçer.

Yapay zekâ asistanları bu etkiyi büyütür. `next-intl`, `i18next` ve `vue-i18n` eğitildikleri kodun her yerinde bulunduğu için, alternatifleri karşılaştırmadan bunları varsayılan olarak önerirler. Her öneri indirme sayısını artırır, bu da bir sonraki öneriyi besler. İndirme sayısına değil, benchmark sonuçlarına göre karşılaştırın.

## Yanıtlarınızı bir kütüphaneyle eşleştirin

<AccordionGroup>
<Accordion header="Prototip, küçük ekip, az sayıda locale">

Çalışan en basit seçeneği seçin ve aşırı yatırım yapmayın. Locale başına tek bir JSON ile `react-i18next` gayet uygundur ve Stack Overflow'daki on yıllık yanıtlar size zaman kazandıracaktır. İhtiyacınız olana kadar namespace'leri atlayın. Prototip bir ürüne dönüşürse, kapsamlı (scoped) içeriğe geçiş için bütçe ayırın; [react-i18next uyumluluk adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md) bu geçişi aşamalı hale getirir.

- [react-i18next uyumluluk adaptörü](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md)

</Accordion>
<Accordion header="Çeviriler bir ajans veya ICU formatını destekleyen bir TMS'den geliyor">

Katalog formatınız sizin yerinize belirlenmiştir. `react-intl` doğal olarak ICU kullanır ve FormatJS çıkarma araçları bu pipeline için yapılmıştır. `use-intl` de ICU okur. `react-i18next` ICU eklentisine ihtiyaç duyar, aksi hâlde kendi çoğul key'lerini kullanır. Intlayer, kataloglarınızı olduğu gibi bırakan `react-intl` ve `next-intl` adaptörleri üzerinden ICU okur. Kendi `.content.ts` formatı kendi çoğul sözdizimini kullanır, bu yüzden bir ICU pipeline'ı bir adaptörden geçmelidir.

</Accordion>
<Accordion header="Büyük uygulama, çok sayıda route, bundle bütçesi kritik">

Kapsamlı içeriği ve dinamik yüklemeyi gelenek olarak değil, varsayılan olarak tercih edin. `Lingui` buna derlemeyle ulaşır. Paraglide sayfaya göre böler ama locale'e göre bölmez. Intlayer buna bileşen başına tanımlarla ulaşır: bir route yalnızca bileşenlerinin kullandığı sözlükleri import eder. `react-i18next` veya `use-intl` ile namespace ve lazy loading stratejisini ilk günden planlayın ve review'da uygulatın, çünkü araçlar bunu yapmayacak.

</Accordion>
<Accordion header="Type güvenliği vazgeçilmezdir">

Her anahtar tabanlı kütüphane type güvenli hale getirilebilir, ancak neredeyse hiçbiri varsayılan olarak böyle değildir. Lazy yüklenen namespace'ler karşısında ayakta kalması gereken declaration merging yapılarıyla uğraşmak istemiyorsanız, typeların içerikten otomatik üretildiği bir kütüphane seçin: `Lingui`, `Paraglide` veya Intlayer. [Eksik çevirileri algılama](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md) yazısı, her birinin derleme zamanında neleri yakaladığını karşılaştırır.

- [Eksik çevirileri algılama](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)

</Accordion>
<Accordion header="Çok sayıda zengin içerik: markdown, cümle içi bağlantılar, locale başına bileşenler">

Zengin düğümler, bir dize döndüren `t()` fonksiyonunun yetersiz kaldığı yerdir. `react-i18next` ve `Lingui` `<Trans>` bileşenine, `react-intl` zengin metin etiketlerine sahiptir; hepsi de düz dize durumuna göre daha hantaldır. Intlayer'ın içerik düğümleri doğrudan JSX, markdown ve iç içe objeleri kabul eder; bu da içeriğin yalnızca UI etiketlerinden ibaret olmadığı durumlar için daha iyi bir çözümdür.

</Accordion>
<Accordion header="Çeviriler AI tarafından üretilecek, geliştiriciler tarafından incelenecek">

O zaman merkezi bir JSON artık gerekli değildir, çünkü içine aktarılacak bir TMS yoktur. Bileşenin yanında duran içerik artı eksik locale'leri dolduran bir CLI daha kısa yoldur. Intlayer'ın `fill` komutu kendi API anahtarınızla (OpenAI, Anthropic, Mistral, Gemini) veya yerel bir modelle çalışır ve yalnızca değişeni çevirir. Tolgee ve Locize barındırılan AI çevirisi satar ve Paraglide'ın README'si artık aynı iş için General Translation'ı gösteriyor.

</Accordion>
<Accordion header="Daha sonra Next.js App Router'a geçebilirsiniz">

React context, sunucu/istemci sınırını geçemez. Yalnızca istemci hook'u üzerine kurulu kütüphaneler (`react-i18next`, `react-intl`), RSC'yi benimsediğiniz gün paralel bir sunucu API'sine ihtiyaç duyacaktır. `use-intl` (`next-intl` olarak) ve Intlayer (`next-intlayer` olarak) bu ayrıma zaten sahiptir. Bir deseni standartlaştırmadan önce [Next.js i18n yazısını](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md) okuyun.

- [Next.js i18n yazısını](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)

</Accordion>
</AccordionGroup>

## Her kütüphanenin yetersiz kaldığı noktalar

Her seçeneğin sınırları vardır, dürüst limitler:

- **`react-i18next`**: Grubun en ağırı, kendine has çoğul formatı, typeların bakımını sizin yapmanız gerekir, ölü anahtarlar sessizce birikir.
- **`react-intl`**: Ayrıntılı (verbose) DX (`useIntl()` ardından `formatMessage({ id })`), birçok düğüme bağlı global instance.
- **`use-intl`**: Başlaması basit, optimize etmesi zahmetli. Namespace'ler, dinamik yükleme ve typelar bir araya geldiğinde geliştirmeyi oldukça yavaşlatır.
- **`Lingui`**: Ekstra `extract` / `compile` derleme adımı, hem insanları hem de AI asistanlarını karıştıran birkaç örtüşen sözdizimi (`t()`, tagged template, `i18n.t()`, `<Trans>`).
- **`Paraglide`**: repo'da üretilmiş dosyalar, her mesaj tüm locale'leriyle birlikte gönderilir ve locale bir store'dan okunmak yerine her çağrıda çözümlenir. Kasım 2026'dan beri proje General Translation'a aittir.
- **`Tolgee`**: Anahtar typeları yok, alışması daha zor, öne çıkan satış noktası in-context düzenleme.
- **`Intlayer`**: zorunlu build eklentisi, daha küçük ekosistem, ICU yalnızca uyumluluk adaptörleri üzerinden, içerik tasarım gereği codebase'e dağılmıştır, bu yüzden bir çevirmen için tek bir JSON dışa aktarmak araç gerektirir.
- **`gt-react`, `lingo.dev`**: Benchmark'ta önerilmedi: derlemede kota hataları, satıcı bağımlılığı (vendor lock-in) ve provider'ı zorla yeniden render etmeyi gerektiren reaktivite sorunları.

## Her seçeneğin kodda görünümü

Aynı bileşen, başlık ve çoğul içeren bir sepet özeti, her aday ile yazılmıştır. İlginç olan kısım bileşen değil, içeriğin nerede yaşadığı ve type checker'ın bunun hakkında ne bildiğidir.

<Tabs defaultTab="react-i18next">
  <Tab label="react-i18next" value="react-i18next">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="public/locales/en/cart.json"
{
  "title": "Your cart",
  "items_one": "{{count}} item",
  "items_other": "{{count}} items"
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="public/locales/fr/cart.json"
{
  "title": "Votre panier",
  "items_one": "{{count}} article",
  "items_other": "{{count}} articles"
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```json fileName="public/locales/es/cart.json"
{
  "title": "Tu carrito",
  "items_one": "{{count}} artículo",
  "items_other": "{{count}} artículos"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslation } from "react-i18next";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation("cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Çoğullar, `Intl.PluralRules` aracılığıyla çözümlenen son ek (suffix) anahtarlarıdır. `CustomTypeOptions` tanımlamadığınız sürece `t`, `(key: string) => string` tipindedir, bu yüzden `t("titel")` başarıyla derlenir.

  </Tab>
  <Tab label="react-intl" value="react-intl">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="src/locales/en.json"
{
  "cart.title": "Your cart",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="src/locales/fr.json"
{
  "cart.title": "Votre panier",
  "cart.items": "{count, plural, one {# article} other {# articles}}"
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```json fileName="src/locales/es.json"
{
  "cart.title": "Tu carrito",
  "cart.items": "{count, plural, one {# artículo} other {# artículos}}"
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { FormattedMessage, useIntl } from "react-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const intl = useIntl();

  return (
    <section>
      <h2>
        <FormattedMessage id="cart.title" />
      </h2>
      <p>{intl.formatMessage({ id: "cart.items" }, { count })}</p>
    </section>
  );
};
```

Çoğu TMS platformunun dışa aktardığı uçtan uca ICU. `id` üzerindeki typelar, kutudan çıktığı gibi değil, `formatjs` extraction adımı ve üretilen bir union sayesinde gelir.

  </Tab>
  <Tab label="use-intl" value="use-intl">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```json fileName="messages/en.json"
{
  "Cart": {
    "title": "Your cart",
    "items": "{count, plural, one {# item} other {# items}}"
  }
}
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```json fileName="messages/fr.json"
{
  "Cart": {
    "title": "Votre panier",
    "items": "{count, plural, one {# article} other {# articles}}"
  }
}
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```json fileName="messages/es.json"
{
  "Cart": {
    "title": "Tu carrito",
    "items": "{count, plural, one {# artículo} other {# artículos}}"
  }
}
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useTranslations } from "use-intl";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const t = useTranslations("Cart");

  return (
    <section>
      <h2>{t("title")}</h2>
      <p>{t("items", { count })}</p>
    </section>
  );
};
```

Next.js binding'leri olmadan `next-intl` ile aynı yapı. `AppConfig` mesaj tipiyle genişletildikten sonra anahtarlar type güvenli hale gelir; namespace'leri bölmek sizin sorumluluğunuzdadır.

  </Tab>
  <Tab label="Lingui" value="lingui">

  <Tabs group="locale">
  <Tab value="en" label="İngilizce">

```po fileName="src/locales/en/messages.po"
msgid "Your cart"
msgstr "Your cart"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# item} other {# items}}"
```

  </Tab>
  <Tab value="fr" label="Fransızca">

```po fileName="src/locales/fr/messages.po"
msgid "Your cart"
msgstr "Votre panier"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# article} other {# articles}}"
```

  </Tab>
  <Tab value="es" label="İspanyolca">

```po fileName="src/locales/es/messages.po"
msgid "Your cart"
msgstr "Tu carrito"

msgid "{count, plural, one {# item} other {# items}}"
msgstr "{count, plural, one {# artículo} other {# artículos}}"
```

  </Tab>
  </Tabs>

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { Plural, Trans } from "@lingui/react/macro";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>
      <Trans>Your cart</Trans>
    </h2>
    <p>
      <Plural value={count} one="# item" other="# items" />
    </p>
  </section>
);
```

Kaynak dil bileşenin içinde yer alır; diğer locale'ler `lingui extract` sonrasında hashlenmiş id'ler altında `.po` dosyalarında yaşar. `extract` veya `compile` adımlarını unutmak sessizce İngilizceye geri dönülmesine neden olur.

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

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { m } from "../paraglide/messages.js";

export const CartSummary: FC<{ count: number }> = ({ count }) => (
  <section>
    <h2>{m.cart_title()}</h2>
    <p>{m.cart_items({ count })}</p>
  </section>
);
```

Her mesaj üretilmiş ve type güvenli bir fonksiyondur, bu nedenle eksik bir anahtar bir import hatası oluşturur. `paraglide/` klasörü deponuzda üretilir ve her değişiklikte yeniden derlenir.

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

```tsx fileName="src/components/CartSummary.tsx"
import type { FC } from "react";
import { useIntlayer } from "react-intlayer";

export const CartSummary: FC<{ count: number }> = ({ count }) => {
  const { title, items } = useIntlayer("cart-summary");

  return (
    <section>
      <h2>{title}</h2>
      <p>{items(count)}</p>
    </section>
  );
};
```

Tüm locale'ler bileşenin yanındaki tek bir dosyada bulunur. Typelar derleme sırasında üretilir, böylece `title` otomatik tamamlanır ve bir yazım hatası declaration merging olmadan `tsc` derlemesini durdurur. Klasörü silmek dizeleri de siler.

  </Tab>
</Tabs>

Halihazırda `react-i18next`, `react-intl` veya `Lingui` kullanıyor musunuz? Uyumluluk adaptörleri ([react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md), [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md), [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)), import'ları bundler düzeyinde alias haline getirir; böylece siz bileşen bazında geçiş yaparken mevcut API çalışmaya devam eder. [Geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md) geri kalan detayları kapsar.

- [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-i18next.md)
- [react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/react-intl.md)
- [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/lingui.md)
- [Geçiş rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_react-i18next_to_intlayer.md)

## Karar vermeden önce

Bir özellik tablosu bir kütüphanenin bugün ne yaptığını gösterir. Bu maddeler ise onunla yaşamanın nasıl bir şey olacağını anlatır.

**Repository aktivitesini kontrol edin.**

Commitler, issue yanıt süreleri ve son minör sürümün bu yıl çıkıp çıkmadığı. Bakımı yapılmayan iyi bir mimari, ertelenmiş bir göç sürecidir.

**npm indirme sayılarına göre seçim yapmayın.**

En çok indirilen kütüphane, 2027 React kod tabanına en uygun olan değil, ilk yayınlanan kütüphanedir. İndirmeler uyumu değil, geçmişi ölçer.

![JavaScript i18n kütüphaneleri tier list](https://github.com/aymericzip/intlayer/blob/main/docs/assets/alphabet_rank_i18n_lib.webp?raw=true)

**Kütüphaneyi kimin finanse ettiğini ve ne sattıklarını sorun.**

Popüler i18n kütüphanelerinin çoğu, çeviri yönetimi satan bir şirket tarafından finanse ediliyor:

- `i18next`: README'si Locize'ı "the official service by i18next's creators" olarak sunuyor ve `i18next-cli localize` yeni projeleri ona bağlıyor.
- Lingui: README'de bir Crowdin partner logosu var ve en aktif ikinci committer'ı Crowdin'de engineering lead.
- `next-intl` / `use-intl`: README, 4.15 sürümüne kadar Crowdin'i partner olarak gösteriyordu.
- Paraglide: 16 Kasım 2026'da General Translation'a katıldı ve README'si artık mesaj dosyalarını çevirmek için GT'yi öneriyor.
- Tolgee: kütüphane, Tolgee'nin kendi platformunun giriş kapısı.

Maintainer'ların finansmana ihtiyacı var ve açık kaynağın çoğu sponsorlukla ayakta duruyor. Yine de bu roadmap'i şekillendiriyor: hosted word veya processed word başına ücret alan bir şirketin, toolchain'inizin içinde çeviriyi ücretsiz yapmak için pek bir nedeni yok. Intlayer kelime başına ücret almaz. `intlayer fill` modeli kendi anahtarınızla çağırır ve [self-host CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)'in koltuk, kelime veya proje sınırı yoktur.

- [self-host CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

**AI agent kullanımına hazır mı?**

Agent'lar i18n konusunda hâlâ zorlanmaktadır: locale'leri unuturlar, anahtarlar uydururlar ve mesaj sözdizimlerini karıştırırlar. Kütüphane, agent'ın içeriği listelemesi, doldurması ve test etmesi için [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md) veya bir [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) sunuyor mu? İçerik yüklemesi varsayılan olarak optimize edilmiş mi, yoksa birinin her çeyrekte namespace'leri ve lazy import'ları gözden geçirmesi mi gerekiyor?

- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)
- [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)

**Kutudan çıktığı gibi Type Güvenliği.**

"Ekstra yapılandırmayla type güvenli hale getirilebilir" değil, "yanlış bir anahtar temiz bir kurulumda `tsc` derlemesini durdurur". Var olmayan bir anahtarda ve bir çevirisi eksik olan bir locale durumunda ne olduğunu kontrol edin.

**Kullanılmayan içeriğin tespiti.**

Kataloglar sadece büyür. Intlayer'ın derleme adımı kullanılmayan alanları temizler ve bunları loglar (`build.purge`). Paraglide çağrılmayan mesaj fonksiyonunu tree-shaking ile elediğinden mimari olarak buna ulaşır. Diğer tüm kütüphaneler temizlik işini size bırakır.

**Geliştirici deneyimi (DX).**

İlk çevrilmiş dizeye kadar geçen kurulum süresi, fareyle üzerine gelindiğinde çeviriyi gösteren ve bildirime atlayan bir [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md) veya [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md), doldurma, test etme ve push için bir [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md), bileşenlerinizdeki sabit kodlanmış dizeleri çıkaran ve böylece her dizeyi anahtar anahtar yönetmenizi gerektirmeyen bir [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) veya çıkarıcı ve geliştirici olmayanların bir pull request açmadan içeriği düzenlemesi için bir yol ([görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) veya [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)).

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)
- [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)
- [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="react-i18next 2027'da hâlâ iyi bir varsayılan seçenek mi?">

Çoğu ekip için evet. En büyük ekosisteme ve internette en fazla yanıta sahiptir. Maliyetleri gerçektir ancak öngörülebilirdir: en ağır runtime, özel bir çoğul formatı, kendiniz kurup korumanız gereken type güvenliği ve scoping.

</Question>

<Question title="Hangi React i18n kütüphanesinin bundle'ı en küçük?">

Aralık 2026 TanStack Start benchmark'ında sayfa başına en az JavaScript'i Lingui ekledi (i18n'siz uygulamaya göre +4,5 KB), ardından Intlayer (+10,5 KB), `use-intl` (+13,2 KB) ve Paraglide (+13,6 KB) geldi. En çok ekleyen `react-i18next` oldu (+19,7 KB). Bunlar en iyi durum rakamları: namespace'ler olmadan çoğu kütüphane diğer tüm sayfaların içeriğini de gönderir.

</Question>

<Question title="En çok kullanılan React i18n kütüphanesi hangisi?">

npm indirmelerinde büyük farkla `react-i18next`. İndirmeler, yıllar önce yapılan seçimleri ve AI asistanlarının varsayılan olarak önerdiklerini yansıtır, bu yüzden yeni bir projeye uygunluk hakkında pek bir şey söylemez.

</Question>

<Question title="Derleyici tabanlı (compiler-based) bir kütüphaneye ihtiyacım var mı?">

Yalnızca bundle boyutu, üretilen typelar veya derleme zamanında eksik anahtar kontrolleri gereksinimleriniz arasındaysa. İki locale içeren küçük bir uygulama için runtime kütüphanesi daha basittir. [Derleyici vs bildirimsel i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md) yazısı, derleyicilerin size ne sağladığını ve neleri yanlış yapabileceğini açıklamaktadır.

- [Derleyici vs bildirimsel i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

</Question>

<Question title="Daha sonra her bileşeni yeniden yazmadan kütüphaneyi değiştirebilir miyim?">

Kısmen. Anahtar tabanlı kütüphaneler, bir uyumluluk adaptörünün bir API'yi diğerine eşlemesine yetecek kadar benzer yapıdadır; Intlayer adaptörleri de bu şekilde çalışır. Mesaj formatları (ICU vs i18next vs helper'lar) otomatik olarak dönüştürülmez, bu nedenle çoğullar ve enterpolasyon düzenleyeceğiniz kısım olacaktır.

</Question>

<Question title="Kütüphane seçimi SEO'yu etkiler mi?">

Dolaylı olarak. Crawler'ların gördüğü şey; yönlendirme, `hreflang`, `<html lang>` ve metnin sunucu tarafından render edilen HTML'de olup olmadığına göre belirlenir. Bazı kütüphaneler bunun için helper'lar sunar, çoğu ise bunu size bırakır. [hreflang rehberine](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md) göz atın.

- [hreflang rehberine](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

</Question>

</FAQ>

## Daha fazlası

<iframe title="Vite ve React için en iyi i18n çözümü? Intlayer'ı keşfedin" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/dS9L7uJeak4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

- [i18n kütüphane benchmark'ı: bundle boyutu, sızıntı ve locale geçiş süreleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
- [TanStack Start raporu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)
- [Özellik özellik: react-i18next vs react-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/react-i18next_vs_react-intl_vs_intlayer.md)
- [next-i18next vs next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-i18next_vs_next-intl_vs_intlayer.md)
- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)
- [Derleyici vs bildirimsel i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)
- [Bileşen bazlı vs merkezi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)
- [Build zamanında bundle optimizasyonu nasıl çalışır](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [Vite + React uygulamasında i18n kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)
- [Paraglide General Translation'a katıldı, geçiş yapmalı mısınız?](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/migrate_from_paraglide_to_intlayer.md)
- [Crowdin'e açık kaynak alternatif](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)

Aynı rehber:

- [Vue](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_vue_i18n_library.md)
- [Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_svelte_i18n_library.md)
- [Solid](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_solid_i18n_library.md)
