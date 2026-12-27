---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Миграция с vue-i18n на Intlayer"
description: "Пошагово перенесите приложение Vue или Nuxt с vue-i18n на Intlayer, начав с адаптера @intlayer/vue-i18n, чтобы ничего не сломать."
keywords:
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
  - vue-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Миграция с vue-i18n на Intlayer

## Почему стоит перейти с vue-i18n на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Загружайте только тот контент, который нужен странице, а не JSON-файлы целиком. Нативная библиотека `vue-intlayer` весит **5,3 КиБ** в gzip против 27,3 КиБ у `vue-i18n` ([benchmark](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/vue.md)).

![Размер библиотеки (gzip): 5,3 КиБ у vue-intlayer, 27,3 КиБ у vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-vue.svg?raw=true)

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

Существует две дополняющие друг друга стратегии миграции с `vue-i18n` на Intlayer:

1. **Адаптер совместимости (рекомендуется для существующих приложений)**: Установите `@intlayer/vue-i18n` (для компонентов Vue). Этот пакет предоставляет **абсолютно тот же API**, что и `vue-i18n`, но перенаправляет всю логику переводов в Intlayer. Ваши текущие вызовы `$t`, `useI18n()` и `<i18n-t>` остаются нетронутыми, изменяется только путь импорта и инициализация.

2. **Полная миграция**: Постепенно заменяйте API `vue-i18n` на нативный хук Intlayer (`useIntlayer`) и переводите ваш контент в файлы `.content.ts`, размещая их рядом с компонентами.

В этом руководстве сначала рассматривается **Стратегия 1** (адаптер совместимости), а затем, опциональная полная миграция.

## Оглавление

<TOC/>

## Быстрая миграция

Следующие шаги это необходимый минимум для запуска вашего приложения `vue-i18n` с Intlayer без изменений в коде компонентов.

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

Она находит `vue-i18n` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/vue-i18n`
- переносит `vue-i18n` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет `vueI18nVitePlugin` в `vite.config.ts`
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
npm install intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="yarn"
yarn add intlayer vue-intlayer @intlayer/vue-i18n
```

```bash packageManager="bun"
bun add intlayer vue-intlayer @intlayer/vue-i18n
```

> Оставьте `vue-i18n` установленным: адаптер объявляет его как peer dependency и использует его типы (достаточно `devDependencies`).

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
    },
  ],
};

export default config;
```

> **`content`** сопоставляет локаль с путём к её JSON-файлу от корня проекта. Intlayer отслеживает эти файлы в режиме разработки. Опция `format: 'vue-i18n'` гарантирует корректный разбор плейсхолдеров для `vue-i18n`.

</Step>
<Step number={4} title="Добавление плагинов Intlayer в сборщик">

Оберните конфигурацию бандлера плагином совместимости. Он подключает базовый плагин Intlayer, следит за контентом и **добавляет алиас модуля**, который при сборке направляет ваши `import … from 'vue-i18n'` в `@intlayer/vue-i18n`. Менять исходный код не нужно.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { vueI18nVitePlugin } from "@intlayer/vue-i18n/plugin";

export default defineConfig({
  plugins: [vue(), vueI18nVitePlugin()],
});
```

> `vueI18nVitePlugin()` оборачивает плагин `intlayer()` из `vite-intlayer` и добавляет алиас `vue-i18n`. Обычный плагин `intlayer()` компилирует словари, но алиас **не** добавляет: тогда переименуйте импорты сами (шаг 5).

**Для Nuxt:**

Если вы используете `@nuxtjs/i18n`, замените его на [`@intlayer/nuxtjs-i18n`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/nuxtjs-i18n.md), который включает `nuxt-intlayer`:

```bash packageManager="npm"
npm install @intlayer/nuxtjs-i18n
```

```typescript fileName="nuxt.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
export default defineNuxtConfig({
  modules: ["@intlayer/nuxtjs-i18n"],
  // Заменяет "@nuxtjs/i18n"
});
```

> **Загружать сообщения локалей не нужно.** Intlayer компилирует все словари **при сборке**. В приложении Vue оставьте `createI18n()` и `app.use(i18n)`: они регистрируют `$t`, `<i18n-t>` и `v-t`.

</Step>

</Steps>

На этом быстрая миграция завершена. Теперь ваше приложение работает на Intlayer, при этом все ваши импорты и API `vue-i18n` остаются нетронутыми.

