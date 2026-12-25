---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer live: Studio içeriğini çalışma anında senkronize edin"
description: "Intlayer Live Content ile Studio'te yapılan değişiklikleri yeniden derleme veya dağıtım yapmadan çalışan uygulamanıza yansıtın."
keywords:
  - Canlı Senkronizasyon
  - Studio
  - Çalışma Zamanı
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - live
author: aymericzip
---

# Live Content komutları

Live Content, Studio içerik değişikliklerini yeniden derleme veya yeniden dağıtım olmadan çalışma zamanında uygulamanıza uygular. Güncellemeler bir Live Content sunucusuna aktarılır; sunucu uygulamanızın okuduğu sözlükleri yeniler. Bkz. [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md).

- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_studio.md)

```json fileName="package.json"
"scripts": {
  "intlayer:live:start": "npx intlayer live --with 'next dev --turbopack'"
}
```

`intlayer live`, uygulamanızın önünde (`npx intlayer live 3000:4143 --with 'next start'`) veya kendi portunda (`npx intlayer live --with 'next start'`) çalışır. [İki kurulumun şemalarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) ve [çalıştığını nasıl kontrol edeceğinize](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md) bakın.

## Argümanlar:

- **`[ports]`**: Genel port ve uygulamanızın portu, örneğin `3000:4143`. `intlayer live`, uygulamanızı ve live rotalarını ilk portta sunar. Bkz. [Live Content](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/live-sync.md).

- **`--with`**: Uygulamanızı başlatan komut. O durduğunda `intlayer live` aynı çıkış koduyla durur.

  > Örnek: `npx intlayer live 3000:4143 --with 'next start'`

- **`--snapshot <path>`**: İki çalıştırma arasında Studio içeriğini saklayan dosya. Studio’ya ulaşılamazken başlangıçta sunulur, derlemeden eskiyse yok sayılır.

  > Örnek: `npx intlayer live 3000:4143 --snapshot /data/live.json --with 'next start'`

**Yapılandırma seçenekleri:**

- **`--base-dir`**: Proje için temel dizini belirtin. Intlayer yapılandırmasını almak için komut, temel dizinde `intlayer.config.{ts,js,json,cjs,mjs}` dosyasını arayacaktır.

- **`--no-cache`**: Önbelleği devre dışı bırakır.

  > Örnek: `npx intlayer live --no-cache`

- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

  > Örnek: `npx intlayer live --ci`

**Günlük seçenekleri:**

- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirir. (CLI kullanılırken varsayılan olarak true)
