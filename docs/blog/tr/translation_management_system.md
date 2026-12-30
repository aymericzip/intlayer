---
createdAt: 2026-12-10
updatedAt: 2026-12-20
priority: 8
title: "Çeviri Yönetim Sistemi (TMS) Nedir? 2027 Rehberi"
description: "Bir çeviri yönetim sistemi ne yapar, TMS fiyatlandırması nasıl işler, hangi TMS'ler açık kaynaktır ve AI ile çeviri yapan bir geliştirici ekibi ne zaman TMS'siz yapabilir."
keywords:
  - çeviri yönetim sistemi
  - TMS
  - TMS nedir
  - açık kaynak çeviri yönetim sistemi
  - çeviri yönetim yazılımı
  - ücretsiz çeviri yönetim sistemi
slugs:
  - blog
  - translation-management-system
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=7VtLdbtV1us&t=69s
---

# Çeviri yönetim sistemi nedir ve hâlâ birine ihtiyacınız var mı?

Çeviri yönetim sistemi (TMS, translation management system), bir ürünün metnini her dilde saklayan, onu çevirmenlere veya makine çevirisine gönderen ve çevrilmiş dosyaları ürüne geri teslim eden bir yazılımdır. String'lerin kullanıldığı kod ile onları çeviren insanlar arasında durur.

Yirmi yıl boyunca bu ara katman gerekliydi: çevirmenler bir Git repository'sinde çalışamıyordu ve çeviri, ayrı bir workflow gerektirecek kadar yavaş ve pahalıydı. O zamandan beri büyük dil modelleri çeviriyi hızlı ve ucuz hâle getirdi ve bu, o workflow'un var olma nedeninin büyük kısmını ortadan kaldırıyor. Aşağıda: bir TMS'in bugün ne yaptığı, nasıl fiyatlandırıldığı, hangilerinin açık kaynak olduğu ve bir geliştirme ekibinin onu ne zaman atlayabileceği.

## İçindekiler

<TOC/>

## Bir TMS ne yapar

Çoğu TMS aynı işleri üstlenir:

- Kodla senkronizasyon: bir CLI veya Git entegrasyonu kaynak string'leri platforma gönderir ve çevirileri dosya ya da pull request olarak geri çeker.
- Çevirmenler için bir editör: her seferinde bir string, kaynak metin, yorumlar, ekran görüntüleri veya sayfanın canlı önizlemesiyle.
- Çeviri belleği ve sözlük: daha önce çevrilmiş cümleler yeniden kullanılır ve üzerinde anlaşılan terimler zorunlu tutulur.
- Makine ve AI çevirisi: DeepL, Google veya büyük bir dil modelinden ilk taslak.
- Workflow: dilleri atama, gözden geçirme, onaylama, her locale için ilerlemeyi takip etme.
- Kalite kontrolleri: eksik placeholder'lar, uzunluk sınırları, tutarsız terimler.
- Teslimat: repo'daki dosyalar veya mobil uygulamalar için CDN üzerinden over-the-air güncellemeler.

## TMS fiyatlandırması nasıl işler

Üç sayaç, çoğu zaman birlikte:

| Sayaç           | Neyi sayar                                                                       | Örnek                                                                |
| :-------------- | :------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| Hosted words    | Saklandıkları sürece kaynak kelimeler çarpı hedef diller                         | Crowdin: 10 dilde 500 kelime 5.000 hosted words kullanır             |
| Processed words | Bir kişi, bir import veya AI tarafından oluşturulan ya da güncellenen her kelime | Lokalise: değişen metin üzerinde bir AI geçişi yeniden sayılır       |
| Koltuklar       | Erişimi olan kişiler, bazen role göre                                            | Geliştirici, çevirmen ve gözden geçiren koltukları farklı fiyatlarla |

Platformun üzerine, bazı sağlayıcılar insan çevirisini kelime başına satar. Phrase, profesyonel çeviriyi kelime başına 0,06 US$'dan başlayarak listeliyor.

Fiyatları karşılaştırmak için onları kendi büyümenize yansıtın: hosted words her yeni locale ile, processed words her düzenlemeyle (AI düzenlemeleri dahil), koltuklar ise ekiple birlikte artar.

## TMS manzarası

Fiyatlar her sağlayıcının 10 Aralık 2026 tarihli fiyat sayfasından alınmıştır.

| TMS      | Lisans                                    | Self-hosting              | Fiyatlandırma temeli                                    |
| :------- | :---------------------------------------- | :------------------------ | :------------------------------------------------------ |
| Crowdin  | Tescilli                                  | Hayır                     | Hosted words, Pro aylık 75 $'dan (yıllık)               |
| Lokalise | Tescilli                                  | Hayır                     | Processed words, aylık 149 $'dan                        |
| Phrase   | Tescilli                                  | Hayır                     | Platform planları, artı kelime başına çeviri            |
| Locize   | Tescilli, i18next ekibinin ürünü          | Hayır                     | Kelimeler ve diller, ücretsiz plan, sonra aylık 7 $'dan |
| Tolgee   | Open core: Apache-2.0 artı bir EE lisansı | Evet                      | Bulut aylık 59 €'dan (yıllık), EE lisans anahtarı       |
| Weblate  | GPL-3.0                                   | Evet                      | Self-host ücretsiz, barındırma ücretli                  |
| Intlayer | MIT (Studio: Apache 2.0 + Commons Clause) | Evet, kullanım sınırı yok | Self-host ücretsiz, bulut planları                      |

