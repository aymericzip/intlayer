---
createdAt: 2026-12-27
updatedAt: 2026-12-27
priority: 6
title: "Intlayer GitHub App: pull request'lerde çevirileri otomatikleştirin"
description: "Pull request'lerinizdeki eksik içeriği çevirmek, zorunlu yerel ayarları kontrol etmek ve Intlayer Studio düzenlemelerini deponuza commit etmek için Intlayer GitHub App'i kurun."
keywords:
  - GitHub App
  - GitHub Actions
  - Pull Request
  - Otomatik Çeviri
  - CI/CD
  - Intlayer
  - Yerelleştirme
  - Geliştirme Araçları
slugs:
  - doc
  - github-app
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "İlk geçmiş"
author: aymericzip
---

# GitHub App: pull request'lerinizde çevirileri otomatikleştirin

[Intlayer GitHub App](https://github.com/apps/intlayer-i18n), deponuzu Intlayer'a bağlar. Kurulduktan sonra:

- içeriğinizi çeviren ve kontrol eden workflow'larla bir pull request açar,
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)'nun seçtiğiniz depolara, bir ekip üyesinin GitHub hesabına bağlı kalmadan commit yapmasını sağlar.

Kodunuzun build işlemi Intlayer sunucularında değil, kendi GitHub Actions ortamınızda çalışır.

## Uygulamayı kurma

<Steps>

<Step number={1} title="Deponuzu hazırlayın">

Varsayılan branch'inizde bir `intlayer.config` dosyası olmalıdır. Henüz yoksa şunu çalıştırın:

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

Uygulamayı önceden de kurabilirsiniz: dosya varsayılan branch'e ulaştığında pull request'ini açar.

</Step>

<Step number={2} title="Uygulamayı kurun">

Uygulama, GitHub'daki kendi sayfasından kurulur. Bu sayfa Intlayer'ın kaynak kod deposu değildir; bilgisayarınıza veya bağımlılıklarınıza hiçbir şey eklenmez.

1. [Intlayer uygulama sayfasını](https://github.com/apps/intlayer-i18n) açın ve **Install** düğmesine tıklayın.
2. Hesabınızı veya organizasyonunuzu seçin.
3. **Only select repositories** seçeneğini, ardından Intlayer kullanan depoları seçin.
4. **Install** düğmesine tıklayın.

GitHub, uygulamaya yalnızca bu depolar için erişim verir. Ardından uygulama, `intlayer.config` dosyası olan her depoda bir pull request açar.

Bir organizasyonda, kurulumu bir owner'ın onaylaması gerekebilir.

</Step>

<Step number={3} title="Bir yapay zeka anahtarı ekleyin">

Çeviri workflow'unun bir yapay zekaya erişmesi gerekir. Deponuzda **Settings → Secrets and variables → Actions** sayfasını açın ve şunlardan birini ekleyin:

- `AI_API_KEY`: yapay zeka sağlayıcınızın anahtarı. Varsayılan sağlayıcı OpenAI'dır. Başka birini kullanmak için `intlayer-fill.yml` içindeki `AI_PROVIDER` ve `AI_MODEL` değerlerini değiştirin.
- `INTLAYER_CLIENT_ID`, `INTLAYER_CLIENT_SECRET`: [Studio erişim anahtarınız](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md). `intlayer-fill.yml` içindeki ilgili satırların yorum işaretini de kaldırın.

Anahtar olmadan çeviri adımı atlanır ve workflow yeşil kalır.

</Step>

<Step number={4} title="Pull request'i merge edin">

Uygulama **ci: add Intlayer workflows** adlı bir pull request açar. İnceleyin, ardından merge edin. Şunları ekler:

| Dosya                                 | Her pull request'te                                                                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `.github/workflows/intlayer-fill.yml` | Eksik içeriği çevirir ve branch'e commit eder                                                                                            |
| `.github/workflows/intlayer-test.yml` | [Zorunlu bir yerel ayarda](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) çeviri eksikse başarısız olur |

Komutlar paket yöneticinize ve varsa monorepo'nuza uygundur. Zaten var olan dosyalar değiştirilmez.

</Step>

<Step number={5} title="Depoyu Studio'ya bağlayın" isOptional={true}>

Studio'nun düzenlemelerini deponuza commit etmesi veya içerik değiştiğinde pipeline'ınızı çalıştırması için bu adımı uygulayın.

1. [/projects#repository](https://studio.intlayer.org/projects#repository) sayfasını açın ve **GitHub** seçeneğine tıklayın.
2. Depoyu seçin. GitHub hesabınızın bu depoya yazma erişimi olmalıdır.
3. İstediğiniz seçenekleri açın, örneğin **Studio düzenlemelerini depoya commit et**.

<StudioView page="projects#repository" highlight="provider" />

Depo, uygulama kurulmadan önce bağlandıysa bağlantısını kesip yeniden bağlayın. Studio bundan sonra GitHub hesabınız yerine uygulamayı kullanır.

</Step>

</Steps>

## Çalıştığını kontrol edin

Yalnızca varsayılan dilinizde bir metin ekleyen bir pull request açın. **Intlayer Fill** eksik çevirileri branch'e commit eder.

## İzinler

| İzin              | Erişim         | Kullanım amacı                                                                      |
| ----------------- | -------------- | ----------------------------------------------------------------------------------- |
| **Contents**      | Okuma ve yazma | Yapılandırmanızı bulmak ve içeriği commit etmek                                     |
| **Pull requests** | Okuma ve yazma | Kurulum pull request'ini açmak ve branch korumalıysa Studio düzenlemelerini önermek |
| **Workflows**     | Okuma ve yazma | Workflow dosyalarını eklemek                                                        |
| **Metadata**      | Salt okunur    | GitHub her uygulama için zorunlu tutar                                              |

Seçili depoları değiştirmek veya uygulamayı kaldırmak için GitHub'da **Settings → Applications → Installed GitHub Apps** sayfasını açın. Bir organizasyon için organizasyondaki **Settings → GitHub Apps** sayfasını açın.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Uygulama neden bir pull request açmadı?">

Uygulama şu durumlarda hiçbir şey yapmaz:

- varsayılan branch'te `intlayer.config` dosyası yoksa,
- iki workflow dosyası da zaten varsa,
- bu pull request'i daha önce açtıysa, siz kapatmış olsanız bile.

Son durumda workflow'ları `npx intlayer init ci` ile kendiniz ekleyin.

</Question>

<Question title="Intlayer'ı GitHub Actions'ta kullanmak için uygulama gerekli mi?">

Hayır. `npx intlayer init ci` aynı workflow'ları yazar. Bkz. [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md).

</Question>

<Question title="GitLab, Bitbucket veya Codeberg ile çalışır mı?">

Uygulama yalnızca GitHub içindir. Diğer sağlayıcılar için `npx intlayer init ci --provider <gitlab|bitbucket|codeberg>` kullanın.

</Question>

<Question title="Çevirilerden sonra pull request'im neden check'lerini bekliyor?">

**Intlayer Fill** commit'i workflow'larınızı yeniden başlatmaz. Branch'iniz check gerektiriyorsa, çalıştırmak için pull request'e bir commit daha push edin.

</Question>

</FAQ>

## İlgili dokümanlar

- [CI/CD](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/CI_CD.md)
- [Studio projeleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md)
- [CLI ile çevirileri tamamlama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)
