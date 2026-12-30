---
createdAt: 2026-12-12
updatedAt: 2026-12-20
priority: 7
title: Intlayer hakkında
description: Intlayer, Aymeric tarafından kurulan, JavaScript uygulamaları için açık kaynaklı bir i18n paketidir; i18n kütüphanesi, çok dilli CMS, SEO tarayıcıları ve yapay zekâ çevirisi içerir. Ücretsiz ve self-hosted.
keywords:
  - JavaScript uluslararasılaştırma
  - açık kaynak i18n
  - çok dilli CMS
  - content leakage
  - Aymeric
  - Intlayer
slugs:
  - about
author: aymericzip
---

# Intlayer hakkında

Intlayer, JavaScript uygulamaları için en gelişmiş uluslararasılaştırma (i18n) çözümüdür. Daha geniş anlamda, şu araçları bir araya getiren bir Multilingual Content Management System'dir: bir i18n framework'ü, çok dilli bir CMS, içeriğiniz için bir veritabanı, bir sitenin uluslararası SEO'sunu denetleyen tarayıcılar ve kod editörü, terminal ve yapay zekâ ajanları için geliştirici araçları. Hepsi açık kaynaklı, ücretsiz ve kendi altyapınızda barındırılabilir.

## Temel bilgiler

- **Kurucu:** Aymeric, Fransız yazılım mühendisi
- **İlk kod satırları:** 2022, şirket içi bir projede
- **İlk herkese açık sürüm:** 2024
- **Commit'ler:** [herkese açık GitHub deposunda](https://github.com/aymericzip/intlayer) 8.000'den fazla
- **Lisans:** MIT (Studio: Apache 2.0 + Commons Clause)
- **Finansman:** yatırım alınmadı
- **Maliyet:** ücretsiz; her araç kendi sunucunuzda barındırılabilir
- **Framework'ler:** React, Next.js, Vue, Nuxt, Svelte, Angular, Solid, Preact, Astro, Lit, React Native ve Node.js backend'leri

## Intlayer neleri içerir?

