---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с next-i18next на Intlayer"
description: "Пошагово перенесите приложение Next.js с next-i18next на Intlayer, начав с адаптера @intlayer/next-i18next, чтобы ничего не сломать."
keywords:
  - next-i18next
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
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с next-i18next на Intlayer

## Почему стоит перейти с next-i18next на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не целые JSON-файлы. В статической сборке Next.js библиотека `next-intlayer` весит **5,2 КиБ** в gzip против 21,3 КиБ у `next-i18next` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/nextjs.md)).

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

## Стратегии миграции

Поскольку `next-i18next` использует "под капотом" `react-i18next` и `i18next`, существует две дополняющие друг друга стратегии миграции на Intlayer:

1. **Адаптер совместимости (рекомендуется для существующих приложений)**: Установите `@intlayer/next-i18next`, `@intlayer/react-i18next` и `@intlayer/i18next`. Эти пакеты предоставляют **абсолютно те же API**, что и оригиналы, но перенаправляют всю логику переводов в Intlayer. Ваши текущие вызовы `useTranslation`, `appWithTranslation`, `serverSideTranslations` и маршрутизация страниц Next.js останутся нетронутыми, изменится только настройка и инициализация.

2. **Полная миграция**: Постепенно заменяйте API `next-i18next` на нативные хуки Intlayer (`useIntlayer`) и переводите ваш контент в файлы `.content.ts`, размещая их рядом с компонентами.

В этом руководстве сначала рассматривается **Стратегия 1** (адаптер совместимости без существенных изменений), а затем, опциональная полная миграция.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это необходимый минимум для запуска вашего приложения Next.js (Pages Router) с Intlayer, не меняя код ни одной страницы или компонента.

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

Она находит `next-i18next` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптеры `@intlayer/next-i18next`, `@intlayer/react-i18next` и `@intlayer/i18next`
- переносит `next-i18next` в `devDependencies`, так как адаптер занимает её место в бандле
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

Установите основные пакеты Intlayer и адаптеры совместимости:

```bash packageManager="npm"
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Оставьте `next-i18next`, `react-i18next` и `i18next` установленными: адаптеры указывают их как peer dependencies и используют их типы (достаточно `devDependencies`).

</Step>
<Step number={3} title="Настройка Intlayer">

Команда `intlayer init` создаёт начальный файл `intlayer.config.ts`. Обновите его, указав ваши текущие локали, и направьте правило контента на файлы сообщений `next-i18next` (обычно в `public/locales`):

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** сопоставляет локаль и namespace (`key`) с путём к их JSON-файлу от корня проекта. Intlayer отслеживает эти файлы в режиме разработки. Опция `format: 'i18next'` гарантирует корректный разбор плейсхолдеров для `next-i18next`.

</Step>
<Step number={4} title="Обновление конфигурации Next.js">

Оберните ваш текущий `next.config.ts` (или `.js`) функцией `createNextI18nPlugin` из `@intlayer/next-i18next/plugin`. Эта функция-обертка применяет `withIntlayer` **и одновременно** настраивает алиасы для `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`. Таким образом, во время сборки ваши импорты вроде `import { useTranslation } from 'next-i18next'` будут прозрачно перенаправлены. Вносить изменения в исходный код не требуется.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: оставьте встроенный блок i18n, он маршрутизирует локали
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Сохраняйте `next-i18next.config.js`, пока `next.config.ts` импортирует из него блок `i18n`**: Pages Router маршрутизирует по нему локали, а плагин читает из файла `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` и `interpolation.escapeValue`. Загрузка словарей не требует настройки: Intlayer компилирует все словари на этапе **сборки**.
>
> Предпочитаете использовать чистый плагин `withIntlayer` из `next-intlayer/server`? При его использовании словари будут скомпилированы, но алиасы для `next-i18next` / `react-i18next` / `i18next` **не будут добавлены**, в этом случае вам придется вручную переименовать импорты в `@intlayer/*` (см. Шаг 5).

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение Next.js работает на Intlayer, при этом все ваши вызовы `useTranslation`, `serverSideTranslations` и `appWithTranslation` остаются без изменений.

> **Типизированные ключи переводов.** После компиляции словарей импортируйте `useTranslation` из `@intlayer/next-i18next` и ваш экземпляр i18next (для `getFixedT`) из `@intlayer/i18next` (см. шаг 5), чтобы типизировать их по вашему контенту: IDE автодополняет ключи, а неверные пути дают ошибки TypeScript при сборке. Неизменённые импорты из `next-i18next` / `react-i18next` / `i18next` сохраняют типы исходной библиотеки. Другая настройка не нужна.
>
> ```tsx
> // Pages Router, 'about', зарегистрированный namespace (пространство имен) словаря
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ автодополнение
> t("does.not.exist"); // ✗ Ошибка TypeScript
>
> // getStaticProps / getServerSideProps (экземпляр i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ строгая типизация
> ```

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

Плагин Intlayer уже справляется с подменой алиасов на уровне сборщика. Если вы хотите сделать зависимости явными в ваших исходных файлах, вы можете переименовать импорты вручную:

| Было                                                                           | Стало                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Это **прямые замены**, вам не нужно менять сигнатуры функций, передаваемые аргументы или возвращаемые типы.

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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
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

После настройки адаптера совместимости следующий стандартный бойлерплейт `next-i18next` можно удалить:

| Файл / Паттерн                                | Почему это больше не нужно                                                                                                                 |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `next-i18next.config.js`                      | Загрузка словарей переносится в `intlayer.config.ts`. Сохраните файл ради блока маршрутизации `i18n` или runtime-опций вроде `fallbackNS`. |
| `next-i18next` в `package.json`               | Перенесите в `devDependencies`: `@intlayer/next-i18next` занимает его место в бандле, но по-прежнему указывает его как peer dependency.    |
| JSON бандлы локалей (`public/locales/*.json`) | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить.    |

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

<Question title="Можно ли мигрировать с next-i18next, не переходя на App Router?">

Да. Оставьте Pages Router, `getStaticProps` и `appWithTranslation` и оберните `next.config.ts` в `createNextI18nPlugin()`. URL локалей не изменятся, потому что встроенный блок `i18n` в Next.js по-прежнему их маршрутизирует. Миграция на App Router - отдельный проект, который можно запланировать позже.

</Question>

<Question title="Нужен ли serverSideTranslations после миграции с next-i18next?">

Вызовы можно оставить. Версия из адаптера больше не загружает JSON-файлы: она возвращает props той формы, которую ожидает `appWithTranslation`, и применяет переопределение конфигурации, если вы его передали. В режиме разработки она пишет в лог, что с Intlayer этот вызов не нужен. Новым страницам он не требуется, чтобы получить свои словари.

</Question>

<Question title="Работает ли next-i18next.config.js после миграции на Intlayer?">

Частично. Плагин читает из него `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` и `interpolation.escapeValue`, а Pages Router по-прежнему использует его блок `i18n`. Загрузка сообщений переезжает в `intlayer.config.ts`, поэтому объявите там те же локали и направьте content rule на `public/locales`.

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Intlayer с Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nextjs_page_router.md)
