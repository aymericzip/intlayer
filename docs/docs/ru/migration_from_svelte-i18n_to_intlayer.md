---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Миграция с svelte-i18n на Intlayer"
description: "Пошагово перенесите приложение Svelte или SvelteKit с svelte-i18n на Intlayer. Stores $_, $date и $number продолжают работать с compat adapter @intlayer/svelte-i18n."
keywords:
  - svelte-i18n
  - intlayer
  - migration
  - internationalization
  - i18n
  - Svelte
  - SvelteKit
  - Vite
slugs:
  - doc
  - migration
  - svelte-i18n
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Миграция с svelte-i18n на Intlayer

## Зачем переходить с svelte-i18n на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Intlayer отправляет только те словари, которые использует каждая страница, а не файлы локалей целиком. Нативная библиотека `svelte-intlayer` весит **3,8 КиБ** в gzip против 16,6 КиБ у `svelte-i18n`. В одном и том же приложении из 10 страниц на 10 языках страница загружает **42,7 КБ** JavaScript вместо 55,9 КБ при раздельной динамической загрузке и 62,2 КБ вместо 106,3 КБ при статической ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/svelte.md)). Эти цифры измерены для нативного `svelte-intlayer`, а не для compat adapter.

![Размер библиотеки, измеренный на Svelte, в gzip: 3,8 КиБ у svelte-intlayer, 16,6 КиБ у svelte-i18n, 1,8 КиБ у paraglide-js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-svelte.svg?raw=true)

</Accordion>
<Accordion header="Поддерживаемость">

Словари **типизированы**: с `useIntlayer` неверный ключ или поле вызывает ошибку TypeScript. Идентификаторы `$_` остаются обычными строками. Контент можно размещать рядом с компонентами, которые его используют.

</Accordion>
<Accordion header="ИИ-агент">

Контент рядом с компонентами **уменьшает необходимый контекст** для LLM. Intlayer поставляется с **CLI** для поиска недостающих переводов, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)**, **[MCP-сервером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)** и **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)**.

</Accordion>
<Accordion header="Автоматизация">

Переводите недостающие сообщения в CI/CD-пайплайне с помощью выбранной вами LLM или в фоне через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md).

</Accordion>
<Accordion header="Масштабирование с не-разработчиками">

Intlayer предоставляет self-hosted **[визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)** и **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)**, чтобы переводчики и копирайтеры редактировали контент в реальном времени.

</Accordion>
</AccordionGroup>

> Чтобы понять, откуда появились эти библиотеки, прочитайте [историю i18n в JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/ru/history_of_i18n.md).

## Стратегии миграции

1. **Compat adapter (рекомендуется для существующих приложений)**: установите `@intlayer/svelte-i18n`. Он предоставляет тот же API, что и `svelte-i18n` (`init`, `locale`, `$_` / `$t`, `$json`, `$date`, `$time`, `$number`, `getLocaleFromNavigator`…), и отдаёт сообщения из словарей Intlayer. ICU MessageFormat работает как раньше.
2. **Полная миграция**: постепенно заменяйте stores svelte-i18n на `useIntlayer` из `svelte-intlayer` и файлы `.content.ts` рядом с компонентами.

## Содержание

<TOC/>

## Быстрая миграция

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

Она находит `svelte-i18n` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/svelte-i18n`
- переносит `svelte-i18n` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет `svelteI18n()` в `vite.config.ts`
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы, затем переходите к шагу 5. В правиле контента укажите `format: "icu"`: сейчас `init` записывает `i18next`, и `{name}` выводится как обычный текст.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты Intlayer и адаптер совместимости:

```bash packageManager="npm"
npm install intlayer @intlayer/svelte-i18n
```

```bash packageManager="pnpm"
pnpm add intlayer @intlayer/svelte-i18n
```

```bash packageManager="yarn"
yarn add intlayer @intlayer/svelte-i18n
```

```bash packageManager="bun"
bun add intlayer @intlayer/svelte-i18n
```

> Оставьте `svelte-i18n` установленным (достаточно `devDependencies`): неизменённые импорты `svelte-i18n` берут из него типы TypeScript.

</Step>
<Step number={3} title="Настройка Intlayer">

Направьте правило контента на ваши существующие файлы переводов. При одном файле на namespace (`src/locales/en/home.json`) каждый файл становится словарём:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // svelte-i18n uses ICU MessageFormat
      format: "icu",
      // ./src/locales/en/home.json → dictionary `home`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> `$_('home.title')` разрешается в поле `title` словаря `home`. Если вы используете один файл на локаль (`src/locales/en.json`) с вложенными namespaces, укажите вместо этого `content: ({ locale }) => \`./src/locales/${locale}.json\``: каждый ключ верхнего уровня становится словарём.

</Step>
<Step number={4} title="Добавление Vite-плагина">

