---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio projelerini yönetin: ortamlar, Git ve ayarlar"
description: "Intlayer Studio projesi oluşturun, dilleri ve uygulama URL'sini değiştirin, ortam ekleyin, Git repository'si bağlayın, yapay zekayı ayarlayın ve projeyi silin."
keywords:
  - Proje
  - Ortamlar
  - Git repository
  - Yapılandırma
  - Webhook'lar
  - Auto-fill
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - projects
author: aymericzip
---

# Intlayer Studio'da projeleri yönetme

Proje, bir uygulamanın içeriğini, erişim anahtarlarını ve yapılandırmasını barındırır.

Uygulama başına bir proje, analitiği, feature flag'leri ve erişim anahtarlarını ayrı tutar. Projeler [sözlük paylaşabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/content_file.md#projectids-string).

**Nerede:** [https://studio.intlayer.org/projects](https://studio.intlayer.org/projects). Seçili projenin ayarlarını, bölümleri kenar çubuğunda olacak şekilde gösterir, seçili proje yoksa proje listesini gösterir. Listeye dönmek için kenar çubuğunda **Tüm projelere geri dön** seçeneğine tıklayın.

## İçindekiler

<TOC/>

## Proje bulma

Listede ada göre arayın, sonra açmak için projeye tıklayın. Başka bir sayfadan geçiş yapmak için üst çubuktaki proje menüsünü açın.

Adın yanındaki logo projenin framework'üdür. TanStack Start için UI kütüphanesidir: React veya Solid. Studio bunu algılar ve uygulama URL'si ayarlandığında veya değiştirildiğinde projenin ekran görüntüsünü alır. [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/configuration.md) bunu `package.json` dosyanızdan okur. O zamana kadar Studio adın ilk harfini gösterir.

## Proje oluşturma

Listede **Proje oluştur** düğmesine tıklayın veya üst çubuktaki proje menüsünü açıp **Yeni proje oluştur** seçeneğine tıklayın. Ardından:

- **Bir Git repository'sini içe aktarın**: Studio `intlayer.config` dosyanızı bulur ve projeyi ondan oluşturur.
- **Boş bir projeyle başlayın**: bir ad girin.

Repository tarzı bir ad okunabilir hale gelir: `intlayer-vite-react-template`, **Intlayer Vite React Template** olur. Projeyi yeniden adlandırmak için [/projects#general](https://studio.intlayer.org/projects#general) sayfasını açın.

Proje sayısı [planınıza](https://studio.intlayer.org/pricing) bağlıdır. Sonra uygulamanızı bağlamak için [bir erişim anahtarı oluşturun](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md).

## Yapılandırmayı değiştirme

**Nerede:** [/projects#configuration](https://studio.intlayer.org/projects#configuration)

Bu bölüm projenin dillerini, uygulama URL'lerini ve yapay zeka ayarlarını tutar. Güncellemek için:

- [`npx intlayer config push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/configuration.md) ile kodunuzdan push edin.
- Proje yöneticisi olarak bölümdeki düğmeleri kullanın: **Yapılandırmayı düzenle**, **Yapılandırma dosyası yükle** veya **Depodan içe aktar**. Projenin yapılandırması olduğunda görünürler.

<StudioView page="projects#configuration" highlight="locales" />

[Görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/content.md#sitenizde-icerik-duzenleme) uygulama URL'sine ihtiyaç duyar.

## Ortamları kullanma

**Nerede:** [/projects#general](https://studio.intlayer.org/projects#general), **Ortamlar** altında

Her ortamın kendi içeriği vardır. `production` her zaman vardır ve silinemez. Yalnızca proje yöneticileri ortam oluşturabilir, taşıyabilir veya silebilir.

- **Oluşturma**: **Ortam ekle** düğmesine tıklayın, `staging` gibi bir ad girin, sonra **Oluştur** düğmesine tıklayın.
- **Geçiş**: listeden seçin veya üst çubuktaki ortam menüsünü kullanın.
- **URL belirleme**: kalem simgesine tıklayın ve uygulamanın çalıştığı yeri girin, örneğin `https://my-app-staging.vercel.app`. Analitik, görsel editör ve genel anahtarı kullanan tarayıcı istekleri bu alan adında çalışır. URL yoksa ortam projenin URL'sini kullanır.
- **İçerik kopyalama**: **Taşı** düğmesine tıklayın, kaynağı ve hedefi, sonra neyin kopyalanacağını seçin. **Sadece eksikleri doldur** hedefteki mevcut içeriği korur, **Hepsinin üzerine yaz** onun yerine geçer.
- **Silme**: çöp kutusu simgesine tıklayın, sonra onaylamak için düğmeyi basılı tutun. Ortamın içeriği ve ayarları kaybolur.

CLI'da `--env staging`, `.env.staging` dosyasını yükler:

```bash
npx intlayer dictionary push --env staging
```

`npx intlayer config push --env staging`, `auth.applicationURL` dahil yapılandırmayı ortama kaydeder. Projenin ayarları değişmez.

<StudioView page="projects#general" highlight="environments" />

## Yapay zeka ve otomatik doldurma ayarları

**Nerede:** [/projects#ai](https://studio.intlayer.org/projects#ai)

- **OpenRouter'ı kullan**: yapay zeka özelliklerini kendi OpenRouter anahtarınız ve modelinizle çalıştırın. Planınızın yapay zeka kredilerini kullanmayı bırakırlar.
- **Push işleminde otomatik doldur**: bir sözlük değiştiğinde eksik içeriği otomatik çevirir.

<StudioView page="projects#ai" highlight="auto-fill" />

Kod tabanınızdan çevirmek için bkz. [Auto Fill](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/autoFill.md).

## Git repository'si bağlama

**Nerede:** [/projects#repository](https://studio.intlayer.org/projects#repository)

Studio GitHub, GitLab (kendi sunucunuzdaki dahil), Bitbucket, Codeberg ve Gitee destekler. Bir sağlayıcıya tıklayın: hesabınız henüz bağlı değilse yetkilendirme sayfası hemen açılır. Sonra repository'yi seçin. Tek bir Intlayer yapılandırma dosyası içeriyorsa Studio sormadan onu kullanır.

Bağlandıktan sonra, projede hiç yoksa bir iletişim kutusu [erişim anahtarı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md) oluşturmayı önerir.

Şunları da yapabilirsiniz:

- **Dalı değiştirmek**: bağlı repository'de **Dal** alanını düzenleyin, sonra **Kaydet** düğmesine tıklayın. Dal yapılandırma dosyasını içermelidir.
- **Studio düzenlemelerini depoya commit et**: `hybrid` konumlu bir sözlük Studio'da düzenlendiğinde `.content` dosyası güncellenip commit edilir.
- **Bileşen kodunu çeviri bağlamı olarak kullan**: Studio, [compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) tarafından çıkarılan bir sözlüğü çevirirken yapay zeka bileşen kaynağını repository'den alır ve her metnin nerede gösterildiğini bilir. CSS sınıfları kaldırılır, algılanan secret'lar gizlenir. Varsayılan olarak açıktır.
- **CI Yapılandır**: repository'de bir CI workflow'u olup olmadığını kontrol edin ve içerik değiştiğinde uygulamanızı build eden bir tane ekleyin.
- **Webhook Ekle**: içerik değiştiğinde Vercel, Netlify veya kendi pipeline'ınızı çağırın.

<StudioView page="projects#repository" highlight="provider" />

Bkz. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

## Bir projenin kullanımını izleme

**Nerede:** [/projects#usage](https://studio.intlayer.org/projects#usage)

- **Yapay zeka kullanımı**: son 7, 30 veya 90 günün kredileri, token'ları ve istekleri, gün gün. Kendi yapay zeka anahtarınızla yapılan çağrılar kredilere değil token'lara sayılır.
- **Özellikler**, **Modeller** ve **Erişim anahtarları** bu kullanımı böler. Üyeler yalnızca kendi oluşturdukları erişim anahtarlarını görür.
- **Üyeler**, her üyenin kullanımını yalnızca yöneticilere gösterir.
- **Depolama**: projenin veritabanı tabloları ve varlıklarının boyutu ve organizasyon planında kalan alan. Kendi sunucunuzda barındırılan kurulumda depolama sınırı yoktur, bu yüzden gizlidir.

Organizasyon yöneticileri tüm projeleri birlikte görmek için görünümü **Proje**'den **Kuruluş**'a çevirebilir.

<StudioView page="projects#usage" />

## Proje silme

> [!WARNING]
> Bu işlem geri alınamaz. Projedeki her şey tüm ortamlarda silinir: sözlükler, etiketler, varlıklar ve dosyaları, veritabanı tabloları, feature flag'ler, deneyler, analitik, erişim anahtarları ve ayarlar.

Bu bölümü yalnızca proje yöneticileri görür.

1. [/projects#danger-zone](https://studio.intlayer.org/projects#danger-zone) sayfasını açın ve **Projeyi Sil** düğmesine tıklayın.
2. Projeyle birlikte silineceklerin listesini kontrol edin.
3. Proje adını yazın veya düğmeyle kopyalayıp yapıştırın.
4. Onaylamak için **Sil** düğmesini basılı tutun.

Başka projelerle paylaşılan bir sözlük korunur, yalnızca bu projeden kaldırılır. Proje üyelerinin hesapları da korunur.

<StudioView page="projects#danger-zone" highlight="delete" />

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md)
- [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md)
- [Yapılandırma referansı](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
