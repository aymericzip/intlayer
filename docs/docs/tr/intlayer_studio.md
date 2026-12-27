---
createdAt: 2025-08-23
updatedAt: 2026-12-26
priority: 8
title: "Intlayer Studio | Çeviriler, veritabanları ve analizler"
description: "Intlayer Studio’da çevirileri ve veritabanlarını yönetin, proje istatistiklerini takip edin."
keywords:
  - Intlayer Studio
  - CMS
  - Görsel Editör
  - Uluslararasılaştırma
  - Dokümantasyon
  - Intlayer
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - concept
  - studio
youtubeVideo: https://www.youtube.com/watch?v=UDDTnirwi_4
history:
  - version: 9.0.0
    date: 2026-07-08
    changes: "'Canlı senkronizasyon' bölümü kendi sayfasına (live-sync.md) taşındı, burada yalnızca kısa bir giriş ve bağlantı bırakıldı. Kendi Sunucuda Barındırma bölümü eklendi"
  - version: 6.0.1
    date: 2025-09-22
    changes: "Canlı senkronizasyon dokümantasyonu eklendi"
  - version: 6.0.0
    date: 2025-09-04
    changes: "`hotReload` alanı `liveSync` ile değiştirildi"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Geçmiş başlatıldı"
author: aymericzip
---

# Intlayer Studio

<iframe title="Görsel Editör + Web Uygulamanız için Studio: Intlayer Açıklaması" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/UDDTnirwi_4?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

