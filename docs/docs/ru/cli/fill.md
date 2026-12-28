---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: перевод словарей с помощью ИИ"
description: "Заполняйте недостающие переводы, проверяйте существующие и переводите словари Intlayer с ИИ через CLI, локально или в CI."
keywords:
  - Заполнение
  - Проверка
  - Перевод
  - Словари
  - CLI
  - Intlayer
  - ИИ
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Заполнение / проверка / перевод словарей

```bash packageManager="npm"
npx intlayer fill
```

```bash packageManager="yarn"
yarn intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer fill
```

```bash packageManager="bun"
bun x intlayer fill
```

`intlayer fill` ищет в файлах деклараций контента отсутствующие переводы, структурные несоответствия и несоответствия типов, а затем записывает обновления, поддерживающие словари согласованными и полными.

<iframe title="Ваши JSON-файлы i18n, проверенные и заполненные ИИ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Ключевые моменты:

- Разделяет большие JSON файлы на chunks, чтобы оставаться в пределах контекстного окна AI модели.
- Повторяет перевод, если формат вывода некорректен.
- Включает контекст приложения и файла для улучшенной точности перевода.
- Для контента, извлечённого компилятором, отправляет исходный компонент вместе со строками, чтобы каждая строка переводилась с учётом того, где она отображается (кнопка, заголовок, placeholder…).
- В режиме `complete` никогда не перезаписывает существующие переводы.
- Обрабатывает файлы, chunks и locales параллельно, используя систему очередей для увеличения скорости.

## Псевдонимы:

- У `fill` нет алиасов: `intlayer dictionary` (`dictionaries`, `dic`) объединяет только `build`, `watch`, `pull` и `push`.

## Примеры вывода:

```bash
npx intlayer fill

Preparing Intlayer (v7.5.14)
Done 76ms
@intlayer/ai found - Run process locally
Provider: (default) - Model: (default) - API Key: ✓
Affected dictionary keys for processing: app, comp-test, hello-world, lang-switcher
 - [comp-test]      No locales to fill, Skipping comp-test.content.json
 - [app]            Processing app.content.tsx
 - [app]            Filling missing metadata for app.content.tsx
 - [hello-world]    Processing test.content.ts
 - [hello-world]   [French (fr)]      Preparing test.content.ts
 - [hello-world]   [Spanish (es)]     Preparing test.content.ts
 - [lang-switcher]  Processing langSwitcher.content.ts
 - [lang-switcher]  Filling missing metadata for langSwitcher.content.ts
 - [hello-world]    Translation completed successfully for test.content.ts
 - [lang-switcher] [Spanish (es)]     Preparing langSwitcher.content.ts
 - [app]           [French (fr)]      Preparing app.content.tsx
 - [app]           [Spanish (es)]     Preparing app.content.tsx
 - [hello-world]    Content declaration written to test.content.ts
 - [app]            Translation completed successfully for app.content.tsx
 - [app]            Content declaration written to app.content.tsx
 - [lang-switcher]  Translation completed successfully for langSwitcher.content.ts
 - [lang-switcher]  Content declaration written to langSwitcher.content.ts
```

## Аргументы:

**Опции списка файлов:**

- **`-f, --file [files...]`**: Список конкретных файлов деклараций контента для проверки. Если не указано, будут проверены все обнаруженные файлы `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` на основе вашей конфигурации.

  > Пример: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Фильтрация словарей по ключам. Если не указано, будут проверены все словари.

  > Пример: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Фильтрация словарей по ключам (псевдоним для --keys).

  > Пример: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Исключение словарей на основе ключей. Если не указано, будут проверены все словари.

  > Пример: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Исключение словарей на основе ключей (псевдоним для --excluded-keys).

  > Пример: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Фильтрация словарей по пути к файлу. Пути сравниваются точно, относительно базовой директории: шаблоны glob не раскрываются.

  > Пример: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Опции вывода записей:**

- **`--source-locale [sourceLocale]`**: Исходная локаль для перевода. Если не указано, будет использована локаль по умолчанию из вашей конфигурации.

- **`--output-locales [outputLocales...]`**: Целевые локали для перевода. Если не указано, будут использованы все локали из вашей конфигурации, кроме исходной локали.

- **`--mode [mode]`**: Режим перевода: `complete`, `review`. По умолчанию `complete`. `complete` заполнит весь отсутствующий контент, `review` заполнит отсутствующий контент и проверит существующие ключи.

**Опции Git:**

- **`--git-diff`**: Запускать только для словарей, которые содержат изменения от базы (по умолчанию `origin/main`) до текущей ветки (по умолчанию: `HEAD`).
- **`--git-diff-base`**: Указать базовую ссылку для git diff (по умолчанию `origin/main`).
- **`--git-diff-current`**: Указать текущую ссылку для git diff (по умолчанию `HEAD`).
- **`--uncommitted`**: Включить неподтверждённые изменения.
- **`--unpushed`**: Включить непушенные изменения.
- **`--untracked`**: Включить неотслеживаемые файлы.

  > Пример: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Пример: `npx intlayer fill --uncommitted --unpushed --untracked`

