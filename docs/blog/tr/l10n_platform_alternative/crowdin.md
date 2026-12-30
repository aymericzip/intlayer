---
createdAt: 2025-12-18
updatedAt: 2026-12-27
priority: 8
title: "JavaScript Uygulamaları İçin Açık Kaynak Crowdin Alternatifi"
description: "Crowdin'e daha ucuz bir alternatif mi arıyorsunuz? Intlayer açık kaynaklıdır, ücretsiz self-host edilir ve kendi AI anahtarlarınızla çeviri yapar."
keywords:
  - crowdin alternatifi
  - crowdin alternatifleri
  - açık kaynak crowdin alternatifi
  - crowdin fiyatları
  - crowdin vs lokalise
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - crowdin
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: İlk sürüm
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript uygulamaları için açık kaynak bir Crowdin alternatifi

Crowdin olgun bir çeviri yönetim sistemidir (TMS). Neredeyse her dosya formatını okur, büyük bir çevirmen topluluğu vardır ve herkese açık açık kaynak projeler için ücretsizdir. Bir mobil uygulamayı, bir PHP backend'i ve bir yardım merkezini tek yerden yerelleştiriyorsanız, yerine başka bir şey koymak zordur.

Bu sayfa daha dar bir durumu ele alıyor: çevirilerin çoğunu artık bir AI modelinin ürettiği ve geliştiricilerin bunları gözden geçirdiği bir JavaScript veya TypeScript uygulaması. Bu durumda barındırılan bir TMS, bir senkronizasyon adımı, kelime başına bir fatura ve kodun yanında içeriğinizin ikinci bir kopyasını ekler.

## İçindekiler

<TOC/>

## Kısa cevap

Şu durumlarda Crowdin'de kalın:

- JavaScript dışı içerik de çeviriyorsanız: Android XML, iOS strings, PHP, Office belgeleri;
- gönüllü veya ajans çevirmenleri her gün Crowdin editöründe çalışıyorsa;
- projeniz herkese açık ve açık kaynaksa, Free plan onu karşılıyorsa.

Şu durumlarda Intlayer'a bakın:

- uygulamanız React, Next.js, Vue, Nuxt, Svelte, Angular, Solid veya başka bir JavaScript framework'ü üzerinde çalışıyorsa;
- çevirinin çoğunu AI yapıyorsa ve kelime başına ücret alan bir platform yerine doğrudan model sağlayıcısına ödemeyi tercih ediyorsanız;
- self-host etmeniz gerekiyorsa veya içeriğin tipli olmasını ve codebase içinde gözden geçirilmesini istiyorsanız.

## Crowdin'in maliyeti

Crowdin hosted words üzerinden faturalandırır: kaynak dosyalarınızdaki kelimeler, hedef dil sayısıyla çarpılır. 10 hedef dilli bir projedeki 500 kelimelik bir dosya 5.000 hosted words tüketir.

10 Aralık 2026 tarihinde Crowdin fiyat sayfasında listelenen planlar:

| Plan     | Fiyat (yıllık faturalandırma) | Hosted words                                  |
| :------- | :---------------------------- | :-------------------------------------------- |
| Free     | 0 $                           | 40.000, bir özel proje, herkese açık projeler |
| Pro      | aylık 75 $'dan başlayan       | 80.000                                        |
| Team     | aylık 450 $'dan başlayan      | 500.000                                       |
| Business | talep üzerine                 | özel                                          |

10 dilde 8.000 kaynak kelimesi olan bir uygulama Pro planı zaten doldurur ve her yeni locale tüm kaynağı yeniden ekler.

## Crowdin ve i18n kütüphaneleri

Crowdin, JavaScript i18n ekosisteminin önemli bir kısmını finanse ediyor:

- `next-intl`, 4.15 sürümüne kadar README dosyasında Crowdin'i partner olarak gösterdi;
- Lingui'nin README dosyasında bir Crowdin partner logosu var ve projenin en aktif ikinci committer'ı Crowdin'de engineering lead;
- Crowdin, GitHub'da `vue-i18n` maintainer'ına sponsor oluyor.

