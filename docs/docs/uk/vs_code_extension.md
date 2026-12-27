---
createdAt: 2025-03-17
updatedAt: 2026-12-26
priority: 6
title: Офіційне розширення VS Code
description: Дізнайтеся, як використовувати розширення Intlayer у VS Code для покращення робочого процесу розробки. Швидко переходьте між локалізованим контентом і ефективно керуйте своїми словниками.
keywords:
  - Розширення VS Code
  - Intlayer
  - Локалізація
  - Інструменти розробки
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
    changes: "Додано сумісні i18n-бібліотеки та команду перейменування"
  - version: 10.0.0
    date: 2026-12-25
    changes: "Відсутні переклади у вкладці Intlayer і пошук за текстом"
  - version: 10.0.0
    date: 2026-12-23
    changes: "Попередження, коли встановлена версія Intlayer несумісна з розширенням"
  - version: 7.3.0
    date: 2025-11-25
    changes: "Додано команду Extract Content"
  - version: 6.1.5
    date: 2025-09-30
    changes: "Додано демонстраційний GIF"
  - version: 6.1.0
    date: 2025-09-24
    changes: "Додано розділ вибору середовища"
  - version: 6.0.0
    date: 2025-09-22
    changes: "Вкладка Intlayer / команди Fill & Test"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Офіційне розширення VS Code

## Огляд

[**Intlayer**](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension), офіційне розширення Visual Studio Code для **Intlayer**, створене для покращення досвіду розробника під час роботи з локалізованим контентом у ваших проєктах.

- [Посилання на розширення](https://marketplace.visualstudio.com/items?itemName=Intlayer.intlayer-vs-code-extension)

![Розширення Intlayer для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vs_code_extension_demo.webp?raw=true)

## Особливості

### Витяг вмісту

Витягуйте вміст зі своїх компонентів React / Vue / Svelte / Angular, одразу все або по одному тексту за допомогою підказок `Extract · Ignore` в кінці рядка.

![Витяг вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_extract_content.webp?raw=true)

### Заповнення словників

Перекладайте за допомогою ШІ мови, яких бракує у файлі вмісту.

![Заповнення словників](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_fill_active_dictionary.webp?raw=true)

### Миттєва навігація

Наведіть курсор на ключ, щоб прочитати його переклади, і натисніть на нього, щоб відкрити файл вмісту.

![Перехід між компонентом і його файлом вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_navigation.webp?raw=true)

### Перейменування ключів

Натисніть `F2` на ключі словника, щоб перейменувати його у файлах вмісту та в усіх компонентах, які його використовують.

![Перейменування ключа словника](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_rename_key.webp?raw=true)

### Генератор декларацій вмісту

Створюйте файли словників вмісту в різних форматах (TypeScript, ESM, CommonJS, JSON, JSONC, JSON5, Markdown, YAML).

![Створити файл вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_create_content_file.webp?raw=true)

### Тестування словників

Перевірка словників на наявність відсутніх перекладів.

![Тест словників](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_test_missing_dictionary.webp?raw=true)

### Тримайте свої словники в актуальному стані

Оновлюйте словники останнім вмістом з вашого проєкту.

![Перебудова словника](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_rebuild_dictionary.webp?raw=true)

### Аналіз проєкту

Перелік компонентів, тексти яких досі захардкоджені, і словників, які ваш код ніколи не використовує.

![Невитягнуті компоненти та невикористаний вміст](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_not_extracted.webp?raw=true)

## Сумісні i18n-бібліотеки

Щоб користуватися розширенням, не потрібно переписувати код. Для кожної бібліотеки нижче Intlayer має адаптер: ваші імпорти та виклики перекладу залишаються такими самими, а вміст надає Intlayer.

![Наведення та перехід до визначення для ключа react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extension_compat.webp?raw=true)

Для цих викликів доступні тексти в кінці рядка, підказки при наведенні, перехід до визначення, список **Active File** і виявлення невикористаного вмісту.

| Бібліотека                                                                                                  | Адаптер                   | Виклики, які розуміє розширення                                                                       |
| ----------------------------------------------------------------------------------------------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------- |
| [i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/i18next.md)                  | `@intlayer/i18next`       | `i18next.t('key')`, `i18next.getFixedT(lng, 'ns')`                                                    |
| [react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md)      | `@intlayer/react-i18next` | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md)        | `@intlayer/next-i18next`  | `useTranslation('ns')`, `t('key')`, `<Trans i18nKey="key" />`                                         |
| [next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)              | `@intlayer/next-intl`     | `useTranslations('ns')`, `await getTranslations('ns')`, `t('key')`                                    |
| [use-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md)               | `@intlayer/use-intl`      | `useTranslations('ns')`, `createTranslator({ namespace })`, `t('key')`                                |
| [react-intl (FormatJS)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md) | `@intlayer/react-intl`    | `intl.formatMessage({ id })`, `<FormattedMessage id="key" />`                                         |
| [vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md)                | `@intlayer/vue-i18n`      | `useI18n()`, `t('key')`, `$t('key')`, також у шаблонах                                                |
| [@nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md)         | `@intlayer/nuxtjs-i18n`   | `useI18n()`, `t('key')`                                                                               |
| [svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md)          | `@intlayer/svelte-i18n`   | `$_('key')`, `$t('key')`, `$_({ id: 'key' })`                                                         |
| [ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md)      | `@intlayer/ngx-translate` | `translate.instant('key')`, `translate.get('key')`, `{{ 'key' \| translate }}`, `[translate]="'key'"` |
| [Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)                    | `@intlayer/lingui`        | `useLingui()`, `` t`…` ``, `i18n._('id')`, `<Trans id="key" />`                                       |

