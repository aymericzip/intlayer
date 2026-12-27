---
createdAt: 2026-06-13
updatedAt: 2026-12-27
priority: 7
title: "Миграция с NGX-Translate на Intlayer"
description: "Узнайте, как перенести ваше приложение Angular с ngx-translate на Intlayer, используя адаптер совместимости."
keywords:
  - ngx-translate
  - angular
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - ngx-translate
history:
  - version: 10.0.0
    date: 2026-12-27
    changes: "Плагин переименован в `ngxTranslate()`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с NGX-Translate на Intlayer

Адаптер совместимости переводит ваше приложение Angular с `ngx-translate` на Intlayer без переписывания шаблонов.

## Что делать

Начните с запуска:

```bash
npx intlayer init --interactive
```

Это создает `intlayer.config.ts`. Затем задайте псевдоним `@ngx-translate/core` на `@intlayer/ngx-translate` с помощью `ngxTranslate()` из `@intlayer/ngx-translate/plugin` (Vite, Analog) или `@intlayer/ngx-translate/esbuild` (Angular CLI). Замените `TranslateModule.forRoot()` на `provideTranslateService()`: в адаптере нет `TranslateModule`.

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

## Что происходит под капотом

`ngx-translate` использует `TranslateService` (`instant`, `get`, `stream`) вместе с трубой `{{ 'KEY' | translate:params }}` и директивой `[translate]`.

Под капотом:

- **Services:** `TranslateService` оборачивает `getIntlayer` и observable локали, с теми же методами.
- **Pipes и директивы:** Переписаны так, чтобы читать словари Intlayer.
- **Loaders:** Intlayer компилирует словари во время сборки (или загружает их динамическими импортами), поэтому HTTP-загрузчик не нужен: удалите опцию `loader` и `TranslateHttpLoader`. Оставленный вами загрузчик продолжает работать, и его переводы имеют приоритет над словарями.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_ngx-translate_to_intlayer.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить файлы ngx-translate `i18n/*.json` при использовании Intlayer?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "i18next"`, который соответствует плейсхолдерам `{{name}}` из ngx-translate. При одном вложенном файле на локаль добавьте `splitKeys: true`, чтобы каждый ключ верхнего уровня стал отдельным словарём.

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

<Question title="Меняет ли `TranslateService.use()` по-прежнему язык?">

Да. `use('fr')` устанавливает локаль Intlayer и эмитит `onLangChange`, поэтому pipes, директивы и контент `useIntlayer` используют один активный язык. Сервисы, созданные через `provideChildTranslateService()`, делегируют `use()` родителю, что удобно для лениво загружаемых маршрутов.

</Question>

<Question title="Почему pipe translate выводит ключ вместо текста?">

Перевод не найден ни в текущем языке, ни в fallback-языках. В Intlayer первый сегмент ключа - это имя словаря, так что `'home.title' | translate` требует словарь `home` с полем `title`. Пользовательский `missingTranslationHandler` получает такие ключи, что помогает составить список пробелов во время миграции.

</Question>

</FAQ>