Crowdin bu projeleri satın almadı, hepsi MIT lisansıyla kalıyor. Bu finansman projeleri ayakta tutuyor, aynı zamanda roadmap'lerini de etkiliyor. Crowdin, platformunda saklanan ve işlenen kelimelerden para kazanıyor. Uygulamanızı ücretsiz, kendi repo'nuzda ve kendi modelinizle çeviren bir kütüphane onun ana ürünüyle rekabet ederdi.

Intlayer kelime başına hiçbir şey satmıyor. `fill` komutu modeli kendi anahtarınızla çağırır ve self-host edilen CMS, bulut sürümüyle aynı koddur, sınırsızdır.

## Intlayer'ın farkı

<iframe title="Web Uygulamanız İçin Görsel Düzenleyici + CMS: Intlayer Açıklaması" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer bir i18n kütüphanesi olarak başladı ve etrafında bir CMS gelişti. Bir TMS'in yerini tutan parçalar:

- Her bileşen içeriğini yanındaki bir `.content.ts` veya JSON dosyasında tanımlar. Tipler bu içerikten üretilir, bu yüzden eksik bir locale build'i kırar ve senkronize tutulacak uzak bir proje yoktur.
- `npx intlayer fill`, yeni veya değişen alanları kendi OpenAI, Anthropic, Mistral veya Gemini anahtarınızla ya da Ollama veya LM Studio üzerinden yerel bir modelle çevirir. Sağlayıcıya doğrudan ödersiniz.
- CMS ve görsel düzenleyici Docker imajları olarak gelir: tek bir all-in-one container veya bir Compose stack. Hepsi Apache-2.0 + Commons Clause lisanslıdır; koltuk, kelime veya proje sınırı yoktur.
- Görsel düzenleyicide çalışan uygulamanızdaki bir metne tıklayıp düzenlersiniz. Değişiklik doğru içerik dosyasına geri yazılır ve olağan review sürecinizden geçer.
- CI'da `intlayer test` eksik çevirileri listeler, `intlayer scan` ise yayındaki bir sayfayı denetler: `hreflang`, canonical bağlantılar, `<html lang>` ve JavaScript'te diğer locale'lerden ne kadar içerik taşındığı.
- Uyumluluk adaptörleri `next-intl`, `vue-i18n`, Lingui, `react-i18next` ve `react-intl` API'lerini korur, JSON veya PO dosyalarınız da yerinde kalır.

