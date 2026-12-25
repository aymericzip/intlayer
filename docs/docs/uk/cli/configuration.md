---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer configuration: отримання та надсилання конфігурації"
description: "Виведіть підсумкову конфігурацію через CLI Intlayer і надішліть її в Intlayer Studio, щоб панель і проєкт залишалися синхронізованими."
keywords:
  - Конфігурація
  - Налаштування
  - CLI
  - Intlayer
  - Studio
slugs:
  - doc
  - concept
  - cli
  - configuration
history:
  - version: 10.0.0
    date: 2026-12-21
    changes: "Описати `system.dir`, який замінює папки `system`. Перетворення `codeDir` і `excludedPath` на `code` та `exclude` правил контенту в `configuration migrate`. Перетворення `content`, `compiler`, `dictionary.fill` і sync-плагінів на правила контенту в `configuration migrate`, додано `configuration explain`. Додано команду `configuration migrate`"
author: aymericzip
---

# Керування конфігурацією

## Отримати конфігурацію

Команда `configuration get` виводить підсумкову конфігурацію Intlayer, включно з налаштуваннями локалі. Використовуйте її, щоб перевірити налаштування.

```bash packageManager="npm"
npx intlayer configuration get
```

```bash packageManager="yarn"
yarn intlayer configuration get
```

```bash packageManager="pnpm"
pnpm intlayer configuration get
```

```bash packageManager="bun"
bun x intlayer configuration get
```

## Аліаси:

- `npx intlayer config get`
- `npx intlayer conf get`

## Аргументи:

- **`--env`**: Вкажіть середовище (наприклад, `development`, `production`).
- **`--env-file`**: Надайте власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вказати базовий каталог проекту.
- **`--verbose`**: Увімкнути детальне логування для відлагодження. (за замовчуванням true при використанні CLI)
- **`--no-cache`**: Вимкнути кеш.
- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

## Надіслати конфігурацію

Команда `configuration push` завантажує вашу конфігурацію в Intlayer Studio та редактор, а також feature flags і таблиці бази даних, якщо вони є. Вона потрібна для використання віддалених словників в Intlayer Visual Editor.

```bash packageManager="npm"
npx intlayer configuration push
```

```bash packageManager="yarn"
yarn intlayer configuration push
```

```bash packageManager="pnpm"
pnpm intlayer configuration push
```

```bash packageManager="bun"
bun x intlayer configuration push
```

## Аліаси:

- `npx intlayer config push`
- `npx intlayer conf push`

## Аргументи:

- **`--env`**: Вказати середовище (наприклад, `development`, `production`). З `--env staging` конфігурація зберігається лише в [середовищі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/en/studio/projects.md#use-environments) `staging`. За замовчуванням оновлюється сам проєкт.
- **`--env-file`**: Надати власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вказати базовий каталог проекту.
- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true при використанні CLI)
- **`--no-cache`**: Вимкнути кеш.
- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.
- **`--dry-run`**: Повідомляє про зміни таблиць бази даних, не застосовуючи їх. Конфігурація та feature flags не надсилаються.
- **`--force`**: Застосовує несумісні зміни таблиць. Записи, які не відповідають новій схемі, позначаються як недійсні.

Після надсилання проєкт підключений до Intlayer Studio, і ваші команди можуть керувати його словниками.

## Міграція конфігурації

Команда `configuration migrate` переносить ключі v9 вашого файлу конфігурації на їхнє місце у v10. Вона редагує файл на місці й зберігає кожне значення так, як воно записане, включно з посиланнями на `process.env` і коментарями. Вона читає файли TypeScript, JavaScript і JSON (`.json`, `.jsonc`, `.json5`, `.intlayerrc`) і також мігрує файли workspaces усередині проєкту.

Під час переходу з v9 запустіть натомість `npx intlayer@latest upgrade`: команда оновить пакети, а потім виконає цю міграцію.

- Міграція перейменовує `cms` на `studio`, а `liveSync` на `liveContent`. Якщо існують обидві секції, вона залишає їх на місці, щоб ви об'єднали їх вручну.
- `build.outputFormat` переходить до `system`. `codeDir` і `excludedPath` у `content`, `build` або `system` стають полями `code` та `exclude` правил контенту: правилами стають лише каталоги коду поза проєктом, решта відкидаються, оскільки проєкт читається завжди.
- Папки `system` (`dictionariesDir`, `mainDir`, `cacheDir`…) стають `system.dir`, якщо мають спільного батька, і видаляються, якщо залишені за замовчуванням.
- Ключі `editor` переходять до `auth`, `studio` і `liveContent`.
- `content.contentDir`, `compiler.output`, `compiler.dictionaryKeyPrefix` і `dictionary.fill` стають [правилами контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md). `watch` і `formatCommand` переходять до `build`.
- Плагіни `syncJSON`, `syncPO`, `loadJSON` і `loadPO` стають правилами контенту, їхні import видаляються, а пакети для видалення виводяться списком. `format: 'icu'` перетворюється на `next-intl`, `react-intl` або `lingui`, якщо встановлено лише один із них.
- Те, що не можна перетворити, наприклад `contentDir`, який обчислюється під час виконання, залишається на місці, а у звіті вказується причина.

Конфігурація без `content` його не отримує: за замовчуванням читаються всі файли `.content.*`. Повторний запуск команди нічого не змінює.

```bash packageManager="npm"
npx intlayer configuration migrate
```

```bash packageManager="yarn"
yarn intlayer configuration migrate
```

```bash packageManager="pnpm"
pnpm intlayer configuration migrate
```

```bash packageManager="bun"
bun x intlayer configuration migrate
```

## Аліаси:

- `npx intlayer config migrate`
- `npx intlayer conf migrate`

## Аргументи:

- **`--file`**: Файл конфігурації для міграції, відносно базової директорії, наприклад preset (за замовчуванням: файл конфігурації проєкту та його workspaces).
- **`--dry-run`**: Виводить список змін, не записуючи файл.
- **`--base-dir`**: Вказати базовий каталог проекту.

## Пояснення файлу

Команда `configuration explain` показує, яке [правило контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md) застосовується до компонента або файлу контенту, які правила відкинуто і чому, і куди потрапляє його контент. Правила обираються за точністю, а не за порядком: використовуйте команду, коли два правила перетинаються.

```bash packageManager="npm"
npx intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="yarn"
yarn intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="pnpm"
pnpm intlayer configuration explain src/pages/home/Hero.tsx
```

```bash packageManager="bun"
bun x intlayer configuration explain src/pages/home/Hero.tsx
```

```text
src/pages/home/Hero.tsx (component)
Rules:
  ✓ content[1]: src/pages/home/**/*.tsx
  - content[0]: src/**/*.tsx (less precise)
  - fallback rule: **/* (the fallback rule applies last)
Dictionary key: hero
Content written to:
  locales/en/home.json (en)
  locales/fr/home.json (fr)
```

Для файлу повідомлень вона виводить його правило, синтаксис повідомлень і те, чи є кожен ключ верхнього рівня словником.

## Аргументи:

- **`<file>`**: Компонент або файл контенту, відносно базової директорії.
- **`--base-dir`**: Вказати базовий каталог проекту.
