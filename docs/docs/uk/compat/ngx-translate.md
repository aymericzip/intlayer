---
createdAt: 2026-06-13
updatedAt: 2026-12-23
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

Це створює `intlayer.config.ts`. Потім задайте alias `@ngx-translate/core` на `@intlayer/ngx-translate` за допомогою `ngxTranslateVitePlugin` з `@intlayer/ngx-translate/plugin` (Vite, Analog) або `@intlayer/ngx-translate/esbuild` (Angular CLI). Замініть `TranslateModule.forRoot()` на `provideTranslateService()`: в адаптері немає `TranslateModule`.

## Що це робить під капотом

`ngx-translate` використовує `TranslateService` (`instant`, `get`, `stream`) разом з pipe `{{ 'KEY' | translate:params }}` та директивою `[translate]`.

Під капотом:

- **Services:** `TranslateService` обгортає `getIntlayer` та observable локалі, з тими самими методами.
- **Pipes & Directives:** Переписані так, щоб читати словники Intlayer.
- **Loaders:** Intlayer компілює словники під час збірки (або завантажує їх динамічними імпортами), тому HTTP loader не потрібен: приберіть опцію `loader` і `TranslateHttpLoader`. Loader, який ви залишите, продовжує працювати, і його переклади мають пріоритет над словниками.

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

Покрокове налаштування описано в [посібнику з міграції з ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_ngx-translate_to_intlayer.md).
