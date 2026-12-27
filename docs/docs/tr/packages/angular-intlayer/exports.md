---
createdAt: 2026-01-21
updatedAt: 2026-12-25
priority: 5
title: angular-intlayer Paketi Dokümantasyonu
description: Intlayer için Angular'a özgü entegrasyon; Angular uygulamaları için sağlayıcılar ve servisler sağlar.
keywords:
  - angular-intlayer
  - angular
  - internationalization
  - i18n
slugs:
  - doc
  - packages
  - angular-intlayer
  - exports
history:
  - version: 10.0.0
    date: 2026-12-22
    changes: "Add useTrustedHTML, provideIntlayerHTMLComponents and provideIntlayerMarkdownComponents. usePathname yardımcı programı eklendi"
  - version: 8.0.0
    date: 2026-01-21
    changes: "Tüm dışa aktarımlar için birleştirilmiş belgeler"
author: aymericzip
---

# angular-intlayer Paketi

`angular-intlayer` paketi, Intlayer'ı Angular uygulamalarına entegre etmek için gerekli araçları sağlar. Çok dilli içeriği yönetmek için sağlayıcılar ve servisler içerir.

## Kurulum

```bash
npm install angular-intlayer
```

## Dışa Aktarımlar

İçe Aktar:

```tsx
import "angular-intlayer";
```

### Yapılandırma

| Fonksiyon         | Açıklama                                                  |
| ----------------- | --------------------------------------------------------- |
| `provideIntlayer` | Angular uygulamanızda Intlayer'ı sağlamak için fonksiyon. |

### Hook'lar

| Hook                   | Açıklama                                                                                                                                            | İlgili Doküman                                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `useIntlayer`          | `useDictionary`'e dayanır, ancak oluşturulan bildirimden sözlüğün optimize edilmiş bir sürümünü enjekte eder.                                       | -                                                                                                                     |
| `useDictionary`        | Sözlük gibi görünen (key, content) nesneleri işler. `t()` çevirilerini, enumerations vb. işler.                                                     | -                                                                                                                     |
| `useDictionaryAsync`   | `useDictionary` ile aynı, ancak asenkron sözlükleri işler.                                                                                          | -                                                                                                                     |
| `useDictionaryDynamic` | `useDictionary` ile aynı, ancak dinamik sözlükleri işler.                                                                                           | -                                                                                                                     |
| `useLocale`            | Geçerli locale'i ve bunu ayarlamak için bir fonksiyon döndürür.                                                                                     | -                                                                                                                     |
| `usePathname`          | Geçerli yol adını yerel ayar segmenti kaldırılmış olarak bir `Signal<string>` şeklinde döndürür. `DestroyRef` aracılığıyla `popstate`'e duyarlıdır. | [usePathname](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/usePathname.md) |
| `useIntl`              | Geçerli locale için Intl nesnesini döndürür (`angular-intlayer/format`).                                                                            | -                                                                                                                     |
| `useLoadDynamic`       | Dinamik sözlükleri yüklemek için hook.                                                                                                              | -                                                                                                                     |

### HTML ve Markdown

```tsx
import {
  provideIntlayerHTMLComponents,
  provideIntlayerMarkdownComponents,
  useTrustedHTML,
} from "angular-intlayer/html";
```

| Fonksiyon                           | Açıklama                                                                                                                      | İlgili Doküman                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `useTrustedHTML`                    | Bir `html()` veya `md()` düğümünü `[innerHTML]` için render eden bir fonksiyon döndürür. Başka her değer string olarak döner. | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerHTMLComponents`     | `html()` düğümlerinin özel etiketleri için bileşenleri kaydeder.                                                              | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/useTrustedHTML.md) |
| `provideIntlayerMarkdownComponents` | `md()` düğümlerinin özel etiketleri için bileşenleri kaydeder.                                                                | [useTrustedHTML](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/packages/angular-intlayer/useTrustedHTML.md) |

### Bileşenler

| Bileşen                                     | Açıklama                                                                                 |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `IntlayerNodeComponent` (`<intlayer-node>`) | Bir içerik düğümünü render eder; `html()` ve `md()` düğümleri HTML olarak render edilir. |
