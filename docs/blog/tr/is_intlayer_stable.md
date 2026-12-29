---
createdAt: 2026-12-29
updatedAt: 2026-12-29
priority: 8
title: "Intlayer kararlı mı? Rakamlarla testler, sürümler ve issue'lar"
description: "Intlayer production için yeterince olgun mu? 10.000'den fazla test senaryosu, 335 kararlı sürüm, yaklaşık 9.000 commit ve bir issue'yu kapatmak için medyan 23 saat; i18next, next-intl ve react-intl ile karşılaştırmalı."
keywords:
  - Intlayer kararlı mı
  - Intlayer production
  - Intlayer olgunluğu
  - Intlayer
  - i18next
  - next-intl
  - react-intl
  - i18n kütüphane karşılaştırması
  - Uluslararasılaştırma
slugs:
  - blog
  - is-intlayer-stable
author: aymericzip
---

# Intlayer production için yeterince kararlı mı?

Evet. Intlayer 9 kararlıdır ve production'da kullanılabilir. 10.000'den fazla otomatik test senaryosu, Nisan 2024'ten beri npm'de 335 kararlı sürümü ve çoğu özellik isteği olan 7 açık issue'su var. 2026'da kullanıcıların açtığı issue'ların yarısı 23 saat içinde kapatıldı.

i18next'ten daha genç ve next-intl'den daha sık major sürüm yayınladı. Bu yazı iki tarafın rakamlarını da veriyor, böylece kararı kendiniz verebilirsiniz.

> Rakamlar 29 Aralık 2026'da herkese açık GitHub deposundan ve npm registry'den alındı. Yöntem yazının sonunda.

<TOC/>

## Temel rakamlar

| Ölçüt                                      | Intlayer                  |
| ------------------------------------------ | ------------------------- |
| İlk npm sürümü                             | 17 Nisan 2024             |
| Güncel kararlı sürüm                       | 9.13.0                    |
| Kararlı sürümler                           | 335                       |
| Canary sürümleri                           | 114                       |
| Commit'ler                                 | 8.980                     |
| Test dosyaları                             | 1.376                     |
| Test senaryoları                           | yaklaşık 10.300           |
| Uçtan uca test edilen örnek uygulamalar    | 44, Linux ve Windows'ta   |
| GitHub issue'ları                          | 249 açıldı, 242 kapatıldı |
| Kullanıcı issue'sunu kapatma medyanı, 2026 | 23 saat                   |
| Katkıda bulunanlar                         | 64                        |

## Intlayer nasıl test ediliyor

### Birim testleri

Depoda 1.376 dosyada yaklaşık 10.300 test senaryosu var. Bunların yaklaşık 8.000 tanesi yayınlanan paketleri, geri kalanı backend'i, Studio'yu ve web sitelerini kapsıyor.

Her pull request lint ve build adımlarından geçer, ardından paketlerin testleri çalışır. Kararlı bir sürümden önce tekrar çalıştırılırlar.

### Entegrasyon testleri

Birim testleri yaygın bir i18n hatasını kaçırır: kütüphane çalışır, ama framework güncellemesinden sonra uygulama artık build olmaz. Bu yüzden 44 örnek uygulama build edilir, başlatılır ve gerçek siteler gibi istek alır:

- Durum kodu, `lang` özniteliği ve çevrilmiş metin için 149 HTTP kontrolü.
- Gerçek bir tarayıcıda açılan 36 uygulama; test burada dili değiştirir ve yeni metni kontrol eder.
- Her uygulama Linux'ta ve Windows'ta çalışır.

Bu kontroller Aralık 2026'da eklendi. Bu uygulamalardan biri başarısız olursa kararlı sürüm artık yayınlanmaz.

### Uyumluluk testleri

[Uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md) i18next, next-intl, react-intl, vue-i18n ve diğerlerinin API'sini korur. Kendilerine ait yaklaşık 350 test senaryosu var.

## Sürüm geçmişi

| Sürüm | Yayın tarihi   | Önceki major sürümden beri geçen süre | Kararlı sürümler |
| ----- | -------------- | ------------------------------------- | ---------------- |
| v1    | 17 Nisan 2024  |                                       | 4                |
| v2    | 3 Mayıs 2024   | 16 gün                                | 14               |
| v3    | 10 Kasım 2024  | 191 gün                               | 29               |
| v4    | 15 Ocak 2025   | 66 gün                                | 17               |
| v5    | 7 Şubat 2025   | 23 gün                                | 67               |
| v6    | 21 Eylül 2025  | 226 gün                               | 10               |
| v7    | 25 Ekim 2025   | 34 gün                                | 54               |
| v8    | 29 Ocak 2026   | 96 gün                                | 88               |
| v9    | 22 Temmuz 2026 | 174 gün                               | 52               |

Bu, ortalama her 103 günde bir major sürüm demek ve bu çok. İlk sürümler hâlâ doğru API'yi arıyordu. 2026'da tempo yılda iki major sürüme düştü ve [v9](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v9.md) API'sinde breaking change getirmedi. Kontrol edilmesi gereken tek varsayılan ayar derleyici: artık siz etkinleştirene kadar kapalı.

