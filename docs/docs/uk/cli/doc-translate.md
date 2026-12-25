---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc translate: переклад Markdown-документації"
description: Дізнайтеся, як автоматично перекладати файли документації за допомогою AI-сервісів перекладу.
keywords:
  - Переклад
  - Документ
  - Документація
  - AI
  - CLI
  - Intlayer
slugs:
  - doc
  - concept
  - cli
  - doc-translate
author: aymericzip
---

# Переклад документа

Команда `doc translate` автоматично перекладає файли документації з базової локалі до цільових локалей за допомогою AI-сервісів перекладу.

## Ключові моменти:

- Розділяє великі markdown-файли на частини, що вміщуються у вікно контексту моделі AI.
- Повторює обробку частини, якщо формат виводу невірний.
- Передає контекст вашого додатка та сусідні частини для підвищення точності.
- Перезаписує наявні переклади. Передайте `--skip-if-exists`, щоб зберегти їх.
- Обробляє файли, частини та локалі паралельно за допомогою черги.

```bash packageManager="npm"
npx intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="yarn"
yarn intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="pnpm"
pnpm intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

```bash packageManager="bun"
bun x intlayer doc translate --doc-pattern "docs/en/**/*.md" --base-locale en --locales fr es
```

`--doc-pattern`, `--base-locale` і `--locales` є обов'язковими. У прикладах нижче їх пропущено, щоб показувати по одному параметру.

## Аргументи:

**Параметри списку файлів:**

- **`--doc-pattern [docPattern...]`**: Глобальні шаблони (glob) для співпадіння файлів документації, які потрібно перекласти.

  > Приклад: `npx intlayer doc translate --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob-шаблони, які слід виключити з перекладу.

  > Приклад: `npx intlayer doc translate --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Пропустити файл, якщо він був змінений до вказаного часу.
  - Абсолютний час, наприклад "2025-12-05" (рядок або Date)
  - Відносний час у мс, наприклад `1 * 60 * 60 * 1000` (1 година)
  - Зчитує час оновлення перекладеного файлу через `fs.stat`, тому Git та інші інструменти, що змінюють файли, можуть на нього впливати.

  > Приклад: `npx intlayer doc translate --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Пропустити файл, якщо він був змінений протягом вказаного проміжку часу.
  - Абсолютний час, наприклад "2025-12-05" (рядок або Date)
  - Відносний час у мс, наприклад `1 * 60 * 60 * 1000` (1 година)
  - Зчитує час оновлення перекладеного файлу через `fs.stat`, тому Git та інші інструменти, що змінюють файли, можуть на нього впливати.

  > Приклад: `npx intlayer doc translate --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Пропустити файл, якщо він уже існує.

  > Приклад: `npx intlayer doc translate --skip-if-exists`

**Параметри виводу записів:**

- **`--locales [locales...]`**: Цільові локалі для перекладу документації.

  > Приклад: `npx intlayer doc translate --locales fr es de`

- **`--base-locale [baseLocale]`**: Базова локаль, з якої перекладати.

  > Приклад: `npx intlayer doc translate --base-locale en`

**Параметри обробки файлів:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Кількість частин, що перекладаються одночасно, для всіх файлів і локалей. За замовчуванням: 20.

  > Приклад: `npx intlayer doc translate --nb-simultaneous-file-processed 5`

**Параметри AI:**

- **`--model [model]`**: Модель AI, яку слід використовувати для перекладу (наприклад, `gpt-3.5-turbo`).
- **`--provider [provider]`**: Провайдер AI, який слід використовувати для перекладу.
- **`--temperature [temperature]`**: Налаштування temperature для моделі AI.
- **`--api-key [apiKey]`**: Надати власний API-ключ для сервісу AI.
- **`--application-context [applicationContext]`**: Надати додатковий контекст для перекладу AI.
- **`--data-serialization [dataSerialization]`**: Формат серіалізації даних для використання у функціях ШІ Intlayer. Опції: `json` (стандартний, надійний), `toon` (менше токенів, менш стабільний).
- **`--custom-prompt [prompt]`**: Налаштовує базовий prompt перекладу. У більшості випадків краще використовувати `--custom-instructions`.

  > Приклад: `npx intlayer doc translate --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Параметри змінних оточення:**

- **`--env`**: Вказати середовище (наприклад, `development`, `production`).
- **`--env-file [envFile]`**: Надати користувацький файл оточення для завантаження змінних.
- **`--base-dir`**: Вказати базову директорію проєкту.
- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer doc translate --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer doc translate --ci`

**Параметри логування:**

- **`--verbose`**: Увімкнути детальне логування для налагодження. (за замовчуванням true при використанні CLI)

  > Приклад: `npx intlayer doc translate --verbose`

**Параметри користувацьких інструкцій:**

- **`--custom-instructions [customInstructions]`**: Інструкції, додані до prompt, наприклад правила форматування чи перекладу URL.

  > Приклад: `npx intlayer doc translate --custom-instructions "Avoid translating urls, and keep the markdown format"`

  > Приклад: `npx intlayer doc translate --custom-instructions "$(cat ./instructions.md)"`

**Опції Git:**

- **`--git-diff`**: Запускати лише для файлів, змінених між базою (за замовчуванням `origin/main`) і поточною гілкою (за замовчуванням `HEAD`).
- **`--git-diff-base`**: Вказати базову ревізію для git diff (за замовчуванням `origin/main`).
- **`--git-diff-current`**: Вказати поточну ревізію для git diff (за замовчуванням `HEAD`).
- **`--uncommitted`**: Включати незакомічені зміни.
- **`--unpushed`**: Включати незапушені зміни.
- **`--untracked`**: Включати не відстежувані файли.

  > Приклад: `npx intlayer doc translate --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Приклад: `npx intlayer doc translate --uncommitted --unpushed --untracked`

> Шлях вихідного файлу будується заміною таких шаблонів:
>
> - `/{{baseLocale}}/` на `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` на `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` на `_{{locale}}.`
> - `{{baseLocale}}_` на `{{locale}}_`
> - `.{{baseLocale}}.` на `.{{locale}}.`
>
> Якщо жоден шаблон не підходить, `.{{locale}}` додається перед розширенням файлу: `./my/file.md` стає `./my/file.fr.md` для французької.
