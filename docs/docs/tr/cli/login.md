---
createdAt: 2025-12-16
updatedAt: 2026-12-25
priority: 5
title: "intlayer login: Studio'e giriş yapın"
description: Intlayer CLI'nin login komutunu kullanarak Intlayer Studio ile nasıl kimlik doğrulaması yapacağınızı ve erişim kimlik bilgileri elde edeceğinizi öğrenin.
keywords:
  - CLI
  - Login
  - Authentication
  - Studio
  - Intlayer
  - Credentials
slugs:
  - doc
  - concept
  - cli
  - login
author: aymericzip
---

# Intlayer CLI Login Komutu

## Açıklama

`login` komutu CLI'yi Intlayer Studio ile kimlik doğrulamasından geçirir. Varsayılan tarayıcınızı açar; burada 2 saatlik bir oturum anahtarı oluşturur veya bir erişim anahtarı (Client ID ve Client Secret) seçersiniz.

## Kullanım

```bash packageManager="npm"
npx intlayer login [options]
```

```bash packageManager="yarn"
yarn intlayer login [options]
```

```bash packageManager="pnpm"
pnpm intlayer login [options]
```

```bash packageManager="bun"
bun x intlayer login [options]
```

veya

```bash
intlayer login [options]
```

## Seçenekler

### `--studio-url <url>`

Intlayer Studio ile kimlik doğrulaması için bağlanılacak URL'yi belirtin.

- **Type**: `string`
- **Default**: `studio.url` içinde yapılandırılmış değer veya `https://studio.intlayer.org`
- **Example**:

```bash packageManager="npm"
npx intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://studio.intlayer.org
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://studio.intlayer.org
```

### Yapılandırma Seçenekleri

Ayrıca ortak yapılandırma seçeneklerini de kullanabilirsiniz:

- `--env-file <path>`: Ortam dosyasının yolu
- `-e, --env <env>`: Çalışma ortamı
- `--base-dir <dir>`: Projenin temel dizini
- `--verbose`: Ayrıntılı çıktıyı etkinleştir (varsayılan: true)
- `--prefix <prefix>`: Loglar için ön ek

## Nasıl Çalışır

1. **Yerel Sunucu Başlatma**: Komut, Studio'den kimlik bilgilerini almak için rastgele bir portta yerel bir HTTP sunucusu başlatır
2. **Tarayıcı Açma**: Komut varsayılan tarayıcınızı Studio giriş URL'siyle otomatik olarak açar
3. **Kimlik Doğrulama**: Intlayer hesabınızla oturum açın, kuruluşunuzu ve projenizi seçin, ardından 2 saatlik oturum anahtarı veya erişim anahtarı seçin
4. **Kimlik Bilgilerinin Alınması**: Yerel sunucu seçiminizi Studio'dan alır. Oturum anahtarı süresi dolana kadar `.intlayer/tmp/cli-session.json` dosyasında saklanır
5. **Talimatlar**: Erişim anahtarında, terminal ve tarayıcı sayfası projenize ne eklemeniz gerektiğini gösterir

## Çıktı

Oturum anahtarında komut son kullanma tarihini yazdırır. Erişim anahtarında ise şunları gösterir:

1. **Alınan kimlik bilgileri** (Client ID ve Client Secret)
2. **`.env` dosyası için talimatlar**:

```bash
INTLAYER_CLIENT_ID=your_client_id
INTLAYER_CLIENT_SECRET=your_client_secret
```

3. **Intlayer yapılandırma dosyası için talimatlar**:

```typescript
{
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
  editor: {
    enabled: true,
  },
  studio: {
    url: 'https://studio.intlayer.org',
  },
}
```

## Erişim anahtarını güvende tutma

**Erişim anahtarı**, her kimlik doğrulamalı komutun (`push`, `pull`, `fill`, `configuration push`, `live`, …) kimlik doğrulaması için kullandığı bir `clientId` / `clientSecret` çiftidir. `intlayer login` sırasında oluşturur veya seçersiniz.

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  auth: {
    clientId: process.env.INTLAYER_CLIENT_ID,
    clientSecret: process.env.INTLAYER_CLIENT_SECRET,
  },
};

