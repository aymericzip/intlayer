---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с next-intl на Intlayer"
description: "Пошагово перенесите приложение Next.js с next-intl на Intlayer, начав с адаптера @intlayer/next-intl, чтобы ничего не сломать."
keywords:
  - next-intl
  - intlayer
  - миграция
  - интернационализация
  - i18n
  - Next.js
  - JavaScript
  - React
slugs:
  - doc
  - migration
  - next-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с next-intl на Intlayer

## Почему стоит перейти с next-intl на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не целые JSON-файлы. В статической сборке Next.js библиотека `next-intlayer` весит **5,2 КиБ** в gzip против 13,2 КиБ у `next-intl` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)).

![Размер библиотек в gzip в статической сборке Next.js: next-intlayer 5,2 КиБ, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Поддерживаемость">

Контент с областью видимости **упрощает поддержку** больших приложений: дублируйте или удаляйте папку фичи, не пересматривая всю codebase контента. Intlayer к тому же **полностью типизирован**, что помогает сохранять контент точным.

У Intlayer также **самая активная разработка** в экосистеме i18n: быстрые исправления, регулярные новые адаптеры для фреймворков и core API, который дорабатывается по отзывам из продакшена.

</Accordion>
<Accordion header="ИИ Агенты">

Колокация контента **сокращает контекст**, нужный LLM. **CLI** для поиска пропущенных переводов, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)** и **[Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)** также улучшают опыт разработки с ИИ-агентами.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [Agent Skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Автоматизация">

Автоматизируйте переводы в вашем CI/CD-пайплайне, используя любую LLM по вашему выбору по цене вашего ИИ-провайдера. Intlayer также предоставляет **компилятор** для автоматического извлечения контента, а также [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md) для помощи с **фоновым переводом**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Привязка огромных JSON-файлов к компонентам может привести к проблемам с производительностью и реактивностью. Intlayer оптимизирует загрузку контента на этапе сборки (build-time).

</Accordion>
<Accordion header="Масштабируемость для не-разработчиков">

**[Визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) на своём сервере** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)** позволяют переводчикам, копирайтерам и коллегам управлять многоязычным контентом в **реальном времени**. Контент можно хранить локально, удалённо или и так, и так.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Чтобы понять, откуда взялись эти библиотеки, прочитайте историю i18n в JavaScript.

- [История i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md)

## Стратегия миграции

Для существующего приложения используйте **адаптер совместимости**. `@intlayer/next-intl` предоставляет **точно такой же API**, как `next-intl`, а перевод под капотом выполняет Intlayer.

Оставьте `useTranslations`, `getTranslations`, `NextIntlClientProvider` и прочее: **меняется только путь импорта**, а не сигнатуры вызовов, пропсы или структура компонентов.

Позже можно по одному переводить файлы в более богатый формат `.content.ts`, чтобы получить визуальный редактор, Intlayer Studio и контент на уровне компонентов. Это необязательно.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это минимум, необходимый для запуска вашего существующего приложения `next-intl` с использованием Intlayer без внесения изменений в бизнес-логику кода.

<Steps>
<Step number={1} title="Быстрая настройка с `intlayer init`">

Запустите команду `init` в корне вашего проекта:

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

