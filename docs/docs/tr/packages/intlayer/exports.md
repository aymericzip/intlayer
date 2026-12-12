---
createdAt: 2026-01-21
updatedAt: 2026-12-12
priority: 5
title: intlayer Paket Dokümantasyonu
description: Intlayer'ın çekirdek paketi; uluslararasılaştırma için temel fonksiyonları ve türleri sağlar.
keywords:
  - intlayer
  - çekirdek
  - uluslararasılaştırma
  - i18n
slugs:
  - doc
  - packages
  - intlayer
  - exports
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "Kullanımdan kaldırılan `getIntlayerAsync` yerine `await getIntlayer` kullan"
  - version: 9.4.0
    date: 2026-08-23
    changes: "getIntlayer, getIntlayerAsync, getDictionary ve getDictionaryAsync belgelendi"
  - version: 9.0.0
    date: 2026-06-23
    changes: "comparePaths yardımcı programı eklendi"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Tüm dışa aktarımlar için birleştirilmiş dokümantasyon"
author: aymericzip
---

# intlayer Paketi

`intlayer` paketi, Intlayer ekosisteminin çekirdek kütüphanesidir. JavaScript ve TypeScript uygulamalarında çokdilli içeriğin yönetimi için gerekli temel fonksiyonları, türleri ve yardımcı araçları sağlar.

## Kurulum

```bash packageManager="npm"
npm install intlayer
```

```bash packageManager="yarn"
yarn add intlayer
```

```bash packageManager="pnpm"
pnpm add intlayer
```

```bash packageManager="bun"
bun add intlayer
```

## Dışa Aktarımlar

### Yapılandırma

İçe Aktarma:

```tsx
import "intlayer";
```

| Değişken           | Tip                    | Açıklama                                                                                       | İlgili Doküman                                                                                                          |
| ------------------ | ---------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `configuration`    | `IntlayerConfig`       | Intlayer yapılandırma nesnesi.                                                                 | [getConfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getConfiguration.md) |
| `getConfiguration` | `() => IntlayerConfig` | Intlayer yapılandırma nesnesini döner. (**Deprecated**: Bunun yerine `configuration` kullanın) | [getConfiguration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getConfiguration.md) |
| `locales`          | `Locales[]`            | Desteklenen tüm locale'lerin listesi.                                                          | -                                                                                                                       |
| `requiredLocales`  | `Locales[]`            | Gerekli tüm locale'lerin listesi.                                                              | -                                                                                                                       |
| `defaultLocale`    | `Locales`              | Varsayılan locale.                                                                             | -                                                                                                                       |

### Türler

İçe Aktarma:

```tsx
import "intlayer";
```

| Tür                   | Açıklama                                                            |
| --------------------- | ------------------------------------------------------------------- |
| `Dictionary`          | Bir sözlüğün yapısını tanımlamak için kullanılan Dictionary türü.   |
| `DeclarationContent`  | (**Kullanımdan kaldırıldı**) Bunun yerine `Dictionary<T>` kullanın. |
| `IntlayerConfig`      | Intlayer yapılandırmasını tanımlayan tür.                           |
| `ContentNode`         | Sözlük içeriğindeki bir düğüm.                                      |
| `Locale`              | Bir locale'i temsil eden tip.                                       |
| `LocalesValues`       | Bir locale için olası değerler.                                     |
| `StrictModeLocaleMap` | Sıkı tip denetimine sahip locale haritası.                          |

### İçerik Fonksiyonları

İçe aktar:

```tsx
import "intlayer";
```

| Fonksiyon                | Tür        | Açıklama                                                                                                                                                        | İlgili Doküman                                                                                                              |
| ------------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `t` / `getTranslation`   | `Function` | Mevcut locale'a göre içeriği seçer.                                                                                                                             | [translation](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/translation.md)                      |
| `enu` / `getEnumeration` | `Function` | Bir miktara göre içeriği seçer.                                                                                                                                 | [enumeration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/enumeration.md)                      |
| `cond` / `getCondition`  | `Function` | Bir boolean koşula göre içeriği seçer.                                                                                                                          | [condition](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/condition.md)                          |
| `gender`                 | `Function` | Cinsiyete göre içeriği seçer.                                                                                                                                   | [gender](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/gender.md)                                |
| `insert`                 | `Function` | İçerik dizesine değerler ekler.                                                                                                                                 | [insertion](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/insertion.md)                          |
| `nest` / `getNesting`    | `Function` | Başka bir sözlüğü iç içe yerleştirir.                                                                                                                           | [nesting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/nesting.md)                              |
| `md`                     | `Function` | Markdown içeriğini işler.                                                                                                                                       | [markdown](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/markdown.md)                            |
| `html`                   | `Function` | HTML içeriğini işler.                                                                                                                                           | [html](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/html.md)                                    |
| `file`                   | `Function` | Dosya içeriğini işler.                                                                                                                                          | [file](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/dictionary/file.md)                                    |
| `getDictionary`          | `Function` | Sözlük benzeri nesneleri işler (anahtar, içerik). `t()` çevirilerini, numaralandırmaları vb. işler.                                                             | [getDictionary](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getDictionary.md)           |
| `getDictionaryAsync`     | `Function` | Yerel ayar bazlı yükleyici eşlemesinden bir sözlüğün tek bir yerel ayar parçasını yükler ve ardından işler.                                                     | [getDictionaryAsync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getDictionaryAsync.md) |
| `getIntlayer`            | `Function` | `getDictionary` tabanlıdır, ancak oluşturulan bildirimden sözlüğün optimize edilmiş bir sürümünü enjekte eder. `await` ile yalnızca istenen yerel ayarı yükler. | [getIntlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getIntlayer.md)               |
| `getIntlayerAsync`       | `Function` | v9.11'den beri kullanımdan kaldırıldı: `await getIntlayer` kullanın.                                                                                            | [getIntlayerAsync](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getIntlayerAsync.md)     |

