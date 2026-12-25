---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: yapılandırmayı alın ve gönderin"
description: "Intlayer CLI ile çözümlenmiş yapılandırmanızı görüntüleyin ve Intlayer Studio'e gönderin; panel ile projeniz senkron kalsın."
keywords:
  - Yapılandırma
  - Konfigürasyon
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "`system` klasörlerinin yerini alan `system.dir` belgelendi. `configuration migrate` içinde `codeDir` ve `excludedPath`'i içerik kurallarının `code` ve `exclude` alanlarına dönüştürme. `configuration migrate` içinde `content`, `compiler`, `dictionary.fill` ve sync eklentilerini içerik kurallarına dönüştürme ve `configuration explain` ekleme. `configuration migrate` komutu eklendi"
author: aymericzip
---

# Yapılandırmayı Yönet

## Yapılandırmayı Al

`configuration get` komutu, yerel ayarlar dahil çözümlenmiş Intlayer yapılandırmanızı görüntüler. Kurulumunuzu doğrulamak için kullanın.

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

`configuration push` komutu, yapılandırmanızı Intlayer Studio'ya ve editöre, varsa feature flag'lerinizi ve veritabanı tablolarınızı da yükler. Intlayer Görsel Editörü'nde uzak sözlükleri kullanmak için gereklidir.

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

- **`--env`**: Ortamı belirtin (örneğin, `development`, `production`). `--env staging` ile yapılandırma yalnızca `staging` [ortamına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) kaydedilir. Varsayılan olarak projenin kendisi güncellenir.
- **`--env-file`**: Değişkenleri yüklemek için özel bir ortam dosyası sağlayın.
- **`--base-dir`**: Proje için temel dizini belirtin.
- **`--verbose`**: Hata ayıklama için ayrıntılı günlüklemeyi etkinleştirin. (CLI kullanılarak varsayılan olarak true)
- **`--no-cache`**: Önbelleği devre dışı bırakın.
- **`--ci`**: Komutu monorepo'nun her Intlayer projesinde çalıştırır (bir proje dizininden çalıştırıldığında yalnızca mevcut projede). Proje başına kimlik bilgileri, proje yolunu `{ "clientId", "clientSecret" }` ile eşleyen bir JSON nesnesi olan `INTLAYER_PROJECT_CREDENTIALS` aracılığıyla eklenebilir.
- **`--dry-run`**: Veritabanı tablo değişikliklerini uygulamadan raporlar. Yapılandırma ve feature flag'ler gönderilmez.
- **`--force`**: Uyumsuz tablo değişikliklerini uygular. Yeni şemaya uymayan kayıtlar geçersiz olarak işaretlenir.

Gönderdikten sonra projeniz Intlayer Studio'ya bağlanır ve ekipleriniz projenin sözlüklerini yönetebilir.

## Yapılandırmayı Taşı

`configuration migrate` komutu, yapılandırma dosyanızdaki v9 anahtarlarını v10'daki yerlerine taşır. Dosyayı yerinde düzenler ve `process.env` referansları ile yorumlar dahil her değeri yazıldığı gibi korur. TypeScript, JavaScript ve JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) dosyalarını okur ve projedeki workspace'lerin dosyalarını da taşır.

v9'dan yükseltiyorsanız bunun yerine `npx intlayer@latest upgrade` çalıştırın: paketleri yükseltir, ardından bu migration'ı çalıştırır.

- Taşıma, `cms` bölümünü `studio` ve `liveSync` bölümünü `liveContent` olarak yeniden adlandırır. İki bölüm de varsa, birleştirmeniz için olduğu gibi bırakır.
- `build.outputFormat` `system`'e taşınır. `content`, `build` veya `system` içindeki `codeDir` ve `excludedPath`, içerik kurallarının `code` ve `exclude` alanlarına dönüşür: yalnızca proje dışındaki kod dizinleri kural olur, diğerleri proje her zaman okunduğu için bırakılır.
- `system` klasörleri (`dictionariesDir`, `mainDir`, `cacheDir`…) aynı üst klasörü paylaştıklarında `system.dir` olur, varsayılan değerlerinde bırakıldıklarında kaldırılır.
- `editor` anahtarları `auth`, `studio` ve `liveContent`'e taşınır.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` ve `dictionary.fill` [içerik kurallarına](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) dönüşür. `watch` ve `formatCommand` `build`'e taşınır.
- `syncJSON`, `syncPO`, `loadJSON` ve `loadPO` eklentileri içerik kurallarına dönüşür, import'ları silinir ve kaldırılması gereken paketler listelenir. `next-intl`, `react-intl` veya `lingui`'den yalnızca biri kuruluysa `format: 'icu'` ona dönüşür.
- Runtime'da hesaplanan bir `contentDir` gibi dönüştürülemeyen şeyler yerinde kalır ve nedeniyle birlikte raporlanır.

`content` içermeyen bir yapılandırmaya ekleme yapılmaz: varsayılan olarak tüm `.content.*` dosyaları okunur. Komutu yeniden çalıştırmak hiçbir şeyi değiştirmez.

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

- **`--file`**: Taşınacak yapılandırma dosyası, temel dizine göre, örneğin bir preset (varsayılan: projenin ve workspace'lerinin yapılandırma dosyası).
- **`--dry-run`**: Dosyayı yazmadan değişiklikleri listeler.
- **`--base-dir`**: Proje için temel dizini belirtin.

## Bir dosyayı açıklama

`configuration explain` komutu, bir bileşene veya içerik dosyasına hangi [içerik kuralının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) uygulandığını, hangi kuralların neden elendiğini ve içeriğinin nereye gittiğini gösterir. Kurallar sıraya göre değil kesinliğe göre seçilir: iki kural çakıştığında kullanın.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Bir mesaj dosyası için kuralını, mesaj sözdizimini ve her üst düzey anahtarın bir sözlük olup olmadığını yazdırır.

## Argümanlar:

- **`<file>`**: Bir bileşen veya içerik dosyası, temel dizine göre.
- **`--base-dir`**: Proje için temel dizini belirtin.