Birçok TMS sağlayıcısı i18n kütüphanelerini de finanse ediyor. i18next'in README'si Locize'ı yaratıcılarının resmî servisi olarak sunuyor. Crowdin, `next-intl`, Lingui ve `vue-i18n`'e sponsor oldu. Paraglide, Kasım 2026'da General Translation'a katıldı. Kelime başına ücret alan bir platformun finanse ettiği bir kütüphanenin, repo'nuzun içindeki çeviriyi ücretsiz yapmak için pek bir nedeni yoktur.

## Açık kaynak TMS'ler

Platformun size ait olması gerekiyorsa şu üçüne bakın:

- Weblate, GPL altında tamamen açık kaynaktır ve çoğu dosya formatını okur. Çeviri belleği dahil, klasik bir barındırılan TMS'e en yakın açık kaynak karşılıktır.
- Tolgee open core'dur. Kodun çoğu Apache-2.0'dır, ancak resmî binary'ler ayrı bir lisans altındaki enterprise modüllerini içerir ve bunlar bir anahtarla açılır.
- Intlayer baştan sona MIT (Studio: Apache 2.0 + Commons Clause)'dır: kütüphane, CLI, görsel düzenleyici, CMS backend'i ve dashboard. Self-host modunda backend'in koltuk, kelime veya proje sınırı yoktur ve AI kendi sağlayıcınız üzerinden çalışır. Yalnızca JavaScript framework'lerini hedefler ve çeviri belleği yoktur.

- [Intlayer self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

## Hâlâ bir TMS'e ihtiyacınız var mı?

<iframe title="i18n hakkında her şey: Web uluslararasılaştırmasının tam rehberi" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/7VtLdbtV1us?autoplay=0&amp;start=69&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Bir TMS, her locale için tek bir merkezi katalog olduğunu ve bunun kodun dışında, Git kullanmayan kişiler tarafından düzenlendiğini varsayar. Durum buysa doğru araçtır.

Muhtemelen birine ihtiyacınız var, eğer:

- işin çoğunu çevirmenler veya ajanslar yapıyor ve çeviri belleği ile sözlüklere ihtiyaç duyuyorlarsa;
- ürün birden fazla platforma yayılıyorsa: web, native iOS ve Android, backend e-postaları, belgeler;
- hukuk veya marka incelemesinin her string'i release'ten önce onaylaması gerekiyorsa.

Muhtemelen onsuz yapabilirsiniz, eğer:

- metinleri geliştiriciler yazıyor ve çevirileri pull request'lerde gözden geçiriyorsa;
- her locale'in ilk taslağını bir AI modeli üretiyorsa;
- uygulama tek bir JavaScript framework'ü ile yapılmışsa.

Bu ikinci durumda TMS'in işleri repo'nun içine taşınır. İçerik bileşenin yanında durur, CLI eksik locale'leri kendi AI anahtarınızla doldurur, bir çeviri eksik olduğunda CI başarısız olur ve kod yazmayanlar için görsel düzenleyici ya da CMS vardır. [Intlayer TMS](https://intlayer.org/tms) bu kurulum etrafında inşa edilmiştir.

- [Intlayer TMS](https://intlayer.org/tms)
- [CI/CD'de çevirileri otomatikleştirme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_in_ci_cd_pipelines.md)
- [Bileşen başına mı, merkezi mi i18n](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/per-component_vs_centralized_i18n.md)

## Sıkça sorulan sorular

<FAQ>

<Question title="TMS ile CAT aracı arasındaki fark nedir?">

CAT (bilgisayar destekli çeviri) aracı, çevirmenin içinde çalıştığı editördür; çeviri belleği ve terim önerileri sunar. TMS ise etrafındaki tüm akışı yönetir: projeler, dosyalar, kişiler, teslim tarihleri ve teslimat. Modern TMS'lerin çoğu bir CAT editörü içerir.

</Question>

<Question title="TMS ile CMS arasındaki fark nedir?">

CMS içeriği yönetir: sayfalar, makaleler, ürün verileri, genellikle önce tek bir dilde. TMS ise başka bir yerde duran içeriğin çevirisini yönetir. Intlayer Studio gibi yerleşik yerelleştirmeye sahip headless CMS'ler, uygulama içeriği için bu sınırı bulanıklaştırır.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

</Question>

<Question title="Ücretsiz bir çeviri yönetim sistemi var mı?">

Weblate ve Intlayer self-host edildiğinde ücretsizdir ve kullanım sınırı yoktur. Tolgee'nin self-host sürümü Apache-2.0 kısmı için ücretsizdir. Crowdin herkese açık açık kaynak projeler için ücretsizdir ve birkaç barındırılan TMS'in küçük bir ücretsiz planı vardır.

</Question>

<Question title="Geliştiriciler için en iyi TMS hangisi?">

Kimin çevirdiğine bağlı. Çevirmenler çeviriyorsa, stack'iniz için en iyi Git entegrasyonuna ve release temponuza uyan bir sayaca sahip TMS'i seçin. Geliştiriciler ve AI çeviriyorsa, CLI'da AI çevirisi olan bir kütüphane senkronizasyon adımını tamamen ortadan kaldırır. [Alternatif sayfaları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md) başlıca seçenekleri karşılaştırır.

- [alternatif sayfaları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)

</Question>

</FAQ>

## Daha fazlası

- [Crowdin alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)
- [Lokalise alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md)
- [Phrase alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/phrase.md)
- [JavaScript uygulamaları için yazılım yerelleştirme araçları](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/software_localization_tools.md)
- [Uluslararasılaştırma nedir](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/what_is_internationalization.md)