- [self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [scan komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/scan.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

## Yan yana

|                      | Crowdin                                         | Intlayer                                  |
| :------------------- | :---------------------------------------------- | :---------------------------------------- |
| Lisans               | Tescilli platform, açık kaynak CLI ve SDK'lar   | MIT (Studio: Apache 2.0 + Commons Clause) |
| Barındırma           | Crowdin bulutu                                  | Ücretsiz self-host veya Intlayer bulutu   |
| Faturalandırma       | Hosted words, plana göre                        | Self-host'ta ücretsiz, model faturanız    |
| AI çevirisi          | Yerleşik, Crowdin planlarıyla                   | Kendi anahtarınız veya yerel model        |
| Doğruluk kaynağı     | Repo ile senkronize Crowdin projesi             | Repo, isteğe bağlı olarak CMS             |
| Tip güvenliği        | i18n kütüphanenize bağlı                        | İçerikten üretilir                        |
| Bağlam içi düzenleme | Evet                                            | Evet, içerik dosyalarına geri yazar       |
| Dosya formatları     | Onlarca: JSON, XLIFF, PO, Android, iOS, Office… | JSON, PO, `.content.ts`, Markdown         |
| Platformlar          | Hepsi                                           | Yalnızca JavaScript framework'leri        |
| İnsan çevirmenler    | Tedarikçi pazaryeri ve topluluk                 | Kendi gözden geçirenleriniz               |
| i18n ve SEO denetimi | Hayır                                           | `intlayer scan`, Chrome eklentisi         |

## Intlayer'ın eksik kaldığı yerler

- Yalnızca JavaScript framework'lerini kapsar. PHP, Ruby, Python, Java, .NET, native iOS veya native Android desteği yoktur. React Native ve Expo desteklenir.
- Çeviri belleği, sözlük yöneticisi veya tedarikçi pazaryeri yoktur. Terminoloji ve ton, AI yapılandırmasındaki `applicationContext` prompt'una yazılır.
- Self-host etmenin lisans maliyeti yoktur, ancak yedekler, güncellemeler, mail sunucusu ve model faturası size aittir.
- Ekosistem daha küçüktür. Crowdin'in tasarım araçları, yardım merkezleri ve çeviri ajanslarıyla yıllara dayanan entegrasyonları vardır.

## Crowdin'den geçiş

<Steps>
<Step number={1} title="Çevirilerinizi son bir kez indirin">

Repo'nuzda her locale'in en güncel sürümü olsun diye `crowdin download` çalıştırın.

</Step>
<Step number={2} title="Mevcut kütüphanenizi koruyun">

Kütüphanenizin uyumluluk adaptörünü veya JSON ya da PO senkronizasyon eklentisini kurun. Bileşenler ve mesaj dosyaları olduğu gibi kalır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)

</Step>
<Step number={3} title="Önce kendi makinenizde, sonra CI'da çevirin">

`intlayer.config.ts` içine bir AI sağlayıcısı ekleyin, `npx intlayer fill` çalıştırın ve diff'i gözden geçirin. Ardından aynı komutu her pull request'te CI'da çalıştırın.

- [CI/CD kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)

</Step>
<Step number={4} title="Gerekirse geliştirici olmayanlara bir editör verin">

Geliştiricilerin sorumlu olduğu içerik için görsel düzenleyiciyi başlatın veya pazarlama ekibinin içeriği için CMS'i self-host edin.

</Step>
</Steps>

<iframe title="Intlayer kullanarak next-intl JSON çevirilerinizi nasıl otomatikleştirirsiniz" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Sıkça sorulan sorular

<FAQ>

<Question title="Crowdin açık kaynak mı?">

Hayır. Platform tescillidir. CLI'ı ve birkaç SDK'sı GitHub'da açık kaynaktır, herkese açık açık kaynak projeler de platformu ücretsiz kullanabilir.

</Question>

<Question title="Crowdin'in ücretsiz bir alternatifi var mı?">

JavaScript uygulamaları için self-host edilen Intlayer ücretsizdir ve kullanım sınırı yoktur; yalnızca AI sağlayıcınıza ödersiniz. Her tür dosya formatı için Weblate, GPL lisanslı tamamen açık kaynak bir TMS'tir ve Crowdin'in çalışma şekline daha yakındır. Tolgee ise open core'dur: kodun çoğu Apache-2.0'dır, kurumsal özellikler bir lisans anahtarı gerektirir.

</Question>

<Question title="İnsan çevirmen yerine AI kullanan daha ucuz bir Crowdin alternatifi var mı?">

Evet. Intlayer'da AI çağrısı doğrudan makinenizden veya CI'dan sağlayıcınıza gider. Böylece bir çeviri, modelin token'lar için aldığı ücret kadar tutar, kelime başına ek ücret yoktur.

</Question>

<Question title="Crowdin mi, Lokalise mi?">

İkisi de kelime üzerinden faturalandıran barındırılan TMS'lerdir, ama sayaçları farklıdır. Crowdin hosted words sayar, yani saklanan kelimeler çarpı hedef diller. Lokalise processed words sayar, yani AI veya makine çevirisiyle olanlar dahil oluşturulan ya da güncellenen her kelime. Sabit içerik Lokalise modelinin, sık güncellemeler Crowdin modelinin işine gelir. [Lokalise alternatifine](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md) bakın.

- [Lokalise alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md)

</Question>

<Question title="next-intl, Lingui veya vue-i18n'i koruyabilir miyim?">

Evet. Uyumluluk adaptörleri API'lerini korur. Önce CLI, editör ve CMS'i benimseyip bileşenleri isterseniz daha sonra taşıyabilirsiniz.

</Question>

</FAQ>

## Daha fazlası

- [Phrase alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/phrase.md)
- [Lokalise alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/Lokalise.md)
- [CI/CD'de çevirileri otomatikleştirme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_in_ci_cd_pipelines.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
- [React için en iyi i18n kütüphanesi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/how_to_pick_react_i18n_library.md)
