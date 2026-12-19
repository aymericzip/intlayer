---
createdAt: 2024-08-11
updatedAt: 2026-12-19
priority: 5
title: "intlayer configuration: yapılandırmayı alın ve gönderin"
description: "Intlayer CLI ile çözümlenmiş yapılandırmanızı görüntüleyin ve Intlayer CMS'e gönderin; panel ile projeniz senkron kalsın."
keywords:
  - Yapılandırma
  - Konfigürasyon
  - CLI
  - Intlayer
  - CMS
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "`configuration migrate` komutu eklendi"
author: aymericzip
---

# Yapılandırmayı Yönet

## Yapılandırmayı Al

`configuration get` komutu, özellikle yerel ayarlar olmak üzere Intlayer için mevcut yapılandırmayı alır. Bu, kurulumunuzu doğrulamak için faydalıdır.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Takma İsimler:

- `npx intlayer config get`
- `npx intlayer conf get`

## Argümanlar:

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.
- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirin. (CLI kullanılarak varsayılan olarak true)
- **`--no-cache`**: Önbelleği devre dışı bırakın.
- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

## Yapılandırmayı Gönder

`configuration push` komutu, yapılandırmanızı Intlayer CMS ve editörüne yükler. Bu adım, Intlayer Görsel Editörü'nde uzak sözlüklerin kullanılabilmesini sağlamak için gereklidir.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Takma İsimler:

- `npx intlayer config push`
- `npx intlayer conf push`

## Argümanlar:

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`).
- **`--env-file`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.
- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirin. (CLI kullanılarak varsayılan olarak true)
- **`--no-cache`**: Önbelleği devre dışı bırakın.
- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.

Yapılandırmayı göndererek, projeniz Intlayer CMS ile tamamen entegre olur ve ekipler arasında sorunsuz sözlük yönetimi sağlar.

## Yapılandırmayı Taşı

`configuration migrate` komutu, yapılandırma dosyanızdaki v9 anahtarlarını v10'daki yerlerine taşır: `editor`'dan `auth`, `cms` ve `liveSync`'e. Dosyayı yerinde düzenler ve her değeri `process.env` referansları dahil yazıldığı gibi korur. `npx intlayer upgrade` bunu sizin için çalıştırır.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Takma İsimler:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Argümanlar:

- **`--file`**: Taşınacak yapılandırma dosyası, temel dizine göre, örneğin bir preset (varsayılan: `intlayer.config.*`).
- **`--dry-run`**: Dosyayı yazmadan taşınacak anahtarları listeler.
- **`--base-dir`**: Proje için temel dizini belirtin.
