---
createdAt: 2026-12-23
updatedAt: 2026-12-31
priority: 8
title: "Intlayer Studio'da gezinme: her sayfa ve ayar nerede"
description: "Her görev için doğru Intlayer Studio URL'sini bulun: erişim anahtarı oluşturma, üye ekleme, sözlük yönetimi, ortam değiştirme, plan değiştirme veya hesap silme."
keywords:
  - Intlayer Studio
  - Gezinme
  - Kontrol paneli
  - Erişim anahtarları
  - Üyeler
  - Sözlükler
  - Hesap ayarları
  - CMS
slugs:
  - doc
  - concept
  - studio
  - navigation
author: aymericzip
---

# Intlayer Studio'da gezinme

[Intlayer Studio](https://studio.intlayer.org)'daki her görevin doğrudan URL'si.

Kendi sunucunuzda mı barındırıyorsunuz? `https://studio.intlayer.org` yerine kendi URL'nizi yazın. Yollar aynıdır.

## İçindekiler

<TOC/>

## Başlamadan önce: organizasyon, proje, ortam

Studio'nun üç düzeyi vardır:

- **Organizasyon**, üyeleri, planı ve projeleri barındırır.
- **Proje**, bir uygulamanın içeriğini, erişim anahtarlarını ve yapılandırmasını barındırır.
- **Ortam** (`production`, `staging`…), bir projenin içeriğinin kendi sürümünü tutar.

Studio URL'leri proje adını içermez. **Her sayfa üst çubukta seçili organizasyonu, projeyi ve ortamı gösterir**: bir bağlantı yanlış içeriği açıyorsa önce bunları kontrol edin.

<StudioView page="overview" highlight="projects" />

## Göreve göre sayfa bulma

### Hesap

| Şunu yapmak istiyorum…                     | Gidilecek yer                                                                   |
| ------------------------------------------ | ------------------------------------------------------------------------------- |
| Oturum açmak                               | [/auth/login](https://studio.intlayer.org/auth/login)                           |
| Hesap oluşturmak                           | [/auth/register](https://studio.intlayer.org/auth/register)                     |
| Unutulan parolayı sıfırlamak               | [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) |
| Adımı, avatarımı veya parolamı değiştirmek | [/profile](https://studio.intlayer.org/profile)                                 |
| 2FA açmak veya passkey eklemek             | [/profile](https://studio.intlayer.org/profile)                                 |
| GitHub, GitLab veya Google bağlamak        | [/profile](https://studio.intlayer.org/profile), **Bağlı Hesaplar**             |
| Hesabımı silmek                            | [/profile](https://studio.intlayer.org/profile), en altta **Hesabı sil**        |

Bkz. [Hesabınızı yönetme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/account.md).

### Proje

| Şunu yapmak istiyorum…                                 | Gidilecek yer                                                                 |
| ------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Proje oluşturmak, açmak veya yeniden adlandırmak       | [/projects](https://studio.intlayer.org/projects)                             |
| Erişim anahtarı oluşturmak, yenilemek, silmek          | [/projects#access-keys](https://studio.intlayer.org/projects#access-keys)     |
| Projeye üye eklemek, erişimini sınırlamak              | [/projects#members](https://studio.intlayer.org/projects#members)             |
| Dilleri veya uygulama URL'sini değiştirmek             | [/projects#configuration](https://studio.intlayer.org/projects#configuration) |
| Ortam oluşturmak, taşımak veya silmek                  | [/projects#general](https://studio.intlayer.org/projects#general)             |
| Kendi yapay zeka anahtarımı kullanmak, auto-fill açmak | [/projects#ai](https://studio.intlayer.org/projects#ai)                       |
| Git repository'si, CI veya webhook bağlamak            | [/projects#repository](https://studio.intlayer.org/projects#repository)       |
| Günlük yapay zeka kullanımını ve depolamayı görmek     | [/projects#usage](https://studio.intlayer.org/projects#usage)                 |
| Projeyi silmek                                         | [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone)     |

Bkz. [Projeleri yönetme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md) ve [Erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md).

### Organizasyon

| Şunu yapmak istiyorum…                      | Gidilecek yer                                                                     |
| ------------------------------------------- | --------------------------------------------------------------------------------- |
| Organizasyonu yeniden adlandırmak           | [/organization#general](https://studio.intlayer.org/organization#general)         |
| Üye davet etmek, kaldırmak, rol değiştirmek | [/organization#members](https://studio.intlayer.org/organization#members)         |
| Plan değiştirmek, faturaları görmek         | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| Yapay zeka kredilerini ve depolamayı görmek | [/organization#plan](https://studio.intlayer.org/organization#plan)               |
| SSO kurmak                                  | [/organization#security](https://studio.intlayer.org/organization#security)       |
| E-postaları kendi sağlayıcımdan göndermek   | [/organization#email](https://studio.intlayer.org/organization#email)             |
| Organizasyonu silmek                        | [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) |

Bkz. [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md) ve [Organizasyonunuzu yönetme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/organization.md).

### İçerik

| Şunu yapmak istiyorum…                               | Gidilecek yer                                              |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| Çeviri ilerlemesini görmek                           | [/](https://studio.intlayer.org), **Genel bakış** sayfası  |
| Sözlük oluşturmak, düzenlemek veya silmek            | [/dictionary](https://studio.intlayer.org/dictionary)      |
| Tek bir sözlük açmak                                 | `/dictionary/<dictionary-key>`                             |
| Birkaç sözlüğü yan yana çevirmek                     | [/translate](https://studio.intlayer.org/translate)        |
| İçeriği doğrudan sitemde düzenlemek                  | [/editor](https://studio.intlayer.org/editor)              |
| Koleksiyonları yönetmek                              | [/collection](https://studio.intlayer.org/collection)      |
| Varyantları yönetmek                                 | [/variants](https://studio.intlayer.org/variants)          |
| Etiketlerle yapay zekaya talimat vermek              | [/tags](https://studio.intlayer.org/tags)                  |
| Yapay zekânın uyduğu sözlükçeyi belirlemek           | [/glossary](https://studio.intlayer.org/glossary)          |
| Görsel yüklemek                                      | [/assets](https://studio.intlayer.org/assets)              |
| Tabloları ve kayıtları incelemek                     | [/database](https://studio.intlayer.org/database)          |
| Kayıtları içe veya dışa aktarmak                     | `/database/<table>`                                        |
| Başka bir listeyi JSON olarak içe veya dışa aktarmak | Araç çubuğundaki **JSON içe aktar** ve **JSON dışa aktar** |
| Bir tablonun şemasını okumak                         | `/database/<table>/schema`                                 |
| Bir tabloyu boşaltmak veya silmek                    | `/database/<table>/settings`                               |

Bkz. [İçeriği yönetme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/content.md) ve [Intlayer Database](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_database.md).

### Yayınlama ve ölçüm

| Şunu yapmak istiyorum…                     | Gidilecek yer                                                               | Kılavuz                                                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Feature flag açıp kapatmak                 | [/flags](https://studio.intlayer.org/flags)                                 | [Feature flag'ler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/feature_flags.md)                     |
| A/B testini görmek veya başlatmak          | [/experiments](https://studio.intlayer.org/experiments)                     | [A/B testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md)                               |
| A/B testi oluşturmak                       | [/experiments/new](https://studio.intlayer.org/experiments/new)             | [A/B testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md)                               |
| Ziyaretçileri, sayfaları ve dilleri görmek | [/analytics](https://studio.intlayer.org/analytics)                         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)                                 |
| `track()` ile gönderilen hedefleri görmek  | [/analytics#signals](https://studio.intlayer.org/analytics#signals)         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)                                 |
| Dönüşüm hunisi oluşturmak                  | [/analytics#funnels](https://studio.intlayer.org/analytics#funnels)         | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#huniler)                         |
| Analytics verilerini silmek                | [/analytics#danger-zone](https://studio.intlayer.org/analytics#danger-zone) | [Analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#verileri-silme)                  |
| Bir A/B testinin sonuçlarını sıfırlamak    | `/experiments/<experiment-key>/setup`                                       | [A/B testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md#calısan-bir-deneyi-degistirme) |
| Sitemi i18n SEO sorunları için taramak     | [/scanner](https://studio.intlayer.org/scanner)                             |                                                                                                                        |
| GitHub repository'mi çevrimiçi düzenlemek  | [/ide](https://studio.intlayer.org/ide)                                     |                                                                                                                        |

## Arayüzde gezinme

### Üst çubuk

- **Organizasyon, proje ve ortam menüleri**: aralarında geçiş yapın veya organizasyon ya da proje oluşturun. Ortam menüsü yalnızca projede birden fazla ortam varsa açılır.
- **Uygulama menüsü**: `auth.applicationURL` birden fazla URL içerdiğinde görünür. Görsel editörün, tarayıcının ve ziyaret bağlantısının açtığı URL'yi seçer. Analytics kendi alan adı filtresini korur.
- **Arama** (`Ctrl + K` veya `⌘ K`): herhangi bir sayfayı, sözlüğü, veritabanı tablosunu veya etiketi açar ve temayı değiştirir.
- **Kullanım halkası**: kalan yapay zeka kredileri ve depolama.
- **Yapay zeka asistanı**: projenizle ilgili soruları yanıtlar ve önce onayladığınız değişiklikleri yapabilir.

Bir sayfanın ne işe yaradığını görmek ve kılavuzunu açmak için başlığının yanındaki bilgi simgesine (**Bu sayfa hakkında**) tıklayın.

Studio'nun dili ve teması sayfanın altındadır.

<StudioView page="assistant" />

### Kenar çubuğu

Kenar çubuğu sayfaları **İçerik**, **Geliştirme**, **Öngörüler** ve **Ayarlar** olarak gruplar.

- Mevcut projeden çıkıp listeyi görmek için **Tüm projelere geri dön** seçeneğine tıklayın. Oradan **Tüm organizasyonlara geri dön** organizasyonlarınızı gösterir.
- Profilinizi açmak, başka hesap eklemek veya çıkış yapmak için alttaki e-postanıza tıklayın.
- Bir sözlüğün, etiketin, tablonun veya editör sayfasının üzerine gelin ve sabitlemek ya da yeniden adlandırmak için **Daha fazla işlem** menüsünü açın. Sıralamak için öğeleri sürükleyin.
- Bir sözlüğü, etiketi, tabloyu veya veritabanı kaydını açın ve kenar çubuğunda tutmak için raptiye simgesine (**Kenar çubuğuna sabitle**) tıklayın.
- Kenar çubuğunu daraltmak için `Alt + ←` tuşlarına basın.

<StudioView page="dictionary" />

### Gizli bir bölümü gösterme

Varsayılan olarak gizli olanlar:

| Bölüm                                                    | Nasıl gösterilir                                                                                                                                                                                      |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Veritabanı, Varyantlar, Özellik bayrakları, A/B testleri | Push edilen yapılandırmanızda tanımlandığında görünür. Daha önce göstermek için ayarlar simgesine (**Görünür bölümler**) tıklayın.                                                                    |
| Koleksiyonlar, Etiketler                                 | Bir sözlük kullandığında görünür. Daha önce göstermek için **Görünür bölümler** seçeneğini kullanın.                                                                                                  |
| Sözlükçe                                                 | Başlangıçta her zaman gizlidir. Göstermek için **Görünür bölümler** seçeneğini kullanın.                                                                                                              |
| Editör                                                   | Push edilen yapılandırmanızda `editor.enabled` değeri `true` olduğunda görünür. Daha önce göstermek için **Görünür bölümler** seçeneğini kullanın.                                                    |
| IDE                                                      | [/projects#repository](https://studio.intlayer.org/projects#repository) sayfasında bir GitHub repository'si bağlandığında görünür. Daha önce göstermek için **Görünür bölümler** seçeneğini kullanın. |
| Varlıklar                                                | Projede bir varlık olduğunda görünür. İlkini yüklemek için **Görünür bölümler** seçeneğini kullanın.                                                                                                  |
| Tarayıcı                                                 | Projenin uygulama URL'si herkese açık olduğunda görünür. `localhost` URL'si taranamaz.                                                                                                                |
| Analiz                                                   | Push edilen yapılandırmanızda `@intlayer/analytics` etkin olduğunda veya ziyaret toplandığında görünür. Daha önce göstermek için **Görünür bölümler** seçeneğini kullanın.                            |

**Sözlükler** ve **Çevir** varsayılan olarak görünür. Birini gizlemek için **Görünür bölümler** içinde işaretini kaldırın.

Bu varsayılanları `intlayer.config.ts` dosyanızdan güncellemek için `npx intlayer config push` komutunu çalıştırın. **Görünür bölümler** içinde istediğiniz bölümü yine işaretleyebilir veya işaretini kaldırabilirsiniz: tarayıcınız, bir push varsayılanları değiştirene kadar seçimlerinizi hatırlar.

Rolünüz de bir bölümü gizleyebilir: Veritabanı, Özellik bayrakları ve A/B testleri ilgili okuma iznini gerektirir.

## Sıkça sorulan sorular

<FAQ>

<Question title="/projects neden liste yerine tek bir projenin ayarlarını açıyor?">

Bir proje seçili. Listeyi görmek için kenar çubuğunun üstünde **Tüm projelere geri dön** seçeneğine tıklayın.

</Question>
<Question title="Bir bağlantı açtığımda neden proje veya organizasyon sayfasına düşüyorum?">

Sayfa bir proje gerektiriyor ve seçili proje yok. Önce bir organizasyon, sonra bir proje seçin ve bağlantıyı yeniden açın.

</Question>
<Question title="Bir düğme neden devre dışı veya bir bölüm neden eksik?">

Rolünüz bu işleme izin vermiyor. Örneğin proje silme yalnızca proje yöneticilerine gösterilir. Bkz. [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md).

</Question>

</FAQ>