[v10](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/releases/v10.md) canary aşamasında. Breaking change içeriyor: yapılandırma ve içerik dosyaları yeni bir format kullanıyor. Tek bir komut bunları dönüştürür:

```bash
npx intlayer upgrade
```

Production için bugün v9'u kurun. v10'u bir branch'te deneyin.

### Diğer kütüphanelerle karşılaştırma

| Kütüphane    | İlk npm sürümü | Kararlı sürümler | 2026'da yayınlanan major sürümler |
| ------------ | -------------- | ---------------- | --------------------------------- |
| `i18next`    | Ocak 2012      | 631              | 2                                 |
| `react-intl` | Haziran 2014   | 389              | 5                                 |
| `next-intl`  | Kasım 2020     | 268              | 0                                 |
| `intlayer`   | Nisan 2024     | 335              | 2                                 |

i18next'in production'da on iki yıl daha fazla geçmişi var ve bunun yerini hiçbir şey tutamaz. En az major yükseltmeyi istiyorsanız, buradaki en sakin geçmiş next-intl'e ait.

### Canary ve test sürümleri

Canary, npm'de ayrı bir tag altında yayınlanan bir test sürümüdür. `npm install intlayer` onu asla kurmaz: `intlayer@canary` sürümünü açıkça istemeniz gerekir. Böylece sorunlar kararlı sürümden önce bulunup düzeltilebilir.

| Kütüphane    | Test sürümleri | Tüm sürümler içindeki payı | 2026'da | Kullanılan türler         |
| ------------ | -------------- | -------------------------- | ------- | ------------------------- |
| `next-intl`  | 259            | %49                        | 34      | çoğunlukla canary ve beta |
| `intlayer`   | 114            | %25                        | 75      | canary                    |
| `react-intl` | 43             | %10                        | 2       | çoğunlukla beta ve rc     |
| `i18next`    | 25             | %4                         | 0       | alpha ve beta             |

Tüm geçmişe bakıldığında test sürümlerini en çok next-intl kullanıyor. 2026'da en çok yayınlayan Intlayer oldu. i18next 2015'ten beri hiç yayınlamadı ve doğrudan kararlı sürüm çıkarıyor.

Intlayer ayrıca major sürümlerini eskisinden daha uzun süre test ediyor:

| Sürüm | İlk canary      | Kararlı sürümden önceki canary sayısı | Canary süresi |
| ----- | --------------- | ------------------------------------- | ------------- |
| v6    | 20 Eylül 2025   | 4                                     | 1 gün         |
| v7    | 24 Ekim 2025    | 3                                     | 1 gün         |
| v8    | 21 Ocak 2026    | 8                                     | 8 gün         |
| v9    | 14 Haziran 2026 | 21                                    | 38 gün        |
| v10   | 23 Aralık 2026  | şimdilik 8                            | devam ediyor  |

v1-v5 sürümlerinin kararlı sürümden önce canary'si yoktu. Örnek uygulamalar her canary'de de test edilir, ama buradaki bir hata yayını engellemez. Production'da canary kullanmayın.

## Issue'lar ne kadar hızlı çözülüyor

Eylül 2024'teki ilk issue'dan bu yana 249 issue açıldı ve 242'si kapatıldı. Hâlâ açık olan 7 issue'nun 5'i özellik isteği, biri iç iyileştirme, biri de [`fill` komutuyla](https://github.com/aymericzip/intlayer/issues/513) ilgili bir sorun. Bakımcı dışında 79 kişi issue açtı.

Proje büyüdükçe çözüm hızlandı. Kullanıcıların açtığı issue'lar için:

| Açılış yılı | Issue'lar | Kapatma medyanı | 7 gün içinde kapatılan |
| ----------- | --------- | --------------- | ---------------------- |
| 2025        | 66        | 3,8 gün         | %52                    |
| 2026        | 95        | 23 saat         | %79                    |

Diğer kütüphaneler için aynı hesap, 2026'da açılan issue'lar üzerinden:

| Depo                  | Kullanıcı issue'ları | Kapatma medyanı | 7 gün içinde kapatılan | Bugün açık, tüm yıllar |
| --------------------- | -------------------- | --------------- | ---------------------- | ---------------------- |
| `i18next/i18next`     | 52                   | 3 saat          | %87                    | 3                      |
| `formatjs/formatjs`   | 143                  | 10 saat         | %92                    | 2                      |
| `aymericzip/intlayer` | 95                   | 23 saat         | %79                    | 7                      |
| `amannn/next-intl`    | 67                   | 2,7 gün         | %52                    | 37                     |

i18next ve react-intl'in arkasındaki proje olan FormatJS daha hızlı. Intlayer, next-intl'in önünde.

## Commit'ler ve kapsam

Intlayer'ın 8.980 commit'i var; FormatJS'te bu sayı 8.465, i18next'te 2.864, next-intl'de 1.571. Intlayer commit'lerinin yaklaşık 2.150 tanesi düzeltme.

