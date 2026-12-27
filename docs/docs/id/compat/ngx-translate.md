---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migrasi dari NGX-Translate ke Intlayer"
description: "Pelajari cara migrasi aplikasi Angular Anda dari ngx-translate ke Intlayer menggunakan adapter kompatibilitas."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migration
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Plugin diganti namanya menjadi `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Inisialisasi riwayat"
author: aymericzip
---

# Migrasi dari NGX-Translate ke Intlayer

Adaptor compat memindahkan aplikasi Angular Anda dari `ngx-translate` ke Intlayer tanpa menulis ulang template.

## Yang perlu dilakukan

Mulai dengan menjalankan:

```bash
npx intlayer init --interactive
```

Ini membuat `intlayer.config.ts`. Lalu buat alias `@ngx-translate/core` ke `@intlayer/ngx-translate` dengan `ngxTranslate()` dari `@intlayer/ngx-translate/plugin` (Vite, Analog) atau dengan `@intlayer/ngx-translate/esbuild` (Angular CLI). Ganti `TranslateModule.forRoot()` dengan `provideTranslateService()`: adaptor tidak memiliki `TranslateModule`.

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

## Yang terjadi di balik layar

`ngx-translate` menggunakan `TranslateService` (`instant`, `get`, `stream`) bersama pipe `{{ 'KEY' | translate:params }}` dan direktif `[translate]`.

Di balik layar:

- **Layanan:** `TranslateService` membungkus `getIntlayer` dan sebuah observable locale, dengan method yang sama.
- **Pipe & Direktif:** Ditulis ulang untuk membaca kamus Intlayer.
- **Loader:** Intlayer mengompilasi kamus Anda saat build (atau memuatnya dengan dynamic import), jadi Anda tidak memerlukan HTTP loader: hapus opsi `loader` dan `TranslateHttpLoader`. Loader yang Anda pertahankan tetap berjalan, dan terjemahannya lebih diutamakan daripada kamus.

> Untuk memahami asal-usul pustaka-pustaka ini, baca sejarah i18n di JavaScript.

- [Sejarah i18n di JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/id/history_of_i18n.md)

Untuk penyiapan langkah demi langkah, baca [panduan migrasi ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/migration_from_ngx-translate_to_intlayer.md).

## Pertanyaan yang Sering Diajukan

<FAQ>

<Question title="Bisakah saya mempertahankan file `i18n/*.json` ngx-translate dengan Intlayer?">

Bisa. Deklarasikan [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/id/content_rules.md) dengan `format: "i18next"`, yang cocok dengan placeholder `{{name}}` milik ngx-translate. Dengan satu file bertingkat per locale, tambahkan `splitKeys: true` agar setiap key tingkat atas menjadi sebuah dictionary.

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

<Question title="Apakah `TranslateService.use()` masih mengganti bahasa?">

Ya. `use('fr')` mengatur locale Intlayer dan memancarkan `onLangChange`, sehingga pipe, directive, dan konten `useIntlayer` berbagi satu bahasa aktif. Service yang dibuat dengan `provideChildTranslateService()` mendelegasikan `use()` ke parent-nya, cocok untuk route yang di-lazy load.

</Question>

<Question title="Mengapa pipe translate menampilkan key, bukan teksnya?">

Tidak ada terjemahan yang ditemukan di bahasa saat ini maupun bahasa fallback. Dengan Intlayer, segmen pertama sebuah key menamai dictionary, jadi `'home.title' | translate` memerlukan dictionary `home` dengan field `title`. `missingTranslationHandler` kustom menerima key tersebut, yang membantu Anda mendaftar celah selama migrasi.

</Question>

</FAQ>
