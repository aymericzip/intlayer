---
createdAt: 2024-08-11
updatedAt: 2026-12-25
priority: 5
title: "intlayer doc review: проверка переведённой документации"
description: Узнайте, как проверять файлы документации на качество, согласованность и полноту для разных локалей.
keywords:
  - Проверка
  - Документ
  - Документация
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
    changes: "Добавлен флаг `--ci`"
  - version: 9.0.0
    date: 2026-06-17
    changes: "Добавить опцию --log"
author: aymericzip
---

# Проверка документа

Команда `doc review` анализирует файлы документации на качество, согласованность и полноту для разных локалей.

## Ключевые моменты:

- Разбивает большие markdown-файлы на chunks, помещающиеся в контекстное окно модели ИИ.
- Пропускает уже переведенные и неизмененные chunks.
- Обрабатывает файлы и локали параллельно с помощью очереди.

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

`--doc-pattern`, `--base-locale` и `--locales` обязательны. В примерах ниже они опущены, чтобы показывать по одной опции.

Используйте команду, чтобы проверить корректность уже переведенных файлов. В большинстве случаев:

- Используйте `doc translate`, когда переведенного файла еще нет.
- Используйте `doc review`, когда он уже есть.

> Проверка всего файла расходует больше входных токенов, чем его перевод, но `doc review` пропускает неизмененные части.

## Аргументы:

**Опции списка файлов:**

- **`--doc-pattern [docPattern...]`**: Glob-шаблоны файлов для проверки.

  > Пример: `npx intlayer doc review --doc-pattern "docs/**/*.md" "src/**/*.mdx"`

- **`--excluded-glob-pattern [excludedGlobPattern...]`**: Glob-шаблоны исключаемых файлов.

  > Пример: `npx intlayer doc review --excluded-glob-pattern "docs/internal/**"`

- **`--skip-if-modified-before [skipIfModifiedBefore]`**: Пропустить файл, если он был изменён до указанного времени.
  - Абсолютное время, например "2025-12-05" (строка или Date)
  - Относительное время в мс, например `1 * 60 * 60 * 1000` (1 час)
  - Читает время обновления файла через `fs.stat`, поэтому на него могут влиять Git или другие инструменты, изменяющие файлы.

  > Пример: `npx intlayer doc review --skip-if-modified-before "2025-12-05"`

- **`--skip-if-modified-after [skipIfModifiedAfter]`**: Пропустить файл, если он был изменён в течение указанного времени.
  - Абсолютное время, например "2025-12-05" (строка или Date)
  - Относительное время в мс, например `1 * 60 * 60 * 1000` (1 час)
  - Читает время обновления файла через `fs.stat`, поэтому на него могут влиять Git или другие инструменты, изменяющие файлы.

  > Пример: `npx intlayer doc review --skip-if-modified-after "2025-12-05"`

- **`--skip-if-exists`**: Пропустить файл, если он уже существует.

  > Пример: `npx intlayer doc review --skip-if-exists`

**Опции режима проверки:**

- **`--mode [mode]`**: Как выполняется проверка. По умолчанию `apply`.

  - `apply`: перевести расходящиеся блоки с помощью ИИ и записать файлы.
  - `report`: без вызовов ИИ. Записывает в лог блоки, требующие внимания (номера строк и содержимое, базовая и целевые локали), чтобы другой агент написал переводы.
  - `synthesis`: без вызовов ИИ и без вывода по блокам. Записывает только итоговый отчет.

  > Пример: `npx intlayer doc review --mode report`

  > Пример: `npx intlayer doc review --mode synthesis`

Любой режим завершается сводкой: документы, согласованные с базовым, и документы с блоками, которые еще нужно отредактировать.

**Опции вывода записей:**

- **`--locales [locales...]`**: Целевые локали для проверки.

  > Пример: `npx intlayer doc review --locales fr es de`

- **`--base-locale [baseLocale]`**: Исходная локаль (базовый документ) для сравнения.

  > Пример: `npx intlayer doc review --base-locale en`

**Опции обработки файлов:**

- **`--nb-simultaneous-file-processed [nbSimultaneousFileProcessed]`**: Количество одновременных проверок (один файл в одной локали). По умолчанию: 3, максимум: 10.

  > Пример: `npx intlayer doc review --nb-simultaneous-file-processed 5`

**Опции ИИ:**

- **`--model [model]`**: Модель ИИ (например, `gpt-3.5-turbo`).
- **`--provider [provider]`**: Провайдер ИИ.
- **`--temperature [temperature]`**: Температура модели ИИ.
- **`--api-key [apiKey]`**: Ваш собственный API-ключ для сервиса ИИ.
- **`--application-context [applicationContext]`**: Дополнительный контекст для ИИ.
- **`--data-serialization [dataSerialization]`**: Формат данных для функций ИИ: `json` (стандартный, надежный), `toon` (меньше токенов, менее стабильный).
- **`--custom-prompt [prompt]`**: Настраивает базовый промпт проверки. В большинстве случаев лучше использовать `--custom-instructions`.

  > Пример: `npx intlayer doc review --model deepseek-chat --provider deepseek --temperature 0.5 --api-key sk-1234567890 --application-context "Мое приложение, магазин для кошек"`

**Опции переменных окружения:**

- **`--env`**: Указать окружение (например, `development`, `production`).
- **`--env-file [envFile]`**: Указать пользовательский файл окружения для загрузки переменных.
- **`--base-dir`**: Указать базовую директорию проекта.
- **`--no-cache`**: Отключить кэш.

  > Пример: `npx intlayer doc review --base-dir ./docs --env-file .env.production.local`

- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

  > Пример: `npx intlayer doc review --ci`

**Опции логирования:**

- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию включено при использовании CLI)

  > Пример: `npx intlayer doc review --verbose`

**Опции пользовательских инструкций:**

- **`--custom-instructions [customInstructions]`**: Инструкции, добавляемые к промпту, например правила форматирования или перевода URL.

  > Пример: `npx intlayer doc review --custom-instructions "Избегайте перевода URL и сохраняйте формат markdown"`

  > Пример: `npx intlayer doc review --custom-instructions "$(cat ./instructions.md)"`

**Опции Git:**

- **`--git-diff`**: Запускать только для файлов, измененных между базой (по умолчанию `origin/main`) и текущей веткой (по умолчанию `HEAD`).
- **`--git-diff-base`**: Указать базовую ссылку для git diff (по умолчанию `origin/main`).
- **`--git-diff-current`**: Указать текущую ссылку для git diff (по умолчанию `HEAD`).
- **`--uncommitted`**: Включать незафиксированные изменения.
- **`--unpushed`**: Включать изменения, не отправленные в удалённый репозиторий.
- **`--untracked`**: Включать неотслеживаемые файлы.

  > Пример: `npx intlayer doc review --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Пример: `npx intlayer doc review --uncommitted --unpushed --untracked`

> Путь выходного файла строится заменой этих шаблонов:
>
> - `/{{baseLocale}}/` на `/{{locale}}/` (Unix)
> - `\{{baseLocale}}\` на `\{{locale}}\` (Windows)
> - `_{{baseLocale}}.` на `_{{locale}}.`
> - `{{baseLocale}}_` на `{{locale}}_`
> - `.{{baseLocale}}.` на `.{{locale}}.`
>
> Если ни один шаблон не подошел, `.{{locale}}` добавляется перед расширением файла: для французского `./my/file.md` превращается в `./my/file.fr.md`.
