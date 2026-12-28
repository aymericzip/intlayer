---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: Перевірка відсутніх перекладів
description: Дізнайтеся, як перевіряти та виявляти відсутні переклади у ваших словниках.
keywords:
  - Тест
  - Відсутні переклади
  - CLI
  - Intlayer
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - test
author: aymericzip
---

# Перевірка відсутніх перекладів

```bash packageManager="npm"
npx intlayer content test
```

```bash packageManager="yarn"
yarn intlayer content test
```

```bash packageManager="pnpm"
pnpm intlayer content test
```

```bash packageManager="bun"
bun x intlayer content test
```

<iframe title="Ваші JSON-файли i18n, перевірені та заповнені ШІ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Аліаси:

- `npx intlayer test`

Виводить відсутні переклади для кожної налаштованої локалі за ключами словників. Завершується з кодом 1, якщо бракує обов’язкової локалі.

## Приклад виводу:

```bash
pnpm intlayer content test
Відсутні переклади:
 - home-page                      - tr         - src/components/HomePage/homePage.content.ts
 - server-component               - es, tr     - src/components/ServerComponent/serverComponent.content.ts
 - client-component               - pl, tr     - src/components/ClientComponent/clientComponent.content.ts
Locales: en, ru, ja, fr, ko, zh, es, de, ar, it, en-GB, pt, hi, tr, pl
Required locales: en
Missing locales: pl, tr, es
Missing required locales: -
Total missing locales: 3
Total missing required locales: 0
```

## Аргументи:

**Параметри конфігурації:**

- **`--env`**: Вкажіть середовище (наприклад, `development`, `production`).
- **`--env-file [envFile]`**: Надайте власний файл середовища для завантаження змінних.
- **`--base-dir`**: Вкажіть базовий каталог проекту.

  > Приклад: `npx intlayer content test --base-dir ./src --env-file .env.production.local`

- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer test --no-cache`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer test --ci`

**Параметри підготовки:**

- **`--build`**: Побудувати словники перед перевіркою, щоб переконатися, що контент актуальний. True примусить виконати збірку, false пропустить збірку, undefined дозволить використовувати кеш збірки.

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true при використанні CLI)

  > Приклад: `npx intlayer content test --verbose`

## Приклад:

```bash packageManager="npm"
npx intlayer content test --verbose
```

```bash packageManager="yarn"
yarn intlayer content test --verbose
```

```bash packageManager="pnpm"
pnpm intlayer content test --verbose
```

```bash packageManager="bun"
bun x intlayer content test --verbose
```
