---
createdAt: 2024-08-11
updatedAt: 2026-12-27
priority: 5
title: "intlayer fill: переклад словників за допомогою ШІ"
description: "Заповнюйте відсутні переклади, перевіряйте наявні та перекладайте словники Intlayer за допомогою ШІ через CLI, локально або в CI."
keywords:
  - Заповнення
  - Аудит
  - Переклад
  - Словники
  - CLI
  - Intlayer
  - AI
youtubeVideo: https://www.youtube.com/watch?v=Kns1qhATq74
slugs:
  - doc
  - concept
  - cli
  - fill
author: aymericzip
---

# Заповнення / аудит / переклад словників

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

`intlayer fill` шукає у файлах декларацій контенту відсутні переклади, структурні невідповідності та невідповідності типів, а потім записує оновлення, які тримають словники консистентними та повними.

<iframe title="Ваші JSON-файли i18n, перевірені та заповнені ШІ" class="m-auto aspect-16/9 w-full overflow-hidden rounded-lg border-0" allow="autoplay; gyroscope;" loading="lazy" width="1080" height="auto" src="https://www.youtube.com/embed/Kns1qhATq74?autoplay=0&amp;origin=https://intlayer.org&amp;controls=0&amp;rel=1"/>

## Ключові моменти:

- Розбиває великі JSON файли на частини, щоб залишатися в межах контекстного вікна AI моделі.
- Повторює переклад, якщо формат результату невірний.
- Враховує контекст застосунку та конкретного файлу для точнішого перекладу.
- Для контенту, витягнутого компілятором, надсилає вихідний компонент разом із рядками, щоб кожен рядок перекладався з урахуванням того, де він відображається (кнопка, заголовок, placeholder…).
- У режимі `complete` ніколи не перезаписує існуючі переклади.
- Обробляє файли, частини та локалі паралельно, використовуючи систему черг для прискорення.

## Аліаси:

- `fill` не має аліасів: `intlayer dictionary` (`dictionaries`, `dic`) об'єднує лише `build`, `watch`, `pull` і `push`.

## Приклади виводу:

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

## Аргументи:

**Опції списку файлів:**

- **`-f, --file [files...]`**: Список конкретних файлів декларації контенту для перевірки. Якщо не вказано, будуть перевірені всі виявлені `*.content.{ts,js,mjs,cjs,tsx,jsx,json,json5,jsonc,md,mdx,yaml,yml}` згідно з налаштуваннями вашого конфігураційного файлу.

  > Приклад: `npx intlayer fill -f src/home/app.content.ts`

- **`-k, --keys [keys...]`**: Фільтрувати словники за ключами. Якщо не вказано, будуть перевірені всі словники.

  > Приклад: `npx intlayer fill -k key1 key2`

- **`--key [keys...]`**: Фільтрувати словники за ключами (псевдонім для --keys).

  > Приклад: `npx intlayer fill --key key1 key2`

- **`--excluded-keys [excludedKeys...]`**: Виключати словники за ключами. Якщо не вказано, будуть перевірені всі словники.

  > Приклад: `npx intlayer fill --excluded-keys key1 key2`

- **`--excluded-key [excludedKeys...]`**: Фільтрувати словники за ключами (синонім для --excluded-keys).

  > Приклад: `npx intlayer fill --excluded-key key1 key2`

- **`--path-filter [pathFilters...]`**: Фільтрувати словники за шляхом до файлу. Шляхи порівнюються точно, відносно базової директорії: шаблони glob не розгортаються.

  > Приклад: `npx intlayer fill --path-filter "src/home/app.content.ts"`

**Параметри виводу записів:**

- **`--source-locale [sourceLocale]`**: Початкова локаль для перекладу. Якщо не вказано, буде використана локаль за замовчуванням з вашої конфігурації.

- **`--output-locales [outputLocales...]`**: Цільові локалі для перекладу. Якщо не вказано, будуть використані всі локалі з вашої конфігурації, за винятком початкової локалі.

- **`--mode [mode]`**: Режим перекладу: `complete`, `review`. За замовчуванням, `complete`. `complete` заповнює весь відсутній контент, `review` заповнює відсутній контент та переглядає наявні ключі.

**Параметри Git:**

- **`--git-diff`**: Запускати лише для словників, які містять зміни від бази (за замовчуванням `origin/main`) до поточної гілки (за замовчуванням: `HEAD`).
- **`--git-diff-base`**: Вказати базовий референс для git diff (за замовчуванням `origin/main`).
- **`--git-diff-current`**: Вказати поточний референс для git diff (за замовчуванням: `HEAD`).
- **`--uncommitted`**: Включати незакомічені зміни.
- **`--unpushed`**: Включати незапушені зміни.
- **`--untracked`**: Включати не відстежувані файли.

  > Приклад: `npx intlayer fill --git-diff --git-diff-base origin/main --git-diff-current HEAD`

  > Приклад: `npx intlayer fill --uncommitted --unpushed --untracked`

**Параметри AI:**

