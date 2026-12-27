---
createdAt: 2025-12-30
updatedAt: 2026-12-27
priority: 5
title: "intlayer init: настройка Intlayer в проекте"
description: "Запустите intlayer init, чтобы добавить Intlayer в существующий проект: команда определяет ваш фреймворк или текущую i18n-библиотеку, устанавливает пакеты, пишет конфигурацию и подключает бандлер."
keywords:
  - Инициализация
  - CLI
  - Intlayer
  - AI
slugs:
  - doc
  - concept
  - cli
  - init
history:
  - version: 10.0.0
    date: 2026-12-23
    changes: "init ci создаёт пайплайны GitLab CI, Bitbucket Pipelines и Codeberg"
  - version: 10.0.0
    date: 2026-12-19
    changes: "Запись правил контента вместо `compiler.output` и sync-плагинов"
  - version: 9.12.1
    date: 2026-12-18
    changes: "Добавлен init editor. Добавлен init database. Добавлен init analytics"
  - version: 9.11.0
    date: 2026-12-09
    changes: "Описаны настройка фреймворков, обнаружение i18n-библиотек, интерактивные вопросы и init repository"
  - version: 9.8.1
    date: 2026-11-13
    changes: "init также регистрирует плагины lint / Prettier; добавлен init ai; файлы .content игнорируются в маршрутах TanStack"
  - version: 9.5.13
    date: 2026-09-29
    changes: "init только устанавливает пакеты и настраивает фреймворк; добавлена отдельная подкоманда для каждого шага; --interactive завершается ошибкой без терминала"
  - version: 9.5.6
    date: 2026-09-21
    changes: "Добавить подкоманду init infra"
  - version: 8.6.4
    date: 2026-03-31
    changes: "Добавлена опция --no-gitignore"
  - version: 7.5.9
    date: 2025-12-30
    changes: "Добавлена команда init"
author: aymericzip
---

# Инициализация Intlayer

```bash packageManager="npm"
npx intlayer init
```

```bash packageManager="pnpm"
pnpm dlx intlayer init
```

```bash packageManager="yarn"
yarn dlx intlayer init
```

```bash packageManager="bun"
bunx intlayer init
```

`intlayer init` добавляет Intlayer в существующий проект. Команда определяет ваш фреймворк, пакетный менеджер и уже используемую i18n-библиотеку, затем устанавливает пакеты и настраивает всё за вас. После этого откройте руководство для вашего фреймворка, чтобы объявить контент.

