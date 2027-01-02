---
createdAt: 2026-02-09
updatedAt: 2026-12-26
priority: 6
title: "Intlayer Agent Skills для ИИ-агентов разработки"
description: "Дайте вашему ИИ-агенту навыки Intlayer: руководства по настройке контента, метаданных, sitemap и server actions."
keywords:
  - Intlayer
  - Agent Skills
  - AI-агент
  - Интернационализация
  - Документация
slugs:
  - doc
  - agent_skills
history:
  - version: 8.1.0
    date: 2026-02-09
    changes: "Начальная история"
author: aymericzip
---

# Agent Skills

## Настройка

### Использование CLI

`intlayer init skills` - самый простой способ настроить Agent Skills. Команда определяет вашу среду и устанавливает конфигурационные файлы, нужные вашим платформам.

```bash packageManager="npm"
npx intlayer init skills
```

```bash packageManager="yarn"
yarn intlayer init skills
```

```bash packageManager="pnpm"
pnpm intlayer init skills
```

```bash packageManager="bun"
bun x intlayer init skills
```

### Использование Vercel Skill SDK

```bash
npx skills add aymericzip/intlayer-skills
```

### Использование расширения VS Code

1. Откройте палитру команд (Ctrl+Shift+P или Cmd+Shift+P).
2. Введите `Intlayer: Setup AI Agent Skills`
3. Выберите платформу, которую вы используете (например, `VS Code`, `Cursor`, `Windsurf`, `OpenCode`, `Claude Code`, `GitHub Copilot Workspace` и т. д.).
4. Выберите Agent Skills, которые вы хотите установить (например, `Next.js`, `React`, `Content`, `Compiler`, `Configuration`).
5. Нажмите Enter.

## Список Agent Skills

**intlayer-config**

- Знакомит агента с настройками i18n вашего проекта, чтобы он точно настраивал локали, паттерны маршрутизации и стратегии отката.

**intlayer-cli**

- Позволяет агенту самостоятельно управлять переводами из командной строки: проверять отсутствующие переводы, собирать словари и синхронизировать контент.

**intlayer-angular**

- Учит агента внедрять реактивные паттерны i18n и сигналы по лучшим практикам Angular.

**intlayer-astro**

- Охватывает серверные переводы и паттерны локализованной маршрутизации, характерные для Astro.

**intlayer-content**

- Учит агента создавать богатые, динамические, локализованные словари с узлами контента: плюрализация, условия, markdown.

**intlayer-next-js**

- Охватывает i18n в серверных и клиентских компонентах Next.js, с SEO-оптимизацией и локализованной маршрутизацией.

**intlayer-react**

- Охватывает декларативные компоненты и хуки i18n в любой среде на базе React.

**intlayer-preact**

- Учит агента писать легковесные локализованные компоненты Preact с хуком `useIntlayer`.

**intlayer-solid**

- Использует мелкозернистую реактивность SolidJS для производительного локализованного контента.

**intlayer-svelte**

- Учит агента использовать stores Svelte и идиоматичный синтаксис для реактивного типобезопасного локализованного контента в приложениях Svelte и SvelteKit.

**intlayer-remote-content**

- Позволяет агенту интегрировать удаленный контент и управлять им, включая live-синхронизацию и удаленный перевод через Intlayer Studio.

**intlayer-usage**

- Учит агента самой эффективной структуре проекта и рабочим процессам объявления контента для i18n.

**intlayer-vue**

- Охватывает паттерны Vue, включая Composables и поддержку Nuxt, для локализованных веб-приложений.

**intlayer-compiler**

- Агент пишет переводимые строки прямо в вашем коде: контент извлекается автоматически, без ручных файлов словарей.

**intlayer-bundle-optimization**

- Учит агента уменьшать размер бандла, удаляя неиспользуемые поля словарей с помощью `build.purge`, сокращая ключи с помощью `build.minify` и выбирая способ загрузки словарей через `importMode`.

**intlayer-dynamic-dictionaries**

