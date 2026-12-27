---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Міграція з NGX-Translate на Intlayer"
description: "Дізнайтеся, як перенести вашу Angular-застосунок з ngx-translate на Intlayer за допомогою адаптера сумісності."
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
    changes: "Плагін перейменовано на `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Ініціалізація історії"
author: aymericzip
---

# Міграція з NGX-Translate на Intlayer

Адаптер сумісності переводить ваш Angular-застосунок із `ngx-translate` на Intlayer без переписування шаблонів.

## Що робити

Почніть з виконання:

```bash
npx intlayer init --interactive
```

Це створює `intlayer.config.ts`. Потім задайте alias `@ngx-translate/core` на `@intlayer/ngx-translate` за допомогою `ngxTranslate()` з `@intlayer/ngx-translate/plugin` (Vite, Analog) або `@intlayer/ngx-translate/esbuild` (Angular CLI). Замініть `TranslateModule.forRoot()` на `provideTranslateService()`: в адаптері немає `TranslateModule`.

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

## Що це робить під капотом

`ngx-translate` використовує `TranslateService` (`instant`, `get`, `stream`) разом з pipe `{{ 'KEY' | translate:params }}` та директивою `[translate]`.

Під капотом:

- **Services:** `TranslateService` обгортає `getIntlayer` та observable локалі, з тими самими методами.
- **Pipes & Directives:** Переписані так, щоб читати словники Intlayer.
- **Loaders:** Intlayer компілює словники під час збірки (або завантажує їх динамічними імпортами), тому HTTP loader не потрібен: приберіть опцію `loader` і `TranslateHttpLoader`. Loader, який ви залишите, продовжує працювати, і його переклади мають пріоритет над словниками.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_ngx-translate_to_intlayer.md).

## Поширені запитання

<FAQ>

<Question title="Чи можна залишити файли `i18n/*.json` від ngx-translate з Intlayer?">

Так. Оголосіть [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) з `format: "i18next"`, який збігається з плейсхолдерами `{{name}}` в ngx-translate. Якщо на локаль припадає один вкладений файл, додайте `splitKeys: true`, щоб кожен ключ верхнього рівня став окремим словником.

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

<Question title="Чи `TranslateService.use()` досі змінює мову?">

Так. `use('fr')` встановлює локаль Intlayer і викликає `onLangChange`, тож pipes, directives та контент `useIntlayer` мають одну активну мову. Сервіси, створені через `provideChildTranslateService()`, делегують `use()` батьківському, що підходить для lazy loaded маршрутів.

</Question>

<Question title="Чому pipe translate виводить ключ замість тексту?">

Переклад не знайдено ні в поточній мові, ні в fallback-мовах. В Intlayer перший сегмент ключа називає словник, тому для `'home.title' | translate` потрібен словник `home` з полем `title`. Власний `missingTranslationHandler` отримує ці ключі, що допомагає перелічити прогалини під час міграції.

</Question>

</FAQ>