> **Типизированные ключи переводов.** После компиляции словарей импортируйте `useI18n` из `@intlayer/vue-i18n` (см. шаг 5) и передайте опцию `namespace`, чтобы типизировать его по вашему контенту: IDE автодополняет ключи, а неверные пути дают ошибки TypeScript при сборке. Неизменённые импорты из `vue-i18n` сохраняют типы исходной библиотеки. Другая настройка не нужна.
>
> ```ts
> // 'about', зарегистрированный ключ словаря
> const { t } = useI18n({ namespace: "about" });
> t("counter.label"); // ✓ автодополнение
> t("does.not.exist"); // ✗ Ошибка TypeScript
> ```

## Полная миграция

Следующие шаги необязательны и могут выполняться постепенно. Они открывают доступ ко всему набору функций Intlayer: визуальному редактору, Intlayer Studio, строго типизированным файлам контента, ИИ-автоматизации переводов и многому другому.

<Steps>
<Step number={5} title="Явное переименование импортов (Опционально)" isOptional={true}>

`vueI18nVitePlugin()` уже создаёт алиас `vue-i18n` → `@intlayer/vue-i18n` в бандлере. Чтобы сделать зависимость явной в исходниках, переименуйте импорты:

| Было                                    | Стало                                             |
| --------------------------------------- | ------------------------------------------------- |
| `import { useI18n } from 'vue-i18n'`    | `import { useI18n } from '@intlayer/vue-i18n'`    |
| `import { createI18n } from 'vue-i18n'` | `import { createI18n } from '@intlayer/vue-i18n'` |

Это **прямые замены**, вам не нужно менять сигнатуры вызовов, аргументы или возвращаемые типы.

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
      content: ({ locale }) => `./src/locales/${locale}.json`,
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

Когда адаптер совместимости подключён, вот какой бойлерплейт `vue-i18n` удалить, а какой оставить:

| Файл / Паттерн                            | Что делать                                                                                                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Опция `messages` в `createI18n()`         | Удалите: словари компилируются при сборке, `messages` служит лишь fallback. Вызов `createI18n()` оставьте.                                                  |
| Регистрация плагина Vue (`app.use(i18n)`) | С адаптером оставьте: она регистрирует `$t`, `<i18n-t>` и `v-t`. После полного перехода на `useIntlayer` замените на `app.use(intlayer)` из `vue-intlayer`. |
| JSON бандлы локалей (`locales/*.json`)    | JSON-бандлы нужны только до тех пор, пока их читает правило контента. После перехода на файлы `.content.ts` папку с JSON можно удалить.                     |

Кроме того, Intlayer **находит все файлы `.content.ts` и `.content.json`** в вашей codebase (везде в проекте, кроме `node_modules` и результатов сборки). Положите `my-component.content.ts` рядом с `MyComponent.vue`, и он будет учтён при сборке: без настройки, импортов, регистрации и центрального индекса.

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

<Question title="Нужно ли переходить на Composition API, чтобы мигрировать с vue-i18n?">

Нет. `createI18n()` из адаптера принимает `legacy: true` и регистрирует `$t`, `$tc`, `$te`, `$d`, `$n` и `$i18n` для компонентов на Options API. Этот стиль можно сохранить на время миграции и переводить компоненты на `useI18n()` или `useIntlayer` по мере их переработки.

</Question>

<Question title="Можно ли перевести Vue-приложение с vue-i18n на useIntlayer по одному компоненту?">

Да. С адаптером `app.use(i18n)` также устанавливает Intlayer, поэтому компоненты с `$t` и компоненты, вызывающие `useIntlayer` из `vue-intlayer`, работают бок о бок. Переносите по одному ключу первого уровня из JSON в файл `.content.ts` и удаляйте его из JSON, чтобы он объявлялся в одном источнике.

</Question>

<Question title="Почему после миграции игнорируются изменения в опции messages у createI18n?">

После подключения адаптера `messages` служит только fallback: контент берётся из словарей, скомпилированных из ваших файлов. Редактируйте файл сообщений, на который указывает content rule, а затем удалите опцию `messages` и её JSON-импорты, которые иначе остались бы в бандле.

</Question>

</FAQ>

## Узнать больше

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Intlayer с Vue](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+vue.md)
- [Intlayer с Nuxt](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_nuxt.md)
