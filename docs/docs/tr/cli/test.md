---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Eksik Çevirileri Test Etme
description: Sözlüklerinizdeki eksik çevirileri nasıl test edeceğinizi ve tespit edeceğinizi öğrenin.
keywords:
  - Test
  - Eksik Çeviriler
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Eksik çevirileri test etme

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="i18n JSON dosyalarınız, yapay zeka ile denetlenip dolduruldu" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Kısaltmalar:

- `npx intlayer test`

Yapılandırılmış her yerel için eksik çevirileri sözlük anahtarına göre listeler. Zorunlu bir yerel eksikse 1 koduyla çıkar.

## Örnek çıktı:

```bash
pnpm intlayer content test
Missing translations:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Yereller: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Gerekli yereller: en
Eksik yereller: pl, tr, es
Gerekli eksik yereller: -
Toplam eksik yerel sayısı: 3
Toplam gerekli eksik yerel sayısı: 0
```

## Argümanlar:

**Yapılandırma seçenekleri:**

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file [envFile]`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.

> Örnek: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Önbelleği devre dışı bırakır.

  > Örnek: `npx intlayer test --no-cache`

- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

  > Örnek: `npx intlayer test --ci`

**Hazırlık seçenekleri:**

- **`--build`**: İçeriğin güncel olmasını sağlamak için testten önce sözlükleri derler. True derlemeyi zorlar, false derlemeyi atlar, undefined ise derleme önbelleğinin kullanılmasına izin verir.

**Günlük seçenekleri:**

- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirir. (CLI kullanıldığında varsayılan olarak true)

  > Örnek: `npx intlayer content test --verbose`

## Örnek:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
