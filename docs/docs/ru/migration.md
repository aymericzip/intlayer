---
createdAt: 2026-11-23
updatedAt: 2026-12-26
priority: 7
title: "Миграция на Intlayer с i18next, next-intl, react-intl, Lingui, vue-i18n и других"
description: "Перенесите существующее приложение на Intlayer, не переписывая вызовы перевода. Compat adapters сохраняют API i18next, react-i18next, next-intl, react-intl, Lingui, vue-i18n, svelte-i18n и ngx-translate."
keywords:
  - migration
  - compat adapter
  - i18next
  - next-intl
  - react-intl
  - lingui
  - vue-i18n
  - ngx-translate
  - intlayer
  - i18n
slugs:
  - doc
  - migration
history:
  - version: 9.11.0
    date: 2026-12-09
    changes: "Описано, что настраивает `intlayer init`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Миграция на Intlayer с вашей текущей i18n-библиотеки

Intlayer предоставляет **compat adapters**: packages с **тем же API**, что и у вашей текущей i18n-библиотеки, но отдающие сообщения из словарей Intlayer.

## Как это работает

1. **Сохраните свой код.** Вызовы `useTranslation`, `useTranslations`, `useIntl`, `useLingui`, `$_` или `| translate` остаются как есть.
2. **Сохраните файлы сообщений.** [Плагин sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) (или [плагин sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)) читает ваши существующие файлы и записывает в них переводы обратно.
3. **Замените плагин бандлера.** Каждый adapter поставляется с плагином, который собирает ваши словари и перенаправляет импорты исходной библиотеки на adapter. Менять импорты не нужно.

Вы получаете типизированные ключи, загрузку словарей по страницам, перевод с помощью ИИ через [CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md), [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) и [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md). Затем можно переходить на нативные файлы `.content.ts`, по одному компоненту за раз.

> Чтобы понять, откуда появились эти библиотеки, прочитайте [историю i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md).

## Доступные compat adapters

| Библиотека                                               | Фреймворк  | Adapter                   | Руководство по миграции                                                                                                               |
| -------------------------------------------------------- | ---------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| [i18next](https://www.i18next.com)                       | JavaScript | `@intlayer/i18next`       | [Миграция с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)             |
| [react-i18next](https://react.i18next.com)               | React      | `@intlayer/react-i18next` | [Миграция с react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md) |
| [next-i18next](https://github.com/i18next/next-i18next)  | Next.js    | `@intlayer/next-i18next`  | [Миграция с next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-i18next_to_intlayer.md)   |
| [next-intl](https://next-intl.dev)                       | Next.js    | `@intlayer/next-intl`     | [Миграция с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)         |
| [react-intl](https://formatjs.github.io/docs/react-intl) | React      | `@intlayer/react-intl`    | [Миграция с react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-intl_to_intlayer.md)       |
| [Lingui](https://lingui.dev)                             | React      | `@intlayer/lingui`        | [Миграция с Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_lingui_to_intlayer.md)               |
| [vue-i18n](https://vue-i18n.intlify.dev)                 | Vue        | `@intlayer/vue-i18n`      | [Миграция с vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_vue-i18n_to_intlayer.md)           |
| [@nuxtjs/i18n](https://i18n.nuxtjs.org)                  | Nuxt       | `@intlayer/nuxtjs-i18n`   | [Миграция с @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_nuxtjs_i18n_to_intlayer.md)    |
| [svelte-i18n](https://github.com/kaisermann/svelte-i18n) | Svelte     | `@intlayer/svelte-i18n`   | [Миграция с svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_svelte-i18n_to_intlayer.md)     |
| [ngx-translate](https://ngx-translate.org)               | Angular    | `@intlayer/ngx-translate` | [Миграция с ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_ngx-translate_to_intlayer.md) |

## Быстрый старт

Какой бы ни была ваша библиотека, первый шаг одинаков. `intlayer init` находит вашу текущую i18n-библиотеку, устанавливает подходящий adapter и плагин синхронизации, создаёт `intlayer.config.ts` с указанием на ваши существующие файлы сообщений и добавляет плагин adapter в конфигурацию бандлера. Ваши компоненты, маршруты и провайдеры остаются как есть:

```bash packageManager="npm"
npx intlayer init --interactive
```

```bash packageManager="pnpm"
pnpm dlx intlayer init --interactive
```

```bash packageManager="yarn"
yarn dlx intlayer init --interactive
```

```bash packageManager="bun"
bunx intlayer init --interactive
```

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Затем откройте руководство по миграции для вашей библиотеки выше, чтобы проверить результат.

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли отменить миграцию на Intlayer и вернуться к прежней i18n-библиотеке?">

Да, пока код и файлы сообщений остаются в исходном виде. Адаптер подменяет импорты во время сборки, а content rules записывают сообщения в синтаксисе вашей библиотеки. Удалите плагин адаптера, верните библиотеку из `devDependencies` в `dependencies` и пересоберите проект. Переименованные вами импорты и контент, перенесённый в файлы `.content.ts`, придётся возвращать вручную.

</Question>

<Question title="Можно ли мигрировать на Intlayer, если переводы лежат в файлах TypeScript или JavaScript?">

Да, с одним ограничением. Content rule читает файлы сообщений JSON и PO, но не `.ts` и `.js`. Чтобы их читать, используйте [плагин sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md). Он никогда в них не пишет, поэтому AI fill не может сохранить переводы обратно в исходные файлы. Если нужен двусторонний поток, конвертируйте их в JSON.

</Question>

<Question title="Как убедиться, что после миграции i18n не потерялся ни один перевод?">

Выполните `npx intlayer test`. Команда сообщает о контенте, отсутствующем в любой из локалей, объявленных в `intlayer.config.ts`, поэтому перед запуском перечислите все локали, которые отдавала старая настройка. Она сравнивает локали между собой, поэтому откройте также основные страницы, чтобы поймать ключ, который запрашивает компонент, но не объявляет ни один файл. См. [команду `test`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/test.md).

</Question>

</FAQ>

## Начинаете с нуля?

Если в вашем приложении ещё нет i18n-библиотеки, пропустите adapters и начните с нативного API:

- [Intlayer с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
- [Intlayer с Vite и React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [Intlayer с Vite и Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md)
- [Intlayer с Vite и Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+svelte.md)
- [Intlayer с Angular](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_angular_21.md)