Она находит `next-intl` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/next-intl`
- переносит `next-intl` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- оборачивает `next.config.ts` в плагин адаптера
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы, чтобы завершить быструю миграцию.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите основные пакеты Intlayer и адаптер совместимости `@intlayer/next-intl`:

```bash packageManager="npm"
npm install intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer @intlayer/next-intl
```

```bash packageManager="bun"
bun add intlayer next-intlayer @intlayer/next-intl
```

> Оставьте `next-intl` установленным: адаптер объявляет его как peer dependency и использует его типы (достаточно `devDependencies`). Адаптер также отвечает за **URL-маршрутизацию** (`createNavigation`, `createMiddleware`, `Link`, `redirect`, `usePathname`, `useRouter`).

</Step>
<Step number={3} title="Настройка Intlayer">

Команда `intlayer init` создаёт начальный файл `intlayer.config.ts`. Обновите его, указав ваши текущие локали, и направьте правило контента на ваши файлы сообщений:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Добавьте все ваши текущие локали сюда
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // 'icu' соответствует синтаксису плейсхолдеров ICU в next-intl: {name}, {count, plural, ...}
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** сопоставляет локаль с её JSON-файлом относительно корня проекта. В разработке Intlayer следит за этими файлами. `format: 'next-intl'` разбирает ICU-плейсхолдеры, такие как `{name}` и `{count, plural, one {# item} other {# items}}`.

> См. [Документацию по Конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md) для ознакомления со всеми доступными настройками.

- [Документацию по Конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={4} title="Внедрение плагина Intlayer в Next.js">

Оберните вашу текущую конфигурацию Next.js функцией `createNextIntlPlugin` из `@intlayer/next-intl/plugin`. Это применяет `withIntlayer` **и одновременно** настраивает подмену алиаса `next-intl` → `@intlayer/next-intl`:

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextIntlPlugin } from "@intlayer/next-intl/plugin";

const withIntlayer = createNextIntlPlugin();

const nextConfig: NextConfig = {/* Ваша текущая конфигурация Next.js */};

export default withIntlayer(nextConfig);
```

> `createNextIntlPlugin()` оборачивает `withIntlayer`: определяет **Webpack** или **Turbopack**, следит за контентом, компилирует словари и **добавляет алиасы**, которые при сборке направляют ваши `import … from 'next-intl'`, включая `/server`, `/routing`, `/navigation` и `/middleware`, в `@intlayer/next-intl`. Менять исходный код не нужно.
>
> С обычным `withIntlayer` из `next-intlayer/server` словари компилируются, но алиасы `next-intl` **не** добавляются: переименуйте импорты самостоятельно (шаг 5).

> **`getRequestConfig` и `loadMessages` больше не нужны.** Intlayer компилирует все словари **во время сборки**, поэтому можно удалить `src/i18n.ts`, который загружал JSON-бандлы при каждом запросе (оставьте только части маршрутизации, если всё ещё используете `createNavigation`).

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение работает на Intlayer, при этом все ваши импорты и API `next-intl` остаются нетронутыми.

> **Типизированные ключи переводов.** После компиляции словарей импортируйте `useTranslations` из `@intlayer/next-intl` и `getTranslations` из `@intlayer/next-intl/server` (см. шаг 5), чтобы типизировать их по вашему контенту: IDE автодополняет ключи, а неверные пути дают ошибки TypeScript при сборке. Неизменённые импорты из `next-intl` сохраняют типы исходной библиотеки. Другая настройка не нужна.
>
> ```tsx
> // Клиентский компонент (Client component), 'about' это ключ словаря
> const t = useTranslations("about");
> t("counter.label"); // ✓ автодополнение
> t("does.not.exist"); // ✗ Ошибка TypeScript
>
> // Серверный компонент (Server component)
> const t = await getTranslations("about");
> t("counter.label"); // ✓ типизация
> ```

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

`createNextIntlPlugin()` уже создаёт алиас `next-intl` → `@intlayer/next-intl` в бандлере. Чтобы сделать зависимость явной в исходниках (и использовать обычный плагин `withIntlayer`), переименуйте импорты:

| Было                                                  | Стало                                                           |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `import { useTranslations } from 'next-intl'`         | `import { useTranslations } from '@intlayer/next-intl'`         |
| `import { useLocale } from 'next-intl'`               | `import { useLocale } from '@intlayer/next-intl'`               |
| `import { NextIntlClientProvider } from 'next-intl'`  | `import { NextIntlClientProvider } from '@intlayer/next-intl'`  |
| `import { getTranslations } from 'next-intl/server'`  | `import { getTranslations } from '@intlayer/next-intl/server'`  |
| `import { getLocale } from 'next-intl/server'`        | `import { getLocale } from '@intlayer/next-intl/server'`        |
| `import { setRequestLocale } from 'next-intl/server'` | `import { setRequestLocale } from '@intlayer/next-intl/server'` |
| `import { getMessages } from 'next-intl/server'`      | `import { getMessages } from '@intlayer/next-intl/server'`      |

> У импортов маршрутизации тоже есть версии в адаптере, переименуйте их так же. `createMiddleware` читает локали из `intlayer.config.ts` и игнорирует свой аргумент:
>
> ```ts
> // Версии импортов маршрутизации next-intl из адаптера
> import { createNavigation } from "@intlayer/next-intl/navigation";
> import createMiddleware from "@intlayer/next-intl/middleware";
> import { defineRouting } from "@intlayer/next-intl/routing";
> ```
>
> `defineRouting` из `@intlayer/next-intl/routing` автоматически подставляет настройки локалей из вашего `intlayer.config.ts`.

</Step>
<Step number={6} title="Включение ИИ-автоматизации перевода" isOptional={true}>

Когда Intlayer настроен, вы можете использовать CLI для автоматического заполнения недостающих переводов с помощью выбранной вами LLM:

```bash packageManager="npm"
# Проверить отсутствующие переводы (добавьте в CI)
npx intlayer test

# Заполнить недостающие переводы с помощью ИИ
npx intlayer fill
```

```bash packageManager="pnpm"
pnpm intlayer test
pnpm intlayer fill
```

```bash packageManager="yarn"
yarn intlayer test
yarn intlayer fill
```

```bash packageManager="bun"
bun x intlayer test
bun x intlayer fill
```

Добавьте ваш `OPENAI_API_KEY` (или ключ от другой LLM) в локальный `.env` файл и добавьте секцию `ai` в `intlayer.config.ts`:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  ai: {
    apiKey: process.env.OPENAI_API_KEY,
    provider: "openai",
    model: "gpt-5.6-terra",
  },
  content: [
    {
      format: "next-intl",
      content: ({ locale }) => `./messages/${locale}.json`,
    },
  ],
};

export default config;
```

> Ознакомьтесь с [Документацией по Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md), чтобы изучить все доступные возможности.

- [Документацией по Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)

</Step>

</Steps>

## Что можно удалить после миграции

После настройки `@intlayer/next-intl` следующий стандартный бойлерплейт `next-intl` можно удалить:

| Файл / Паттерн                             | Почему это больше не нужно                                                                                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Экспорт `getRequestConfig` в `src/i18n.ts` | Intlayer компилирует контент на этапе сборки. Загрузки "запрос-за-запросом" больше нет. Оставьте этот файл, если используете его для `createNavigation`. |
| Вызовы `getMessages()` в ваших Layout      | Провайдер `NextIntlClientProvider` от `@intlayer/next-intl` самостоятельно считывает скомпилированные словари, делая пропс `messages` необязательным.    |
| Загрузка JSON (`messages/*.json`)          | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить.                  |

Кроме того, Intlayer **находит все файлы `.content.ts` и `.content.json`** в вашей codebase (везде в проекте, кроме `node_modules` и результатов сборки). Положите `about.content.ts` рядом с `about/page.tsx`, и он будет учтён при сборке: без настройки, импортов, регистрации и центрального индекса.

## Настройка TypeScript

Intlayer использует расширение модулей (module augmentation), чтобы предоставить полноценный IntelliSense в TypeScript для ключей перевода. Убедитесь, что ваш `tsconfig.json` включает автоматически сгенерированные типы:

```json5 fileName="tsconfig.json"
{
  // ... Ваша текущая конфигурация TypeScript
  "include": [
    // ... Ваша текущая конфигурация TypeScript
    ".intlayer/**/*.ts", // Включает автосгенерированные типы
  ],
}
```

## Настройка Git

Добавьте сгенерированную директорию Intlayer в ваш `.gitignore`:

```plaintext fileName=".gitignore"
# Игнорировать файлы, сгенерированные Intlayer
.intlayer
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Изменятся ли URL при миграции с next-intl на Intlayer?">

Могут. Middleware и API навигации адаптера следуют `routing.mode` в `intlayer.config.ts`. Его значение по умолчанию, `'prefix-no-default'`, соответствует `localePrefix: 'as-needed'`. У next-intl по умолчанию `'always'`, поэтому задайте `mode: 'prefix-all'`, чтобы сохранить `/en/about`. Для `'never'` используйте `'no-prefix'`.

</Question>

<Question title="Почему редиректы локалей next-intl перестали работать после intlayer init?">

В новом конфиге приложения, где уже есть i18n-библиотека, `intlayer init` записывает `routing.enableProxy: false`. `createMiddleware` из адаптера использует proxy Intlayer, который в этом случае пропускает все запросы. Удалите строку или задайте `true`:

```typescript fileName="intlayer.config.ts"
routing: {
  mode: "prefix-all",
  enableProxy: true,
},
```

</Question>

<Question title="Как перенести локализованные pathnames из next-intl?">

Перенесите их в `routing.rewrite`. Адаптер принимает `pathnames` ради совместимости API, но не применяет его. Объявите каждый переведённый путь через `nextjsRewrite` из `intlayer/routing`, используя в шаблонах сегмент `[locale]`. См. [пользовательские переписывания URL](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/custom_url_rewrites.md).

</Question>

<Question title="Сохранится ли выбранный посетителями язык после миграции с next-intl?">

По умолчанию нет. next-intl хранит выбор в cookie `NEXT_LOCALE`, а Intlayer читает `INTLAYER_LOCALE`. Middleware адаптера по-прежнему пишет `NEXT_LOCALE`, но чтобы читать существующие cookie, укажите его в настройке storage: `routing: { storage: [{ type: 'cookie', name: 'NEXT_LOCALE' }, 'header'] }`.

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Intlayer с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