### Yerelleştirme Yardımcıları

İçe Aktar:

```tsx
import "intlayer";
```

| Fonksiyon              | Tür         | Açıklama                                              | İlgili Doküman                                                                                                                  |
| ---------------------- | ----------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `getLocale`            | `Fonksiyon` | Bir dizeden veya yoldan locale'i algılar.             | [getLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocale.md)                       |
| `getLocaleLang`        | `Function`  | Bir locale'in dil kısmını alır.                       | [getLocaleLang](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocaleLang.md)               |
| `getLocaleName`        | `Function`  | Bir locale'in görüntü adını alır.                     | [getLocaleName](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocaleName.md)               |
| `getLocalizedPath`     | `Function`  | Kanonik bir yolu yerelleştirilmiş bir yola çözer.     | [getLocalizedPath](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedPath.md)         |
| `getCanonicalPath`     | `Function`  | Yerelleştirilmiş bir yolu kanonik hale çözer.         | [getCanonicalPath](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getCanonicalPath.md)         |
| `getLocalizedUrl`      | `Function`  | Yerelleştirilmiş bir URL oluşturur.                   | [getLocalizedUrl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getLocalizedUrl.md)           |
| `getMultilingualUrls`  | `Function`  | Desteklenen tüm locale'lar için URL'ler oluşturur.    | [getMultilingualUrls](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getMultilingualUrls.md)   |
| `getPathWithoutLocale` | `Function`  | Yoldan locale önekini kaldırır.                       | [getPathWithoutLocale](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getPathWithoutLocale.md) |
| `getPrefix`            | `Function`  | Yoldan locale önekini alır.                           | [getPrefix](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getPrefix.md)                       |
| `comparePaths`         | `Function`  | Locale'i göz ardı ederek iki yolu karşılaştırır.      | [comparePaths](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/comparePaths.md)                 |
| `normalizePath`        | `Function`  | Bir yolu locale'den bağımsız bir yola normalleştirir. | [comparePaths](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/comparePaths.md)                 |
| `getHTMLTextDir`       | `Function`  | Metin yönünü (LTR/RTL) döndürür.                      | [getHTMLTextDir](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/getHTMLTextDir.md)             |
| `validatePrefix`       | `Function`  | Yerel önekini doğrular.                               | [validatePrefix](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/intlayer/validatePrefix.md)             |

### Tarayıcı Yardımcıları

İçe aktar:

```tsx
import "intlayer";
```

| Function               | Type       | Description                                      |
| ---------------------- | ---------- | ------------------------------------------------ |
| `getBrowserLocale`     | `Function` | Tarayıcının tercih edilen yerel ayarını algılar. |
| `getCookie`            | `Function` | Bir çerez değerini getirir.                      |
| `getLocaleFromStorage` | `Function` | Depolamadan yerel ayarı getirir.                 |
| `setLocaleInStorage`   | `Function` | Yerel ayarı depolamaya kaydeder.                 |

### Formatlayıcılar

İçe aktar:

```tsx
import "intlayer";
```

| Fonksiyon      | Açıklama                                   |
| -------------- | ------------------------------------------ |
| `number`       | Bir sayıyı biçimlendirir.                  |
| `currency`     | Bir para birimi değerini biçimlendirir.    |
| `percentage`   | Yüzde değerini biçimlendirir.              |
| `compact`      | Bir sayıyı kompakt formatta biçimlendirir. |
| `date`         | Bir tarihi biçimlendirir.                  |
| `relativeTime` | Göreli zamanı biçimlendirir.               |
| `units`        | Birimli bir değeri biçimlendirir.          |
| `Intl`         | Standart Intl nesnesi.                     |
