---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Миграция с Lingui на Intlayer"
description: "Пошагово перенесите React-приложение с Lingui на Intlayer. Макросы Lingui, useLingui и <Trans> продолжают работать с compat adapter @intlayer/lingui."
keywords:
  - lingui
  - "@lingui/react"
  - "@lingui/core"
  - intlayer
  - migration
  - internationalization
  - i18n
  - React
  - Vite
slugs:
  - doc
  - migration
  - lingui
history:
  - version: 10.0.0
    date: 2026-12-20
    changes: "Настройка макросов через `@rolldown/plugin-babel` для `@vitejs/plugin-react` 6. Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Миграция с Lingui на Intlayer

## Зачем переходить с Lingui на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

Lingui загружает один скомпилированный каталог на локаль со всеми сообщениями приложения. Intlayer разбивает контент по словарям и отдаёт только то, что использует каждая страница.

В статической сборке TanStack Start (React) страница загружает **135,0 КБ** JavaScript в gzip с `react-intlayer` против 181,6 КБ с Lingui. Если контент разбит по страницам и локалям, страница с Lingui легче: 121,8 КБ против 127,8 КБ ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Поддерживаемость">

Словари Intlayer **полностью типизированы** и могут лежать рядом с компонентами, которые их используют. Не нужно помнить о шаге `compile`: словари собирает плагин бандлера, а файлам `.content.ts` не нужен и `extract`.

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

1. **Compat adapter (рекомендуется для существующих приложений)**: установите `@intlayer/lingui`. Он предоставляет тот же API, что и `@lingui/core` и `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`), и отдаёт сообщения из словарей Intlayer. Ваши макросы (`` t`…` ``, `<Trans>`, `msg`, `plural`) компилируются точно так же, как раньше.
2. **Полная миграция**: постепенно заменяйте вызовы Lingui на `useIntlayer` и файлы `.content.ts` рядом с компонентами.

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

Она находит Lingui и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/lingui`
- переносит Lingui в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- перенаправляет импорт Vite-плагина Lingui на `@intlayer/lingui/plugin`
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы, чтобы завершить быструю миграцию.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты Intlayer и адаптер совместимости:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/lingui
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/lingui
```

> Оставьте установленными `@lingui/core`, `@lingui/react` (≥ 6.3) и плагин макросов (`@lingui/babel-plugin-lingui-macro` или `@lingui/swc-plugin`). Макросы по-прежнему выполняются, а packages Lingui предоставляют типы TypeScript.

</Step>
<Step number={3} title="Настройка Intlayer">

Intlayer читает ваши каталоги Lingui как источник истины. При стандартной структуре Lingui (`src/locales/{locale}/messages.po`) направьте на них правило контента:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      format: "lingui",
      // ./src/locales/en/messages.po → dictionary `messages`
      content: ({ key, locale }) => `./src/locales/${locale}/${key}.po`,
    },
  ],
};

export default config;
```

<Accordion header="Использование JSON-каталогов">

С `@lingui/format-json` направьте правило на JSON-файлы:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Используйте явные id сообщений (`t({ id: "hero.title", message: "Welcome" })` или `<Trans id="hero.title">`). Id, сгенерированные из исходного текста, не сопоставляются с каталогами.

</Step>
<Step number={4} title="Замена Vite-плагина Lingui">

Замените `@lingui/vite-plugin` на `@intlayer/lingui/plugin`. Имя остаётся `lingui()`: плагин запускает сборку Intlayer и создаёт алиасы `@lingui/core` и `@lingui/react` на `@intlayer/lingui`, без изменений в исходных файлах.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react({
        babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] },
      }),
      lingui(),
    ],
  });
```

> Оставьте плагин макросов в React-плагине (Babel или `@lingui/swc-plugin`), чтобы макросы компилировались в вызовы `i18n._()` до того, как Intlayer их обработает.

У `@vitejs/plugin-react` 6 (Vite 8) нет опции `babel`. Вместо этого запускайте плагин макросов через `@rolldown/plugin-babel`:

```diff fileName="vite.config.ts"
  import babel from "@rolldown/plugin-babel";
  import react from "@vitejs/plugin-react";
  import { defineConfig } from "vite";
- import { lingui } from "@lingui/vite-plugin";
+ import { lingui } from "@intlayer/lingui/plugin";

  export default defineConfig({
    plugins: [
      react(),
      babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
      lingui(),
    ],
  });
```