- Учит агента объединять несколько файлов контента под одним ключом словаря и выбирать в `useIntlayer` элемент коллекции через `item` или вариант контента через `variant`.

**intlayer-lit**

- Учит агента переводить веб-компоненты Lit с помощью ReactiveControllers `useIntlayer` и `useLocale`.

**intlayer-vanilla**

- Позволяет агенту локализовать страницы на чистом JavaScript / TypeScript с помощью `vanilla-intlayer`, с бандлером или без него.

**intlayer-remix**

- Предоставляет агенту middleware маршрутизатора Remix 3 и хуки `useIntlayer` / `useLocale`, привязанные к запросу.

**intlayer-backend**

- Позволяет агенту переводить ответы сервера в Express, Fastify, Hono, NestJS, AdonisJS и Elysia с помощью единого шаблона middleware + `t` / `getIntlayer`.

**intlayer-dev-tools**

- Позволяет агенту настроить инструменты Intlayer вокруг вашего кода: правила ESLint для захардкоженных строк, Language Server, расширения VS Code и Chrome, MCP-сервер и проверки переводов в CI/CD.

**intlayer-markdown**

- Учит агента объявлять Markdown-контент (`md()`, файлы `.content.md`, внешние файлы) и рендерить его с помощью MDX-компонентов, глобального `MarkdownProvider`, Suspense и парсинга на стороне сервера.

**intlayer-compat**

- Помогает агенту выполнить миграцию с i18next, react-i18next, next-intl, next-i18next, react-intl, vue-i18n или Lingui с помощью адаптеров совместимости, сохраняющих исходный API, так что вызовы перевода не нужно переписывать.

**intlayer-database**

- Учит агента объявлять многоязычные таблицы с помощью Zod, читать и записывать данные через `@intlayer/db`, настраивать перевод с помощью Auto Fill и давать пользователям возможность редактировать свои записи в браузере.

**intlayer-analytics**

- Учит агента отслеживать просмотры страниц и показы контента с помощью `@intlayer/analytics`, отслеживать цели через `useTracker` и читать результаты A/B-тестов по каждому варианту.

**intlayer-feature-flags**

- Учит агента объявлять типизированные флаги функций в `intlayer.config.ts`, читать их значения через `useFlag` или `getFlag` в любом фреймворке и менять их из Studio через Live Content без повторной сборки.

**intlayer-ab-testing**

- Учит агента проводить A/B-тест контента или кода: объявлять эксперимент, писать по варианту на группу, выбирать аудиторию, отслеживать цели и завершать тест.

**intlayer-live-content**

- Учит агента настраивать, развёртывать и отлаживать `intlayer live`, чтобы изменения из Studio попадали в работающее приложение без повторной сборки.

## Часто задаваемые вопросы

<FAQ>

<Question title="Какие ИИ-агенты для кодинга могут использовать Intlayer Agent Skills?">

`intlayer init skills` поддерживает Claude Code, Cursor, Windsurf, VS Code, GitHub Copilot, OpenCode, Cline, Continue, Roo Code, Kiro и другие. Команда по возможности определяет платформу сама. Если нет, укажите её вручную:

```bash
npx intlayer init skills --platform Claude
```

</Question>

<Question title="Куда устанавливаются Intlayer skills в проекте?">

Каждый skill - это папка с файлом `SKILL.md` в каталоге skills вашего агента: `.claude/skills` для Claude Code, `.cursor/skills` для Cursor, `.windsurf/skills` для Windsurf, `.github/skills` для GitHub Copilot. Закоммитьте их, если хотите, чтобы агенты всей команды следовали одним и тем же инструкциям.

</Question>

<Question title="Как обновить Intlayer Agent Skills после обновления Intlayer?">

Выполните `npx intlayer upgrade`. Вместе с миграцией пакетов и конфигурации команда обновляет Intlayer skills, уже установленные в проекте и его workspaces. Также можно снова запустить `npx intlayer init skills`, чтобы добавить skills, не выбранные в первый раз. См. [команду upgrade](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/upgrade.md).

</Question>

</FAQ>
