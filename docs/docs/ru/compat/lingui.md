---
createdAt: 2026-06-13
updatedAt: 2026-12-23
priority: 7
title: "Миграция с Lingui на Intlayer"
description: "Узнайте, как перенести ваше приложение с Lingui на Intlayer, используя адаптер совместимости."
keywords:
  - lingui
  - intlayer
  - миграция
  - compat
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
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с Lingui на Intlayer

При переходе с Lingui на Intlayer вы сохраняете рабочий процесс с макросами: макросы остаются, а сообщения предоставляет JSON-компиляция Intlayer.

## Что делать

Чтобы начать, инициализируйте Intlayer в вашем проекте:

```bash
npx intlayer init --interactive
```

Это создает ваш `intlayer.config.ts`. Оставьте `@lingui/babel-plugin-lingui-macro` / `@lingui/swc-plugin` в сборке, чтобы он запускался _перед_ компилятором Intlayer. Затем добавьте `lingui()` из `@intlayer/lingui/plugin` в конфигурацию Vite: он задает псевдонимы `@lingui/core` и `@lingui/react` на `@intlayer/lingui`.

## Что происходит под капотом

Lingui использует макросы (такие как `` t`Hello ${name}` `` и `<Trans>`), которые компилируются в вызовы runtime, такие как `i18n._(id, values)`.

Под капотом:

- **Макросы:** Они компилируются как раньше, поэтому исходный код не меняется.
- **Перевод runtime:** Подмененный псевдонимом `i18n._()` читает словари Intlayer, которые [правило контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) строит из ваших каталогов. Используйте явные id сообщений: id, сгенерированные из исходного текста, не разрешаются по каталогам.
- **Возможности ICU:** ICU-парсер Intlayer обрабатывает plural, select и другие варианты ICU с тем же результатом рендеринга.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_lingui_to_intlayer.md).
