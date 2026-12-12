---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Как работает Intlayer: обзор архитектуры"
description: Узнайте, как Intlayer работает внутри. Поймите архитектуру и компоненты, которые делают Intlayer мощным.
keywords:
  - Intlayer
  - Как работает
  - Архитектура
  - Компоненты
  - Внутренние процессы
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "Использовать `await getIntlayer` вместо устаревшего `getIntlayerAsync`"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Добавлены адаптеры совместимости, пакеты сгруппированы по категориям, обновлён граф зависимостей, @intlayer/editor-react объединён с @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Инициализация истории"
author: aymericzip
---

# Как работает Intlayer

## Таблица содержания

<TOC/>

## Обзор

Основная идея Intlayer заключается в использовании управления контентом на уровне компонентов. Идея Intlayer состоит в том, чтобы позволить вам объявлять ваш контент в любом месте вашего кода, например, в той же директории, что и ваш компонент.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Для этого роль Intlayer заключается в том, чтобы находить все ваши `файлы с объявлением контента` во всех различных форматах, присутствующих в вашем проекте, а затем генерировать из них `словари`.

Таким образом, есть два основных этапа:

- Этап сборки
- Этап интерпретации

### Этап сборки словарей

Этап сборки может быть выполнен тремя способами:

- с использованием CLI с помощью `npx intlayer build`
- с использованием [расширения vscode](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- с использованием плагинов приложения, таких как пакет [`vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/vite-intlayer/exports.md), или их эквивалентов для [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/next-intlayer/exports.md). При использовании одного из этих плагинов Intlayer автоматически создаст ваши словари при запуске (dev) или сборке (prod) вашего приложения.

1. Объявление файлов контента
   - Файлы контента могут быть определены в различных форматах, таких как TypeScript, ECMAScript, CommonJS или JSON.
   - Файлы контента могут быть определены в любом месте проекта, что позволяет улучшить обслуживание и масштабируемость. Важно соблюдать соглашения о расширениях файлов для файлов контента. По умолчанию это расширение `*.content.{js|cjs|mjs|ts|tsx|json}`, но его можно изменить в [файле конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

2. Генерация `словарей`
   - Словари генерируются из файлов контента. По умолчанию словари Intlayer генерируются в директории `.intlayer/dictionaries` проекта.
   - Эти словари генерируются в различных форматах, чтобы удовлетворить все потребности и оптимизировать производительность приложения.

3. Генерация типов словаря

4. Генерация типов словарей
   На основе ваших `словарей` Intlayer будет генерировать типы, чтобы сделать их пригодными для использования в вашем приложении.

- Типы словарей генерируются из `файлов декларации контента` Intlayer. По умолчанию типы словарей Intlayer генерируются в директории `.intlayer/types` проекта.

- [Расширение модулей](https://www.typescriptlang.org/docs/handbook/declaration-merging.html) Intlayer - это функция TypeScript, которая позволяет вам определять дополнительные типы для Intlayer. Это упрощает процесс разработки, предлагая доступные или обязательные аргументы.
  Среди сгенерированных типов добавляются типы словарей Intlayer или даже типы конфигурации языка в файл `types/intlayer.d.ts` и используются другими пакетами. Для этого необходимо, чтобы файл `tsconfig.json` был настроен на включение директории `types` проекта.

### Этап интерпретации словарей

С помощью Intlayer вы получите доступ к вашему контенту в приложении, используя хук `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Этот хук будет управлять обнаружением локали за вас и возвращать контент для текущей локали. Используя этот хук, вы также сможете интерпретировать markdown, управлять множественным числом и многое другое.

> Чтобы увидеть все возможности Intlayer, вы можете прочитать [документацию по словарям](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md).

- [документацию по словарям](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

## Удалённый контент

Intlayer позволяет объявлять контент локально, а затем экспортировать его в CMS, чтобы ваша нетехническая команда могла редактировать его.

Таким образом, вы сможете отправлять и получать контент из CMS в ваше приложение, аналогично тому, как вы работаете с Git для вашего кода.

Для внешних словарей, использующих CMS, Intlayer выполняет базовую операцию fetch для получения удалённых словарей и объединяет их с вашими локальными. Если это настроено в вашем проекте, Intlayer будет автоматически управлять загрузкой контента из CMS при запуске приложения (dev) / сборке (prod).

## Визуальный редактор

Intlayer также предоставляет визуальный редактор, позволяющий редактировать ваш контент визуально. Этот [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md) доступен в отдельном пакете `intlayer-editor`.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)

![визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- Сервер это простое приложение Express, которое прослушивает запросы от клиента и получает содержимое вашего приложения, такое как `dictionaries` и конфигурация, чтобы сделать его доступным на стороне клиента.
- С другой стороны, клиент это приложение React, которое используется для взаимодействия с вашим содержимым через визуальный интерфейс.

- Сервер - это простое приложение на Express, которое прослушивает запросы от клиента и получает контент вашего приложения, такой как `dictionaries` и конфигурация, чтобы сделать его доступным на стороне клиента.
- С другой стороны, клиент - это приложение на React, которое используется для взаимодействия с вашим контентом через визуальный интерфейс.
  Когда вы вызываете ваш контент с помощью `useIntlayer` и редактор включен, строки автоматически оборачиваются в объект Proxy с именем `IntlayerNode`. Этот узел использует `window.postMessage` для связи с обернутым iframe, содержащим интерфейс визуального редактора.  
  Со стороны редактора, редактор прослушивает эти сообщения и имитирует реальное взаимодействие с вашим контентом, позволяя редактировать текст напрямую в контексте вашего приложения.

## Оптимизация сборки приложения

Чтобы оптимизировать размер bundle вашего приложения, Intlayer предоставляет два плагина для оптимизации сборки вашего приложения: плагины `@intlayer/babel` и `@intlayer/swc`.

Для оптимизации размера сборки вашего приложения Intlayer предоставляет два плагина для оптимизации сборки: плагины `@intlayer/babel` и `@intlayer/swc`.
Плагины Babel и SWC работают, анализируя абстрактное синтаксическое дерево (AST) вашего приложения, чтобы заменить вызовы функций Intlayer на оптимизированный код. Этот процесс делает финальный бандл легче в продакшене, гарантируя, что импортируются только действительно используемые словари, оптимизируя разбиение на чанки и уменьшая размер сборки.

В режиме разработки Intlayer использует централизованный статический импорт для словарей, чтобы упростить процесс разработки.

Активировав опцию `importMode = "dynamic"` в [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md), Intlayer будет использовать динамический импорт для загрузки словарей. Эта опция отключена по умолчанию, чтобы избежать асинхронной обработки при рендеринге приложения.

- [конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

> `@intlayer/babel` доступен по умолчанию в пакете `vite-intlayer`,

> `@intlayer/swc` не установлен по умолчанию в пакете `next-intlayer`, так как плагины SWC все еще являются экспериментальными в Next.js.

Чтобы узнать, как настроить сборку вашего приложения, вы можете прочитать [документацию по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [документацию по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

## Пакеты

Intlayer состоит из нескольких пакетов, каждый из которых выполняет определенную роль в процессе перевода. Вот графическое представление структуры этого пакета:

<Tabs group="framework">
  <Tab label="React" value="react">

![пакеты intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![пакеты intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![пакеты intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![пакеты intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![пакеты intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![пакеты intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![пакеты intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![пакеты intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Бэкенд" value="backend">

![пакеты intlayer: Бэкенд](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Инструменты разработки" value="dev-tools">

![пакеты intlayer: Инструменты разработки](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Пакет `intlayer` используется в приложениях для объявления контента в файлах контента.

### Фронтенд-фреймворки

<Tabs group="framework">
  <Tab label="React" value="react">

Пакет `react-intlayer` используется для интерпретации словарей Intlayer и их использования в React-приложениях.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Пакет `next-intlayer` используется как слой поверх `react-intlayer`, чтобы сделать словари Intlayer пригодными для использования в приложениях Next.js. Он интегрирует основные функции для работы Intlayer в среде Next.js, такие как промежуточное ПО для перевода, маршрутизация или конфигурация файла `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Пакет `vue-intlayer` используется для интерпретации словарей Intlayer и их использования в приложениях Vue.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Пакет `nuxt-intlayer` используется как модуль Nuxt для использования словарей Intlayer в приложениях Nuxt. Он интегрирует необходимые функции для работы Intlayer в среде Nuxt, такие как промежуточное ПО для перевода, маршрутизация и конфигурация файла `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Пакет `svelte-intlayer` используется для интерпретации словарей Intlayer и их использования в приложениях Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Пакет `solid-intlayer` используется для интерпретации словарей Intlayer и их использования в приложениях Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Пакет `preact-intlayer` используется для интерпретации словарей Intlayer и их использования в приложениях Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Пакет `angular-intlayer` используется для интерпретации словарей Intlayer и их использования в приложениях Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Пакет `astro-intlayer` предоставляет необходимые инструменты для интеграции Intlayer в приложения на Astro. Он настраивает маршрутизацию в зависимости от локали и управление словарями.

  </Tab>
  <Tab label="Remix" value="remix">

Пакет `remix-intlayer` предоставляет необходимые инструменты для интеграции Intlayer в приложения на Remix. Он настраивает маршрутизацию на основе локали, контекст на стороне сервера и управление словарями.

  </Tab>
  <Tab label="React Native" value="react-native">

Пакет `react-native-intlayer` предоставляет инструменты, которые интегрируют плагины для работы Intlayer с Metro bundler.

  </Tab>
  <Tab label="Lit" value="lit">

Пакет `lit-intlayer` предоставляет инструменты и компоненты для интерпретации и использования словарей Intlayer в приложениях Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Пакет `vanilla-intlayer` предоставляет инструменты для интеграции Intlayer в приложения на чистом JavaScript, HTML или PHP.

  </Tab>
</Tabs>

### Бэкенд-фреймворки

<Tabs group="backend">
  <Tab label="Express" value="express">

Пакет `express-intlayer` используется для работы с Intlayer на серверной стороне Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Пакет `fastify-intlayer` предоставляет плагин для приложений на Fastify для работы с интернационализацией. Он определяет локаль пользователя и декорирует объект запроса.

  </Tab>
  <Tab label="Hono" value="hono">

Пакет `hono-intlayer` предоставляет промежуточное ПО (middleware) для приложений Hono для обработки интернационализации. Он определяет локаль пользователя и заполняет объект контекста.

  </Tab>
  <Tab label="Elysia" value="elysia">

Пакет `elysia-intlayer` предоставляет плагин для приложений на Elysia для работы с интернационализацией. Он определяет локаль пользователя и внедряет объект `intlayer` в контекст маршрута.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Пакет `adonis-intlayer` предоставляет промежуточное ПО (middleware) для приложений AdonisJS для обработки интернационализации. Он обнаруживает локаль пользователя и предоставляет функции перевода.

  </Tab>
</Tabs>

### Адаптеры совместимости

Адаптеры совместимости сохраняют API существующей i18n-библиотеки и обслуживают его из словарей Intlayer, поэтому вы можете мигрировать, не переписывая свои компоненты.

- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Пакет `@intlayer/i18next` предоставляет API `i18next` (`init`, `t`, `changeLanguage`). См. [адаптер i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/i18next.md).
- Пакет `@intlayer/react-i18next` предоставляет API `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). См. [адаптер react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-i18next.md).
- Пакет `@intlayer/next-i18next` предоставляет API `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). См. [адаптер next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Пакет `@intlayer/next-intl` предоставляет API `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). См. [адаптер next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/next-intl.md).
- Пакет `@intlayer/use-intl` предоставляет API `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). На нём построен `@intlayer/next-intl`.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Пакет `@intlayer/react-intl` предоставляет API `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). См. [адаптер react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Пакет `@intlayer/vue-i18n` предоставляет API `vue-i18n` (`createI18n`, `useI18n`). См. [адаптер vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Пакет `@intlayer/nuxtjs-i18n` предоставляет API `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). См. [адаптер @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Пакет `@intlayer/svelte-i18n` предоставляет API `svelte-i18n` (`_`, `locale`, `format`). См. [адаптер svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Пакет `@intlayer/lingui` предоставляет API `Lingui` (`useLingui`, `Trans`, `I18nProvider`). См. [адаптер Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Пакет `@intlayer/ngx-translate` предоставляет API `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). См. [адаптер ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Внутренние пакеты

Эти пакеты обеспечивают работу остальных пакетов Intlayer. Обычно их не нужно устанавливать вручную.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Пакет `@intlayer/core` является основным пакетом Intlayer. Он содержит функции управления переводами и словарями. `@intlayer/core` является мультиплатформенным и используется другими пакетами для интерпретации словарей.

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

Пакет `@intlayer/cli` является пакетом NPM, который используется для объявления скриптов, связанных с интерфейсами командной строки Intlayer. Он обеспечивает единообразие всех команд CLI Intlayer. Этот пакет, в частности, используется пакетами [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer-cli/exports.md) и [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/exports.md).

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Пакет `@intlayer/engine` используется для отслеживания файлов контента и повторной генерации изменённого словаря при каждом изменении.

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

Пакет `@intlayer/dictionaries-entry` возвращает путь к точке входа словарей Intlayer: объединённые словари из корня, а также необъединённые, удалённые, динамические и fetch-словари из подпутей `/unmerged`, `/remote`, `/dynamic` и `/fetch`. Поскольку поиск по файловой системе из браузера невозможен, использование сборщиков вроде Webpack или Rollup для получения пути к словарям также невозможно. Пакет и его подпути предназначены для использования с псевдонимами, что позволяет оптимизировать сборку с различными сборщиками, такими как Vite, Webpack и Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Пакет `@intlayer/config` используется для настройки параметров Intlayer, таких как доступные языки, параметры промежуточного программного обеспечения Next.js или настройки интегрированного редактора.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Пакет `@intlayer/types` содержит типы TypeScript, общие для пакетов Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Пакет `@intlayer/api` является SDK API для взаимодействия с бэкендом.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Пакет `@intlayer/backend-contract` описывает маршруты и схемы API бэкенда Intlayer. Его используют бэкенд, `@intlayer/api` и документация OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Пакет `@intlayer/editor` предоставляет утилиты, связанные с редактором словаря. В частности, он включает API для интеграции приложения с редактором Intlayer и утилиты для работы со словарями. Этот пакет является кроссплатформенным.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Пакет `@intlayer/design-system` содержит общие UI-компоненты CMS и визуального редактора. Он также предоставляет React-состояния, контексты и хуки, которые связывают приложение с визуальным редактором, через `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Инструменты для терминала, редактора кода, линтера и AI-агентов.

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

Пакет `intlayer-cli` может быть использован для генерации словарей с помощью команды `npx intlayer dictionaries build`. Если `intlayer` уже установлен, CLI автоматически устанавливается, и этот пакет не требуется.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Пакет `@intlayer/mcp` предоставляет сервер MCP (Model Context Protocol), который обеспечивает поддержку IDE с ИИ, адаптированную для экосистемы Intlayer. Он автоматически загружает документацию и интегрируется с Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Пакет `@intlayer/lsp` предоставляет сервер Language Server Protocol (LSP), адаптированный для Intlayer. Он обеспечивает функции IDE, такие как переход к определению, поиск ссылок, предпросмотр при наведении, автодополнение ключей словаря и предупреждения диагностики.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Пакет `eslint-plugin-intlayer` предоставляет правила ESLint и oxlint для выявления непереведенных строк, проверки определений словарей и применения лучших практик i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Пакет `prettier-plugin-intlayer` форматирует ваши файлы декларации контента: сортирует локали в `t()`, категории в `plural()` и условия в `enu()`. См. [плагин Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/prettier.md).

  </Tab>
</Tabs>

### Пакеты расширений

Необязательные пакеты, которые добавляют возможности Intlayer или оптимизируют ваш бандл.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Пакет `intlayer-editor` используется для обеспечения работы визуального редактора. Этот пакет, опциональный, может быть установлен в приложениях и будет использоваться пакетом `react-intlayer`.
Он состоит из двух частей: сервера и клиента.

Клиент содержит элементы пользовательского интерфейса, которые будут использоваться `react-intlayer`.

Сервер, основанный на Express, используется для получения запросов визуального редактора и управления или изменения файлов контента.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Пакет `@intlayer/ai` предоставляет возможности SDK для приложений Intlayer, обеспечивая автоматический перевод и генерацию контента с помощью ИИ.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Пакет `@intlayer/analytics` предоставляет инструменты для сбора метрик показов контента, аналитики на уровне страниц/локалей и узлов, а также обеспечивает A/B-тестирование контента.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Пакет `@intlayer/babel` предоставляет инструменты, которые оптимизируют сборку словарей для приложений на основе Vite и Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Пакет `@intlayer/swc` предоставляет инструменты, которые оптимизируют сборку словарей для приложений Next.js.

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

Пакет `@intlayer/vue-compiler` позволяет компилятору Intlayer и команде `extract` обрабатывать файлы Vue.

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

Пакет `@intlayer/svelte-compiler` позволяет компилятору Intlayer и команде `extract` обрабатывать файлы Svelte.

  </Tab>
</Tabs>

### Пакеты совместимости с фреймворками

Эти пакеты интегрируют Intlayer с вашим бандлером.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Включает плагин Vite для интеграции Intlayer с [Vite bundler](https://vite.dev/guide/why.html#why-bundle-for-production), а также промежуточное ПО для определения предпочтительной локали пользователя, управления cookies и обработки перенаправления URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Пакет `@intlayer/webpack` используется для предоставления конфигурации Webpack, чтобы приложение на основе Webpack работало с Intlayer. Пакет также предоставляет плагин для добавления в существующее приложение Webpack.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Включает команды и плагины `react-scripts-intlayer` для интеграции Intlayer с приложением на основе Create React App. Эти плагины основаны на [craco](https://craco.js.org/) и включают дополнительную конфигурацию для сборщика [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Плагины

Плагины добавляются в поле `plugins` вашего файла конфигурации.

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

Пакет `@intlayer/sync-json-plugin` синхронизирует ваши JSON-файлы переводов со словарями Intlayer. См. [плагин sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md).

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

Пакет `@intlayer/sync-po-plugin` делает то же самое для файлов gettext `.po`. См. [плагин sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md).

  </Tab>
</Tabs>

## Общайтесь с нашей умной документацией

- [Задайте свои вопросы нашей умной документации](https://intlayer.org/doc/chat)

## Часто задаваемые вопросы

<FAQ>

<Question title="Когда собираются словари - во время сборки или во время выполнения?">

Во время сборки. Плагин сборщика или `npx intlayer build` сканирует ваши файлы `.content.ts`, разрешает их в словари в папке `.intlayer` и генерирует соответствующие типы TypeScript. Во время выполнения ваши компоненты только читают результат, поэтому на пути запроса не происходит ни разбора, ни загрузки файлов.

</Question>
<Question title="Насколько i18n увеличивает размер моего бандла?">

Гораздо меньше, чем при подходе на основе пространств имён, потому что страница никогда не загружает каталог, который не отображает. Разметка, отрендеренная на сервере, разрешает свой контент на сервере, и компилятор во время сборки заменяет вызовы `useIntlayer` точными записями словаря, которые использует компонент, поэтому неиспользуемые ключи и неиспользуемые языки отбрасываются. [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md) разделяют остальное по локалям. По сравнению с обычными альтернативами Intlayer сокращает размер бандла и страницы до 50%. См. [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md) и [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md).

- [Динамические словари](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dynamic_dictionaries/index.md)
- [оптимизацию бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/index.md)

</Question>
<Question title="Могу ли я мигрировать с `i18next`, `next-intl` или `react-i18next`, не переписывая свои компоненты?">

Да, и есть два пути. Вы можете мигрировать контент постепенно с помощью [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md) или [руководства по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md). Или вы можете полностью сохранить свой текущий API: [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md) предоставляют точно такой же API, как `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` и `Lingui`, но обслуживаемый словарями Intlayer, поэтому меняются импорты, а код компонентов - нет.

- [руководства по миграции с i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_i18next_to_intlayer.md)
- [руководства по миграции с next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_next-intl_to_intlayer.md)
- [адаптеры совместимости](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/index.md)

</Question>
<Question title="Могу ли я сохранить свои существующие файлы переводов JSON?">

Да. [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md) сохраняет ваши файлы `/messages/{locale}/{namespace}.json` как источник истины и генерирует из них словари Intlayer, в обоих направлениях. [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md) делает то же самое для каталогов gettext, а [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md) позволяют разделить контент по языкам вместо группировки локалей в одном файле.

- [Плагин синхронизации JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-json.md)
- [Плагин синхронизации PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/plugins/sync-po.md)
- [файлы по локали](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/per_locale_file.md)

</Question>
<Question title="Должен ли я переносить свой контент ключ за ключом?">

Нет. Запустите `npx intlayer extract`, и Intlayer прочитает ваши исходные файлы, извлечёт строки, видимые пользователю, и запишет файл `.content` рядом с каждым из них, так что вы просматриваете diff вместо копирования строк в каталог по одной. См. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/extract.md)

Для полностью автоматизированного конвейера [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md) делает то же самое во время сборки на исходном коде JSX, TSX, Vue и Svelte, генерируя словари при каждом изменении, поэтому нет ключей, которые нужно поддерживать вручную. Он работает через статический анализ, поэтому строки, существующие только во время выполнения, остаются недоступными, и ему нужно несколько аннотаций, чтобы отличать текст, видимый пользователю, от логики приложения.

- [Компилятор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compiler.md)

</Question>
<Question title="Какие инструменты для редактора и ИИ-агентов доступны?">

Пять компонентов, все опциональные:

- **[Расширение для VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)**: переход от ключа `useIntlayer` к файлу контента, который его объявляет, извлечение контента из компонента и запуск build, fill, test, push и pull из палитры команд или отдельной вкладки Intlayer.
- **[LSP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**: та же осведомлённость в любом редакторе, который говорит на LSP, с переходом к определению, поиском всех ссылок, предпросмотром переведённого значения при наведении, автодополнением ключей и полей и предупреждением, когда ключ нигде не объявлен. Он также разрешает вызовы `i18next`, `react-i18next`, `next-intl` и `use-intl`, что помогает при миграции.
- **[MCP-сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)**: предоставляет документацию и CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code и ChatGPT, чтобы ассистент отвечал по актуальной документации, а не гадал, и мог сам запускать команды вроде `intlayer fill`.
- **[Навыки агентов](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**: сфокусированные навыки, такие как `intlayer-config`, `intlayer-cli` и `intlayer-content`, плюс по одному на фреймворк, которые обучают агента вашей настройке маршрутизации и типам узлов контента.
- **[Плагин ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/eslint.md)**: `no-raw-text` помечает жёстко закодированные строки, с дополнительными правилами для статических ключей словаря и неиспользуемого контента.

</Question>
<Question title="Что такое папка .intlayer и нужно ли её коммитить?">

Это сгенерированный вывод: скомпилированные словари и сгенерированные типы. Он выводится из ваших файлов контента, поэтому должен быть указан в `.gitignore` и пересобираться вашим шагом сборки, точно как папка `dist`.

</Question>
<Question title="Как определяется активная локаль?">

Из источников, перечисленных в `routing.storage`, по порядку: префикс URL, когда `routing.mode` его использует, затем cookie, затем заголовок `Accept-Language`, затем ваша локаль по умолчанию. Локаль, которую пользователь выбирает явно, сохраняется, поэтому переживает следующий визит. См. [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md).

- [справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Question>
<Question title="В чём разница между локальными и удалёнными словарями?">

Локальный словарь объявляется в вашей кодовой базе и компилируется вместе с приложением. Удалённый словарь управляется в [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_CMS.md) и разрешается во время выполнения, поэтому может меняться без развёртывания. Оба читаются через одни и те же хуки, и удалённый контент откатывается к локальному объявлению, когда недоступен.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_CMS.md)

</Question>
<Question title="Работает ли Intlayer без TypeScript?">

Да. Файлы контента можно писать на TypeScript, JavaScript, ESM, CommonJS или JSON. Именно TypeScript открывает сгенерированные типы и автодополнение, поэтому это рекомендуемая настройка, но она не обязательна.

</Question>
<Question title="Как серверный рендеринг и клиентский рендеринг используют один и тот же контент?">

Сервер разрешает контент серверно отрендеренных компонентов напрямую, поэтому для этой разметки клиенту не отправляется никакой словарь. Клиентские компоненты читают те же словари через провайдер, который получает локаль, разрешённую на сервере, поэтому первый клиентский рендер совпадает с серверным HTML и не вспыхивает другим языком.

</Question>
<Question title="Как Intlayer избегает несоответствия гидратации по локали?">

Локаль разрешается один раз на сервере и передаётся провайдеру, а не определяется снова в браузере. Поскольку клиент стартует с той же локали, что отрендерил сервер, разметка совпадает, что и ломается обычно при клиентском определении локали.

</Question>
<Question title="Можно ли использовать Intlayer без глобального провайдера?">

Да. `getIntlayer` и `getDictionary` являются обычными функциями, которым не нужен провайдер, и `useIntlayer` тоже работает вне провайдера. Если локаль не передана, они определяют на сервере локаль текущего запроса (через middleware Intlayer для Express, Fastify, Hono, AdonisJS, Elysia, Remix и Astro или `IntlayerProvider` в React Server Components), затем локаль, сохранённую в браузере вашим переключателем языка, затем `defaultLocale`. С `await` функция `getIntlayer` также может дождаться локали запроса, если её можно прочитать только асинхронно, например через `headers()` и `cookies()` в Next.js. Каждый запрос определяет локаль по своим cookies и заголовкам, поэтому одновременные пользователи никогда не делят одну локаль. См. [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/packages/intlayer/getIntlayer.md)

Разница касается реактивности и стоимости рендеринга, а не контента:

- **С провайдером** локаль хранится в состоянии фреймворка. Каждый `useIntlayer` подписан на неё, поэтому смена локали перерисовывает компоненты на месте, без перезагрузки. На странице с серверным рендерингом провайдер передаёт клиенту локаль, которую отрендерил сервер, поэтому разметка всегда совпадает. Цена: код провайдера в бандле и перерисовка его потребителей при каждой смене.
- **Без провайдера** чтение является мемоизированным вызовом функции: без обращения к контексту, без подписки, и для одной и той же `key + locale` возвращается один и тот же объект. При смене локали ничего не перерисовывается: новая локаль появляется при следующем вызове, обычно после навигации или перезагрузки. Сохранённая локаль читается один раз и кэшируется до следующей смены, что добавляет около 100 байт (gzip) к бандлу, уже содержащему Intlayer. Компромисс касается страниц с серверным рендерингом вне любой интеграции запросов: сервер рендерит `defaultLocale`, а браузер читает сохранённую, что может вызвать hydration mismatch.

Оставьте провайдер для интерактивных приложений, которые меняют локаль на месте или рендерятся на сервере. Обходитесь без него в бэкендах, скриптах, статических страницах, где локаль берётся из URL (передавайте её явно), или в коде, который читает контент один раз.

</Question>
<Question title="Нужно ли пересобирать проект, когда я добавляю перевод?">

В разработке - нет: плагин следит за вашими файлами контента и пересобирает затронутые словари при сохранении. В продакшене словари являются частью сборки, если только контент не удалённый - в этом случае [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_CMS.md) и [живая синхронизация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md) применяют изменение без развёртывания.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_CMS.md)
- [живая синхронизация](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/live.md)

</Question>

</FAQ>
