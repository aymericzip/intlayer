---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JS Uygulamaları İçin Açık Kaynak Phrase Strings Alternatifi"
description: "JavaScript uygulamaları için Phrase Strings ve Intlayer karşılaştırması: fiyat modeli, geliştirici iş akışı, kendi anahtarlarınızla AI çevirisi, self-hosting ve sınırlar."
keywords:
  - phrase alternatifi
  - phrase strings alternatifi
  - memsource alternatifi
  - phrase tms
  - açık kaynak tms
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - phrase
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: İlk sürüm
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
---

# JavaScript uygulamaları için açık kaynak bir Phrase Strings alternatifi

Phrase, tek bir marka altında iki üründür. Belgeler için bir çeviri yönetim sistemi (TMS) olan Memsource, Ocak 2021'de yazılım string'leri için key tabanlı bir araç olan Phrase'i satın aldı. Markalar Eylül 2022'de birleşti: Memsource, Phrase TMS oldu; asıl ürün ise Phrase Strings oldu.

Bu geçmiş Phrase'in kimin için yapıldığını açıklıyor: çeviriyi ayrı bir departman gibi yöneten, ajanslar, çeviri bellekleri, kalite puanlaması ve belgeler, uygulamalar ve pazarlama içeriği boyunca uzanan iş akışlarıyla çalışan yerelleştirme ekipleri. Pek çok ekip buna hiç benzemez: birkaç geliştirici bir JavaScript uygulaması yayınlar ve çoğunu AI ile çevirir.

## İçindekiler

<TOC/>

## Kısa cevap

Şu durumlarda Phrase'de kalın:

- bir yerelleştirme ekibi ajansları ve serbest çevirmenleri çeviri belleği ve kalite puanlamasıyla yönetiyorsa;
- uygulamanızın yanında belgeler, InDesign dosyaları veya altyazılar da çeviriyorsanız;
- satın alma birimi SSO, denetim kayıtları ve destek sözleşmesi olan kurumsal bir tedarikçi istiyorsa.

Şu durumlarda Intlayer'a bakın:

- çevirilerden geliştiriciler sorumluysa ve donatılacak bir yerelleştirme departmanı yoksa;
- uygulamanız React, Next.js, Vue, Nuxt, Svelte, Angular veya başka bir JavaScript framework'ü üzerinde çalışıyorsa;
- AI çevirisinin model sağlayıcınız tarafından faturalandırılmasını ve her şeyi self-host edebilmeyi istiyorsanız.

## Phrase nasıl para kazanıyor

Phrase planlarını üç kolda satıyor: işletmeler, geliştiriciler ve tasarımcılar, serbest çalışanlar ve LSP'ler. Fiyat sayfası platform üzerinden profesyonel çeviri de satıyor, kelime başına 0,06 ABD dolarından başlayarak (10 Aralık 2026'da kontrol edildi).

Bu meşru bir iş ve platform bunun etrafında kurulu: AI taslakları, insan incelemesi gereken segmentleri işaretleyen kalite puanları ve bir tık uzakta tedarikçiler. Uygulamanız yalnızca özelliği yazan geliştiricinin gözden geçirdiği AI çevirisine ihtiyaç duyuyorsa, kullanmadığınız bir pipeline için ödeme yaparsınız.

## Geliştirici iş akışı karşılaştırması

Phrase Strings'te kod key'leri, platform ise metni tutar. Tipik bir döngü:

1. Geliştirici bir JSON veya YAML dosyasına key ekler ve bunları Phrase CLI ya da GitHub senkronizasyonu ile push'lar.
2. Çevirmenler veya AI, Phrase'te diğer locale'leri doldurur.
3. Geliştirici release'ten önce çevirileri geri pull'lar.

Intlayer'da döngü repo içinde kalır:

1. Geliştirici bileşeni ve onun `.content.ts` dosyasını yazar ya da string'leri bileşenden `npx intlayer extract`'ın çıkarmasına izin verir.
2. `npx intlayer fill`, eksik locale'leri kendi AI anahtarınızla çevirir.
3. Hâlâ eksik bir locale varsa `npx intlayer test` CI'ı başarısız kılar.

<iframe title="Intlayer kullanarak next-intl JSON çevirilerinizi nasıl otomatikleştirirsiniz" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Senkronizasyon adımı olmaması, repo ile platform arasında çakışma olmaması ve kimsenin çalıştırmadığı bir pull yüzünden takılan release olmaması demektir. Geliştirici olmayanlar yine de bir arayüze sahip olur: görsel düzenleyici çalışan uygulamayı düzenler ve içerik dosyalarına geri yazar, CMS ise deploy olmadan değişen içeriği düzenler.

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)
- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [test komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/test.md)
- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

