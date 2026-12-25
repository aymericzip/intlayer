---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: react-native-intlayer Paket Dokümantasyonu
description: Intlayer için React Native desteği, provider'lar, hook'lar, polyfill'ler ve Metro yapılandırması sağlar.
keywords:
  - react-native-intlayer
  - react-native
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - react-native-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Kullanımdan kaldırılan export'lar silindi"
  - version: 9.12.0
    date: 2026-12-12
    changes: "navigation subpath'i ve configMetroIntlayer'ın navigation seçeneği eklendi"
  - version: 9.0.0
    date: 2026-06-25
    changes: "Bir React Native uygulamasının yalnızca react-native-intlayer'a bağımlı olması için tam react-intlayer API'sini (hook'lar, yardımcı programlar, format/html/markdown alt yolları) yeniden dışa aktar"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Tüm dışa aktarımlar için birleştirilmiş dokümantasyon"
author: aymericzip
---

# react-native-intlayer Paketi

`react-native-intlayer` paketi, Intlayer'ı React Native uygulamalarına entegre etmek için gerekli araçları sağlar. React Native'e hazır `IntlayerProvider` ile tam `react-intlayer` API'sini (hook'lar ve yardımcı programlar) yeniden dışa aktarır, ayrıca React Native tarafından gereken polyfill'leri ve Metro yapılandırmasını içerir.

> Bir React Native uygulamasında **her şeyi** `react-native-intlayer`'dan içe aktarın. `react-intlayer`'ı doğrudan yüklemeniz veya içe aktarmanız gerekmez.

## Kurulum

```bash
npm install react-native-intlayer
```

## Dışa Aktarılanlar

### Provider (Sağlayıcı)

| Bileşen            | Açıklama                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `IntlayerProvider` | Uygulamanızı saran ve Intlayer bağlamını sağlayan provider bileşeni. Gerekli polyfill'leri otomatik olarak uygular. |

```tsx
import { IntlayerProvider } from "react-native-intlayer";
```

### Hook'lar ve Yardımcı Programlar

Bunlar `react-intlayer`'dan yeniden dışa aktarılmıştır, bu nedenle doğrudan `react-native-intlayer`'dan içe aktarabilirsiniz:

| Dışa Aktarım                                                                    | Açıklama                                                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `useIntlayer`                                                                   | Bir sözlük anahtarı için yerelleştirilmiş içeriğe erişin.                     |
| `useLocale`                                                                     | Geçerli yerel ayarı okuyun ve değiştirin.                                     |
| `useDictionary`, `useDictionaryAsync`, `useDictionaryDynamic`, `useLoadDynamic` | Sözlük içeriğini çeşitli yollarla yükleyin.                                   |
| `useI18n`                                                                       | i18next uyumlu hook.                                                          |
| `useIntl`                                                                       | Geçerli dile bağlı `Intl` nesnesi; sayı, tarih ve liste biçimlendirmesi için. |
| `t`                                                                             | Satır içi çeviri yardımcısı.                                                  |
| `getIntlayer`, `getDictionary`                                                  | Zorunlu içerik alıcıları.                                                     |
| `localeInStorage`, `setLocaleInStorage`, `useLocaleStorage`                     | Yerel ayar kalıcılığı yardımcıları.                                           |

```tsx
import { useIntlayer, useLocale, t } from "react-native-intlayer";
import { useIntl } from "react-native-intlayer/format";
```

### Polyfill

| Fonksiyon          | Açıklama                                                                                |
| ------------------ | --------------------------------------------------------------------------------------- |
| `intlayerPolyfill` | React Native'ın Intlayer'ı desteklemesi için gerekli polyfill'leri uygulayan fonksiyon. |

```tsx
import { intlayerPolyfill } from "react-native-intlayer";
```

> Polyfill, `react-native-intlayer`'ı içe aktardığınızda otomatik olarak uygulanır.

### Biçimleyiciler

Sayı, tarih ve diğer Intl tabanlı biçimlendirme hook'ları `/format` alt yolundan kullanılabilir:

```tsx
import { useNumber, useDate } from "react-native-intlayer/format";
```

### Markdown ve HTML Oluşturma

```tsx
import { MarkdownProvider } from "react-native-intlayer/markdown";
import { HTMLProvider } from "react-native-intlayer/html";
```

### Yerelleştirilmiş navigasyon

Web'de de yayınlanan uygulamalar için Expo Router'ın linklerini ve navigasyonunu yerelleştirir (`/about`, `/fr/about` adresine gider). Bkz. [Expo Router Linklerini Yerelleştirin](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/intlayer_with_react_native+expo.md).

| Dışa Aktarım (`react-native-intlayer/navigation`) | Açıklama                                                                                                               |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `localize`                                        | Bir router bileşenini, hook'unu veya nesnesini (`Link`, `useRouter`, `router`) hedefleri dili izleyecek şekilde sarar. |
| `useLocalizeHref`                                 | Bir hedefi mevcut dil için yerelleştiren bir fonksiyon döndürür.                                                       |

```tsx
import { localize } from "react-native-intlayer/navigation";
```

### Metro Yapılandırması

`react-native-intlayer` paketi, Intlayer'ın React Native ile doğru şekilde çalışmasını sağlamak için Metro yapılandırma yardımcıları sağlar.

| Fonksiyon                 | Açıklama                                                                                                |
| ------------------------- | ------------------------------------------------------------------------------------------------------- |
| `configMetroIntlayer`     | Intlayer'ı hazırlayan ve Metro yapılandırmasını birleştiren asenkron fonksiyon.                         |
| `configMetroIntlayerSync` | Intlayer kaynaklarını hazırlamadan Metro yapılandırmasını birleştiren senkron fonksiyon.                |
| `exclusionList`           | bundle'dan içerik dosyalarını hariç tutmak için Metro'nun blockList'i için bir RegExp deseni oluşturur. |

```tsx
import { configMetroIntlayer } from "react-native-intlayer/metro";
```

Metro bundle oluştururken kodunuzdaki `expo-router` import'larını yerelleştirmek için ikinci argüman olarak `{ navigation: true }` geçin: `configMetroIntlayer(defaultConfig, { navigation: true })`.
