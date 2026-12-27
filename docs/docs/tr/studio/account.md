---
createdAt: 2026-12-23
updatedAt: 2026-12-25
priority: 6
title: "Intlayer Studio hesabınızı yönetin: parola, 2FA ve hesap silme"
description: "Intlayer Studio adınızı, avatarınızı veya parolanızı değiştirin, iki faktörlü kimlik doğrulamayı açın, passkey ekleyin, GitHub bağlayın veya hesabınızı silin."
keywords:
  - Hesap
  - Profil
  - Parola
  - İki faktörlü kimlik doğrulama
  - Passkey
  - Hesap silme
  - Intlayer Studio
slugs:
  - doc
  - concept
  - studio
  - account
author: aymericzip
---

# Intlayer Studio hesabınızı yönetin

Tüm kişisel ayarlar tek bir sayfadadır.

**Nerede:** [https://studio.intlayer.org/profile](https://studio.intlayer.org/profile) veya kenar çubuğunun altında e-postanıza, ardından **Profili Görüntüle** seçeneğine tıklayın.

## İçindekiler

<TOC/>

## Adınızı veya avatarınızı değiştirme

- **Ad**: **Profili düzenle** düğmesine tıklayın.
- **Avatar**: mevcut resme tıklayın ve bir JPEG, PNG, WebP veya GIF dosyası seçin.

<StudioView page="profile" highlight="rename" />

## Parolanızı değiştirme veya sıfırlama

- **Parolanızı biliyorsanız**: profilinizde **Şifre değiştir** düğmesine tıklayın veya [/auth/password/change](https://studio.intlayer.org/auth/password/change) sayfasını açın. Diğer oturumlarınızı kapatmak için **Diğer cihazlarımdan çıkış yap** seçeneğini işaretleyin.
- **Henüz parolanız yoksa**, GitHub, Google veya başka bir sağlayıcıyla kaydolduğunuz için: aynı sayfa parola belirlemeniz için size bir bağlantı e-postayla gönderir.
- **Parolanızı unuttuysanız**: [/auth/password/ask-reset](https://studio.intlayer.org/auth/password/ask-reset) sayfasını açın ve e-postanızı girin. Bağlantının süresi dolmuşsa sayfa yenisini sunar.

## İki faktörlü kimlik doğrulamayı açma

1. **İki Faktörlü Kimlik Doğrulama** altında **İki faktörlü kimlik doğrulamayı etkinleştir** düğmesine tıklayın ve parolanızı girin.
2. QR kodunu kimlik doğrulayıcı uygulamanızla tarayın veya anahtarı uygulamaya kopyalayın, sonra 6 haneli kodu girin.
3. Yedek kodları güvenli bir yerde saklayın. Cihazınızı kaybederseniz oturum açarken **Yedek kod kullan** seçeneğine tıklayın.

<StudioView page="profile" highlight="two-factor" />

## Passkey ekleme

**Parolasız Giriş** (passkey) altında bir passkey ekleyin ve parola yerine parmak iziniz, yüzünüz veya bir güvenlik anahtarıyla oturum açın.

## GitHub, GitLab veya başka bir hesap bağlama

**Bağlı Hesaplar** altında sağlayıcının yanındaki **Bağlan** düğmesine tıklayın: Google, GitHub, GitLab, Atlassian, Codeberg, Gitee, LinkedIn veya Microsoft.

Bir repository'yi projeye bağlamak için bkz. [Git repository'si bağlama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md#git-repository'si-baglama).

## Birden fazla hesap kullanma

Kenar çubuğunun altında e-postanıza, ardından **Başka bir hesap ekle** seçeneğine tıklayın. Aynı menüden hesaplar arasında geçiş yapar ve her birinden çıkış yaparsınız.

## Hesabınızı silme

> [!WARNING]
> Bu işlem geri alınamaz. Ayrıca tüm organizasyonlardan ve projelerden çıkarılırsınız.

Organizasyonlarınız ve projeleriniz hesabınızla birlikte silinmez. Bir organizasyonun tek yöneticisiyseniz önce [başka bir üyeyi yönetici yapın](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md#rol-degistirme) veya [organizasyonu silin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/organization.md#organizasyon-silme). Aksi halde onu kimse yönetemez.

1. [Profilinizi](https://studio.intlayer.org/profile) açın ve en alttaki tehlike bölgesine gidin.
2. **Hesabı sil** düğmesine tıklayın.
3. E-posta adresinizi yazın, sonra onaylamak için düğmeyi basılı tutun.

<StudioView page="profile" highlight="delete" />

## Faydalı bağlantılar

- [Studio'da her şeyin yeri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)
- [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md)