Коли ви відкриваєте проєкт, що використовує одну з цих бібліотек без Intlayer, розширення пропонує налаштувати адаптер. Виберіть **Set up Intlayer**, щоб запустити `intlayer init`.

## Використання

### Швидка навігація

1. Відкрийте проєкт, що використовує Intlayer або [сумісну i18n-бібліотеку](#сумісні-i18n-бібліотеки).
2. Знайдіть виклик `useIntlayer()`, наприклад:

   ```tsx
   const content = useIntlayer("app");
   ```

3. **Command-click** (`⌘+Click` на macOS) або **Ctrl+Click** (на Windows/Linux) по ключу (наприклад, `"app"`).
4. VS Code автоматично відкриє відповідний файл словника, наприклад, `src/app.content.ts`.

### Вкладка Intlayer (Панель активності)

Дивіться, у яких словниках бракує перекладів, заповнюйте їх і шукайте вміст за ключем або текстом в окремій бічній вкладці.

![Вкладка Intlayer (Панель активності)](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_search_dictionary.webp?raw=true)

Використовуйте бічну вкладку для перегляду та керування словниками:

- Відкрийте іконку Intlayer на панелі активності. Її позначка показує кількість словників із відсутніми перекладами.
- **Actions** починається з вашого акаунта Studio: натисніть на нього, щоб увійти, відкрити Studio або вийти. Нижче зібрано всі команди Intlayer: вміст (Fill, Review, Test, Build, Extract), Studio (Pull, Push), інструменти та налаштування (провайдер ШІ, MCP-сервер, agent skills, мовний сервер, правила лінтера, CI…).
- **Active File** показує словники, які відкритий файл використовує або оголошує, з текстом кожного поля. Натисніть на поле, щоб відкрити його оголошення. Якщо файл містить захардкоджені тексти, їх можна витягнути звідси.
- **Missing Translations** показує неповні словники та мови, яких їм бракує. Відсутня мова позначається попередженням або помилкою, якщо вона входить до ваших `requiredLocales`.
- **All Dictionaries** показує всі словники та їхній стан. Наведіть курсор на рядок, щоб переглянути переклади, і натисніть на нього, щоб відкрити файл вмісту. Файл вмісту, відкритий у редакторі, виділено.
- **Not Extracted** показує компоненти, тексти яких досі захардкоджені. Розгорніть розділ, щоб просканувати проєкт, а потім витягніть компонент просто з його рядка.
- **Unused Content** показує словники, які ваш код ніколи не використовує. Розгорніть розділ, щоб просканувати проєкт.
- За допомогою лупи в **All Dictionaries** (**Intlayer: Search Dictionaries**) можна знайти словник за ключем або поле за текстом, який показує ваш застосунок.
- Натисніть на чарівну паличку в рядку, щоб заповнити відсутні переклади. Натисніть на рядок правою кнопкою миші, щоб виконати pull або push.

### Доступ до команд

Build, push, pull, fill, test словників вмісту з легкістю.

![Список команд](https://github.com/aymericzip/intlayer/blob/main/docs/assets/vscode_extention_list_commands.webp?raw=true)

Ви можете викликати команди через **Command Palette**.

```sh
Cmd + Shift + P (macOS) / Ctrl + Shift + P (Windows/Linux)
```

- **Build Dictionaries**
- **Надіслати словники**
- **Отримати словники**
- **Заповнити словники**
- **Тестувати словники**
- **Створити файл словника**

### Сумісність версій

Розширення відповідає мажорній версії Intlayer. Якщо ваш проєкт використовує старішу мажорну версію (наприклад, Intlayer v9 із розширенням v10), формат файлів вмісту, конфігурація та мовний сервер відрізняються, тому розширення показує попередження з двома діями:

- **Run intlayer upgrade**: Запускає в терміналі [команду `upgrade`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/upgrade.md) нової версії. Вона оновлює пакети, а потім мігрує конфігурацію та файли вмісту.
- **Migration guide**: Відкриває нотатки до випуску кожної мажорної версії, через яку потрібно пройти.

Команда мігрує лише файли попередньої мажорної версії. Зі старішої версії, наприклад v6, проходьте посібники з міграції по черзі. Розширення також вказує на них, якщо оновлення не завершилося.

### Завантаження змінних оточення

Зберігайте API-ключі ШІ, а також client ID і secret Intlayer у змінних середовища.

Коли `intlayer.config` читає `process.env`, розширення завантажує перший env-файл, знайдений у проєкті, щоб виконувати команди Intlayer.

- **Порядок завантаження (за пріоритетом)**: `.env.<env>.local` → `.env.<env>` → `.env.local` → `.env`
- **Недеструктивно**: існуючі значення `process.env` не перезаписуються.
- **Область застосування**: файли читаються з каталогу проєкту Intlayer. У монорепозиторії кожен проєкт використовує власні файли.

#### Вибір активного середовища

Відкрийте палітру команд і виконайте `Intlayer: Select Environment`, потім оберіть середовище (наприклад, `development`, `staging`, `production`). Типове значення: `development`.

## Поширені запитання

<FAQ>

<Question title="Як знайти відсутні переклади у VS Code?">

Відкрийте іконку Intlayer в Activity Bar. Бейдж показує кількість неповних словників, а **Missing Translations** перелічує кожен із локалями, яких йому бракує. Локалі з `requiredLocales` показуються як помилки, інші як попередження. Чарівна паличка в рядку заповнює прогалини за допомогою AI.

</Question>

<Question title="Як витягнути захардкожені strings у файли перекладів у VS Code?">

Відкрийте компонент React, Vue, Svelte або Angular і скористайтеся підказкою `Extract · Ignore` наприкінці рядка, щоб обробити один текст, або запустіть дію extract, щоб перенести їх усі у файл контенту за раз. Щоб знайти компоненти, які ще залишилися, розгорніть **Not Extracted** на вкладці Intlayer.

</Question>

<Question title="Чи потрібно встановлювати Intlayer LSP окремо від розширення VS Code?">

Ні. [Language server](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md) вбудований у розширення та запускається сам, тож перехід до визначення, попередній перегляд при наведенні й автодоповнення ключів працюють без додаткового налаштування. Встановлюйте `@intlayer/lsp` самостійно лише для інших редакторів чи агентів, як-от Neovim, Helix або Claude Code.

</Question>

</FAQ>