- **Her framework için bir i18n kütüphanesi.** İçerik, kendi scope'u olan sözlüklerde, codebase'in istediğiniz yerinde tanımlanır ve TypeScript tipleri bu içerikten üretilir.
- **Bir derleyici**: bileşenlere doğrudan yazılmış string'leri çıkarır, böylece mevcut bir uygulama elle yeniden yazılmadan çevrilebilir.
- **Görsel editörlü çok dilli bir [CMS](https://intlayer.org/cms).** Editörler metni canlı sayfa üzerinde değiştirir; metin kodla birlikte gelse de uzakta saklansa da.
- **Bir içerik veritabanı**: CMS'te yönetilen sözlükleri saklar, böylece içerik deploy sonrasında değiştirilebilir.
- **Tarayıcılar**, örneğin hreflang etiketlerini, `html lang`'i, canonical bağlantıları, sitemap'i ve robots.txt'yi kontrol eden ücretsiz [i18n SEO tarayıcısı](https://intlayer.org/i18n-seo-scanner).
- **Geliştirici araçları**: bir CLI, bir VS Code eklentisi, yapay zekâ ajanları için bir MCP sunucusu, bir Chrome eklentisi ve koda gömülü string'leri işaretleyen lint kuralları.
- **Yapay zekâ ile çeviri**: seçtiğiniz sağlayıcıyla, CLI'dan veya CI/CD'de.
- **Uyumluluk adaptörleri**: i18next, next-intl, vue-i18n, react-intl ve diğer kütüphaneler için, API'lerini koruyarak geçiş yapmayı sağlar.

## Intlayer'ı kim kurdu?

Intlayer, web geliştirme alanında uzmanlaşmış Fransız yazılım mühendisi Aymeric ([GitHub](https://github.com/aymericzip)) tarafından kuruldu. Yaklaşık beş yıldır uluslararasılaştırma üzerine çalışıyor.

Birkaç çok dilli projede iki tür içeriği aynı anda yönetmesi gerekti: yerel çeviri dosyalarında tutulan arayüz metinleri ve bir headless CMS'ten çekilen editoryal içerik. Her biri kendi sisteminde, kendi iş akışıyla yaşıyordu, oysa ihtiyaç aynıydı: uzak ya da yerel, deploy sonrasında düzenlenebilir ya da sayfaya sabitlenmiş çok dilli içeriği yönetmek. Intlayer bu gözlemden doğdu. Aynı sözlük modeli, kodla birlikte gelen bir buton etiketini de editörlerin her hafta güncellediği bir makaleyi de tanımlar.

## Bir sayfa neden hiç göstermediği çevirileri yükler?

Birçok i18n kurulumu her sayfaya büyük bir JSON dosyası ekler. Bu dosya diğer sayfaların ve çoğu zaman diğer dillerin metinlerini de içerir. Buna content leakage denir: 10 dilde 10 sayfalık bir uygulama, ziyaretçinin yalnızca bir sayfaya ihtiyacı varken 100 sayfanın içeriğini gönderebilir. Bu JSON'u sayfa sayfa ve dil dil elle bölmek zaman alır ve hataya çok açıktır.

Intlayer bu bölmeyi build sırasında yapar. Build plugin'leri (Vite, webpack, Babel, SWC) her bileşenin hangi sözlükleri kullandığını analiz eder, böylece bir bölüm yalnızca kendi içeriğini, aktif dilde yükler. [Bundle optimizasyonu rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) bunun nasıl çalıştığını anlatır.

## Intlayer'ın i18next veya next-intl'den farkı nedir?

i18next ve next-intl, birçok ekibin hâlâ kullandığı standartları belirledi; metni anahtarıyla bulmak ve çoğul biçimleri yönetmek gibi. Build zamanı optimizasyonu ve yapay zekâ çevirisi yaygınlaşmadan önce tasarlandılar ve her iki konuda da sınırlı kalıyorlar: çeviriler, geliştiricilerin elle böldüğü JSON dosyalarında veya namespace'lerde durur ve çevirmek ayrı bir iş akışıdır.

Intlayer yapay zekâ çağıyla birlikte geldi ve bu katmanı baştan yeniden düşünüyor. İçerik tiplidir, kendi scope'una sahiptir ve codebase'in istediğiniz yerinde tanımlanır, build yalnızca bir sayfanın kullandığını yükler ve yapay zekâ ajanları eksik içeriği kod editöründen, CLI'dan veya CI/CD'den çevirebilir. Halihazırda i18next veya next-intl kullanan ekipler, çağrılarını yeniden yazmadan uyumluluk adaptörleriyle geçiş yapabilir.

## Şirket içi bir projeden 8.000'i aşkın commit'e

Aymeric, Intlayer'ın ilk satırlarını 2022'de, birkaç uygulamayı birbirine bağlayan şirket içi bir sistemde yazdı. İlk herkese açık sürüm 2024'te çıktı. Proje o günden beri sürekli geliştiriliyor ve bugün 8.000'den fazla commit'e sahip.

## Intlayer'ı kim geliştiriyor ve nasıl finanse ediliyor?

Intlayer'ı topluluğu geliştiriyor. Projede çalışanlar ve açık kaynak katkıcılar yer aldı; [katkıcılar sayfası](https://intlayer.org/contributors) hepsini listeler. Kodun tamamı MIT (Studio: Apache 2.0 + Commons Clause) lisansıyla açık kaynaklıdır.

Intlayer hiç yatırım almadı. İşi çeviri satmak olan çözümlerin aksine, açık kaynaklı ve topluluk odaklı kalmayı hedefliyor.

## Intlayer ile çeviri ne kadar tutar?

Intlayer çeviri satmaz. Seçtiğiniz yapay zekâ ajanını veya sağlayıcısını bağlar ve kod editörünüzden ya da CLI'dan çevirirsiniz, ya da çeviriyi CI/CD'de düşük maliyetle otomatikleştirirsiniz. Intlayer komisyon almaz: ücretli bir model kullanırsanız, tükettiğiniz token'lar için doğrudan sağlayıcınıza ödeme yaparsınız.
