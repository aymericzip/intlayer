---
createdAt: 2026-06-13
updatedAt: 2026-12-26
priority: 7
title: "Миграция с Svelte I18n на Intlayer"
description: "Узнайте, как перенести ваше приложение Svelte с svelte-i18n на Intlayer, используя адаптер совместимости."
keywords:
  - svelte-i18n
  - svelte
  - intlayer
  - миграция
  - compat
slugs:
  - doc
  - compatibility
  - svelte-i18n
history:
  - version: 9.8.5
    date: 2026-11-23
    changes: "Link the migration guide"
  - version: 9.0.0
    date: 2026-06-13
    changes: "Инициализация истории"
author: aymericzip
---

# Миграция с Svelte I18n на Intlayer

Переместить ваше приложение Svelte с `svelte-i18n` на Intlayer занимает всего минуту, используя адаптер совместимости.

## Что делать

Выполните команду init в своем проекте:

```bash
npx intlayer init --interactive
```

Это генерирует `intlayer.config.ts`. Затем добавьте `svelteI18nVitePlugin()` из `@intlayer/svelte-i18n/plugin` в плагины SvelteKit / Vite: он задает псевдоним `svelte-i18n` на `@intlayer/svelte-i18n`. В правиле контента укажите `format: "icu"`: `init` сейчас записывает `i18next`, из-за чего `{name}` выводится как обычный текст.

## Что происходит под капотом

svelte-i18n построен на stores (`$_`, `$t`, `$format` и др.) и ICU MessageFormat.

Под капотом:

- **Хранилища:** `@intlayer/svelte-i18n` реализует их заново. `$_` — это store, производный от текущей локали, который возвращает resolver Intlayer.
- **Ключи:** В плоском ключе вроде `$_('home.title')` первый сегмент называет словарь Intlayer.
- **Синтаксис ICU:** Его разбирает общий ICU-resolver, как `intl-messageformat`.
- **Форматеры:** `$date`, `$time` и `$number` используют кешированные экземпляры `Intl.DateTimeFormat` / `Intl.NumberFormat` и учитывают ваши именованные форматы.
- **Анализ Babel/SWC:** Анализатор Intlayer во время сборки читает вызовы stores (`$_`) в ваших файлах `.svelte`, чтобы знать, какие словари и поля вы используете.

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

Пошаговая настройка описана в [руководстве по миграции с svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_svelte-i18n_to_intlayer.md).

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли оставить JSON-файлы svelte-i18n при использовании Intlayer?">

Да. Объявите [content rule](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md) с `format: "icu"`, поскольку svelte-i18n использует ICU MessageFormat. Intlayer читает файлы во время сборки. При одном файле на namespace вызов `$_('home.title')` читает `title` из `home.json`.

```ts fileName="intlayer.config.ts"
content: [
  {
    format: "icu",
    content: ({ locale, key }) => `./src/locales/${locale}/${key}.json`,
  },
],
```

</Question>

<Question title="Работают ли `addMessages`, `register` и `waitLocale` с Intlayer?">

Да, для сообщений, которые вы храните вне Intlayer, например каталогов, загружаемых в runtime. `addMessages()` компилирует их ICU-синтаксис, `register()` загружает их асинхронно, а `waitLocale()` резолвится, когда загрузчики завершат работу. Словарям Intlayer эти вызовы не нужны, а `$isLoading` всегда равен `false`.

</Question>

<Question title="Что показывает `$_`, когда перевода нет?">

Сохраняется порядок svelte-i18n: запрошенная локаль, затем `fallbackLocale`, переданный в `init()`, затем ваш callback `handleMissingMessage`, затем значение `default` вызова и, наконец, сам id. Если на экране видно `home.title`, обычно это значит, что ни в одном словаре `home` нет поля `title`.

</Question>

</FAQ>
