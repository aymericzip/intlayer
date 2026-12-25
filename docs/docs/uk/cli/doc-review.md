---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: перевірка перекладеної документації"
description: Дізнайтеся, як перевіряти файли документації на предмет якості, узгодженості та повноти для різних локалей.
keywords:
  - Перевірка
  - Документ
  - Документація
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-review
history:
  - version: 9.5.2
    date: 2026-09-12
    changes: "Додано прапорець `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Додати опцію --log"
author: aymericzip
---

# Перевірка документа

Команда `doc review` аналізує файли документації на предмет якості, узгодженості та повноти в різних локалях.

## Ключові моменти:

- Розбиває великі markdown-файли на chunks, що вміщуються в контекстне вікно моделі AI.
- Пропускає вже перекладені та незмінені chunks.
- Обробляє файли та локалі паралельно за допомогою черги.

```bash packageManager="npm"
npx intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc review --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` і `--locales` обов'язкові. У прикладах нижче їх пропущено, щоб показувати по одній опції.

Використовуйте команду, щоб перевірити правильність уже перекладених файлів. У більшості випадків:

- Використовуйте `doc translate`, коли перекладеного файлу ще немає.
- Використовуйте `doc review`, коли він уже є.

> Перевірка всього файлу витрачає більше вхідних токенів, ніж його переклад, але `doc review` пропускає незмінені частини.

## Аргументи:

**Параметри списку файлів:**

- **`--doc-pattern [docPattern...]`**: Glob-шаблони файлів для перевірки.

  > Приклад: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob-шаблони файлів, які слід виключити.

  > Приклад: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Пропустити файл, якщо он був змінений до вказаного часу.
  - Абсолютний час, наприклад "2025-12-05" (рядок або Date)
  - Відносний час у мс, наприклад `1 * 60 * 60 * 1000` (1 година)
  - Читає час оновлення файлу через `fs.stat`, тому на нього можуть впливати Git або інші інструменти, що змінюють файли.

  > Приклад: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Пропустити файл, якщо він був змінений протягом вказаного проміжку часу.
  - Абсолютний час, наприклад "2025-12-05" (рядок або Date)
  - Відносний час у мс, наприклад `1 * 60 * 60 * 1000` (1 година)
  - Читає час оновлення файлу через `fs.stat`, тому на нього можуть впливати Git або інші інструменти, що змінюють файли.

  > Приклад: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Пропустити файл, якщо він уже існує.

  > Приклад: `npx intlayer doc review --skip-if-exists`

**Параметри режиму перевірки:**

- **`--mode [mode]`**: Як виконується перевірка. За замовчуванням `apply`.

  - `apply`: перекласти розбіжні блоки за допомогою AI та записати файли.
  - `report`: без викликів AI. Записує в лог блоки, що потребують уваги (номери рядків і вміст, базова та цільові локалі), щоб інший агент написав переклади.
  - `synthesis`: без викликів AI і без виводу по блоках. Записує лише підсумковий звіт.

  > Приклад: `npx intlayer doc review --mode report`

  > Приклад: `npx intlayer doc review --mode synthesis`

Кожен режим завершується підсумком: документи, узгоджені з базовим, і документи з блоками, які ще треба відредагувати.

**Параметри виводу записів:**

- **`--locales [locales...]`**: Цільові локалі для перевірки.

  > Приклад: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Базова локаль (базовий документ), з якою порівнювати.

  > Приклад: `npx intlayer doc review --base-locale en`

**Параметри обробки файлів:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Кількість одночасних перевірок (один файл в одній локалі). За замовчуванням: 3, максимум: 10.

  > Приклад: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Параметри AI:**

- **`--model [model]`**: Модель AI (наприклад, `gpt-3.5-turbo`).
- **`--provider [provider]`**: Провайдер AI.
- **`--temperature [temperature]`**: Температура моделі AI.
- **`--api-key [apiKey]`**: Ваш власний API-ключ для сервісу AI.
- **`--application-context [applicationContext]`**: Додатковий контекст для AI.
- **`--data-serialization [dataSerialization]`**: Формат даних для функцій AI: `json` (стандартний, надійний), `toon` (менше токенів, менш стабільний).
- **`--custom-prompt [prompt]`**: Налаштовує базовий промпт перевірки. У більшості випадків краще використовувати `--custom-instructions`.

  > Приклад: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Параметри змінних оточення:**

- **`--env`**: Вказати середовище (наприклад, `development`, `production`).
- **`--env-file [envFile]`**: Надати користувацький файл оточення для завантаження змінних.
- **`--base-dir`**: Вказати базову директорію проєкту.
- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer doc review --ci`

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true при використанні CLI)

  > Приклад: `npx intlayer doc review --verbose`

**Параметри користувацьких інструкцій:**

- **`--custom-instructions [customInstructions]`**: Інструкції, що додаються до промпту, наприклад правила форматування чи перекладу URL.

  > Приклад: `npx intlayer doc review --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > Приклад: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Опції Git:**

- **`--git-diff`**: Запускати лише для файлів, змінених між базою (за замовчуванням `origin/main`) і поточною гілкою (за замовчуванням `HEAD`).
- **`--git-diff-base`**: Вказати базову ревізію для git diff (за замовчуванням `origin/main`).
- **`--git-diff-current`**: Вказати поточну ревізію для git diff (за замовчуванням `HEAD`).
- **`--uncommitted`**: Включати незакомічені зміни.
- **`--unpushed`**: Включати незапушені зміни.
- **`--untracked`**: Включати не відстежувані файли.

  > Приклад: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Приклад: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Шлях вихідного файлу формується заміною цих шаблонів:
>
> - `/{{baseLocale}}/` на `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` на `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` на `_{{locale}}.`
> - `{{baseLocale}}_` на `{{locale}}_`
> - `.{{baseLocale}}.` на `.{{locale}}.`
>
> Якщо жоден шаблон не підійшов, `.{{locale}}` додається перед розширенням файлу: для французької `./my/file.md` стає `./my/file.fr.md`.
