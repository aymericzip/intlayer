---
createdAt: 2025-09-07
updatedAt: 2026-12-27
priority: 8
title: "Çeviriler için Intlayer CI/CD entegrasyonu"
description: Otomatik içerik yönetimi ve dağıtım için Intlayer'ı CI/CD hattınıza nasıl entegre edeceğinizi öğrenin.
keywords:
  - CI/CD
  - Sürekli Entegrasyon
  - Sürekli Dağıtım
  - Otomasyon
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
slugs:
  - doc
  - concept
  - ci-cd
history:
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# CI/CD Hattında Çevirileri Otomatik Oluştur

Intlayer, içerik bildirim dosyalarınız için çevirilerin otomatik olarak oluşturulmasına izin verir. İş akışınıza bağlı olarak bunu başarmanın birden fazla yolu vardır.

## İçindekiler

<TOC/>

## Studio Kullanarak

Intlayer ile, sadece tek bir yerel ayar yerel olarak bildirilirken, tüm çevirilerin Studio aracılığıyla uzaktan yönetildiği bir iş akışı benimseyebilirsiniz. Bu, içerik ve çevirileri kod tabanından tamamen ayırmaya izin verir, içerik editörleri için daha fazla esneklik sunar ve sıcak içerik yeniden yüklemesini etkinleştirir (değişiklikleri uygulamak için uygulamayı yeniden oluşturmaya gerek yoktur).

<StudioView page="translate" />

### Örnek Konfigürasyon

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // İsteğe bağlı locale'ler uzaktan yönetilecek
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    // Studio kullanıyorsanız Studio kimlik bilgileri
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  liveContent: {
    enabled: true,
  },
  ai: {
    applicationContext: "This is a test application", // Tutarlı çeviri üretimini sağlamaya yardımcı olur
  },
};

export default config;
```

Studio hakkında daha fazla bilgi için [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md) bakın.

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

## Husky Kullanarak

[Husky](https://typicode.github.io/husky/) kullanarak çeviri oluşturmayı yerel Git iş akışınıza entegre edebilirsiniz.

### Örnek Konfigürasyon

```ts fileName="intlayer.config.ts"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.SPANISH, Locales.FRENCH],
    requiredLocales: [Locales.ENGLISH], // İsteğe bağlı locale'ler uzaktan yönetilecek
    defaultLocale: Locales.ENGLISH,
  },
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  ai: {
    provider: "openai",
    apiKey: process.env.OPENAI_API_KEY, // Use your own API key

    applicationContext: "This is a test application", // Tutarlı çeviri üretimini sağlamaya yardımcı olur
  },
};

export default config;
```

```bash fileName=".husky/pre-push"
npx intlayer build                          # Sözlüklerin güncel olduğundan emin olmak için
npx intlayer fill --unpushed --mode complete    # Yalnızca eksik içeriği doldurur, mevcut olanı güncellemez
```

> Intlayer CLI komutları ve kullanımları hakkında daha fazla bilgi için [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) bakın.

- [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

> Deponuzda ayrı intlayer örnekleri kullanan birden fazla uygulama varsa, `--base-dir` argümanını şu şekilde kullanabilirsiniz:

```bash fileName=".husky/pre-push"
# App 1
npx intlayer build --base-dir ./app1
npx intlayer fill --base-dir ./app1 --unpushed --mode complete