> Плагин макросов читает `lingui.config.js` и без него завершается ошибкой: сохраните этот файл, даже если `lingui compile` больше не нужен.

</Step>
</Steps>

Ваши компоненты продолжают работать без изменений:

```tsx fileName="src/Hero.tsx"
import { Trans, useLingui } from "@lingui/react/macro";

export const Hero = ({ name }: { name: string }) => {
  const { t } = useLingui();

  return (
    <header>
      <h1>{t({ id: "hero.title", message: "Welcome" })}</h1>
      <Trans id="hero.greeting">Hello {name}</Trans>
    </header>
  );
};
```

Смена локали по-прежнему выполняется через `i18n.activate(locale)`, который обновляет всех потребителей `useLingui()`.

## Полная миграция

<Steps>
<Step number={5} title="Удаление загрузки каталогов в runtime" isOptional={true}>

Теперь сообщения берутся из словарей Intlayer, скомпилированных при сборке. Вызовы `i18n.load()` / `i18n.loadAndActivate()` служат лишь fallback, а `i18n.load()` выводит предупреждение в режиме разработки. Замените их на `i18n.activate(locale)` и уберите шаг `lingui compile`. Оставьте `lingui extract` для сбора новых id сообщений.

</Step>
<Step number={6} title="Явное переименование импортов (необязательно)" isOptional={true}>

Vite-плагин уже настраивает алиасы. Чтобы сделать зависимость явной:

| До                                                 | После                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Перенос контента в файлы .content.ts" isOptional={true}>

Новые компоненты могут использовать нативный контент Intlayer рядом с существующими вызовами Lingui:

```typescript fileName="src/hero.content.ts"
import { t, type Dictionary } from "intlayer";

const heroContent = {
  key: "hero",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default heroContent;
```

```tsx fileName="src/Hero.tsx"
import { useIntlayer } from "react-intlayer";

export const Hero = () => {
  const { title } = useIntlayer("hero");

  return <h1>{title}</h1>;
};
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

Заполненные переводы записываются обратно в ваши каталоги Lingui. Настройка ИИ описана в [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

</Step>
</Steps>

## Что можно удалить после миграции

| Файл / шаблон                                      | Почему больше не нужен                                 |
| -------------------------------------------------- | ------------------------------------------------------ |
| `i18n.load()` / динамические импорты каталогов     | Словари компилирует и загружает Intlayer.              |
| `lingui compile` и скомпилированные `.js`-каталоги | Intlayer собирает словари напрямую из ваших каталогов. |
| `@lingui/vite-plugin`                              | Заменён на `lingui()` из `@intlayer/lingui/plugin`.    |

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

<Question title="Почему после миграции на Intlayer сообщения Lingui показывают исходный текст?">

Чаще всего у сообщения нет явного id. Id, которые Lingui генерирует из исходного текста, не разрешаются по каталогам, поэтому адаптер возвращается к исходному сообщению. Напишите `t({ id: "hero.title", message: "Welcome" })` или `<Trans id="hero.title">`, а затем выполните `lingui extract`, чтобы обновить каталоги.

</Question>

<Question title="Нужны ли ещё lingui extract и lingui compile после миграции?">

Оставьте `lingui extract`: он по-прежнему собирает новые id сообщений в каталоги. `lingui compile` уберите, так как Intlayer собирает словари прямо из каталогов PO или JSON. Сохраните и `lingui.config.js`, и плагин макросов: макросы всё равно нужно компилировать в вызовы `i18n._()`.

</Question>

<Question title="Как использовать @intlayer/lingui с Vite 8 и @vitejs/plugin-react 6?">

В версии 6 `@vitejs/plugin-react` убрали опцию `babel`, поэтому запускайте плагин макросов Lingui через `@rolldown/plugin-babel`, а после него добавьте `lingui()` из `@intlayer/lingui/plugin`:

```diff fileName="vite.config.ts"
  plugins: [
-   react({ babel: { plugins: ["@lingui/babel-plugin-lingui-macro"] } }),
+   react(),
+   babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] }),
+   lingui(),
  ],
```

</Question>

</FAQ>

## Go Further

- [Compat adapter для Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/lingui.md)
- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [Intlayer с Vite и React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