`svelteI18n()` запускает сборку Intlayer и создаёт алиас `svelte-i18n` на `@intlayer/svelte-i18n`, без изменений в исходных файлах.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import { svelte } from "@sveltejs/vite-plugin-svelte";
+ import { svelteI18n } from "@intlayer/svelte-i18n/plugin";

  export default defineConfig({
-   plugins: [svelte()],
+   plugins: [svelte(), svelteI18n()],
  });
```

> Для SvelteKit добавьте `svelteI18n()` после `sveltekit()` в тот же массив `plugins`.

</Step>
<Step number={5} title="Упрощение настройки i18n">

Оставьте `init()`, но удалите `register()` и `addMessages()`: сообщения берутся из словарей Intlayer.

```diff fileName="src/lib/i18n.ts"
- import { getLocaleFromNavigator, init, register } from "svelte-i18n";
+ import { getLocaleFromNavigator, init } from "svelte-i18n";
-
- register("en", () => import("../locales/en.json"));
- register("fr", () => import("../locales/fr.json"));

  init({
    fallbackLocale: "en",
    initialLocale: getLocaleFromNavigator(),
  });
```

</Step>
</Steps>

Ваши компоненты продолжают работать без изменений:

```svelte fileName="src/App.svelte"
<script lang="ts">
  import { _, date, number } from "svelte-i18n";
</script>

<h1>{$_("home.title")}</h1>
<p>{$_("home.greeting", { values: { name: "Ada" } })}</p>
<p>{$date(new Date(), { format: "long" })}</p>
<p>{$number(1234.5, { style: "currency", currency: "EUR" })}</p>
```

Присваивание `$locale = 'fr'` меняет язык и для stores svelte-i18n, и для `useIntlayer`.

## Полная миграция

<Steps>
<Step number={6} title="Явное переименование импортов (необязательно)" isOptional={true}>

Vite-плагин уже настраивает алиасы. Чтобы сделать зависимость явной:

| До                                           | После                                                  |
| -------------------------------------------- | ------------------------------------------------------ |
| `import { _, t } from 'svelte-i18n'`         | `import { _, t } from '@intlayer/svelte-i18n'`         |
| `import { locale } from 'svelte-i18n'`       | `import { locale } from '@intlayer/svelte-i18n'`       |
| `import { init } from 'svelte-i18n'`         | `import { init } from '@intlayer/svelte-i18n'`         |
| `import { date, number } from 'svelte-i18n'` | `import { date, number } from '@intlayer/svelte-i18n'` |

</Step>
<Step number={7} title="Перенос контента в файлы .content.ts" isOptional={true}>

Новые компоненты могут использовать нативный контент Intlayer рядом с существующими вызовами svelte-i18n:

```typescript fileName="src/lib/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```svelte fileName="src/lib/Home.svelte"
<script lang="ts">
  import { useIntlayer } from "svelte-intlayer";

  const content = useIntlayer("home");
</script>

<h1>{$content.title}</h1>
```

</Step>
<Step number={8} title="Включение перевода с помощью ИИ" isOptional={true}>

```bash packageManager="npm"
# Test for missing translations (add to CI)
npx intlayer test

# Fill missing translations with AI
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

Заполненные переводы записываются обратно в ваши JSON-файлы. Настройка ИИ описана в [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

</Step>
</Steps>

## Что можно удалить после миграции

| Файл / шаблон                         | Почему больше не нужен                           |
| ------------------------------------- | ------------------------------------------------ |
| Вызовы `register()` / `addMessages()` | Словари компилирует и загружает Intlayer.        |
| `waitLocale()` перед рендерингом      | Сообщения доступны сразу после установки локали. |

## Настройка TypeScript

Добавьте сгенерированные типы в `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Настройка Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Можно ли по-прежнему загружать часть сообщений в runtime через register() из svelte-i18n?">

Да. Адаптер сохраняет `register()`, `addMessages()` и `waitLocale()` для каталогов, живущих вне Intlayer, например сообщений из вашего API. Сообщениям из файлов content rule ничего из этого не нужно, поэтому удалите loaders, импортировавшие эти файлы.

</Question>

<Question title="Как перейти от одного файла en.json к контенту на уровне компонентов в Svelte?">

Начните с ``content: ({ locale }) => `./src/locales/${locale}.json` ``: тогда каждый ключ первого уровня станет словарём, а вызовы `$_` не изменятся. Затем переносите по одному ключу в файл `.content.ts` рядом с его компонентом, читайте через `useIntlayer` из `svelte-intlayer` и удаляйте ключ из всех JSON-файлов.

</Question>

</FAQ>

## Go Further

- [Compat adapter для svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/svelte-i18n.md)
- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [Intlayer с Vite и Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+svelte.md)
- [Intlayer с SvelteKit](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_svelte_kit.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
