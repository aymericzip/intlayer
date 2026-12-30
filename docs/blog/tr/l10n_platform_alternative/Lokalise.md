---
createdAt: 2025-12-18
updatedAt: 2026-12-10
priority: 8
title: "JavaScript Uygulamaları İçin Açık Kaynak Lokalise Alternatifi"
description: "Lokalise artık AI dahil işlenen kelime üzerinden faturalandırıyor. Intlayer, JS uygulamaları için açık kaynak bir alternatif: self-host, kendi AI anahtarlarınız, tipli içerik."
keywords:
  - lokalise alternatifi
  - lokalise rakipleri
  - lokalise fiyatları
  - açık kaynak lokalise alternatifi
  - TMS
slugs:
  - blog
  - l10n-platform-alternative
  - lokalise
history:
  - version: 7.5.0
    date: 2025-12-18
    changes: İlk sürüm
author: aymericzip
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
---

# JavaScript uygulamaları için açık kaynak bir Lokalise alternatifi

Lokalise, geliştiricilerin kullanmaktan şikâyet etmediği çeviri yönetim sistemi (TMS) olarak adını duyurdu: temiz bir editör, sağlam bir API, bir Figma eklentisi ve mobil uygulamalar için over-the-air güncellemeler. Web, iOS ve Android'i tek bir key setinden yayınlayan bir ürün ekibi için bunu hâlâ iyi yapıyor.

Lokalise artık processed words üzerinden faturalandırıyor ve AI çevirisi de buna dahil. Çevirilerinizin çoğunu AI üretiyorsa, model sağlayıcısında çok daha ucuza mal olan bir iş için planınızın kelime başı ücretini ödersiniz.

## İçindekiler

<TOC/>

## Kısa cevap

Şu durumlarda Lokalise'da kalın:

- native iOS ve Android uygulamaları yayınlıyorsanız ve string'lerin over-the-air güncellemelerine güveniyorsanız;
- geliştiriciler kod yazmadan önce tasarımcılar metinleri Figma'da hazırlıyorsa;
- yönetecek altyapısı olmayan, barındırılan bir platform istiyorsanız.

Şu durumlarda Intlayer'a bakın:

- ürününüz React, Next.js, Vue, Nuxt, Svelte, Angular veya başka bir JavaScript framework'ü ile yapılmış bir web uygulamasıysa;
- çevirinin çoğunu AI yapıyorsa ve aslında processed words kotası için ödeme yapıyorsanız;
- içeriğin codebase içinde tipli olmasını istiyorsanız veya self-host etmeniz gerekiyorsa.

## Lokalise bugün nasıl faturalandırıyor

Lokalise planları key'lere veya koltuklara değil, processed words'e dayanır. Yardım merkezine göre, bir işlem temel dilde veya bir hedef dilde içerik oluşturduğunda ya da güncellediğinde, elle, import ile, AI ile veya makine çevirisiyle olsun, kelime sayılır. Silinip yeniden import edilen bir key yeniden sayılır.

10 Aralık 2026'da Lokalise fiyat sayfasında listelenen planlar:

| Plan       | Fiyat         |
| :--------- | :------------ |
| Explorer   | aylık 149 $   |
| Growth     | aylık 379 $   |
| Advanced   | aylık 1.049 $ |
| Enterprise | talep üzerine |

Önce AI ile çeviren bir ekip için, yeni bir AI turunu tetikleyen her kaynak düzenlemesi kelimeleri yeniden sayar ve AI çevirisinin fiyatı modelin gerçek maliyetini değil planı izler.

## Intlayer ile aynı döngü

<iframe title="Web Uygulamanız İçin Görsel Düzenleyici + CMS: Intlayer Açıklaması" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

Intlayer döngüyü repo'nuzun ve CI'ınızın içinde tutar:

- Her bileşenin tüm locale'leri içeren bir `.content.ts` veya JSON dosyası vardır. Tipler üretilir, böylece eksik bir key'i `tsc`, eksik bir locale'i build yakalar.
- `npx intlayer fill` yalnızca yeni veya değişen alanları sağlayıcınıza (OpenAI, Anthropic, Mistral, Gemini) ya da Ollama veya LM Studio üzerinden yerel bir modele gönderir. Bir journal dosyası nelerin zaten çevrildiğini kaydeder, böylece değişmeyen metin asla iki kez gönderilmez.
- Geliştirici olmayanlar metni, uygulamanızın üzerinde çalışan ve değişiklikleri içerik dosyalarına geri yazan görsel düzenleyicide düzenler. Deploy olmadan değişmesi gereken içerikle CMS ilgilenir.
- Intlayer bulutunu kullanabilir ya da CMS ile editörü Docker ile self-host edebilirsiniz. Self-host sürümü Apache-2.0 + Commons Clause'dır; koltuk, kelime veya proje sınırı yoktur.
- `intlayer scan`, yayındaki bir sayfayı `hreflang`, canonical bağlantılar, `<html lang>` ve JavaScript bundle'ına sızan diğer locale içerikleri açısından denetler. Bir TMS bunu kontrol etmez.

