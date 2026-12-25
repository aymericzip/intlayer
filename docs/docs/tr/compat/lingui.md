---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Lingui'den Intlayer'a Geçiş Yapın"
description: "Uyumluluk adaptörünü kullanarak uygulamanızı Lingui'den Intlayer'a nasıl geçireceğinizi öğrenin."
keywords:
  - lingui
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - lingui
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Lingui'den Intlayer'a Geçiş Yapın

Lingui'den Intlayer'a geçtiğinizde macro workflow'unuz korunur: macro'lar kalır, mesajları Intlayer'ın JSON derlemesi sunar.

## Ne yapmalı

Başlamak için projede Intlayer'ı başlatın:

```bash
npx intlayer init --interactive
```

Bu `intlayer.config.ts` oluşturur. `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin`'i build'inizde, Intlayer compiler'ından _önce_ çalışacak şekilde tutun. Ardından Vite yapılandırmanıza `@intlayer/lingui/plugin`'den `lingui()` ekleyin: `@lingui/core` ve `@lingui/react`'i `@intlayer/lingui`'ye alias'lar.

## Arka Planda Neler Olur

Lingui macro'ları kullanır (`` t`Hello ${name}` `` ve `<Trans>` gibi) `i18n._(id, values)` gibi runtime çağrılarına derlenir.

Arka Planda:

- **Macro'lar:** Eskisi gibi derlenirler, yani kaynak kodunuz değişmez.
- **Runtime Çeviri:** Alias'lanan `i18n._()`, bir [içerik kuralının](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) kataloglarınızdan oluşturduğu Intlayer sözlüklerini okur. Açık mesaj id'leri kullanın: kaynak metinden üretilen id'ler kataloglarda çözümlenmez.
- **ICU Yetenekleri:** Intlayer'ın ICU parser'ı plural, select ve diğer ICU varyantlarını aynı render çıktısıyla işler.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [Lingui geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_lingui_to_intlayer.md) okuyun.