**Опции ИИ:**

- **`--model [model]`**: Модель ИИ для перевода (по умолчанию: `claude-haiku-5-5`). Применяется только с вашим собственным ключом API либо с `ollama` / `lmstudio`.
- **`--provider [provider]`**: Провайдер ИИ для перевода. По умолчанию `ai.provider` из конфигурации, иначе `anthropic`.
- **`--temperature [temperature]`**: Параметр температуры для модели ИИ.
- **`--api-key [apiKey]`**: Предоставить собственный API-ключ для сервиса ИИ.
- **`--custom-prompt [prompt]`**: Предоставить пользовательский запрос для инструкций по переводу.
- **`--application-context [applicationContext]`**: Предоставить дополнительный контекст для перевода ИИ.
- **`--data-serialization [dataSerialization]`**: Формат сериализации данных для использования в функциях ИИ Intlayer. Опции: `json` (стандартный, надежный), `toon` (меньше токенов, менее стабильный).

  > Пример: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "Моё приложение, магазин для кошек"`

  **Опции переменных окружения:**

- **`-e, --env`**: Указать окружение (например, `development`, `production`).
- **`--env-file [envFile]`**: Указать пользовательский файл окружения для загрузки переменных.

  > Пример: `npx intlayer fill --env-file .env.production.local`

  > Пример: `npx intlayer fill --env production`

**Опции конфигурации:**

- **`--base-dir`**: Указать базовую директорию для проекта.

  > Пример: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Отключить кэш.

  > Пример: `npx intlayer fill --no-cache`

- **`--ci`**: Выполняет команду в каждом проекте Intlayer монорепозитория (или только в текущем при запуске из директории проекта). Учетные данные для каждого проекта можно подставить через `INTLAYER_PROJECT_CREDENTIALS`, JSON-объект, сопоставляющий путь проекта с `{ "clientId", "clientSecret" }`.

  > Пример: `npx intlayer fill --ci`

**Опции подготовки:**

- **`--build`**: Принудительно собирает словари перед заполнением, `--build false` пропускает сборку. Без флага используется кэш сборки.

- **`--skip-metadata`**: Пропустить заполнение отсутствующих метаданных (описание, заголовок, теги) для словарей.

- **`--no-component-context`**: Не отправлять AI исходный компонент словарей, извлечённых компилятором. По умолчанию код компонента (обрезанный до 30 000 символов) прикрепляется к запросу на перевод в качестве контекста.

**Опции логирования:**

- **`--verbose`**: Включить подробное логирование для отладки. (по умолчанию true при использовании CLI)

## Перевод через Claude Code, Codex или OpenCode

Если вы уже вошли в агент для написания кода, `intlayer fill` может переводить через него. Ключ API не нужен:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Чтобы использовать его по умолчанию, укажите провайдера в конфигурации:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Установите CLI агента и войдите в аккаунт, затем установите `@intlayer/ai` в проект.
- Intlayer запускает CLI на вашей машине и никогда не читает его учётные данные. Расход учитывается в вашем аккаунте и его лимитах.
- `claude-code` по умолчанию использует модель `haiku`, `codex` и `opencode` выбирают свою. Изменить её можно через `--model`.
- Если в окружении задан `ANTHROPIC_API_KEY`, Claude Code использует этот ключ вместо вашей подписки.
- Эти провайдеры работают только в CLI, но не в Studio. `--temperature` на них не влияет.

## Пример:

```bash packageManager="npm"
npx intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="yarn"
yarn intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="pnpm"
pnpm intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

```bash packageManager="bun"
bun x intlayer fill --file src/home/*.content.ts --source-locale en --output-locales fr es --model claude-haiku-5-5
```

Эта команда переведет контент с английского на французский и испанский для всех файлов декларации контента в директории `src/home/` с использованием модели Claude Haiku 5.5.

## Часто задаваемые вопросы

<FAQ>

<Question title="Нужен ли аккаунт Intlayer, чтобы переводить через intlayer fill?">

Нет. С собственным ключом ИИ-провайдера (`--api-key` или `ai.apiKey` в конфигурации) и установленным пакетом `@intlayer/ai` перевод выполняется на вашей машине, а платите вы своему провайдеру. Ollama ключ не нужен. Без локального ключа команда идёт через backend Intlayer, для чего нужны учётные данные Studio (`npx intlayer login`).

</Question>

<Question title="Какие ИИ-провайдеры поддерживает intlayer fill?">

По умолчанию используется Anthropic. Через `ai.provider` или `--provider` можно также выбрать OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI, локальную модель через Ollama и другие. Все допустимые значения перечислены в [справочнике по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md). Модель выбирается через `ai.model` или `--model`.

</Question>

<Question title="Как перевести только контент, изменённый в pull request?">

Запустите `fill` с `--git-diff`. Это ограничит запуск словарями с изменениями между базовой и текущей ревизией, по умолчанию `origin/main` и `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

В CI загрузите достаточно истории git, чтобы базовая ветка была доступна.

</Question>

</FAQ>