# App 2
npx intlayer build --base-dir ./app2
npx intlayer fill --base-dir ./app2 --unpushed --mode complete
```

## CI pipeline'ınızda

`intlayer init ci`, her pull veya merge request'te çalışan iki job yazar:

- **fill**, pull request'teki eksik içeriği yapay zeka ile çevirir ve branch'e commit eder.
- **test**, zorunlu locale'lerde çeviri eksikse başarısız olur.

```bash packageManager="npm"
npx intlayer init ci
```

```bash packageManager="pnpm"
pnpm intlayer init ci
```

```bash packageManager="yarn"
yarn intlayer init ci
```

```bash packageManager="bun"
bunx intlayer init ci
```

GitHub'da [Intlayer GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/github_app.md) da bu dosyaları bir pull request ile önerebilir.

Sağlayıcı `origin` remote'unuzdan belirlenir. `--provider <github|gitlab|bitbucket|codeberg>` ile ayarlayabilirsiniz.

| Sağlayıcı                    | Dosyalar                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------ |
| GitHub Actions               | `.github/workflows/intlayer-fill.yml`, `.github/workflows/intlayer-test.yml`   |
| GitLab CI, self-hosted dahil | `.gitlab/intlayer.gitlab-ci.yml`, şuradan dahil edilir: `.gitlab-ci.yml`       |
| Bitbucket Pipelines          | `bitbucket-pipelines.yml`                                                      |
| Codeberg (Forgejo Actions)   | `.forgejo/workflows/intlayer-fill.yml`, `.forgejo/workflows/intlayer-test.yml` |

Mevcut bir `.gitlab-ci.yml` veya `bitbucket-pipelines.yml` asla değiştirilmez: komut eklenecek satırları yazdırır.

### Pipeline'a yapay zeka erişimi verin

Deponuzun secret veya değişkenlerine şunlardan birini ekleyin:

- `AI_API_KEY`: kendi yapay zeka sağlayıcı anahtarınız. `AI_PROVIDER` ve `AI_MODEL` modeli seçer.
- `INTLAYER_CLIENT_ID` ve `INTLAYER_CLIENT_SECRET`: [Studio erişim anahtarınız](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md). GitHub ve Codeberg'de workflow'daki bu satırların yorumunu da kaldırın.

Nereye eklenir:

- **GitHub**: Settings → Secrets and variables → Actions
- **GitLab**: Settings → CI/CD → Variables. "Protect variable" seçeneğini işaretlemeyin.
- **Bitbucket**: Repository settings → Repository variables
- **Codeberg**: Settings → Actions → Secrets

### GitLab'ın çevirileri push etmesine izin verin

GitLab job'ının push yetkisine ihtiyacı vardır. Settings → CI/CD → Job token permissions altında Git push isteklerine izin verin veya `write_repository` kapsamlı bir project access token içeren `INTLAYER_GIT_TOKEN` değişkeni ekleyin.

### Bağlam olarak bileşen kodu

Job kodunuzun bir checkout'unda çalışır; bu yüzden `intlayer fill`, yerelde olduğu gibi [derleyicinin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) çıkardığı bileşenlerin kaynak kodunu yapay zekaya gönderir. Bir bileşeni düzenlemek, sözlüğünün seçilmesi için yeterlidir. Kapatmak için komuta `--no-component-context` ekleyin.

> Monorepo'da `--ci`, her komutu depodaki tüm Intlayer projelerinde çalıştırır.

> `--git-diff` yalnızca hedef branch'ten bu yana değişen içeriği seçer; branch `--git-diff-base` ile ayarlanır (varsayılan `origin/main`).

- [CLI dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Fill job çevirileri commit ettiği halde Intlayer test check'i neden hâlâ kırmızı?">

GitHub Actions'ta fill ve test workflow'ları pull request üzerinde aynı anda başlar, bu yüzden test job'u çevirilerden önceki commit'i kontrol eder. Bot'un commit mesajı `[skip ci]` içerir, yani yeni bir run başlamaz. Fill push ettikten sonra test job'unu yeniden çalıştırın veya branch'e başka bir commit push edin.

</Question>

<Question title="Intlayer fill workflow'u fork'lardan gelen pull request'lerde neden çalışmıyor?">

Üretilen GitHub workflow'u fork'ları bilerek atlar: fork'tan gelen bir pull request repository secrets'larınıza erişemez ve job'dan push alamaz. Test workflow'u AI anahtarı gerektirmez. Katkıcının içeriğini çevirmek için ana repository'deki bir branch üzerinde `intlayer fill` komutunu kendiniz çalıştırın.

</Question>

<Question title="CI job'u her pull request'te tüm projeyi mi çevirir?">

Hayır. Üretilen komut, hedef branch ile karşılaştırılan `intlayer fill --git-diff --mode complete` komutudur. Pull request'in değiştirdiği içeriği seçer ve mevcut çevirileri yeniden yazmadan eksik olanları doldurur. Diğer filtreler için [fill komutuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md) bakın.

</Question>

</FAQ>
