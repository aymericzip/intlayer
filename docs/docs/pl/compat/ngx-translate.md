---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Migracja z NGX-Translate do Intlayer"
description: "Dowiedz się, jak przeprowadzić migrację aplikacji Angular z ngx-translate do Intlayer za pomocą adaptera kompatybilności."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - migracja
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Zmiana nazwy pluginu na `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Init history"
author: aymericzip
---

# Migracja z NGX-Translate do Intlayer

Adapter kompatybilności przenosi twoją aplikację Angular z `ngx-translate` na Intlayer bez przepisywania szablonów.

## Co zrobić

Rozpocznij uruchamiając:

```bash
npx intlayer init --interactive
```

To tworzy `intlayer.config.ts`. Następnie ustaw alias `@ngx-translate/core` na `@intlayer/ngx-translate` za pomocą `ngxTranslate()` z `@intlayer/ngx-translate/plugin` (Vite, Analog) lub `@intlayer/ngx-translate/esbuild` (Angular CLI). Zastąp `TranslateModule.forRoot()` przez `provideTranslateService()`: adapter nie ma `TranslateModule`.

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

## Co się dzieje za kulisami

`ngx-translate` wykorzystuje `TranslateService` (`instant`, `get`, `stream`) wraz z piperem `{{ 'KEY' | translate:params }}` i dyrektywą `[translate]`.

Za kulisami:

- **Serwisy:** `TranslateService` opakowuje `getIntlayer` i observable locale, z tymi samymi metodami.
- **Pipy i dyrektywy:** Napisane od nowa tak, by czytały słowniki Intlayer.
- **Zaladowniki:** Intlayer kompiluje słowniki w czasie budowania (lub ładuje je importami dynamicznymi), więc nie potrzebujesz żadnego loadera HTTP: usuń opcję `loader` i `TranslateHttpLoader`. Loader, który zostawisz, nadal działa, a jego tłumaczenia mają pierwszeństwo przed słownikami.

> Aby zrozumieć, skąd wzięły się te biblioteki, przeczytaj historię i18n w JavaScript.

- [Historia i18n w JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/pl/history_of_i18n.md)

Konfigurację krok po kroku opisuje [przewodnik migracji z ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/migration_from_ngx-translate_to_intlayer.md).

## Często Zadawane Pytania

<FAQ>

<Question title="Czy mogę zachować pliki `i18n/*.json` z ngx-translate w Intlayer?">

Tak. Zadeklaruj [regułę treści](https://github.com/aymericzip/intlayer/blob/main/docs/docs/pl/content_rules.md) z `format: "i18next"`, który odpowiada placeholderom `{{name}}` z ngx-translate. Przy jednym zagnieżdżonym pliku na locale dodaj `splitKeys: true`, aby każdy klucz najwyższego poziomu stał się słownikiem.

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

<Question title="Czy `TranslateService.use()` nadal zmienia język?">

Tak. `use('fr')` ustawia locale Intlayer i emituje `onLangChange`, więc pipes, dyrektywy i treść z `useIntlayer` współdzielą jeden aktywny język. Serwisy utworzone przez `provideChildTranslateService()` delegują `use()` do rodzica, co sprawdza się w trasach ładowanych leniwie.

</Question>

<Question title="Dlaczego pipe translate wyświetla klucz zamiast tekstu?">

Nie znaleziono tłumaczenia w bieżącym języku ani w językach fallback. W Intlayer pierwszy segment klucza nazywa słownik, więc `'home.title' | translate` wymaga słownika `home` z polem `title`. Własny `missingTranslationHandler` otrzymuje te klucze, co pomaga spisać braki podczas migracji.

</Question>

</FAQ>