## Yan yana

|                      | Phrase Strings                                    | Intlayer                                        |
| :------------------- | :------------------------------------------------ | :---------------------------------------------- |
| Kimin için           | Yerelleştirme ekipleri, ajanslar, büyük şirketler | JavaScript uygulaması yayınlayan geliştiriciler |
| Lisans               | Tescilli                                          | MIT (Studio: Apache 2.0 + Commons Clause)       |
| Barındırma           | Phrase bulutu                                     | Ücretsiz self-host veya Intlayer bulutu         |
| AI çevirisi          | Yerleşik, Phrase planlarıyla                      | Kendi anahtarınız veya yerel model              |
| İnsan çevirisi       | Platformda satılır, kelime başına 0,06 $'dan      | Kendi gözden geçirenleriniz                     |
| Çeviri belleği, QA   | Evet                                              | Hayır                                           |
| Doğruluk kaynağı     | Repo ile senkronize Phrase projesi                | Repo, isteğe bağlı olarak CMS                   |
| Tip güvenliği        | i18n kütüphanenize bağlı                          | İçerikten üretilir                              |
| AI ajanları          | MCP sunucusu                                      | MCP sunucusu, Agent Skills, LSP                 |
| Belgeler             | Evet, Phrase TMS üzerinden                        | Yalnızca Markdown (`intlayer doc translate`)    |
| Platformlar          | Hepsi                                             | Yalnızca JavaScript framework'leri              |
| i18n ve SEO denetimi | Hayır                                             | `intlayer scan`, Chrome eklentisi               |

## Intlayer'ın eksik kaldığı yerler

- Bir yerelleştirme ekibinin dayandığı araçların hiçbiri yoktur: çeviri belleği, sözlük yöneticisi, kalite puanlaması veya tedarikçi yönetimi yok. Terminoloji ve ton `applicationContext` prompt'una yazılır.
- Tek belge formatı Markdown'dır. Word, InDesign ve altyazılar desteklenmez.
- Yalnızca JavaScript framework'lerini kapsar: PHP, Ruby, Python, Java, .NET, native iOS veya native Android yok. React Native ve Expo desteklenir.
- Self-host ederseniz yedekler, güncellemeler ve model faturası size aittir.

## "Ücretsiz" neleri kapsıyor

Intlayer baştan sona MIT (Studio: Apache 2.0 + Commons Clause)'dır: kütüphane, CLI, görsel düzenleyici, CMS backend'i ve dashboard. Self-host modunda backend faturalandırmayı tamamen kapatır: koltuk, proje veya depolama sınırı yoktur ve AI kendi sağlayıcı yapılandırmanızla çalışır. Barındırılan Intlayer bulutunda sunucu yönetmek istemeyen ekipler için ücretli planlar vardır.

Yine de iki şey için ödeme yaparsınız: çalıştığı makine ve modelinizin tükettiği token'lar.

- [self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

## Sıkça sorulan sorular

<FAQ>

<Question title="Phrase ile Memsource aynı şey mi?">

Memsource, Ocak 2021'de Phrase'i satın aldı ve iki marka Eylül 2022'de birleşti. Memsource TMS, Phrase TMS oldu; asıl Phrase ürünü ise Phrase Strings oldu.

</Question>

<Question title="Phrase'in açık kaynak bir alternatifi var mı?">

JavaScript uygulamaları için Intlayer, Phrase Strings'in yerini tutar ve Apache-2.0 + Commons Clause altında self-host edilebilir. Belge çevirisi ve klasik TMS iş akışları için Weblate, GPL altında tamamen açık kaynaktır. Tolgee open core'dur: kodun çoğu Apache-2.0'dır, kurumsal özellikler bir lisans anahtarı gerektirir.

</Question>

<Question title="Intlayer mevcut bir stack'e entegre olabilir mi?">

Evet, stack JavaScript ise. Uyumluluk adaptörleri `next-intl`, `vue-i18n`, `react-i18next`, `react-intl` ve Lingui API'lerini korur, senkronizasyon eklentileri de JSON veya PO dosyalarınızı olduğu gibi bırakır.

- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>

<Question title="Phrase ve Intlayer'ı birlikte kullanabilir miyim?">

Evet. Intlayer içeriğini Phrase Strings'in içe aktardığı JSON veya PO dosyalarına yazabilir. Pazarlama belgeleri için Phrase'i tutup uygulamayı geliştiricilerin Intlayer ile yönetmesine bırakabilirsiniz.

</Question>

</FAQ>

## Daha fazlası

- [Crowdin alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)
- [Lokalise alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md)
- [CI/CD'de çevirileri otomatikleştirme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