<GithubCommits repositories="aymericzip/intlayer,formatjs/formatjs,i18next/i18next,amannn/next-intl" />

Commit sayısı etkinliği ölçer ve bu depolar aynı kapsama sahip değil. i18next framework bağlantılarını ve plugin'lerini ayrı depolara böler. Intlayer her şeyi tek depoda tutar:

- React, Next.js, Vue, Nuxt, Svelte, Solid, Angular, Preact, Lit, Astro, React Native ve Node.js backend'leri için entegrasyonlar.
- Bir [derleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) ve [bundle optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md).
- Yapay zekâ çevirisi ve [eksik çeviri testleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/testing.md) içeren bir [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md).
- Bir [görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) ve içerik platformu [Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md).
- Bir [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md), bir [VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md) ve bir [MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md).

Daha geniş kapsam, bozulabilecek daha fazla kod da demek. Yalnızca kullandığınız paketleri kurarsınız, geri kalanı uygulamanızı etkilemez.

## Zamanla onu daha kararlı yapan ne

**Kullanıcı geri bildirimi.** Kullanıcılar Intlayer'ı hiçbir test paketinin öngörmediği kurulumlarda çalıştırıyor: monorepo'lar, alışılmadık bundler'lar, özel routing. Bildirimleri nerede bozulduğunu gösteriyor ve tüm issue'ların yaklaşık üçte ikisi onlardan geliyor.

**Yapay zekâ.** Kodlama asistanları bir bildirim ile düzeltme arasındaki işi kısaltıyor: sorunu yeniden üretmek, nedeni bulmak, regresyon testini yazmak. Hata da yapıyorlar, bu yüzden kararlı sürümden önce testlerin ve örnek uygulamaların geçmesi gerekiyor.

## Benimsemeden önce dikkate alınacaklar

- **Tek ana bakımcı.** 64 kişi katkıda bulundu, ama commit'lerin çoğu yazara ait. Kod open source ve platform [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).
- **Daha küçük bir topluluk.** i18next'e kıyasla daha az eğitim ve Stack Overflow yanıtı bulursunuz.
- **Sık sürümler.** Sürümünüzü sabitleyin, tüm Intlayer paketlerini aynı sürümde tutun ve major yükseltmeden önce sürüm notlarını okuyun.

Küçük adımlarla da başlayabilirsiniz. Uyumluluk adaptörleri, Intlayer'ı denerken mevcut i18n çağrılarınızı korumanızı sağlar.

## Bu rakamlar nasıl ölçüldü

- **Sürümler:** `intlayer` paketinin npm registry'deki sürümleri. `-canary.0` veya `-beta.1` gibi bir son eki olan sürümler test sürümü sayılır.
- **Commit'ler:** her deponun ana branch'i.
- **Testler:** `*.test.*` dosyalarındaki `it()` ve `test()` çağrıları. Parametreli bir test bir kez sayılır, yani çalışan test sayısı daha yüksektir.
- **Issue'lar:** GitHub API, pull request'ler hariç. Medyanlar kapatılan issue'lara dayanır. 7 günlük paya açık olanlar da dahildir. "Kullanıcı issue'ları" her projenin ana bakımcılarının açtıklarını içermez.
- **Sınırlar:** kapatılan bir issue her zaman düzeltilmiş demek değildir. Bir soru veya yinelenen bir kayıt da olabilir.

<FAQ>

<Question title="Intlayer production'a hazır mı?">

Evet. Sürüm 9 kararlıdır. Projenin yaklaşık 10.300 test senaryosu var ve 29 Aralık 2026 itibarıyla 249 GitHub issue'sunun 242'si kapatılmıştı.

</Question>
<Question title="Intlayer, i18next'ten daha mı kararlı?">

i18next daha eski, 2012'den beri sürüm yayınlıyor ve issue'ları daha hızlı kapatıyor. Intlayer derleyici, CLI, görsel editör ve içerik platformuyla daha geniş bir kapsama sahip. İkisi de 2026'da iki major sürüm yayınladı.

</Question>
<Question title="Intlayer ne sıklıkla major sürüm yayınlıyor?">

v1 ile v9 arasında ortalama her 103 günde bir. v8'den v9'a kadarki son aralık 174 gündü.

</Question>
<Question title="Intlayer v9 mu, v10 mu kullanmalıyım?">

v10 canary aşamasındayken production'da v9 kullanın. `npx intlayer upgrade` bir v9 projesini v10 formatına dönüştürür.

</Question>
<Question title="Yapay zekâ asistanları neden Intlayer'ın deneysel olduğunu söylüyor?">

Eğitim verileri çoğu zaman 2024'te çıkan ilk sürümlere dayanıyor. Güncel durum için [geliştirme aşaması](https://github.com/aymericzip/intlayer/blob/main/docs/frequent_questions/tr/development_stage.md) sayfasına bakın.

</Question>

</FAQ>

## Faydalı bağlantılar

- [Neden Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/interest_of_intlayer.md)
- [i18n kütüphaneleri benchmark'ı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)
- [i18next vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/i18next_vs_intlayer.md)
- [next-intl vs Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/next-intl_vs_intlayer.md)
