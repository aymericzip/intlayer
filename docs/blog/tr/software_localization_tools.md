---
createdAt: 2026-12-10
updatedAt: 2026-12-29
priority: 8
title: "JavaScript Uygulamaları İçin Yazılım Yerelleştirme Araçları (2027)"
description: "Bir JavaScript uygulamasının ihtiyaç duyduğu yerelleştirme araçları: i18n kütüphanesi, string çıkarma, AI veya makine çevirisi, TMS veya CMS, CI kontrolleri ve SEO denetimleri."
keywords:
  - yerelleştirme yazılımı
  - yerelleştirme araçları
  - yazılım yerelleştirme araçları
  - yerelleştirme platformu
  - uygulama yerelleştirme
  - i18n araçları
slugs:
  - blog
  - software-localization-tools
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=1230s
---

# Yazılım yerelleştirme araçları: bir JavaScript uygulamasının stack'i

"Yerelleştirme yazılımı" birbirinden çok farklı şeyleri kapsar: bir React kütüphanesi, string'leri çıkaran bir komut, bir çeviri platformu, bir makine çevirisi API'si, bir CI kontrolü. Yerelleştirme araçları listeleri genelde bunları karıştırır, bu da karşılaştırmayı zorlaştırır.

Bu rehber işi altı katmana ayırır, her biri için yaygın araçları sayar ve bir JavaScript uygulaması için işe yarayan üç stack gösterir. Araçların farklı olduğu native mobil, oyunlar ve belgeler kapsam dışındadır.

## İçindekiler

<TOC/>

## Altı katman

