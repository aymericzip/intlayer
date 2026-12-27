---
createdAt: 2026-06-13
updatedAt: 2026-12-27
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
  - version: 10.0.0
    date: 2026-12-27
    changes: "Eklenti `ngxTranslate()` olarak yeniden adlandırıldı"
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

Bu `intlayer.config.ts` oluşturur. Ardından `@intlayer/ngx-translate/plugin`'den `ngxTranslate()` (Vite, Analog) veya `@intlayer/ngx-translate/esbuild` (Angular CLI) ile `@ngx-translate/core`'u `@intlayer/ngx-translate`'e alias'layın. `TranslateModule.forRoot()` yerine `provideTranslateService()` kullanın: adaptörde `TranslateModule` yoktur.

### Angular CLI

```diff fileName="angular.json"
  {
    "architect": {
      "build": {
-       "builder": "@angular/build:application",
+       "builder": "angular-intlayer:application",
        "options": {
+         "plugins": ["@intlayer/ngx-translate/esbuild"],
          // ...
        },
      },
      "serve": {
-       "builder": "@angular/build:dev-server",
+       "builder": "angular-intlayer:dev-server",
      },
      "test": {
-       "builder": "@angular/build:unit-test",
+       "builder": "angular-intlayer:unit-test",
      },
    },
  }
```

### Vite (Analog)

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import analog from "@analogjs/platform";
+ import { ngxTranslate } from "@intlayer/ngx-translate/plugin";

  export default defineConfig(() => ({
-   plugins: [analog()],
+   plugins: [analog(), ngxTranslate()],
  }));
```

### `provideTranslateService()`

```diff fileName="src/app/app.config.ts"
- import { type ApplicationConfig, importProvidersFrom } from "@angular/core";
- import { TranslateModule } from "@ngx-translate/core";
- import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";
+ import type { ApplicationConfig } from "@angular/core";
+ import { provideTranslateService } from "@ngx-translate/core";

  export const appConfig: ApplicationConfig = {
    providers: [
-     importProvidersFrom(
-       TranslateModule.forRoot({
-         lang: "en",
-         fallbackLang: "en",
-         loader: provideTranslateHttpLoader({ prefix: "/i18n/" }),
-       })
-     ),
+     provideTranslateService({ lang: "en", fallbackLang: "en" }),
    ],
  };
```

## Arka Planda Neler Olur

`ngx-translate`, `TranslateService` (`instant`, `get`, `stream`), `{{ 'KEY' | translate:params }}` pipe'ı ve `[translate]` direktifini kullanır.

Arka Planda:

- **Hizmetler:** `TranslateService`, `getIntlayer`'ı ve bir locale observable'ını aynı metotlarla sarmalar.
- **Pipe'lar & Direktifler:** Intlayer sözlüklerini okuyacak şekilde yeniden yazıldı.
- **Yükleyiciler:** Intlayer sözlüklerinizi build zamanında derler (veya dinamik importlarla yükler), bu yüzden HTTP yükleyicisine ihtiyacınız yoktur: `loader` seçeneğini ve `TranslateHttpLoader`'ı kaldırın. Tuttuğunuz bir yükleyici çalışmaya devam eder ve çevirileri sözlüklere göre önceliklidir.

> Bu kütüphanelerin nereden geldiğini anlamak için JavaScript i18n tarihini okuyun.

- [JavaScript i18n tarihi](https://github.com/aymericzip/intlayer/blob/main/docs/blog/tr/history_of_i18n.md)

Adım adım kurulum için [ngx-translate geçiş rehberini](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/migration_from_ngx-translate_to_intlayer.md) okuyun.

## Sıkça Sorulan Sorular

<FAQ>

<Question title="ngx-translate `i18n/*.json` dosyalarımı Intlayer ile koruyabilir miyim?">

Evet. ngx-translate'in `{{name}}` placeholder'larıyla eşleşen `format: "i18next"` ile bir [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/tr/content_rules.md) bildirin. Locale başına tek iç içe dosya kullanıyorsanız, her üst düzey key bir dictionary olsun diye `splitKeys: true` ekleyin.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "i18next",
    content: ({ locale }) => `./src/assets/i18n/${locale}.json`,
    splitKeys: true,
  },
],
```

</Question>

<Question title="`TranslateService.use()` hâlâ dili değiştirir mi?">

Evet. `use('fr')` Intlayer locale'ini ayarlar ve `onLangChange` emit eder, böylece pipe'lar, directive'ler ve `useIntlayer` içeriği tek bir aktif dili paylaşır. `provideChildTranslateService()` ile oluşturulan servisler `use()` çağrısını üst servise devreder; bu, lazy load edilen route'lar için uygundur.

</Question>

<Question title="Translate pipe metin yerine neden key'i yazdırıyor?">

Geçerli dilde veya fallback dillerde çeviri bulunamadı. Intlayer'da key'in ilk segmenti dictionary'yi adlandırır, yani `'home.title' | translate` için `title` alanı olan bir `home` dictionary'si gerekir. Özel bir `missingTranslationHandler` bu key'leri alır; migration sırasında eksikleri listelemenize yardımcı olur.

</Question>

</FAQ>
