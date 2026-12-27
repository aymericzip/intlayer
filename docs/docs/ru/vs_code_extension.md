---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Официальное расширение VS Code
description: Узнайте, как использовать расширение Intlayer в VS Code для улучшения вашего рабочего процесса разработки. Быстро переходите между локализованным контентом и эффективно управляйте своими словарями.
keywords:
  - Расширение VS Code
  - Intlayer
  - Локализация
  - Инструменты разработки
  - React
  - Next.js
  - JavaScript
  - TypeScript
slugs:
  - doc
  - vs-code-extension
history:
  - version: 10.0.0
    date: 2026-12-25
    changes: "Добавлены совместимые i18n-библиотеки и команда переименования"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Отсутствующие переводы во вкладке Intlayer и поиск по тексту"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Предупреждение, если установленная версия Intlayer несовместима с расширением"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Добавлена команда извлечения контента"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Добавлено демонстрационное gif"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Добавлен раздел выбора окружения"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Вкладка Intlayer / команды Fill & Test"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Официальное расширение VS Code

## Обзор

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension), официальное расширение Visual Studio Code для **Intlayer**, разработанное для улучшения опыта разработчика при работе с локализованным контентом в ваших проектах.

- [Ссылка на расширение](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Расширение Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Возможности

### Извлечение контента

Извлекайте контент из ваших компонентов React / Vue / Svelte / Angular, сразу всё или по одному тексту с помощью подсказок `Extract · Ignore` в конце строки.

![Извлечение контента](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Заполнение словарей

Переводите с помощью ИИ недостающие языки файла контента.

![Заполнение словарей](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Мгновенная навигация

Наведите курсор на ключ, чтобы прочитать его переводы, и кликните по нему, чтобы открыть файл контента.

![Переход между компонентом и его файлом контента](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Переименование ключей

Нажмите `F2` на ключе словаря, чтобы переименовать его в файлах контента и во всех компонентах, где он используется.

![Переименование ключа словаря](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Генератор деклараций контента

Создавайте файлы словарей контента в различных форматах (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Создание файла контента](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Тестирование словарей

Проверяйте словари на наличие отсутствующих переводов.

![Тестирование словарей](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Держите ваши словари в актуальном состоянии

Обновляйте словари с последним содержимым из вашего проекта.

![Пересобрать словарь](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Анализ проекта

Список компонентов, тексты которых всё ещё захардкожены, и словарей, которые ваш код никогда не использует.

![Неизвлечённые компоненты и неиспользуемый контент](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Совместимые i18n-библиотеки

Чтобы пользоваться расширением, переписывать код не нужно. Для каждой библиотеки ниже у Intlayer есть адаптер: импорты и вызовы перевода остаются прежними, а контент предоставляет Intlayer.

![Наведение и переход к определению для ключа react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Для этих вызовов доступны тексты в конце строки, подсказки при наведении, переход к определению, список **Active File** и поиск неиспользуемого контента.

| Библиотека                                                                                                  | Адаптер                   | Вызовы, которые понимает расширение                                                                   |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, также в шаблонах                                                |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Когда вы открываете проект, который использует одну из этих библиотек без Intlayer, расширение предлагает настроить адаптер. Выберите **Set up Intlayer**, чтобы запустить `intlayer init`.

## Использование

### Быстрая навигация

1. Откройте проект, использующий Intlayer или [совместимую i18n-библиотеку](#совместимые-i18n-библиотеки).
2. Найдите вызов `useIntlayer()`, например:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Командный клик** (`⌘+Click` на macOS) или **Ctrl+Click** (на Windows/Linux) по ключу (например, `"app"`).
4. VS Code автоматически откроет соответствующий файл словаря, например, `src/app.content.ts`.

### Вкладка Intlayer (Панель активности)

Смотрите, в каких словарях не хватает переводов, заполняйте их и ищите контент по ключу или по тексту в отдельной боковой вкладке.

![Вкладка Intlayer (Панель активности)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Используйте боковую вкладку для просмотра и управления словарями:

- Откройте иконку Intlayer на панели активности. Её значок показывает количество словарей с отсутствующими переводами.
- **Actions** начинается с вашего аккаунта Studio: кликните по нему, чтобы войти, открыть Studio или выйти. Ниже собраны все команды Intlayer: контент (Fill, Review, Test, Build, Extract), Studio (Pull, Push), инструменты и настройка (провайдер ИИ, MCP-сервер, agent skills, языковой сервер, правила линтера, CI…).
- **Active File** показывает словари, которые открытый файл использует или объявляет, с текстом каждого поля. Кликните по полю, чтобы открыть его объявление. Если в файле есть захардкоженные тексты, их можно извлечь отсюда.
- **Missing Translations** показывает неполные словари и языки, которых им не хватает. Отсутствующий язык отмечается предупреждением или ошибкой, если он входит в ваши `requiredLocales`.
- **All Dictionaries** показывает все словари и их состояние. Наведите курсор на строку, чтобы просмотреть переводы, и кликните по ней, чтобы открыть файл контента. Файл контента, открытый в редакторе, выделен.
- **Not Extracted** показывает компоненты, тексты которых всё ещё захардкожены. Разверните раздел, чтобы просканировать проект, затем извлеките компонент прямо из его строки.
- **Unused Content** показывает словари, которые ваш код никогда не использует. Разверните раздел, чтобы просканировать проект.
- С помощью лупы в **All Dictionaries** (**Intlayer: Search Dictionaries**) можно найти словарь по ключу или поле по тексту, который показывает ваше приложение.
- Нажмите на волшебную палочку в строке, чтобы заполнить недостающие переводы. Кликните по строке правой кнопкой мыши, чтобы выполнить pull или push.

### Доступ к командам

Легко собирайте, отправляйте, загружайте, заполняйте и тестируйте словари контента.

![Список команд](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Вы можете получить доступ к командам через **Палитру команд**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Сборка словарей**
- **Отправка словарей**
- **Загрузка словарей**
- **Заполнение словарей**
- **Тестирование словарей**
- **Создание файла словаря**

### Совместимость версий

Расширение следует мажорной версии Intlayer. Если ваш проект использует более старую мажорную версию (например, Intlayer v9 с расширением v10), формат файлов контента, конфигурация и языковой сервер отличаются, поэтому расширение показывает предупреждение с двумя действиями:

- **Run intlayer upgrade**: Запускает в терминале [команду `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/upgrade.md) новой версии. Она обновляет пакеты, затем мигрирует конфигурацию и файлы контента.
- **Migration guide**: Открывает примечания к выпуску каждой мажорной версии, через которую нужно пройти.

Команда мигрирует только файлы предыдущей мажорной версии. Если версия старше, например v6, следуйте руководствам по миграции по порядку. Расширение также указывает на них, если обновление не завершилось.

### Загрузка переменных окружения

Храните API-ключи ИИ, а также client ID и secret Intlayer в переменных окружения.

Если `intlayer.config` читает `process.env`, расширение загружает первый env-файл, найденный в проекте, чтобы выполнять команды Intlayer.

- **Порядок загрузки (по приоритету)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Без разрушения**: существующие значения `process.env` не перезаписываются.
- **Область действия**: файлы читаются из директории проекта Intlayer. В монорепозитории каждый проект использует свои файлы.

#### Выбор активного окружения

Откройте палитру команд и выполните `Intlayer: Select Environment`, затем выберите окружение (например, `development`, `staging`, `production`). По умолчанию используется `development`.

## Часто задаваемые вопросы

<FAQ>

<Question title="Как найти отсутствующие переводы в VS Code?">

Откройте значок Intlayer на Activity Bar. Счётчик показывает число неполных словарей, а **Missing Translations** перечисляет каждый с локалями, которых в нём не хватает. Локали из `requiredLocales` показываются как ошибки, остальные как предупреждения. Волшебная палочка в строке заполняет пробелы с помощью ИИ.

</Question>

<Question title="Как извлечь захардкоженные строки в файлы переводов в VS Code?">

Откройте компонент React, Vue, Svelte или Angular и используйте подсказку `Extract · Ignore` в конце строки, чтобы обработать один текст, или выполните действие extract, чтобы разом перенести все в файл контента. Чтобы найти ещё не обработанные компоненты, раскройте **Not Extracted** на вкладке Intlayer.

</Question>

<Question title="Нужно ли устанавливать Intlayer LSP отдельно от расширения VS Code?">

Нет. [Языковой сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md) поставляется вместе с расширением и запускается сам, поэтому переход к определению, предпросмотр по наведению и автодополнение ключей работают без дополнительной настройки. Устанавливайте `@intlayer/lsp` отдельно только для других редакторов и агентов, например Neovim, Helix или Claude Code.

</Question>

</FAQ>
