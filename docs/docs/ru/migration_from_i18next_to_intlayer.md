---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с i18next на Intlayer"
description: "Пошагово перенесите приложение на JavaScript или TypeScript с i18next на Intlayer, начав с адаптера @intlayer/i18next, чтобы ничего не сломать."
keywords:
  - i18next
  - intlayer
  - миграция
  - интернационализация
  - i18n
  - JavaScript
  - Node.js
slugs:
  - doc
  - migration
  - i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с i18next на Intlayer

## Почему стоит перейти с i18next на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не целые JSON-файлы. Intlayer помогает **сократить размер бандла и страниц до 50%**.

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

## Стратегии миграции

Существует две дополняющие друг друга стратегии миграции с `i18next` на Intlayer:

1. **Адаптер совместимости (рекомендуется для существующих приложений)**: Установите `@intlayer/i18next`. Этот пакет предоставляет **точно такой же API**, как и `i18next`, но делегирует всю работу по переводу "под капотом" в Intlayer. Ваши текущие вызовы `i18next.t()`, `i18next.changeLanguage()` и `createInstance()` останутся нетронутыми, изменится только путь импорта и инициализация.

2. **Полная миграция**: Постепенно заменяйте API `i18next` на нативные инструменты Intlayer и локализуйте ваш контент в файлах `.content.ts` рядом с вашими компонентами.

В этом руководстве сначала рассматривается **Стратегия 1** (адаптер совместимости), а затем опциональная полная миграция.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это минимум, необходимый для запуска вашего существующего приложения `i18next` с использованием Intlayer без внесения изменений в бизнес-логику кода.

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

Она находит `i18next` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/i18next`
- переносит `i18next` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет `i18nextVitePlugin` в `vite.config.ts`
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы, чтобы завершить быструю миграцию.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите основные пакеты Intlayer и адаптер совместимости:

```bash packageManager="npm"
npm install intlayer @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer @intlayer/i18next
```

> Оставьте `i18next` установленным: адаптер указывает его как peer dependency и использует его типы (достаточно `devDependencies`).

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
      // соответствует синтаксису плейсхолдеров i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** сопоставляет локаль с путём к её JSON-файлу от корня проекта. Intlayer отслеживает эти файлы в режиме разработки. Опция `format: 'i18next'` гарантирует корректный разбор плейсхолдеров вроде `{{name}}`.

</Step>
<Step number={4} title="Обновление алиасов сборщика (опционально)">

Если вы используете сборщик (Vite, Webpack, esbuild), вы можете внедрить алиас модуля, чтобы `import ... from 'i18next'` автоматически разрешался в `@intlayer/i18next`. Это избавит от необходимости изменять пути импорта вручную по всей кодовой базе.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import i18nextVitePlugin from "@intlayer/i18next/plugin";

export default defineConfig({
  plugins: [i18nextVitePlugin()],
});
```

> `i18nextVitePlugin()` оборачивает плагин `intlayer()` из `vite-intlayer` и автоматически добавляет алиас `i18next` → `@intlayer/i18next`. Использование обычного плагина `intlayer()` из `vite-intlayer` скомпилирует словари, но **не** добавит алиас, в таком случае вам придется вручную переименовывать импорты в `@intlayer/i18next` (см. следующий шаг).

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение работает на Intlayer, а все ваши импорты и API `i18next` остались нетронутыми.

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

Если вы предпочитаете сделать зависимость явной в исходных файлах или не используете плагин сборщика для подмены (aliasing) импортов, вы можете переименовать пути импорта вручную:

| Было                                       | Стало                                                |
| ------------------------------------------ | ---------------------------------------------------- |
| `import i18next from 'i18next'`            | `import i18next from '@intlayer/i18next'`            |
| `import { createInstance } from 'i18next'` | `import { createInstance } from '@intlayer/i18next'` |
| `import { t } from 'i18next'`              | `import { t } from '@intlayer/i18next'`              |

Это **прямая замена**, никаких изменений в сигнатурах вызовов, аргументах или возвращаемых типах не требуется.

</Step>
<Step number={6} title="Включение ИИ-автоматизации перевода" isOptional={true}>

Когда Intlayer настроен, вы можете использовать CLI для автоматического заполнения недостающих переводов:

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

Добавьте конфигурацию ИИ в ваш `intlayer.config.ts`:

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
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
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

После настройки адаптера совместимости следующий стандартный бойлерплейт `i18next` можно удалить:

| Файл / Паттерн                         | Почему это больше не нужно                                                                                                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Вызовы `i18next.init()`                | Intlayer инициализирует всё автоматически; шага загрузки во время выполнения (runtime) больше нет. Оставьте вызов, задающий опции вроде `defaultNS` или `interpolation`: адаптер их применяет. |
| `i18next.use(...)`                     | Intlayer не использует плагины i18next, бэкенды или детекторы языков.                                                                                                                          |
| JSON бандлы локалей (`locales/*.json`) | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить.                                                        |

Кроме того, Intlayer **находит все файлы `.content.ts` и `.content.json`** в вашей codebase (везде в проекте, кроме `node_modules` и результатов сборки). Положите `my-component.content.ts` рядом с `my-component.ts`, и он будет учтён при сборке: без настройки, импортов, регистрации и центрального индекса.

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

<Question title="Чем заменить i18next-browser-languagedetector и i18next-http-backend после миграции?">

Загружать по HTTP ничего не нужно: Intlayer компилирует словари во время сборки. С определением языка иначе. Экземпляр `@intlayer/i18next` стартует с `lng` или с вашего `defaultLocale` и не запускает детектор. Определите локаль посетителя сами и передайте её в `i18next.changeLanguage()`.

</Question>

<Question title="Почему resources, переданные в i18next.init(), игнорируются после миграции?">

Адаптер читает сообщения из скомпилированных словарей Intlayer, поэтому `resources`, переданные в `init()` или `createInstance()`, игнорируются, и выводится предупреждение. Направьте content rule на JSON-файлы, из которых брались `resources`, и удалите эту опцию. Остальную часть вызова `init()`, например `defaultNS` или `interpolation`, оставьте.

</Question>

<Question title="Как namespaces i18next соотносятся со словарями Intlayer?">

Один namespace становится одним словарём, так что `t('common:title')` читает поле `title` словаря `common`. При одном файле на namespace используйте путь вроде `./src/locales/{{locale}}/{{key}}.json`. Если все namespaces лежат ключами первого уровня в одном файле на локаль, оставьте `splitKeys: true`. См. [content rules](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md).

</Question>

<Question title="Можно ли мигрировать Node.js backend с i18next без бандлера?">

Да. Бандлера, который подменил бы импорты, нет, поэтому переименуйте `from 'i18next'` в `from '@intlayer/i18next'` в серверных файлах и выполните `npx intlayer build` перед запуском сервера, чтобы словари существовали. В обработчиках запросов `i18next.getFixedT(locale)` ограничивает язык одним запросом.

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
