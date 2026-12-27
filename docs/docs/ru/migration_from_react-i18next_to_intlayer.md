---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с react-i18next на Intlayer"
description: "Пошагово перенесите приложение React или Next.js с react-i18next на Intlayer, начав с адаптеров совместимости, чтобы ничего не сломать."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - миграция
  - интернационализация
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с react-i18next / i18next на Intlayer

## Почему стоит перейти с react-i18next / i18next на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не целые JSON-файлы. В статической сборке TanStack Start (React) библиотека `react-intlayer` весит **4,8 КиБ** в gzip против 20,0 КиБ у `react-i18next` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)).

![Размер библиотеки в TanStack Start (React), gzip: 4,8 КиБ у react-intlayer, 3,7 у lingui, 13,0 у use-intl и 20,0 у react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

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

Существует две дополняющие друг друга стратегии миграции с `react-i18next` / `i18next` на Intlayer:

1. **Адаптер совместимости (рекомендуется для существующих приложений)**: Установите `@intlayer/react-i18next` (для компонентов React) и/или `@intlayer/i18next` (для корневого инстанса `i18n`). Эти пакеты предоставляют **абсолютно тот же API**, что и `react-i18next` / `i18next`, но перенаправляют всю логику переводов в Intlayer. Ваши текущие вызовы `useTranslation`, `Trans`, `withTranslation`, `i18next.t()` остаются нетронутыми, изменяется только путь импорта.

2. **Полная миграция**: Постепенно заменяйте API `react-i18next` на нативные хуки Intlayer (`useIntlayer`, `IntlayerProvider`) и переводите ваш контент в файлы `.content.ts`, размещая их рядом с компонентами.

В этом руководстве сначала рассматривается **Стратегия 1** (адаптер совместимости), а затем, опциональная полная миграция.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это необходимый минимум для запуска вашего приложения `react-i18next` с Intlayer без изменений в коде компонентов.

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

Она находит `react-i18next` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптеры `@intlayer/react-i18next` и `@intlayer/i18next`
- переносит `react-i18next` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет плагин адаптера в `vite.config.ts` или `next.config.ts`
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
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Оставьте `react-i18next` и `i18next` установленными: адаптеры указывают их как peer dependencies и используют их типы (достаточно `devDependencies`).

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
      // соответствует синтаксису плейсхолдеров react-i18next: {{name}}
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
<Step number={4} title="Добавление плагинов Intlayer в сборщик">

Оберните вашу текущую конфигурацию сборщика плагином совместимости. Это подключает базовый плагин Intlayer, включает отслеживание контента и, что самое важное, **внедряет алиасы модулей**, так что во время сборки все импорты `import … from 'react-i18next'` (и `'i18next'`) прозрачно перенаправляются на `@intlayer/react-i18next` / `@intlayer/i18next`. Никаких изменений в исходном коде не требуется.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` оборачивает плагин `intlayer()` из `vite-intlayer` и автоматически добавляет алиасы для `react-i18next` / `i18next`. Использование обычного плагина `intlayer()` из `vite-intlayer` скомпилирует словари, но **не** добавит алиасы, в таком случае вам придется вручную переименовать импорты в `@intlayer/*` (см. шаг 5).

**Для Next.js:**

Если вы используете `next-i18next` (Pages Router интеграция), установите `@intlayer/next-i18next` и `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Затем добавьте плагин совместимости в ваш `next.config.ts` (он внедрит алиасы для `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* ваши опции конфигурации */};

export default withIntlayer(nextConfig);
```

> **Вызов `i18next.init()` или ручная загрузка провайдеров больше не требуются.** Intlayer компилирует все словари на этапе **сборки** (build-time), удаляя шаг загрузки "на лету" (runtime). Подмененный Provider заботится об инициализации.

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение работает на Intlayer, при этом все ваши импорты и API `react-i18next` остаются нетронутыми.

> **Типизированные ключи переводов.** После компиляции словарей импортируйте `useTranslation` из `@intlayer/react-i18next` и ваш экземпляр i18next (для `getFixedT`) из `@intlayer/i18next` (см. шаг 5), чтобы типизировать их по вашему контенту: IDE автодополняет ключи, а неверные пути дают ошибки TypeScript при сборке. Неизменённые импорты из `react-i18next` / `i18next` сохраняют типы исходной библиотеки. Другая настройка не нужна.
>
> ```tsx
> // 'about', зарегистрированный ключ словаря → t() принимает только валидные пути
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ автодополнение
> t("does.not.exist"); // ✗ Ошибка TypeScript
>
> // На стороне сервера (инстанс i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ типизация
> ```

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

Плагин Intlayer уже справляется с подменой алиасов на уровне сборщика. Если вы хотите сделать зависимости явными в ваших исходных файлах, вы можете переименовать импорты вручную:

| Было                                               | Стало                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Для Next.js (`next-i18next`):

| Было                                                                           | Стало                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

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

После настройки адаптера совместимости следующий стандартный бойлерплейт `react-i18next` / `i18next` можно удалить:

| Файл / Паттерн                         | Почему это больше не нужно                                                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Вызовы `i18next.init()`                | Провайдер Intlayer всё инициализирует автоматически; шага загрузки "на лету" больше нет.                                                |
| `I18nextProvider` / `initReactI18next` | Плагин Intlayer самостоятельно обрабатывает инъекцию и загрузку.                                                                        |
| JSON бандлы локалей (`locales/*.json`) | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить. |

Кроме того, Intlayer **находит все файлы `.content.ts` и `.content.json`** в вашей codebase (везде в проекте, кроме `node_modules` и результатов сборки). Положите `my-component.content.ts` рядом с `MyComponent.tsx`, и он будет учтён при сборке: без настройки, импортов, регистрации и центрального индекса.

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

<Question title="Как сделать lazy loading переводов после миграции с react-i18next?">

`i18next-http-backend` больше не нужен, а `loadNamespaces()` в адаптере ничего не делает. Intlayer разделяет контент по словарям во время сборки. Чтобы загружать каждую локаль по требованию, задайте `dictionary.importMode` значение `'dynamic'` в `intlayer.config.ts`. Динамический режим опирается на Suspense, поэтому держите границу `<Suspense>` вокруг переведённых компонентов.

</Question>

<Question title="Можно ли использовать useIntlayer и useTranslation из react-i18next в одном приложении?">

Да. После подключения адаптера оба хука читают словари Intlayer, поэтому мигрировать можно по одному компоненту. Существующие компоненты продолжают использовать `useTranslation`, а новые объявляют файл `.content.ts` и вызывают `useIntlayer` из `react-intlayer`. Перенося namespace, удаляйте его записи из JSON, чтобы каждый ключ объявлялся в одном источнике.

</Question>

<Question title="Перезапишет ли ИИ-перевод существующие JSON-файлы react-i18next?">

`intlayer fill` по умолчанию работает в режиме `complete`: добавляет недостающее и оставляет существующие переводы как есть. Он пишет в ваши JSON-файлы и сохраняет порядок ключей, вложенность и отступы. `--mode review` пересматривает и существующие ключи. См. [команду `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/fill.md).

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Intlayer с React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [Intlayer с Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_16.md)
