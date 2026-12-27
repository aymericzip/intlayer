---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Üyeler ve roller: ekibinizi Intlayer Studio'ya davet edin"
description: "Intlayer Studio organizasyonunuza üye davet edin, onları bir projeye ekleyin, rollerini seçin ve erişimlerini bazı ortam veya dillerle sınırlayın."
keywords:
  - Üyeler
  - Roller
  - İzinler
  - Ekip
  - Davet
  - İnceleyici
  - Çevirmen erişimi
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - members
author: aymericzip
---

# Intlayer Studio'da üyeler ve roller

Bir kişiyi **organizasyona** davet edin, sonra üzerinde çalıştığı her **projeye** ekleyin.

| Düzey        | Nerede                                                                    |
| ------------ | ------------------------------------------------------------------------- |
| Organizasyon | [/organization#members](https://studio.intlayer.org/organization#members) |
| Proje        | [/projects#members](https://studio.intlayer.org/projects#members)         |

## İçindekiler

<TOC/>

## Birini davet etme

<Steps>
<Step number={1} title="Organizasyona davet edin">

[Organizasyon > Üyeler](https://studio.intlayer.org/organization#members) sayfasını açın, **Üye davet et** altına e-postasını girin, bir rol seçin ve **Davet et** düğmesine tıklayın. Kişi bir e-posta alır. Henüz hesabı yoksa bu adres için bir hesap oluşturulur.

Yalnızca organizasyon yöneticileri davet edebilir. Üye sayısı [planınıza](https://studio.intlayer.org/pricing) bağlıdır.

<StudioView page="organization#members" highlight="invite" />

</Step>
<Step number={2} title="Projeye ekleyin">

Projeyi seçin, [Proje > Üyeler](https://studio.intlayer.org/projects#members) sayfasını açın, **Üye ekle** altında kişiyi seçin, bir rol seçin ve **Ekle** düğmesine tıklayın.

<StudioView page="projects#members" highlight="add" />

</Step>
</Steps>

## Organizasyon rolleri

| Rol          | Yapabilecekleri                                                    |
| ------------ | ------------------------------------------------------------------ |
| **Yönetici** | Üyeleri, rolleri, faturalandırmayı, SSO'yu ve her projeyi yönetmek |
| **Üye**      | Organizasyona ait olmak ve eklendiği projelerde çalışmak           |

## Proje rolleri

| Rol            | Yapabilecekleri                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Yönetici**   | Sözlükler dahil projenin ayarlarını, üyelerini, erişim anahtarlarını ve tüm içeriğini yönetmek                               |
| **Üye**        | Sözlük, etiket ve veritabanı kaydı oluşturup düzenlemek, analitiği okumak, feature flag'leri açıp kapatmak ve deney yürütmek |
| **İnceleyici** | İçeriği ve analitiği okumak, sözlük ve veritabanı kayıtlarının kaynak dilini değil çevirilerini düzenlemek                   |

Organizasyon yöneticileri her projede proje yöneticisi haklarına sahiptir. Tek istisna, projede bir rol gerektiren veritabanı kayıtlarıdır.

> Sözlükleri ve etiketleri yalnızca yöneticiler silebilir.

## Rol değiştirme

Organizasyonun veya projenin üye listesini açın ve **Rol** sütununda başka bir rol seçin. Değişiklik hemen kaydedilir.

Organizasyon veya proje sayfasının başlığındaki bir üyenin avatarına da tıklayabilirsiniz. Profili açılır, yöneticiler buradan rolü değiştirebilir veya üyeyi kaldırabilir.

Bir organizasyonda ve projede her zaman en az bir yönetici kalır. Son yönetici olarak ayrılmak için önce başka birini yönetici yapın.

<StudioView page="projects#members" highlight="role" />

## Bir üyeyi bazı ortam veya dillerle sınırlama

Örneğin yalnızca içeriğinizin Fransızca sürümünde çalışan biri veya üretime dokunmaması gereken bir yüklenici.

1. [Proje > Üyeler](https://studio.intlayer.org/projects#members) sayfasını açın.
2. Üyenin satırında **Erişimi yapılandır** düğmesine tıklayın. Proje yöneticileri her zaman tam erişime sahiptir, bu yüzden onlarda düğme görünmez.
3. **Belirli ortamlarla sınırla** veya **Belirli dillerle sınırla** seçeneğini belirleyin ve kullanabileceklerini işaretleyin.
4. **Kaydet** düğmesine tıklayın.

Bazı dillerle sınırlı bir üye sözlüklerde yalnızca bu dillerin çevirilerini düzenler. Sözlük oluşturamaz, alan ekleyemez veya kaldıramaz ve tüm dillerce paylaşılan bir değeri değiştiremez. [Erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md#hakları-secme) sözlük yazamaz.

Üretimi kullanamayan bir üye Studio'yu erişebildiği ilk ortamda açar.

## Üye kaldırma

- **Projeden**: [Proje > Üyeler](https://studio.intlayer.org/projects#members) sayfasında **Üyeyi kaldır** düğmesine tıklayın. Kişi organizasyonda kalır.
- **Organizasyondan**: [Organizasyon > Üyeler](https://studio.intlayer.org/organization#members) sayfasında **Üyeyi kaldır** düğmesine tıklayın, sonra onaylamak için düğmeyi basılı tutun.
- **Profilden**: sayfa başlığında üyenin avatarına tıklayın, sonra **Üyeyi kaldır** düğmesini basılı tutun. Bu, üyeyi görüntülediğiniz projeden veya organizasyondan kaldırır.

Erişim anahtarları kişiye değil projeye aittir. Üye bir client secret biliyorsa [anahtarı yenileyin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md#bir-anahtarı-yenileme).

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md)
- [SSO kurulumu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/organization.md#sso-kurulumu)