- **`--model [model]`**: Модель AI для перекладу (за замовчуванням: `claude-haiku-5-5`). Застосовується лише з вашим власним ключем API або з `ollama` / `lmstudio`.
- **`--provider [provider]`**: Провайдер AI для перекладу. За замовчуванням `ai.provider` із конфігурації, інакше `anthropic`.
- **`--temperature [temperature]`**: Параметр temperature для моделі AI.
- **`--api-key [apiKey]`**: Надайте власний API-ключ для сервісу AI.
- **`--custom-prompt [prompt]`**: Надайте власний prompt для інструкцій перекладу.
- **`--application-context [applicationContext]`**: Надайте додатковий контекст для перекладу AI.
- **`--data-serialization [dataSerialization]`**: Формат серіалізації даних для використання у функціях ШІ Intlayer. Опції: `json` (стандартний, надійний), `toon` (менше токенів, менш стабільний).

  > Приклад: `npx intlayer fill --model gpt-3.5-turbo --provider openai --temperature 0.5 --api-key sk-1234567890 --application-context "My application is a cat store"`

**Параметри змінних середовища:**

- **`-e, --env`**: Вказати середовище (наприклад, `development`, `production`).
- **`--env-file [envFile]`**: Надати власний файл середовища для завантаження змінних.

  > Приклад: `npx intlayer fill --env-file .env.production.local`

  > Приклад: `npx intlayer fill --env production`

**Параметри конфігурації:**

- **`--base-dir`**: Вказати базовий каталог для проєкту.

  > Приклад: `npx intlayer fill --base-dir ./src`

- **`--no-cache`**: Вимкнути кеш.

  > Приклад: `npx intlayer fill --no-cache`

- **`--ci`**: Виконує команду в кожному проєкті Intlayer монорепозиторію (або лише в поточному при запуску з директорії проєкту). Облікові дані для кожного проєкту можна підставити через `INTLAYER_PROJECT_CREDENTIALS`, JSON-об'єкт, що зіставляє шлях проєкту з `{ "clientId", "clientSecret" }`.

  > Приклад: `npx intlayer fill --ci`

**Опції підготовки:**

- **`--build`**: Примусово збирає словники перед заповненням, `--build false` пропускає збірку. Без прапорця використовується кеш збірки.

- **`--skip-metadata`**: Пропустити заповнення відсутніх метаданих (description, title, tags) для словників.

- **`--no-component-context`**: Не надсилати AI вихідний компонент словників, витягнутих компілятором. За замовчуванням код компонента (обрізаний до 30 000 символів) додається до запиту на переклад як контекст.

**Опції логування:**

- **`--verbose`**: Увімкнути детальне (verbose) логування для налагодження. (за замовчуванням true при використанні CLI)

## Переклад через Claude Code, Codex або OpenCode

Якщо ви вже увійшли в агент для написання коду, `intlayer fill` може перекладати через нього. Ключ API не потрібен:

```bash
# claude-code | codex | opencode
npx intlayer fill --provider claude-code
```

Щоб використовувати його за замовчуванням, вкажіть провайдера в конфігурації:

```ts fileName="intlayer.config.ts"
import type { IntlayerConfig } from "intlayer";

export default {
  ai: {
    provider: "claude-code",
  },
} satisfies IntlayerConfig;
```

- Встановіть CLI агента й увійдіть в акаунт, потім встановіть `@intlayer/ai` у проєкт.
- Intlayer запускає CLI на вашій машині й ніколи не читає його облікові дані. Використання враховується у вашому акаунті та його лімітах.
- `claude-code` за замовчуванням використовує модель `haiku`, `codex` і `opencode` обирають власну. Змінити її можна через `--model`.
- Якщо в середовищі задано `ANTHROPIC_API_KEY`, Claude Code використовує цей ключ замість вашої підписки.
- Ці провайдери працюють лише в CLI, але не в Studio. `--temperature` на них не впливає.

## Приклад:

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

Ця команда перекладе вміст з англійської на французьку та іспанську для всіх файлів декларацій вмісту в директорії `src/home/`, використовуючи модель Claude Haiku 5.5.

## Поширені запитання

<FAQ>

<Question title="Чи потрібен обліковий запис Intlayer, щоб перекладати через intlayer fill?">

Ні. З власним ключем AI-провайдера (`--api-key` або `ai.apiKey` у конфігурації) та встановленим пакетом `@intlayer/ai` переклад виконується на вашій машині, а платите ви своєму провайдеру. Для Ollama ключ не потрібен. Без локального ключа команда працює через бекенд Intlayer, для чого потрібні облікові дані Studio (`npx intlayer login`).

</Question>

<Question title="Які AI-провайдери підтримує intlayer fill?">

За замовчуванням це Anthropic. Також можна задати `ai.provider` або `--provider` як OpenAI, Mistral, DeepSeek, Gemini, OpenRouter, Groq, Amazon Bedrock, Google Vertex, Together AI чи локальну модель через Ollama та інші. [Довідник із конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md) перелічує всі допустимі значення. Модель обирається через `ai.model` або `--model`.

</Question>

<Question title="Як перекласти лише контент, змінений у pull request?">

Запустіть `fill` із `--git-diff`. Тоді обробляються лише словники зі змінами між базовим і поточним посиланням, за замовчуванням це `origin/main` та `HEAD`:

```bash
npx intlayer fill --git-diff --git-diff-base origin/main
```

У CI завантажуйте достатньо історії git, щоб базова гілка була доступна.

</Question>

</FAQ>
