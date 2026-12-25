---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "NGX-Translate'den Intlayer'a Geçiş Yapın"
description: "Uyumluluk adaptörünü kullanarak Angular uygulamanızı ngx-translate'den Intlayer'a nasıl geçireceğinizi öğrenin."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - göç
  - uyumluluk
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# NGX-Translate'den Intlayer'a Geçiş Yapın

Uyumluluk adaptörü, şablonlarınızı yeniden yazmadan Angular uygulamanızı `ngx-translate`'ten Intlayer'a taşır.

## Ne yapmalı

Aşağıdaki komutu çalıştırarak başlayın:

```bash
npx intlayer init --interactive
```

Bu `intlayer.config.ts` oluşturur. Ardından `@intlayer/ngx-translate/plugin`'den `ngxTranslateVitePlugin` (Vite, Analog) veya `@intlayer/ngx-translate/esbuild` (Angular CLI) ile `@ngx-translate/core`'u `@intlayer/ngx-translate`'e alias'layın. `TranslateModule.forRoot()` yerine `provideTranslateService()` kullanın: adaptörde `TranslateModule` yoktur.

## Arka Planda Neler Olur

`ngx-translate`, `TranslateService` (`instant`, `get`, `stream`), `{{ 'KEY' | translate:params }}` pipe'ı ve `[translate]` direktifini kullanır.

Arka Planda:

- **Hizmetler:** `TranslateService`, `getIntlayer`'ı ve bir locale observable'ını aynı metotlarla sarmalar.
- **Pipe'lar & Direktifler:** Intlayer sözlüklerini okuyacak şekilde yeniden yazıldı.
- **Yükleyiciler:** Intlayer sözlüklerinizi build zamanında derler (veya dinamik importlarla yükler), bu yüzden HTTP yükleyicisine ihtiyacınız yoktur: `loader` seçeneğini ve `TranslateHttpLoader`'ı kaldırın. Tuttuğunuz bir yükleyici çalışmaya devam eder ve çevirileri sözlüklere göre önceliklidir.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [ngx-translate geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_ngx-translate_to_intlayer.md) okuyun.
