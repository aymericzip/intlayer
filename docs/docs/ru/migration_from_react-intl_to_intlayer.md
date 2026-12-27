---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Миграция с react-intl (FormatJS) на Intlayer"
description: "Пошагово перенесите React-приложение с react-intl на Intlayer. useIntl, FormattedMessage и все компоненты Formatted* продолжают работать с compat adapter @intlayer/react-intl."
keywords:
  - react-intl
  - formatjs
  - intlayer
  - migration
  - internationalization
  - i18n
  - ICU
  - React
  - Vite
slugs:
  - doc
  - migration
  - react-intl
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файлы сообщений читаются правилом контента вместо плагина `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Миграция с react-intl (FormatJS) на Intlayer

## Зачем переходить с react-intl на Intlayer?

<AccordionGroup>
<Accordion header="Размер бандла">

В react-intl все сообщения локали передаются в `IntlProvider`, поэтому каждая страница несёт весь каталог. Intlayer загружает только тот контент, который нужен странице. В приложении TanStack Start (React) с 10 страницами и 10 языками в статическом режиме страница загружает **135,0 КБ** JavaScript (gzip) с `react-intlayer` против 196,7 КБ с `react-intl` и 117,3 КБ без i18n-библиотеки. Если контент разделён по страницам и языкам, разрыв сокращается до 127,8 против 132,9 КБ ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/benchmark/tanstack.md)). Эти цифры относятся к нативному API `react-intlayer` (шаг 7). Адаптер `@intlayer/react-intl` не измерялся, а измеренные адаптеры других библиотек (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) таких значений не достигают.

![JavaScript, загружаемый на страницу, для 13 вариантов i18n в TanStack Start, static и scoped dynamic: от 120,8 КБ с lingo.dev до 199,3 КБ с @intlayer/use-intl, против 117,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Поддерживаемость">

Id сообщений **типизированы** по вашим словарям, когда вы импортируете из `@intlayer/react-intl` (шаг 6): неверный id не проходит проверку типов. Контент можно размещать рядом с компонентами, которые его используют.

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

1. **Compat adapter (рекомендуется для существующих приложений)**: установите `@intlayer/react-intl`. Он предоставляет тот же API, что и `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…), и отдаёт сообщения из словарей Intlayer. ICU MessageFormat, плюрализация, select и rich text-теги работают как раньше.
2. **Полная миграция**: постепенно заменяйте вызовы react-intl на `useIntlayer` и файлы `.content.ts` рядом с компонентами.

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

Она находит `react-intl` и подключает Intlayer за ней, не меняя ваши компоненты:

- устанавливает Intlayer и адаптер `@intlayer/react-intl`
- переносит `react-intl` в `devDependencies`, так как адаптер занимает её место в бандле
- создаёт `intlayer.config.ts` с [правилом контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md), указывающим на ваши существующие файлы сообщений
- добавляет `reactIntl()` в `vite.config.ts`
- не трогает ваши маршруты, провайдеры и layouts

С флагом `--interactive` можно также добавить дополнительные инструменты: перевод с помощью ИИ, workflows GitHub Actions, skills для агентов, MCP-сервер, расширение VS Code и Studio.

> ИИ-агенты и CI-задачи не могут отвечать на вопросы в терминале: запускайте `npx intlayer init` без `--interactive`.

Команда пропускает то, что уже настроено, поэтому её можно безопасно запускать повторно. Все опции и подкоманды описаны в [справке по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md).