| Katman                | Görev                                                                 | Yaygın araçlar                                                                    |
| :-------------------- | :-------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| 1. i18n kütüphanesi   | Doğru metni, çoğulları, tarihleri ve sayıları render etmek            | `react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui, Intlayer          |
| 2. Çıkarma            | Hard-coded string'leri bileşenlerden dışarı taşımak                   | `i18next-cli`, `formatjs extract`, `lingui extract`, `intlayer extract`           |
| 3. Çeviri             | Diğer locale'leri üretmek                                             | Çevirmenler, DeepL, Google Translate, LLM'ler (OpenAI, Anthropic, Mistral)        |
| 4. Yönetim            | İnsanların çevirileri düzenlemesine ve gözden geçirmesine izin vermek | TMS (Crowdin, Lokalise, Phrase, Tolgee, Weblate, Locize), CMS, görsel düzenleyici |
| 5. Kalite kontrolleri | Eksik veya bozuk çevirileri release'ten önce yakalamak                | Tipler, eksik key testleri, pseudo-locale'ler, ICU doğrulaması                    |
| 6. Teslimat ve SEO    | Kullanıcılara ve crawler'lara doğru locale'i sunmak                   | Locale routing, `hreflang`, yerelleştirilmiş sitemap'ler, bundle denetimleri      |

En çok ilgiyi 4. katman görür, çünkü arkasında satış ekipleri olan katman odur. Benim deneyimime göre production hataları 1., 5. ve 6. katmanlardan gelir.

## 1. i18n kütüphanesi

Kütüphane, içeriğin nerede durduğunu ve ne kadarının tarayıcıya ulaştığını belirler. [TanStack Start benchmark'ında](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md) çoğu kütüphane, namespace'ler elle bölünene kadar diğer tüm sayfaların içeriğini de gönderiyordu (bundle'daki çevrilmiş içeriğin yaklaşık %90'ı). İndirme sayısına göre değil, buna göre seçin. [React rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md) bu seçimi adım adım anlatır.

- [TanStack Start benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/tanstack.md)
- [React rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)

## 2. Çıkarma

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=1230&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Çıkarıcılar üç seviyede çalışır. Key çıkarıcılar (`formatjs extract`, `i18next-cli extract`), zaten bir fonksiyonla sardığınız key'leri toplar ve bir kataloğa yazar. Mesaj çıkarıcılar (`lingui extract`) kaynak metni key olarak kullanır, yani key uydurmak yerine metni bir macro ile sararsınız. Kodu yeniden yazan araçlar hard-coded metni kendileri bulur: `i18next-cli localize` onu `t()` ile sarar ve projeyi Locize'a bağlar, Intlayer derleyicisi ise onu repo'nuzda her bileşenin yanındaki içerik dosyalarına taşır.

- [Intlayer derleyicisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)
- [Derleyici mi, bildirimsel i18n mi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/compiler_vs_declarative_i18n.md)

## 3. Çeviri

Üç kaynak, çoğu zaman birlikte:

- Şirket içinden veya bir ajans aracılığıyla çalışan insan çevirmenler, pazarlama metinleri ve hukuki metinler için en uygun seçenektir; aynı zamanda en yavaş ve en pahalı seçenektir.
- Makine çevirisi (DeepL, Google Translate) hızlı ve ucuzdur, ancak cümle cümle çalışır ve ürününüz hakkında hiçbir şey bilmez.
- Büyük dil modelleri bağlam kabul eder: bileşen, ton, korunması gereken terimler. Bu yüzden birçok ekip artık UI çevirisine bir LLM taslağıyla başlıyor.

Model çağrısının nerede yapıldığı faturayı etkiler. Bir TMS içinde AI çevirisi platformun koşullarına göre ücretlendirilir. Kendi CLI'ınızdan ise doğrudan model sağlayıcısına ödersiniz.

## 4. Yönetim

İnsanların "yerelleştirme platformu" derken kastettiği katman budur. İki model var:

- Bir TMS her string'in bir kopyasını tutar ve onu repo ile senkronize eder. İşin çoğunu çevirmenler veya ajanslar yapıyorsa doğru seçimdir. Bkz. [bir çeviri yönetim sistemi ne yapar](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/translation_management_system.md).
- Repo doğruluk kaynağı olarak kalır, üzerinde kod yazmayanlar için bir görsel düzenleyici veya CMS bulunur. İşin çoğunu geliştiriciler ve AI yapıyorsa doğru seçimdir.

- [bir çeviri yönetim sistemi ne yapar](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/translation_management_system.md)

## 5. Kalite kontrolleri

Çeviri hataları production'a ulaşır, çünkü kimse onları kontrol etmez. Dört kontrol çoğunu yakalar:

- Key'ler üzerinde tipler, böylece `t("checkout.totl")` build'i başarısız kılar.
- CI'da eksik çeviri testi, böylece bir locale yarım çevrilmiş hâlde yayınlanmaz.
- Placeholder ve çoğul doğrulaması, böylece `{count}` `{sayı}` olarak çevrilmez.
- Bir pseudo-locale, hard-coded string'leri ve daha uzun metinde bozulan layout'ları bulmak için.

- [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)
- [Çevirileri test etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_testing_strategies.md)

## 6. Teslimat ve SEO

Arama motorlarının bulamadığı ya da JavaScript'inde dokuz başka dil taşıyan çevrilmiş bir sayfa yarım kalmıştır. URL'deki locale'i, `<html lang>`'i, birbirine bağlanan `hreflang` alternate'lerini, yerelleştirilmiş bir sitemap'i ve diğer locale'lerin içeriğinin ne kadarının bundle'a girdiğini kontrol edin. [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner) bu kontrolleri herhangi bir herkese açık URL üzerinde çalıştırır, `npx intlayer scan` ise CI'dan çalıştırır.

- [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner)
- [scan komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/scan.md)
- [Hreflang rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/hreflang_guide_multilingual_seo.md)

## İşe yarayan üç stack

<Tabs defaultTab="classic">
  <Tab label="TMS merkezli" value="classic">

Çevirmenleri veya ajansları ve birden fazla platformu olan bir ürün için.

- Kütüphane: `react-i18next`, `next-intl` veya `vue-i18n`
- Çıkarma: kütüphanenin kendi çıkarıcısı
- Çeviri: TMS'teki çevirmenler, taslak olarak makine çevirisi
- Yönetim: Crowdin, Lokalise veya Phrase, GitHub entegrasyonlarıyla senkronize
- Kontroller: CI'da eksik key script'i

Bu stack kanıtlanmış ve iyi belgelenmiştir. Kelime veya koltuk başına ödersiniz ve iki senkronizasyon arasında repo ile platform birbirinden ayrışabilir.

  </Tab>
  <Tab label="Repo merkezli" value="repo">

Metinlerin geliştiricilere ait olduğu ve ilk taslağı AI'ın yazdığı bir JavaScript uygulaması için.

- Kütüphane ve çıkarma: Intlayer, derleyici veya `.content.ts` dosyalarıyla
- Çeviri: kendi AI anahtarınız veya yerel bir modelle `intlayer fill`
- Yönetim: pull request'ler, artı görsel düzenleyici veya self-host CMS
- Kontroller: üretilen tipler, CI'da `intlayer test` ve `intlayer scan`

Tek bir doğruluk kaynağınız olur ve kelime başına fatura olmaz, ancak stack JavaScript framework'leriyle sınırlıdır ve çeviri belleği yoktur.

  </Tab>
  <Tab label="Hibrit" value="hybrid">

Mevcut bir kütüphanesi ve pazarlamanın kullandığı bir TMS'i olan ekip için.

- Kütüphane: mevcut olanı koruyun, bir Intlayer uyumluluk adaptörü veya JSON senkronizasyon eklentisi üzerinden
- Çeviri: uygulama için `intlayer fill`, pazarlama sayfaları için TMS
- Yönetim: çevirmenler için TMS, geliştiriciler için görsel düzenleyici
- Kontroller: CI'da `intlayer test`

Yeniden yazmadan uygulama string'lerindeki kelime başı faturayı düşürür.

- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)
- [İçerik kuralları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md)

  </Tab>

</Tabs>

## Sıkça sorulan sorular

<FAQ>

<Question title="Yerelleştirme yazılımı nedir?">

Bir ürünü başka dillere ve bölgelere uyarlayan yazılımdır. Bir uygulama için bu, koddaki bir i18n kütüphanesi ile metni çıkarmak, çevirmek, gözden geçirmek, test etmek ve teslim etmek için kullanılan araçlar demektir. Çeviri yönetim sistemi bu araçlardan biridir, stack'in tamamı değil.

</Question>

<Question title="Ücretsiz yerelleştirme yazılımı var mı?">

Evet. i18n kütüphaneleri açık kaynaktır. Çeviri yönetimi için Weblate ve Intlayer self-host edildiğinde ücretsizdir ve Intlayer'ın CLI'ı kendi AI anahtarınızla çeviri yapar. Barındırılan TMS'ler genellikle küçük bir ücretsiz plan sunar.

</Question>

<Question title="AI yerelleştirme araçlarının yerini alabilir mi?">

AI çeviri adımının büyük kısmının yerini alır, geri kalanının değil. Metni render etmek için bir kütüphaneye, modelin kaçırdıklarını yakalayacak kontrollere ve insanların gözden geçirip düzeltebileceği bir yola yine ihtiyacınız var.

</Question>

</FAQ>

## Daha fazlası

- [Çeviri yönetim sistemi nedir](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/translation_management_system.md)
- [Uygulamanızı birden çok dile nasıl çevirirsiniz](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_translate_an_app.md)
- [Crowdin alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)
- [Lokalise alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md)
- [Phrase alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/phrase.md)
- [i18n kütüphaneleri benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
