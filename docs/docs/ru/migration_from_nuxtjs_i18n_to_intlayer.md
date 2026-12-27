---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с @nuxtjs/i18n на Intlayer"
description: "Пошагово перенесите приложение Nuxt с @nuxtjs/i18n на Intlayer, начав с адаптера @intlayer/nuxtjs-i18n, чтобы ничего не сломать."
keywords:
  - "@nuxtjs/i18n"
  - vue-i18n
  - intlayer
  - миграция
  - интернационализация
  - i18n
  - Nuxt
  - Vue
  - JavaScript
slugs:
  - doc
  - migration
  - nuxtjs-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с @nuxtjs/i18n на Intlayer

## Почему стоит перейти с @nuxtjs/i18n на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не JSON-файлы целиком. Intlayer помогает **сократить размер бандла и страниц до 50%**.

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

Поскольку `@nuxtjs/i18n` работает поверх `vue-i18n`, существуют две взаимодополняющие стратегии миграции на Intlayer:

1. **Адаптер совместимости (рекомендуется для существующих приложений)**: установите `@intlayer/nuxtjs-i18n`, который включает `@intlayer/vue-i18n` и `nuxt-intlayer`. Он предоставляет **тот же API**, что и `@nuxtjs/i18n`, но переводит с помощью Intlayer. Ваши `$t`, `useI18n()` и маршрутизация Nuxt остаются без изменений; меняется только модуль.

2. **Полная миграция**: Постепенно заменяйте API `@nuxtjs/i18n` на нативные хуки Intlayer (`useIntlayer`) и переводите ваш контент в файлы `.content.ts`, размещая их рядом с компонентами.

В этом руководстве сначала рассматривается **Стратегия 1** (адаптер совместимости без существенных изменений), а затем, опциональная полная миграция.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это необходимый минимум для запуска вашего приложения Nuxt с Intlayer без изменений в коде компонентов.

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

Она находит `@nuxtjs/i18n` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/nuxtjs-i18n`
- переносит `@nuxtjs/i18n` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет модуль `@intlayer/nuxtjs-i18n` в `nuxt.config.ts`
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
npm install intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/nuxtjs-i18n
```

> `@intlayer/nuxtjs-i18n` включает `nuxt-intlayer` и `@intlayer/vue-i18n`. `@nuxtjs/i18n` можно оставить установленным (`devDependencies`), убрав его из конфигурации Nuxt.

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
      // соответствует синтаксису плейсхолдеров vue-i18n: {name}
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** сопоставляет локаль с путём к её JSON-файлу от корня проекта. Intlayer отслеживает эти файлы в режиме разработки. Опция `format: 'vue-i18n'` гарантирует корректный разбор плейсхолдеров для `vue-i18n`.

</Step>
<Step number={4} title="Обновление конфигурации Nuxt">

Замените модуль `@nuxtjs/i18n` на `@intlayer/nuxtjs-i18n` в `nuxt.config.ts`. Он устанавливает `nuxt-intlayer`, предоставляет `$t` и `<NuxtLinkLocale>`, автоматически импортирует `useI18n()`, `useLocalePath()` и остальные composables и создаёт алиас `#i18n`.

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  // Заменяет "@nuxtjs/i18n"
  modules: ["@intlayer/nuxtjs-i18n"],
});
```

> **Больше не нужно поддерживать конфигурацию i18n.** Словари компилируются во время **сборки**. Локали, локаль по умолчанию и маршрутизация берутся из `intlayer.config.ts` (`routing.mode` заменяет `strategy`); оставшийся ключ `i18n` игнорируется.

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение Nuxt работает на Intlayer, при этом все ваши вызовы `$t` и `useI18n()` остаются без изменений.

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

Модуль создаёт алиас `#i18n` и автоматически импортирует `useI18n()`, но **не** создаёт алиас для `vue-i18n`. Если в вашем коде есть импорты из `vue-i18n`, переименуйте их:

| Было                                 | Стало                                          |
| ------------------------------------ | ---------------------------------------------- |
| `import { useI18n } from 'vue-i18n'` | `import { useI18n } from '@intlayer/vue-i18n'` |

Это **прямая замена**, вам не нужно менять сигнатуры вызовов, аргументы или возвращаемые типы.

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
      format: "vue-i18n",
      content: ({ locale }) => `./locales/${locale}.json`,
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

После настройки адаптера совместимости следующий стандартный бойлерплейт `@nuxtjs/i18n` можно удалить:

| Файл / Паттерн                         | Почему это больше не нужно                                                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Конфигурация `i18n` в `nuxt.config.ts` | Модуль её игнорирует: локали, локаль по умолчанию и маршрутизация берутся из `intlayer.config.ts`.                                      |
| `@nuxtjs/i18n` в `package.json`        | Заменён на `@intlayer/nuxtjs-i18n`. Это лишь необязательная peer dependency ради типов.                                                 |
| JSON бандлы локалей (`locales/*.json`) | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить. |

Кроме того, Intlayer **находит все файлы `.content.ts` и `.content.json`** в вашей codebase (по умолчанию в любом месте проекта, кроме `node_modules` и результатов сборки). Положите `my-component.content.ts` рядом с `MyComponent.vue`, и он будет учтён при сборке: без настройки, импортов, регистрации и центрального индекса.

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

Модуль Nuxt уже добавляет их в сгенерированный Nuxt tsconfig.

## Настройка Git

Добавьте сгенерированную директорию Intlayer в ваш `.gitignore`:

```plaintext fileName=".gitignore"
# Игнорировать файлы, сгенерированные Intlayer
.intlayer
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Как перевести опцию strategy из @nuxtjs/i18n в Intlayer?">

Задайте `routing.mode` в `intlayer.config.ts`: `prefix_except_default` превращается в `'prefix-no-default'` (по умолчанию), `prefix` - в `'prefix-all'`, а `no_prefix` - в `'no-prefix'`. Аналога `prefix_and_default` нет, поэтому если вы на него полагаетесь, запланируйте редиректы.

</Question>

<Question title="Сохранят ли посетители выбранный язык после отказа от @nuxtjs/i18n?">

По умолчанию нет. `@nuxtjs/i18n` обычно хранит его в cookie `i18n_redirected`, а Intlayer читает `INTLAYER_LOCALE`. Чтобы учитывать существующие cookie, укажите своё имя в конфиге: `routing: { storage: [{ type: 'cookie', name: 'i18n_redirected' }, 'header'] }`. Если вы меняли `cookieKey`, используйте своё имя.

</Question>

<Question title="Нужно ли менять импорты #i18n и vue-i18n в Nuxt?">

Импорты `#i18n` продолжают работать: модуль создаёт для них алиас и автоматически импортирует `useI18n()`, `useLocalePath()` и `useSwitchLocalePath()`. Для `vue-i18n` алиаса нет, поэтому переименуйте прямые импорты из `vue-i18n` в `@intlayer/vue-i18n`.

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Intlayer с Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)
- [Intlayer с Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md)