- [Справка по команде `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/init.md)

Если вы запустили `init`, шаги 2–4 уже выполнены: проверьте созданные файлы, затем переходите к шагу 5.

</Step>
<Step number={2} title="Установка пакетов Intlayer">

Установите пакеты Intlayer и адаптер совместимости:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-intl
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-intl
```

> Оставьте `react-intl` установленным: адаптер указывает его как peer dependency и использует его типы (достаточно `devDependencies`).

</Step>
<Step number={3} title="Настройка Intlayer">

Направьте правило контента на ваши существующие файлы сообщений. Каталоги react-intl это плоские map с id через точку:

```json fileName="src/lang/en.json"
{
  "home.title": "Welcome",
  "home.greeting": "Hello {name}",
  "cart.items": "{count, plural, one {# item} other {# items}}"
}
```

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // ICU MessageFormat. 'home.title' → словарь `home`, ключ `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Первый сегмент каждого id (`home`) становится словарём Intlayer, поэтому каждая страница загружает только нужные ей словари. Когда Intlayer записывает переводы обратно, файл сохраняет плоскую структуру.

</Step>
<Step number={4} title="Добавление Vite-плагина">

`reactIntl()` запускает сборку Intlayer и создаёт алиас `react-intl` на `@intlayer/react-intl`, без изменений в исходных файлах.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Используете другой бандлер? Переименуйте импорты в `@intlayer/react-intl` (см. шаг 6) и используйте плагин Intlayer для вашего бандлера, например `withIntlayer` из `next-intlayer/server` для Next.js.

</Step>
<Step number={5} title="Больше не передавайте сообщения в IntlProvider">

`IntlProvider` продолжает работать, но сообщения теперь загружает Intlayer. Удалите prop `messages` и импорт каталога:

```diff fileName="src/main.tsx"
  import { IntlProvider } from "react-intl";
- import { messages } from "./lang";

  export const App = ({ locale }: { locale: string }) => (
-   <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
+   <IntlProvider locale={locale} defaultLocale="en">
      <Home />
    </IntlProvider>
  );
```

> Если `messages` всё ещё передаётся, он игнорируется, а в режиме разработки выводится предупреждение.

</Step>
</Steps>

Ваши компоненты продолжают работать без изменений (о типизированных id см. шаг 6):

```tsx fileName="src/Home.tsx"
import { FormattedMessage, FormattedNumber, useIntl } from "react-intl";

export const Home = () => {
  const intl = useIntl();

  return (
    <main>
      <h1>{intl.formatMessage({ id: "home.title" })}</h1>
      <FormattedMessage id="home.greeting" values={{ name: "Ada" }} />
      <FormattedNumber value={42} style="currency" currency="EUR" />
    </main>
  );
};
```

## Полная миграция

<Steps>
<Step number={6} title="Явное переименование импортов (необязательно)" isOptional={true}>

Плагин Vite уже настраивает алиасы. Переименуйте импорты, чтобы сделать зависимость явной и типизировать id сообщений по вашим словарям:

| До                                              | После                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Перенос контента в файлы .content.ts" isOptional={true}>

Новые компоненты могут использовать нативный контент Intlayer рядом с существующими вызовами react-intl:

```typescript fileName="src/home.content.ts"
import { t, type Dictionary } from "intlayer";

const homeContent = {
  key: "home",
  content: {
    title: t({ en: "Welcome", fr: "Bienvenue", es: "Bienvenido" }),
  },
} satisfies Dictionary;

export default homeContent;
```

```tsx fileName="src/Home.tsx"
import { useIntlayer } from "react-intlayer";

export const Home = () => {
  const { title } = useIntlayer("home");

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

Заполненные переводы записываются обратно в ваши JSON-файлы. Настройка ИИ описана в [документации CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md).

</Step>
</Steps>

## Что можно удалить после миграции

| Файл / шаблон                              | Почему больше не нужен                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------- |
| Prop `messages` и загрузка каталога        | Словари компилирует и загружает Intlayer.                                 |
| Шаг `formatjs compile`                     | Intlayer разбирает ICU-сообщения напрямую из JSON-файлов.                 |
| Генерация id через `babel-plugin-formatjs` | Используйте явные id через точку, чтобы каждый id соответствовал словарю. |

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

<Question title="Почему после миграции на Intlayer пропали сообщения react-intl?">

Проверьте id сообщений. Первый сегмент id до точки называет словарь, так что `home.title` читает `title` в `home`. Id, сгенерированные `babel-plugin-formatjs`, - это хеши, которые не совпадают ни с одной записью в каталогах. Задайте каждому сообщению явный id с точками. Отсутствующее сообщение заменяется на `defaultMessage`, а затем на id.

</Question>

<Question title="Можно ли мигрировать с react-intl в проекте на Next.js или Webpack?">

Да, с одним дополнительным шагом. `reactIntl()` покрывает только Vite, поэтому в остальных случаях переименуйте импорты из `react-intl` в `@intlayer/react-intl` и добавьте плагин Intlayer вашего бандлера для сборки словарей, например `withIntlayer` из `next-intlayer/server` для Next.js.

</Question>

<Question title="Нужно ли оставить IntlProvider после миграции с react-intl?">

Да. `IntlProvider` по-прежнему передаёт компонентам локаль и настройки форматирования, поэтому продолжайте передавать `locale` и `defaultLocale`. Уходит только проп `messages`: Intlayer загружает сообщения из своих словарей, игнорирует этот проп и выводит предупреждение в режиме разработки. После этого можно удалить код, импортировавший по каталогу на локаль.

</Question>

</FAQ>

## Go Further

- [Compat adapter для react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/compat/react-intl.md)
- [Правила контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/content_rules.md)
- [Intlayer с Vite и React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_with_vite+react.md)
- [Миграция с react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/migration_from_react-i18next_to_intlayer.md)
- [Визуальный редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
