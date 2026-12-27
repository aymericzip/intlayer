---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio organizasyon yönetimi: plan, faturalar ve SSO"
description: "Intlayer Studio planınızı değiştirin, faturalarınızı bulun, yapay zeka kredilerini ve depolamayı izleyin, SSO veya özel e-posta hizmeti kurun, organizasyonu silin."
keywords:
  - Organizasyon
  - Faturalandırma
  - Plan
  - Faturalar
  - Yapay zeka kredileri
  - SSO
  - SAML
  - OIDC
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - organization
author: aymericzip
---

# Intlayer Studio organizasyon yönetimi

Organizasyon üyelerinizi, projelerinizi ve planınızı bir araya getirir. Ayarlarını yalnızca organizasyon yöneticileri değiştirebilir.

**Nerede:** [https://studio.intlayer.org/organization](https://studio.intlayer.org/organization). Sayfayı açtığınızda bölümleri kenar çubuğunda görünür.

## İçindekiler

<TOC/>

## Organizasyon oluşturma veya değiştirme

Üst çubuktaki organizasyon menüsünü açın. Başka bir organizasyon seçin veya **Yeni organizasyon oluştur** seçeneğine tıklayın. `my-company` gibi bir ad **My Company** olur.

Mevcut organizasyonu yeniden adlandırmak için [/organization#general](https://studio.intlayer.org/organization#general) sayfasını açın.

<StudioView page="organization#general" highlight="rename" />

## Plan değiştirme ve faturaları bulma

**Nerede:** [/organization#plan](https://studio.intlayer.org/organization#plan)

- **Yükselt**: [fiyatlandırma sayfasını](https://studio.intlayer.org/pricing) açar.
- **Faturalandırmayı gör**: faturalarınızı ve ödeme yönteminizi gösterir. Abone olduktan sonra görünür.
- **Planı iptal et**: aboneliği sona erdirir.

Kendi sunucunuzda barındırdığınız bir kurulumda plan yoktur, bu yüzden bu bölüm yalnızca yapay zeka kredilerini gösterir.

<StudioView page="organization#plan" highlight="upgrade" />

## Yapay zeka kredilerini ve depolamayı izleme

- [/organization#plan](https://studio.intlayer.org/organization#plan): bu ay kullanılan krediler ve organizasyon depolaması.
- [/projects#usage](https://studio.intlayer.org/projects#usage): günlük yapay zeka kullanımı. Organizasyon yöneticileri görünümü **Proje**'den **Kuruluş**'a çevirebilir. Bkz. [Bir projenin kullanımını izleme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#bir-projenin-kullanımını-izleme).
- **Kişisel kullanım**, projenin kendi anahtarı olduğunda mevcut projenin yapay zeka sağlayıcısını, modelini ve anahtarını gösterir. Proje yöneticisi modeli değiştirmek için **Model**'in yanındaki kaleme tıklayabilir.
- Üst çubuktaki halka kalan miktarı gösterir.

Tüm krediler bitince yapay zeka özellikleri aylık sıfırlamaya kadar durur. Devam etmek için planınızı yükseltin veya [kendi yapay zeka anahtarınızı kullanın](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#yapay-zeka-ve-otomatik-doldurma-ayarları).

## SSO kurulumu

**Nerede:** [/organization#security](https://studio.intlayer.org/organization#security)

1. **SSO'yu Etkinleştir** seçeneğini açın ve sağlayıcı türünü seçin: OIDC veya SAML.
2. Şirketinizin e-posta alan adlarını girin. Bu alan adlarındaki kullanıcıların SSO ile oturum açması gerekir.
3. Kimlik sağlayıcınızın bilgilerini girin: OIDC için issuer URL, client ID ve client secret, SAML için entity ID, SSO URL ve sertifika.
4. **SSO Yapılandırmasını Kaydet** düğmesine tıklayın.

## E-postaları kendi sağlayıcınızdan gönderme

**Nerede:** [/organization#email](https://studio.intlayer.org/organization#email)

Davetleri ve bildirimleri varsayılan Intlayer e-posta hizmeti yerine SMTP veya Resend ile göndermek için **Özel bir posta hizmeti kullan** seçeneğini açın.

## Organizasyon silme

> [!WARNING]
> Bu işlem geri alınamaz. Üyelerin hesapları korunur.

1. Önce organizasyonun [tüm projelerini silin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#proje-silme). Projeleri olan bir organizasyon silinemez.
2. [/organization#danger-zone](https://studio.intlayer.org/organization#danger-zone) sayfasını açın, **Organizasyonu Sil** düğmesine tıklayın, sonra onaylamak için düğmeyi basılı tutun.

<StudioView page="organization#danger-zone" highlight="delete" />

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md)
- [Kendi sunucunuzda barındırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)