Всё остальное (перевод с помощью ИИ, CI-воркфлоу, skills для агентов, MCP-сервер, инструменты для редактора, Studio, визуальный редактор, аналитика, база данных, инфраструктура) подключается по желанию: выберите это в [чек-листе `--interactive`](#интерактивная-установка) или запустите [отдельную подкоманду](#пошаговая-установка).

## Содержание

<TOC/>

## Что делает команда

Запущенная в корне проекта, `intlayer init`:

1. **Устанавливает пакеты** для вашего стека (например, `intlayer`, `react-intlayer`, `vite-intlayer`) и обновляет устаревшие пакеты Intlayer.
2. **Создаёт файл конфигурации**: `intlayer.config.ts` или `intlayer.config.mjs` в проекте на JavaScript. Существующий файл конфигурации никогда не перезаписывается.
3. **Настраивает TypeScript**: добавляет типы Intlayer (`.intlayer/**/*.ts`) в каждый `tsconfig.json`.
4. **Обновляет `.gitignore`**: добавляет сгенерированную папку `.intlayer` в существующий файл (отключается флагом `--no-gitignore`).
5. **Подключает ваш фреймворк**, см. [таблицу ниже](#что-init-меняет-в-проекте).
6. **Подключает плагины линтера и форматирования**: если проект использует ESLint (9+) или oxlint либо форматируется Prettier, команда устанавливает `eslint-plugin-intlayer` / `prettier-plugin-intlayer` и добавляет их в конфигурацию. Если конфигурацию нельзя безопасно изменить, команда выводит сниппет для вставки.

Сгенерированная конфигурация объявляет только английский или локали найденных JSON-файлов сообщений. Добавьте свои в `internationalization.locales` ([справочник по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)).

### Что init меняет в проекте

| Фреймворк                                                                               | Что меняет `init`                                                                                                                                                                           |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Next.js App Router                                                                      | Оборачивает `next.config.ts` в `withIntlayer()`, создаёт `proxy.ts` (`middleware.ts` до Next.js 16), переносит страницы в `app/[locale]` и оборачивает корневой layout в `IntlayerProvider` |
| Next.js Pages Router                                                                    | Оборачивает `next.config.ts` в `withIntlayer()`                                                                                                                                             |
| TanStack Start (React)                                                                  | Добавляет `intlayer()` в `vite.config.ts`, игнорирует файлы `.content` в `routes/`, переносит маршруты в `{-$locale}` и оборачивает корневой документ в `IntlayerProvider`                  |
| Приложения на Vite (React, Vue, Svelte, Solid, Preact, Lit, React Router, SvelteKit, …) | Добавляет плагин `intlayer()` в `vite.config.ts`, а с TanStack Router игнорирует файлы `.content` в `routes/`                                                                               |
| Nuxt                                                                                    | Добавляет модуль `nuxt-intlayer` в `nuxt.config.ts`                                                                                                                                         |
| Astro                                                                                   | Добавляет интеграцию `intlayer()` в `astro.config.mjs`                                                                                                                                      |
| React Native / Expo                                                                     | Добавляет Metro-плагин Intlayer в `metro.config.js` или создаёт этот файл                                                                                                                   |
| Express, Fastify, Hono, Elysia, NestJS (на Express)                                     | Регистрирует middleware Intlayer в точке входа сервера                                                                                                                                      |

- Страницы и маршруты переносятся под сегмент локали, только если локаль входит в URL ([роутинг](#опции) `prefix-no-default` или `prefix-all`).
- Код, который нельзя безопасно преобразовать, остаётся нетронутым: команда выводит, что нужно добавить вручную.
- `--no-framework-setup` пропускает настройку проекта: файл конфигурации, `tsconfig.json`, `.gitignore` и файлы фреймворка.

### Миграция с другой i18n-библиотеки

Если проект уже использует i18n-библиотеку (i18next, react-i18next, next-intl, next-i18next, vue-i18n, `@nuxtjs/i18n`, react-intl, Lingui, svelte-i18n, ngx-translate, …), `init` подключает Intlayer за ней:

- устанавливает соответствующий адаптер совместимости `@intlayer/*`
- переносит исходную библиотеку в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с найденными локалями и [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши файлы сообщений, например `{ format: 'next-intl' }`
- добавляет плагин адаптера в `vite.config.ts`, `astro.config.mjs`, `next.config.ts` или `nuxt.config.ts`
- не трогает ваши маршруты, провайдеры и layouts

Ваши вызовы перевода продолжают работать как есть. См. [руководство по миграции](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration.md) для каждой библиотеки.

## Интерактивная установка

```bash
npx intlayer init --interactive
```

`--interactive` (`-i`) позволяет выбрать, что настраивать:

1. **Чек-лист шагов настройки**, все выбраны заранее, кроме GitHub App, расширения Chrome, визуального редактора, аналитики, базы данных и инфраструктуры (lint и Prettier, только если проект их уже использует):
   - **Codebase**: пакеты, настройка проекта, перевод с помощью ИИ, CI-пайплайны, GitHub App
   - **DevTools**: расширение VS Code, правила линтера, плагин Prettier, расширение Chrome
   - **Ассистент для кода**: skills для ИИ, MCP-сервер, LSP для редактора
   - **Studio**: вход в Studio, локальный визуальный редактор, аналитика, база данных, git-репозиторий, инфраструктура (десктопное приложение или self-hosting)
2. **Роутинг по локалям** для веб-приложений, как с `--routing`.
3. **Способ объявления контента**, как с `--content`: структура, её формат и, для JSON-каталогов, синтаксис сообщений.

Вопросы о роутинге и контенте пропускаются, если найдена существующая i18n-библиотека: она сохраняет свой роутинг и свои каталоги.

`--interactive` требует терминала. Без него (ИИ-агент, CI-задача) команда завершается с ошибкой и выводит список [подкоманд](#пошаговая-установка), которые нужно запустить вместо неё.

## Опции

- `--project-root [projectRoot]`: корень проекта. По умолчанию ближайшая папка с `package.json`, начиная с рабочей директории.
- `-i, --interactive`: выбрать шаги настройки в чек-листе, см. [Интерактивная установка](#интерактивная-установка).
- `--routing <routing>`: как локаль отображается в ваших URL:
  - `prefix-no-default` (по умолчанию): `/about`, `/fr/about`
  - `prefix-all`: `/en/about`, `/fr/about`
  - `no-prefix`: `/about`, локаль берётся из cookie или заголовка
  - `search-params`: `/about?locale=fr`
  - `none`: без proxy и без сегмента локали, вы управляете локалью сами
- `--content <layout>`: как вы объявляете контент:
  - `multilingual`: `{fileName}.content.{ts,json}` рядом с компонентом, все локали в одном файле (по умолчанию для `ts`, правило контента для `json`)
  - `per-locale`: `{fileName}.{locale}.content.{ts,json}` рядом с компонентом (добавляет правило контента)
  - `centralized`: один файл `/locales/{locale}.{json,po}` на локаль (добавляет правило контента)
  - `namespaces`: файлы `/locales/{locale}/{namespace}.{json,po}` (добавляет правило контента)
- `--content-format <format>`: вместе с `--content`. `ts` или `json` для `multilingual` / `per-locale`, `json` или `po` для `centralized` / `namespaces`. По умолчанию первый вариант.
- `--message-format <format>`: вместе с `--content centralized` или `namespaces` в JSON. Синтаксис сообщений в файлах, записывается в `format` правила: `icu` (по умолчанию), `i18next`, `vue-i18n` или `intlayer`.
- `--no-gitignore`: не добавлять `.intlayer` в `.gitignore`.
- `--no-framework-setup`: пропустить настройку проекта.
- `--no-eslint`: не включать правила линтера Intlayer.
- `--no-prettier`: не добавлять плагин Prettier от Intlayer.
- `--no-github-actions`: вместе с `--interactive` никогда не создавать CI-пайплайны, даже если они выбраны.

## Пошаговая установка

У каждого шага чек-листа `--interactive` есть своя подкоманда. Они ничего не спрашивают, если значения переданы флагами, поэтому их можно запускать из ИИ-агента или CI-задачи (`studio` и `repository` всё равно ждут действий в браузере).

| Команда                                                                        | Что настраивает                                                                                                                                                                                          |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `intlayer init packages`                                                       | Устанавливает недостающие пакеты Intlayer и обновляет устаревшие                                                                                                                                         |
| `intlayer init project [--routing <routing>] [--content <layout>]`             | Файл конфигурации, TypeScript, `.gitignore` и [настройку фреймворка](#что-init-меняет-в-проекте)                                                                                                         |
| `intlayer init ai [--provider <provider>] [--model <model>] [--api-key <key>]` | Устанавливает SDK провайдера ИИ, выводит список его моделей и сохраняет API-ключ в `.env`                                                                                                                |
| `intlayer init ci [--provider <provider>]`                                     | Пайплайны `fill` и `test` для `github`, `gitlab`, `bitbucket` или `codeberg`. По умолчанию берётся хост вашего remote `origin`                                                                           |
| `intlayer init github-app`                                                     | Открывает страницу установки [GitHub App](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/github_app.md), которое добавляет те же пайплайны в pull request. Только для репозиториев GitHub |
| `intlayer init vscode-extension`                                               | Рекомендует расширение Intlayer в `.vscode/extensions.json`                                                                                                                                              |
| `intlayer init lsp`                                                            | Языковой сервер Intlayer в `.vscode/settings.json`                                                                                                                                                       |
| `intlayer init eslint`                                                         | Правила линтера Intlayer (ESLint / oxlint), если в проекте уже есть линтер                                                                                                                               |
| `intlayer init prettier`                                                       | Плагин Prettier от Intlayer, если проект уже форматируется Prettier                                                                                                                                      |
| `intlayer init skills [--platform <platform>] [--skills <skills…>]`            | Документацию Intlayer в виде skills для ИИ-агентов                                                                                                                                                       |
| `intlayer init mcp [--platform <platform>] [--transport <stdio/sse>]`          | MCP-сервер Intlayer                                                                                                                                                                                      |
| `intlayer init extension [--browser <chrome/firefox>]`                         | Открывает страницу браузерного расширения Intlayer в магазине                                                                                                                                            |
| `intlayer init studio`                                                         | Выполняет вход в Intlayer Studio через браузер и сохраняет учётные данные в `.env`                                                                                                                       |
| `intlayer init editor`                                                         | Устанавливает `intlayer-editor` как зависимость для разработки и включает редактор в конфигурации                                                                                                        |
| `intlayer init analytics`                                                      | Устанавливает `@intlayer/analytics`, чтобы отслеживать, какой контент показывается, и проводить на нём A/B-тесты                                                                                         |
| `intlayer init database`                                                       | Устанавливает `@intlayer/db` и `zod` для хранения данных приложения в многоязычных таблицах                                                                                                              |
| `intlayer init repository`                                                     | Подключает ваш git-репозиторий к проекту Studio и задаёт его настройки сборки, через браузер                                                                                                             |
| `intlayer init infra --mode <desktop/docker/compose>`                          | Десктопное приложение или self-hosted стек                                                                                                                                                               |

### Из ИИ-агента или CI-задачи

У оболочки ИИ-агента нет терминала, поэтому она не может отвечать на вопросы. Запустите команду по умолчанию, затем нужные подкоманды:

```bash
npx intlayer init
npx intlayer init skills --platform Claude
npx intlayer init mcp --platform Claude --transport stdio
```

Без терминала:

- `init skills` устанавливает skills, подходящие вашему стеку, если не задан `--skills` (например, `--skills Usage Content React`).
- `init skills` и `init mcp` используют найденную ИИ-платформу (Claude Code, Cursor, VS Code, Windsurf, …), если не задан `--platform`, и завершаются с ошибкой и списком платформ, если ни одна не найдена.
- `init mcp` использует транспорт `stdio`, если не задан `--transport`.
- `init infra` требует `--mode`, а `init extension` только выводит ссылки на магазины, если не задан `--browser`.

MCP-сервер всегда настраивается внутри проекта (для Claude Code в `.mcp.json`).

## Примеры

```bash
# Добавить локаль как префикс к каждому URL
npx intlayer init --routing prefix-all

# Один файл .content.ts на компонент, со всеми локалями
npx intlayer init --content multilingual --content-format ts

# Централизованные JSON-каталоги в синтаксисе i18next
npx intlayer init --content centralized --message-format i18next

# Пакет в монорепозитории
npx intlayer init --project-root ./apps/web

# Оставить .gitignore как есть
npx intlayer init --no-gitignore
```

### Настройка инфраструктуры (десктопное приложение или self-hosting)

```bash
npx intlayer init infra
```

Спрашивает, как вы хотите запускать Intlayer, затем скачивает и запускает размещённый установщик (`https://intlayer.org/install.sh` или `install.ps1` в Windows):

- **Десктопное приложение**: устанавливает нативный дашборд на ваш компьютер, подключённый к Intlayer Cloud.
- **Docker «всё в одном»**: дашборд + API + MongoDB + Redis + MinIO в одном контейнере.
- **Docker Compose**: по контейнеру на сервис, для масштабируемого self-hosting.

Пропустите меню с помощью `--mode`:

```bash
npx intlayer init infra --mode compose
```

Настройки установщика описаны в [справке по `init infra`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/infra.md), а что настраивает каждый режим, в [руководстве по self-hosting](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/self_hosting.md).

## Пример вывода

В проекте Vite + React:

```bash
npx intlayer init
Checking Intlayer configuration...
Installing missing Intlayer dependencies...
✓ Installed: intlayer, react-intlayer, vite-intlayer
✓ Added .intlayer to .gitignore
✓ Updated tsconfig.json to include intlayer types
✓ Created intlayer.config.ts
✓ Updated vite.config.ts to include Intlayer plugin
✓ Intlayer init setup complete.
Next → Follow the instructions in the documentation to complete the setup:
https://intlayer.org/doc/environment/vite-and-react
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Как добавить i18n в существующий проект на Next.js, Vite или Nuxt?">

Выполните `npx intlayer init` из корня проекта. Команда определяет фреймворк и пакетный менеджер, устанавливает пакеты, создаёт `intlayer.config.ts`, обновляет `tsconfig.json` и `.gitignore` и подключает бандлер или модуль. Затем добавьте языки в `internationalization.locales` и объявите контент. Код, который нельзя изменить безопасно, остаётся нетронутым, а вам выводятся инструкции.

</Question>

<Question title="Безопасно ли запускать intlayer init дважды?">

Да. Команда идемпотентна: повторный запуск пропускает то, что уже настроено, и никогда не перезаписывает существующий файл конфигурации. При этом устаревшие пакеты Intlayer обновляются. Если нужна установка пакетов без изменения конфигов, `tsconfig.json`, `.gitignore` и файлов фреймворка, передайте `--no-framework-setup`.

</Question>

<Question title="Почему intlayer init --interactive падает в CI или в ИИ-агенте?">

Чек-листу `--interactive` нужен терминал, чтобы читать ваши ответы, а в CI jobs и shell агентов его нет. Запустите `npx intlayer init` без этого флага, а затем добавьте нужные шаги их подкомандами, например `intlayer init ci` или `intlayer init mcp --platform Claude`. Значения, переданные флагами, не запрашиваются.

</Question>

</FAQ>

## Примечания

- Команда идемпотентна: её можно безопасно запускать повторно, она пропускает то, что уже настроено.
- Существующий файл конфигурации никогда не перезаписывается.
- Файлы `tsconfig.json` без массива `include` (конфигурации-решения со ссылками references) пропускаются.
- Команда завершается с ошибкой, если в корне проекта не найден `package.json`.