[Intlayer Studio](https://studio.intlayer.org)’nun çok dilli içerik yönetim sistemiyle çevirileri düzenleyin, veritabanı kayıtlarını yönetin ve sitenizin trafiğini takip edin.

![Intlayer Studio Arayüzü](https://github.com/aymericzip/intlayer/blob/main/docs/assets/Studio.webp)

## İçindekiler

<TOC/>

## Studio'da yolunuzu bulun

| Kılavuz                                                                                                   | Kapsam                                                                |
| --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| [Gezinme](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/navigation.md)             | Her görev için hangi URL'nin açılacağı                                |
| [Erişim anahtarları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/access_keys.md) | client ID ve client secret oluşturma, yenileme ve silme               |
| [Üyeler ve roller](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/members.md)       | Ekibinizi davet etme, rol seçme, erişimi sınırlama                    |
| [Projeler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/projects.md)              | Yapılandırma, ortamlar, Git repository'si, yapay zeka ayarları, silme |
| [İçerik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/content.md)                 | Sözlükler, çeviriler, görsel editör, etiketler, görseller             |
| [Organizasyon](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/organization.md)      | Plan, faturalar, yapay zeka kredileri, SSO, silme                     |
| [Hesap](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/studio/account.md)                  | Parola, 2FA, passkey'ler, hesap silme                                 |

<StudioView page="overview" />

## Studio'yu bir yapay zeka ajanıyla yönetin

Studio'daki işlerinizi sayfa sayfa gezmek yerine bir yapay zeka ajanına yaptırabilirsiniz. Sözlükler, tag'ler, feature flag'ler, A/B testleri ve veritabanı kayıtları iki şekilde yönetilebilir:

- **Studio'dan**: üst çubuktaki yapay zeka asistanını açın. Her değişikliği önce gösterir, siz onaylayınca uygular.
- **Kod editörünüzden**: [Intlayer MCP sunucusunu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md) Claude Code, Cursor, VS Code veya başka bir MCP istemcisine bağlayın. Kod ajanınız ayrıca proje, ortam ve erişim anahtarı oluşturabilir, analytics verilerinizi okuyabilir.

İkisi de sizin izinlerinizle sınırlıdır. Üyeleri yönetmek, planı değiştirmek ve bir projeyi ya da organizasyonu silmek dashboard'dan yapılır. MCP sunucusu A/B testlerini taslak olarak hazırlar: onları Studio'dan başlatın. Yapay zeka asistanı veritabanına kayıt ekleyebilir, ancak kayıtları düzenleyemez veya silemez.

<StudioView page="assistant" />

## Uzak sözlükleri anlama

Intlayer, 'yerel' ve 'uzak' sözlükler arasında ayrım yapar.

- 'Yerel' sözlük, Intlayer projenizde tanımlanmış bir sözlüktür. Örneğin bir butonun tanımlama dosyası veya navigasyon çubuğunuz gibi. İçeriğinizi dışa aktarmak bu durumda anlamlı değildir çünkü bu içeriğin sık sık değişmesi beklenmez.

- 'Uzak' sözlük ise Intlayer Studio aracılığıyla yönetilen bir sözlüktür. Ekibinizin içeriğinizi doğrudan web sitenizde yönetmesine olanak tanıyabilir ve ayrıca A/B test özelliklerini ve SEO otomatik optimizasyonunu kullanmayı hedefler.

## Görsel editör ve Studio karşılaştırması

[Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) editörü, yerel sözlükler için içeriğinizi görsel bir editörde yönetmenizi sağlayan bir araçtır. Bir değişiklik yapıldığında, içerik kod tabanında değiştirilir. Bu, uygulamanın yeniden derleneceği ve yeni içeriği göstermek için sayfanın yeniden yükleneceği anlamına gelir.

- [Intlayer Visual](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

Buna karşılık Intlayer Studio, uzak sözlükleri görsel bir editörde yönetir. Değişiklikler kod tabanınıza **dokunmaz** ve [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) etkinken web sitesi bunları otomatik olarak gösterir.

## Entegrasyon

Paketin nasıl kurulacağına dair daha fazla detay için aşağıdaki ilgili bölüme bakınız:

### Next.js ile Entegrasyon

Next.js ile entegrasyon için, [kurulum kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md) bakınız.

- [Next.js 15 i18n - Uygulamanızı çevirmek için eksiksiz kılavuz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_nextjs_15.md)

### Create React App ile Entegrasyon

Create React App ile entegrasyon için, [kurulum kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md) bakınız.

- [Create React App i18n: eksiksiz çeviri rehberi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_create_react_app.md)

### Vite + React ile Entegrasyon

Vite + React ile entegrasyon için, [kurulum kılavuzuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md) bakınız.

- [Vite + React i18n - Uygulamanızı çevirmek için eksiksiz kılavuz](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_vite+react.md)

## Editor ve analytics paketlerini yükleme

Studio'nin tam olarak çalışması için uygulamanızda iki paket gerekir:

- **`@intlayer/editor`**, Studio'nin uygulamanızı görsel editöründe açmasını sağlar; böylece içeriği doğrudan sayfalarınızda düzenlersiniz.
- **`@intlayer/analytics`**, ziyaretçilerinizin hangi içeriği ve hangi varyantı gördüğünü kaydeder. Studio'nin kitle raporlarını ve A/B testlerini besler.

Her ikisi de framework paketlerinin (`react-intlayer`, `vue-intlayer`…) isteğe bağlı bağımlılıklarıdır, bu yüzden çoğu zaman zaten yüklüdür. Paket yöneticiniz isteğe bağlı bağımlılıkları atlıyorsa (örneğin `npm install --omit=optional`) bunları açıkça yükleyin:

```bash packageManager="npm"
npm install @intlayer/editor @intlayer/analytics
```

```bash packageManager="yarn"
yarn add @intlayer/editor @intlayer/analytics
```

```bash packageManager="pnpm"
pnpm add @intlayer/editor @intlayer/analytics
```

```bash packageManager="bun"
bun add @intlayer/editor @intlayer/analytics
```

Ardından, aşağıda gösterildiği gibi yapılandırmanızda `editor.enabled` değerini `true` yapın. Analytics, paket yüklendiğinde ve `auth.clientId` ayarlandığında kendiliğinden başlar.

- [Intlayer Analytics](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)
- [A/B Testi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/ab_testing.md)

## Konfigürasyon

Intlayer Studio'ye giriş yapmak için aşağıdaki komutu çalıştırın:

```bash packageManager="npm"
npx intlayer login
```

```bash packageManager="yarn"
yarn intlayer login
```

```bash packageManager="pnpm"
pnpm intlayer login
```

```bash packageManager="bun"
bun x intlayer login
```

Bu, kimlik doğrulama işlemini tamamlamak ve Intlayer hizmetlerini kullanmak için gerekli kimlik bilgilerini (Client ID ve Client Secret) almak için varsayılan tarayıcınızı açacaktır.

Intlayer konfigürasyon dosyanızda, Studio ayarlarını özelleştirebilirsiniz:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  // ... diğer konfigürasyon ayarları
  auth: {
    /**
     * Gerekli
     *
     * Uygulamanın URL'si.
     * Bu, görsel editörün hedeflediği URL'dir.
     */
    applicationURL: process.env.INTLAYER_APPLICATION_URL,

    /**
     * Gerekli
     *
     * Editörü etkinleştirmek için Client ID ve client secret gereklidir.
     * Bunlar, içeriği düzenleyen kullanıcıyı tanımlamaya olanak sağlar.
     * Intlayer Studio - Projects (https://studio.intlayer.org/projects) üzerinden yeni bir client oluşturarak elde edilebilir.
     * clientId: process.env.INTLAYER_CLIENT_ID,
     * clientSecret: process.env.INTLAYER_CLIENT_SECRET,
     */
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    /**
     * Uygulamanızı Studio'den düzenlemek için gereklidir
     *
     * Studio görsel editörünün uygulamanızla etkileşime girmesini sağlar.
     * Varsayılan: `false`.
     */
    enabled: true,
  },
  studio: {
    /**
     * Opsiyonel
     *
     * Intlayer Studio'yi kendi sunucunuzda barındırıyorsanız, Studio'nin URL'sini ayarlayabilirsiniz.
     *
     * Intlayer Studio'nin URL'si.
     * Varsayılan olarak https://studio.intlayer.org olarak ayarlanmıştır.
     */
    url: process.env.INTLAYER_CMS_URL,

    /**
     * Opsiyonel
     *
     * Intlayer Studio'yi kendi sunucunuzda barındırıyorsanız, backend'in URL'sini ayarlayabilirsiniz.
     *
     * Backend'in URL'si.
     * Varsayılan olarak https://back.intlayer.org olarak ayarlanmıştır.
     */
    backendURL: process.env.INTLAYER_BACKEND_URL,
  },
};

export default config;
```

> Eğer bir client ID ve client secret'ınız yoksa, bunları [Intlayer Studio - Projects](https://studio.intlayer.org/projects) üzerinden yeni bir client oluşturarak edinebilirsiniz.

<StudioView page="projects#access-keys" highlight="create" />

> Mevcut tüm parametreleri görmek için [konfigürasyon dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md) bakınız.

- [konfigürasyon dokümantasyonuna](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)

## Studio Kullanımı

### Konfigürasyonunuzu Gönderme

Intlayer Studio'yi yapılandırmak için [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) komutlarını kullanabilirsiniz.

```bash packageManager="npm"
npx intlayer config push
```

```bash packageManager="yarn"
yarn intlayer config push
```

```bash packageManager="pnpm"
pnpm intlayer config push
```

```bash packageManager="bun"
bun x intlayer config push
```

> `intlayer.config.ts` yapılandırma dosyanızda ortam değişkenleri kullanıyorsanız, istediğiniz ortamı `--env` argümanıyla belirtebilirsiniz:

```bash packageManager="npm"
npx intlayer config push --env production
```

```bash packageManager="yarn"
yarn intlayer config push --env production
```

```bash packageManager="pnpm"
pnpm intlayer config push --env production
```

```bash packageManager="bun"
bun x intlayer config push --env production
```

Bu komut yapılandırmanızı Intlayer Studio'ye yükler.

### Bir sözlük yükleme

Yerel sözlüklerinizi uzak bir sözlüğe dönüştürmek için [intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md) komutlarını kullanabilirsiniz.

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key
```

> `intlayer.config.ts` yapılandırma dosyanızda ortam değişkenleri kullanıyorsanız, istediğiniz ortamı `--env` argümanıyla belirtebilirsiniz:

```bash packageManager="npm"
npx intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="yarn"
yarn intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="pnpm"
pnpm intlayer dictionary push -d my-first-dictionary-key --env production
```

```bash packageManager="bun"
bun x intlayer dictionary push -d my-first-dictionary-key --env production
```

Bu komut, başlangıç içerik sözlüklerinizi yükler ve Intlayer platformu üzerinden eşzamansız olarak alınmalarını ve düzenlenmelerini sağlar.

### Sözlüğü düzenleme

Daha sonra sözlüğünüzü [Intlayer Studio](https://studio.intlayer.org/dictionary) üzerinde görüntüleyip yönetebileceksiniz.

<StudioView page="dictionary" />

## `@intlayer/api` SDK ile Programmatic Erişim

CLI ve visual editor'ın ötesinde, Intlayer [`@intlayer/api`](https://www.npmjs.com/package/@intlayer/api) paketinde yazılı bir SDK ile birlikte gelir. Studio'i bir **headless içerik veritabanı** olarak ele almanızı sağlar: projeleri alabilir, sözlükleri alabilir ve bunları doğrudan kendi uygulamanızdan, script'lerinizden veya CI pipeline'ınızdan gönderebilir veya güncelleyebilirsiniz.

SDK, kimlik doğrulamasını sizin için yönetir. `clientId` ve `clientSecret` değerleriniz mevcut olduğu sürece (Intlayer yapılandırmanızda veya ortam değişkenlerinde), OAuth2 erişim tokenini otomatik olarak alır ve yeniler, her isteği imzalar.

### Kurulum

```bash packageManager="npm"
npm install @intlayer/api
```

```bash packageManager="yarn"
yarn add @intlayer/api
```

```bash packageManager="pnpm"
pnpm add @intlayer/api
```

```bash packageManager="bun"
bun add @intlayer/api
```

### Nasıl çalışır: authenticator + endpoints

SDK, paket boyutunuzu küçük tutmak amacıyla **iki ayrı import**'a bölünmüştür:

1. `createIntlayerCMS`: hafif bir **authenticator** oluşturur. Yalnızca kimlik bilgilerini ve yönetilen erişim token'ını taşır; belirli bir alan adı hakkında hiçbir şey bilmez.
2. `dictionaryEndpoint`, `projectEndpoint`, …, alan başına **endpoint bağlayıcıları**, her biri kendi alt yolundan içe aktarılır (`@intlayer/api/dictionary`, `@intlayer/api/project`, …). Authenticator'u ihtiyacınız olan endpoint'e geçirirsiniz.

Her endpoint ayrı olarak içe aktarıldığından, paketiniz yalnızca gerçekten kullandığınız alanları içerir, `dictionaryEndpoint` içe aktarmak hiçbir zaman proje, AI veya başka bir alan istemcisini içeri çekmez.

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

// Yapılandırma isteğe bağlıdır: atlanırsa, kimlik bilgileri
// `@intlayer/config/built` dosyasından okunur; bu dosya INTLAYER_CLIENT_ID ve
// INTLAYER_CLIENT_SECRET ortam değişkenlerini çözer.
export const cmsAuthenticator = createIntlayerCMS();
```

> [!WARNING]
> Studio kimlik bilgileri (`clientId` / `clientSecret`) içeriğinize **yazma erişimi** verir. Authenticator'u yalnızca **sunucu tarafında** (server actions, route handlers, scripts, CI) oluşturun. İstemci tarafı koduna asla içe aktarmayın veya kimlik bilgilerinizi tarayıcıya maruz bırakmayın.

Yapı zamanı yapılandırmasına güvenmemeyi tercih ederseniz, kimlik bilgilerini açıkça geçirin:

```typescript fileName="cms.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";

export const cmsAuthenticator = createIntlayerCMS({
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  studio: {
    // İsteğe bağlı, kendi barındırılan arka uçlar için:
    // backendURL: process.env.INTLAYER_BACKEND_URL,
  },
});
```

> [Intlayer Studio - Projects](https://studio.intlayer.org/projects) içinde yeni bir erişim anahtarı oluşturarak kimlik bilgilerinizi alın.

### Projeleri Getir

```typescript fileName="projects.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { projectEndpoint } from "@intlayer/api/project";

const cmsAuthenticator = createIntlayerCMS();

// Kimlik bilgilerinizle erişilebilir projeleri listeleyin
const { data: projects } =
  await projectEndpoint(cmsAuthenticator).getProjects();

// Seçilen projenin toplu lokalizasyon içgörülerini okuyun
const { data: insights } =
  await projectEndpoint(cmsAuthenticator).getProjectInsights();
```

### Sözlükleri Getir

```typescript fileName="read-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Projenin tüm uzak sözlüklerini listele
const { data: dictionaries } =
  await dictionaryEndpoint(cmsAuthenticator).getDictionaries();

// Veya anahtara göre tek bir sözlük al
const { data: dictionary } = await dictionaryEndpoint(
  cmsAuthenticator
).getDictionary("my-first-dictionary-key");
```

### Sözlükleri push etme ve güncelleme

İçeriği geri yazmak için Studio'yi bir veritabanı olarak kullanın:

```typescript fileName="write-dictionaries.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const cmsAuthenticator = createIntlayerCMS();

// Yeni bir sözlük oluştur
await dictionaryEndpoint(cmsAuthenticator).addDictionary({
  key: "my-first-dictionary-key",
  content: { title: "Hello world" },
});

// Sözlüklerin bir batch'ini upsert et (bunları bir çağrıda oluştur veya güncelle)
await dictionaryEndpoint(cmsAuthenticator).pushDictionaries([
  { key: "home", content: { title: "Home" } },
  { key: "about", content: { title: "About" } },
]);

// Mevcut bir sözlüğü güncelle
await dictionaryEndpoint(cmsAuthenticator).updateDictionary({
  id: "<dictionary-id>",
  key: "home",
  content: { title: "Updated title" },
});
```

> İpucu: kendinizi tekrarlamaktan kaçınmak için bağlı endpoint'i yeniden kullanın:
>
> ```typescript codeFormat="typescript"
> const dictionary = dictionaryEndpoint(cmsAuthenticator);
> await dictionary.pushDictionaries([myDictionary]);
> const { data } = await dictionary.getDictionaries();
> ```

### Tek bir yöntemi çıkarma

Her endpoint yöntemi zaten kimliği doğrulanmış ve bağımsızdır (kendi token işlemesini taşır), bu nedenle birini çıkarabilir ve etrafta geçirebilirsiniz, örneğin bir bağımlılık olarak enjekte etmek için:

```typescript fileName="push.ts" codeFormat="typescript"
import { createIntlayerCMS } from "@intlayer/api";
import { dictionaryEndpoint } from "@intlayer/api/dictionary";

const dictionary = dictionaryEndpoint(createIntlayerCMS());

// Zaten kimliği doğrulanmış, her çağrıda token'ı otomatik olarak yeniler
export const pushDictionaries = dictionary.pushDictionaries;

// Kullanım
await pushDictionaries([{ key: "home", content: { title: "Home" } }]);
```

## Live Content

Canlı Senkronizasyon, uygulamanızın Studio içerik değişikliklerini çalışma zamanında yansıtmasını sağlar. Yeniden derleme veya yeniden dağıtım gerekmez. Etkinleştirildiğinde, güncellemeler uygulamanızın okuduğu sözlükleri yenileyen bir Canlı Senkronizasyon sunucusuna aktarılır.

Tam kurulum kılavuzu (etkinleştirme, Live Content sunucusunu başlatma, yerel geliştirme iş akışı ve kısıtlamalar) için [Live Content belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) bakın.

- [Live Content belgelerine](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md)

## Kendi Sunucunuzda Barındırma

Intlayer tamamen kendi altyapınızda çalışabilir. Bu komut Docker Compose stack'ini (kontrol paneli, API, veritabanı ve nesne depolama) hazırlar; e-postalar Resend anahtarınız veya bir SMTP relay üzerinden gönderilir:

```sh
curl -fsSL https://intlayer.org/install.sh | sh -s -- --mode compose
```

Tam kurulum kılavuzu, ortam değişkeni referansı, yükseltme talimatları ve yedekleme/geri yükleme prosedürleri için [Kendi Sunucuda Barındırma Kılavuzu'na](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md) bakınız.

- [Kendi Sunucuda Barındırma Kılavuzu'na](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

## Hata Ayıklama

Studio ile ilgili herhangi bir sorunla karşılaşırsanız, aşağıdakileri kontrol edin:

- Uygulamanın çalıştığından emin olun.

- [`auth`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md#auth-configuration) yapılandırması Intlayer yapılandırma dosyanızda doğru şekilde ayarlanmış olmalıdır.
  - Gerekli alanlar:
    - `auth.applicationURL`, uygulamanızın URL'siyle eşleşmelidir.
    - Studio'yu kendiniz barındırıyorsanız Studio URL'si (`studio.url`).

- Proje yapılandırmasının Intlayer Studio'ye gönderildiğinden emin olun.

- `@intlayer/editor` paketi uygulamanızda yüklü ve `editor.enabled` değeri `true`.

- Görsel editör, web sitenizi görüntülemek için bir iframe kullanır. Web sitenizin İçerik Güvenlik Politikası'nın (CSP), Studio URL'sine `frame-ancestors` olarak izin verdiğinden emin olun (varsayılan olarak 'https://studio.intlayer.org'). Herhangi bir hata için editör konsolunu kontrol edin.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="Intlayer Studio ile görsel düzenleyici arasındaki fark nedir?">

[Görsel editör](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md) yerel sözlükleri düzenler ve değişiklikleri kod tabanınıza yazar: uygulama yeniden derlenir ve değişiklik her zamanki review ve dağıtım sürecinizden geçer. Studio uzak sözlükleri düzenler: kod tabanınıza dokunulmaz ve Live Content etkinken çalışan site değişikliği dağıtım olmadan alır. Ekipler çoğu zaman ikisini de kullanır: geliştiricilere ait içerik için editör, pazarlamanın her hafta değiştirdiği içerik için Studio.

- [Görsel düzenleyici](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_visual_editor.md)

</Question>
<Question title="i18n paket boyutuma ne kadar ekler?">

Ad alanı (namespace) tabanlı bir kuruluma kıyasla çok daha az, çünkü bir sayfa render etmediği bir sözlüğü asla indirmez. Sunucu tarafında render edilen markup içeriği sunucuda çözer ve derleme zamanı derleyicisi `useIntlayer` çağrılarını bileşenin kullandığı kesin sözlük kayıtlarıyla değiştirir, böylece kullanılmayan anahtarlar ve diller elenir. [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md) geri kalanını yerel başına böler. Yaygın alternatiflerle karşılaştırıldığında Intlayer paket ve sayfa boyutunu %50'ye kadar azaltır. Bkz. [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md) ve [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md).

- [Dinamik sözlükler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/index.md)
- [paket optimizasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/bundle_optimization.md)
- [kıyaslama](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/benchmark/index.md)

</Question>
<Question title="i18next, next-intl veya react-i18next'ten bileşenlerimi yeniden yazmadan geçiş yapabilir miyim?">

Evet, iki yol mevcuttur. [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md) veya [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md) ile içeriği aşamalı olarak taşıyabilirsiniz. Ya da mevcut API'nizi tamamen koruyabilirsiniz: [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md), `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` ve `Lingui` ile tamamen aynı API'yi sunar, ancak Intlayer sözlükleri tarafından desteklenir; böylece yalnızca import satırları değişir, bileşen kodu aynı kalır.

- [i18next geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_i18next_to_intlayer.md)
- [next-intl geçiş kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_next-intl_to_intlayer.md)
- [uyumluluk adaptörleri](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compat/index.md)

</Question>
<Question title="Mevcut JSON çeviri dosyalarımı koruyabilir miyim?">

Evet. [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md), `/messages/{locale}/{namespace}.json` dosyalarınızı doğruluk kaynağı olarak tutar ve her iki yönde Intlayer sözlükleri üretir. [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md) gettext katalogları için aynısını yapar ve [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md), yerelleri tek bir dosyada gruplamak yerine içeriği dile göre ayırmanıza olanak tanır.

- [sync JSON eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-json.md)
- [sync PO eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/plugins/sync-po.md)
- [yerel başına dosyalar](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/per_locale_file.md)

</Question>
<Question title="İçeriğimi anahtar anahtar taşımak zorunda mıyım?">

Hayır. `npx intlayer extract` komutunu çalıştırın; Intlayer kaynak dosyalarınızı okur, kullanıcıya dönük dizeleri çıkarır ve her birinin yanına bir `.content` dosyası yazar, böylece dizeleri tek tek kopyalamak yerine bir diff incelersiniz. Bkz. [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md).

- [extract komutu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/extract.md)

Tam otomatik bir akış için [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md) derleme sırasında JSX, TSX, Vue ve Svelte kodunda aynı işlemi yapar ve sözlükleri her değişiklikte otomatik üretir, böylece elle anahtar yönetimi gerekmez. Statik analizle çalıştığından, yalnızca çalışma zamanında var olan dizeler kapsam dışı kalır.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/compiler.md)

</Question>
<Question title="Hangi editör ve AI aracı araçları mevcuttur?">

Beş araç, hepsi isteğe bağlı:

- **[VS Code eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/vs_code_extension.md)**: bir `useIntlayer` anahtarından onu tanımlayan içerik dosyasına atlayın, bileşenden içerik çıkarın ve komut paletinden build, fill, test, push ve pull komutlarını çalıştırın.
- **[LSP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/lsp.md)**: LSP destekleyen tüm editörlerde tanıma gitme, tüm referansları bulma, çevrilmiş değerlerin fareyle üzerine gelindiğinde önizlemesi ve otomatik tamamlama. `i18next`, `react-i18next`, `next-intl` ve `use-intl` çağrılarını da çözer.
- **[MCP sunucusu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/mcp_server.md)**: Intlayer dokümantasyonunu ve CLI'sini Cursor, VS Code, Claude Desktop, Claude Code ve ChatGPT'ye sunar.
- **[Ajan becerileri (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/agent_skills.md)**: `intlayer-config`, `intlayer-cli` ve `intlayer-content` gibi odaklanmış beceriler.
- **[ESLint eklentisi](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/eslint.md)**: `no-raw-text` kuralı doğrudan kodlanmış metinleri işaretler.

</Question>
<Question title="Hangi içerikler Studio'e taşınmalıdır?">

Sık değişen ve bir yazılım sürümüne bağlı olmayan içerikler: açılış sayfası metinleri, fiyatlandırma, duyurular, promosyon başlıkları ve blog yazıları.

</Question>
<Question title="Studio'e ulaşılamazsa ne olur?">

Uygulama otomatik olarak yerel sözlük bildirimine geri döner, böylece bir ağ kesintisi kullanıcıya asla boş sayfa göstermez.

</Question>
<Question title="Studio'i kendi altyapımda barındırabilir miyim?">

Evet. Studio verilerinizin ağınızdan çıkmaması gereken kurumsal senaryolar için kendi sunucunuzda çalıştırılabilir. Bkz. [self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [self-hosting kılavuzu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>
<Question title="İçerik editörlerinin değişiklik yayınlamak için bir geliştiriciye ihtiyacı var mı?">

Hayır, uzak sözlüklerin amacı budur: editör metni Studio'da değiştirir ve [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md) etkinken çalışan site bunu build beklemeden yansıtır.

- [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/live.md)

</Question>
<Question title="Arayüz yerine Studio'i otomatikleştirebilir miyim?">

Evet. `@intlayer/api` SDK'sı arayüzle aynı uç noktaları açığa çıkarır, böylece projeleri çekebilir, sözlükleri okuyabilir ve yayınlamayı komut dosyalarıyla otomatikleştirebilirsiniz.

</Question>
<Question title="Studio çevirilerde A/B testini destekliyor mu?">

Evet. Uzak sözlükler [içerik varyantlarını](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md) destekler ve [analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md) her varyantın nasıl gösterildiğini raporlar; böylece bir ifade değişikliği tartışılmak yerine ölçülebilir.

- [içerik varyantları](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dynamic_dictionaries/variants.md)
- [analitik](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md)

</Question>
<Question title="Studio ücretsiz mi?">

Intlayer kütüphanesi, CLI, derleyici ve görsel düzenleyici Apache 2.0 lisansı altında ücretsiz ve açık kaynaklıdır. Barındırılan Studio isteğe bağlı ücretli bir hizmettir ve bunun yerine [kendi sunucunuzda barındırılabilir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md).

- [kendi sunucunuzda barındırma](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/self_hosting.md)

</Question>

</FAQ>