- [fill komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
- [görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)
- [self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
- [scan komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/scan.md)

## Yan yana

|                      | Lokalise                                 | Intlayer                                  |
| :------------------- | :--------------------------------------- | :---------------------------------------- |
| Lisans               | Tescilli                                 | MIT (Studio: Apache 2.0 + Commons Clause) |
| Barındırma           | Lokalise bulutu                          | Ücretsiz self-host veya Intlayer bulutu   |
| Faturalandırma       | Processed words, plana göre              | Self-host'ta ücretsiz, model faturanız    |
| AI çevirisi          | Yerleşik, processed words olarak sayılır | Kendi anahtarınız veya yerel model        |
| Doğruluk kaynağı     | Repo ile senkronize Lokalise projesi     | Repo, isteğe bağlı olarak CMS             |
| Tip güvenliği        | i18n kütüphanenize bağlı                 | İçerikten üretilir                        |
| Tasarım araçları     | Figma eklentisi                          | Yok                                       |
| Mobil                | iOS ve Android SDK'ları, over-the-air    | Yalnızca React Native ve Expo             |
| Platformlar          | Hepsi                                    | Yalnızca JavaScript framework'leri        |
| i18n ve SEO denetimi | Hayır                                    | `intlayer scan`, Chrome eklentisi         |

## Intlayer'ın eksik kaldığı yerler

- Yalnızca JavaScript framework'lerini kapsar: native iOS veya Android yok; PHP, Ruby, Python, Java veya .NET yok.
- Tasarım araçlarıyla entegrasyon yoktur, bu yüzden Figma'da yazılan metinlerin elle taşınması gerekir.
- Çeviri belleği veya sözlük yöneticisi yoktur. Terminoloji ve ton `applicationContext` prompt'una yazılır.
- Self-host etmek işletme zamanı ister. Hiçbir şey işletmek istemiyorsanız bulut sürümünü kullanın veya barındırılan bir TMS'te kalın.

## Sıkça sorulan sorular

<FAQ>

<Question title="Geliştiricilerin yönettiği bir ekip için açık kaynak i18n kütüphanesi mi daha iyi, TMS mi?">

Metinleri geliştiricilerin yazıp gözden geçirdiği bir ekipte, CLI'da AI çevirisi olan bir kütüphane genelde kazanır: tek doğruluk kaynağı, senkronizasyon yok ve her key'de tipler. İçeriğin çoğunu geliştirici olmayanlar çeviriyorsa veya ürün kütüphanenin kapsamadığı platformlara yayılıyorsa TMS yerini hak eder.

</Question>

<Question title="Lokalise'ın başlıca rakipleri hangileri?">

Barındırılan TMS'ler: Crowdin, Phrase, Transifex, Smartling. Açık kaynak: GPL altında Weblate ve open core olan Tolgee. AI ile çeviren JavaScript uygulamaları için Intlayer, TMS'in yerine bir kütüphane, bir CLI ve self-host edilebilen bir CMS koyar.

</Question>

<Question title="Ops ekibi olmayan bir startup için hangi çeviri platformu uygun?">

Barındırılan bir platform. Intlayer'da bu bulut sürümü ya da yalnızca CLI demektir: `fill` ve `test` mevcut CI'ınızda sunucu olmadan çalışır. Self-host ücretsizdir ama yedekler ve güncellemeler sizin sorumluluğunuza geçer.

</Question>

<Question title="Bileşenlerimi yeniden yazmadan Lokalise'dan geçebilir miyim?">

Evet. Dosyalarınızı Lokalise'dan indirin, ardından kütüphanenizin uyumluluk adaptörünü (`react-i18next`, `next-intl`, `vue-i18n`, `react-intl`, Lingui) ya da JSON senkronizasyon eklentisini kullanın. Bileşenleriniz mevcut API'lerini korur.

- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)
- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)

</Question>

</FAQ>

## Daha fazlası

- [Crowdin alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/crowdin.md)
- [Phrase alternatifi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/l10n_platform_alternative/phrase.md)
- [CI/CD'de çevirileri otomatikleştirme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18n_in_ci_cd_pipelines.md)
- [Eksik çevirileri tespit etme](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/detecting_missing_translations.md)