export default config;
```

> **`clientSecret` sunucu tarafı kimlik bilgisidir.** Proje kapsamlı tam API erişimi verir, sözlükleriniz, projeniz ve kuruluşunuzu okuyup yazabilir. Bunu `.env` dosyasında (git tarafından yok sayılan) veya CI gizli deposunda tutun ve asla yapılandırma dosyasında satır içine yazmayın.

Intlayer bunu yalnızca belgelemek yerine zorunlu kılar:

- `clientSecret` **bundler tarafından satır içine alınan yapılandırmadan çıkarılır**, bu nedenle hangi framework entegrasyonunu kullanırsanız kullanın bir tarayıcı bundle'ına ulaşamaz. Yalnızca sunucu tarafında çalışma zamanında ortamdan okunur.
- `clientId` farklıdır: bu **genel** proje anahtarıdır, göndermek için güvenlidir ve [`@intlayer/analytics`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/analytics.md#configuration) tarafından kısa ömürlü, yalnızca alım tokeni elde etmek için kullanılır.

`clientId` yü açıklama satırına almak, ortam değişkenleri hala tanımlanmış olsa bile her kimlik doğrulamalı davranışı (uzak sözlük getirme, Studio erişimi, analitik) devre dışı bırakmak için yeterlidir.

CI pipeline'ları için, `--ci` bayrağını tercih edin; bu, kimlik bilgilerini saklamanız yerine tek bir çalıştırmanın süresi boyunca enjekte eder.

## Manuel Yapılandırma

Tarayıcı otomatik olarak açılmıyorsa, terminalde gösterilen URL'yi kopyalayarak tarayıcınızda manuel olarak ziyaret edebilirsiniz.

## Örnekler

### Özel Studio URL'si ile Giriş

```bash packageManager="npm"
npx intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="yarn"
yarn intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="pnpm"
pnpm intlayer login --studio-url https://custom-cms.example.com
```

```bash packageManager="bun"
bun x intlayer login --studio-url https://custom-cms.example.com
```

### Belirli Bir Ortam Dosyası ile Giriş

```bash packageManager="npm"
npx intlayer login --env-file .env.production
```

```bash packageManager="yarn"
yarn intlayer login --env-file .env.production
```

```bash packageManager="pnpm"
pnpm intlayer login --env-file .env.production
```

```bash packageManager="bun"
bun x intlayer login --env-file .env.production
```

### Ayrıntılı Modda Giriş

```bash packageManager="npm"
npx intlayer login --verbose
```

```bash packageManager="yarn"
yarn intlayer login --verbose
```

```bash packageManager="pnpm"
pnpm intlayer login --verbose
```

```bash packageManager="bun"
bun x intlayer login --verbose
```

## Sorun Giderme

### Tarayıcı Açılmıyor

Tarayıcı otomatik olarak açılmıyorsa, terminalde gösterilen URL'yi kopyalayın ve tarayıcınızda manuel olarak açın.

### Bağlantı Sorunları

Bağlantı sorunlarıyla karşılaşırsanız, şunları doğrulayın:

1. Studio URL'sinin doğru olduğunu
2. İnternet bağlantınızın düzgün çalıştığını
3. Bağlantıyı engelleyen bir güvenlik duvarı olmadığını

### Kimlik Bilgileri Alınmadı

Kimlik bilgileri alınmadıysa:

1. Tarayıcıda kimlik doğrulama sürecini tamamladığınızdan emin olun
2. Yerel portun engellenmediğini doğrulayın
3. Komutu tekrar deneyin

## Sonraki Adımlar

Giriş işlemini tamamladıktan sonra:

1. Kimlik bilgilerini `.env` dosyanıza ekleyin
2. Kimlik bilgileri ile `intlayer.config.*` dosyanızı yapılandırın
3. Sözlüklerinizi yönetmek için CLI komutlarını kullanın:
   - [`npx intlayer push`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/push.md)
   - [`npx intlayer pull`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/pull.md)
   - [`npx intlayer fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/fill.md)

## Ayrıca Bakınız

- [CLI Dokümantasyonu](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/cli/index.md)
- [Intlayer Yapılandırması](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/configuration.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)
