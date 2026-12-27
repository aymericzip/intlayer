---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Полное руководство по переводу вашего приложения"
description: "Настройка Intlayer в Storybook: многоязычные декораторы историй и смена локали с тем же типизированным контентом, что и в приложении."
keywords:
  - Интернационализация
  - Документация
  - Intlayer
  - Storybook
  - React
  - i18n
  - TypeScript
  - Vite
  - Webpack
slugs:
  - doc
  - storybook
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Правила контента вместо `contentDir` и `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Обновление использования API useIntlayer в Solid для прямого доступа к свойствам"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer со Storybook

## Содержание

<TOC/>

## Почему Intlayer лучше альтернатив?

По сравнению с `storybook-react-i18next` или `i18next`, в Intlayer встроены такие оптимизации:

<AccordionGroup>
<Accordion header="Полная поддержка Storybook">

**Многоязычные декораторы историй**, **переключение языка** и всё, что нужно для масштабирования интернационализации (i18n) на всю дизайн-систему.

</Accordion>
<Accordion header="Размер бандла">

Вместо огромных файлов JSON страницы загружают только нужный контент, что помогает **уменьшить размер бандла и страниц**.

</Accordion>
<Accordion header="Удобство обслуживания">

Контент разделён по фичам, что **облегчает поддержку** крупных приложений: дублируйте или удаляйте папку фичи, не проверяя всю кодовую базу контента. Кроме того, контент **полностью типизирован**.

</Accordion>
<Accordion header="Агент ИИ">

Размещение контента рядом с компонентами **уменьшает контекст**, нужный большой языковой модели (LLM). **CLI** для проверки отсутствующих переводов, а также **LSP**, **MCP** и **agent skills** делают работу (DX) для ИИ-агентов удобнее.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/agent_skills.md)

</Accordion>
<Accordion header="Автоматизация">

Переводите в своем CI/CD-пайплайне с помощью выбранной LLM по тарифам вашего ИИ-провайдера. **Компилятор** автоматизирует извлечение контента, а Intlayer Studio помогает **переводить в фоновом режиме**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

</Accordion>
<Accordion header="Производительность">

Большие файлы JSON, подключенные к компонентам, могут ухудшать производительность и реактивность. Intlayer оптимизирует загрузку контента во время сборки.

</Accordion>
<Accordion header="Масштабирование вместе с не-разработчиками">

**Визуальный редактор с самостоятельным хостингом** и **Intlayer Studio** позволяют переводчикам, копирайтерам и коллегам управлять многоязычным контентом вместе с вами в **реальном времени**. Контент может храниться локально и/или удаленно.

- [визуальный редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/intlayer_studio.md)

![Визуальный редактор: выбранный в приложении текст и его значения на английском, французском и испанском в боковой панели](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Зачем использовать Intlayer со Storybook?

Storybook служит для разработки и документирования UI-компонентов в изоляции. С Intlayer вы можете:

- **Просматривать каждый язык** прямо на холсте с помощью переключателя в панели инструментов.
- **Находить недостающие переводы** до продакшна.
- **Документировать многоязычные компоненты** с типизированным контентом вместо захардкоженных строк.

## Пошаговая настройка

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Установка зависимостей">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install vite-intlayer --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add vite-intlayer --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add vite-intlayer --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add vite-intlayer --dev
```

| Пакет            | Роль                                                              |
| ---------------- | ----------------------------------------------------------------- |
| `intlayer`       | Ядро - конфигурация, компиляция контента, CLI                     |
| `react-intlayer` | Привязки React - `IntlayerProvider`, хук `useIntlayer`            |
| `vite-intlayer`  | Плагин Vite - отслеживает и компилирует файлы деклараций контента |

</Step>
<Step number={2} title="Создание конфигурации Intlayer">

Создайте `intlayer.config.ts` в корне проекта (или вашего пакета дизайн-системы):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // добавьте другие языки по мере необходимости
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Необязательно: искать файлы *.content.ts только в ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Все опции описаны в справочнике по конфигурации.

- [справочнике по конфигурации](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)

</Step>
<Step number={3} title="Добавление плагина Vite в Storybook">

Расширьте конфигурацию Vite в Storybook плагином `intlayer()` через хук `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …другие аддоны
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },

  async viteFinal(baseConfig, { configType }) {
    const env = {
      command: configType === "DEVELOPMENT" ? "serve" : "build",
      mode: configType === "DEVELOPMENT" ? "development" : "production",
    } as const;

    const viteConfig = defineConfig(() => ({
      plugins: [
        intlayer({
          proxy: {
            ignore: (req) => req.url?.startsWith("/api"),
          },
        }),
      ],
    }));

    return mergeConfig(baseConfig, viteConfig(env));
  },
};

export default config;
```

`intlayer()` отслеживает ваши файлы `*.content.ts` и пересобирает словари при их изменении.

</Step>
<Step number={4} title="Добавление декоратора `IntlayerProvider` и переключателя языков">

В файле `preview` оберните каждую историю в `IntlayerProvider` и добавьте переключатель языков в панель инструментов:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Оборачиваем каждую историю в IntlayerProvider
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  // Добавляем переключатель языков в панель инструментов Storybook
  globalTypes: {
    locale: {
      description: "Активный язык",
      defaultValue: "en",
      toolbar: {
        title: "Язык",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
```

> Значения `locale` должны соответствовать языкам, объявленным в вашем `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Установка зависимостей">

```bash packageManager="npm"
npm install intlayer react-intlayer
npm install @intlayer/webpack --save-dev
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer
pnpm add @intlayer/webpack --save-dev
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer
yarn add @intlayer/webpack --save-dev
```

```bash packageManager="bun"
bun add intlayer react-intlayer
bun add @intlayer/webpack --dev
```

</Step>
<Step number={2} title="Создание конфигурации Intlayer">

Создайте `intlayer.config.ts` в корне вашего проекта:

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.ENGLISH, Locales.FRENCH, Locales.SPANISH],
    defaultLocale: Locales.ENGLISH,
  },
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

</Step>
<Step number={3} title="Настройка Webpack в Storybook">

Со сборщиком Webpack (например, `@storybook/react-webpack5`) добавьте плагин Intlayer через `webpackFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-webpack5";
import { IntlayerPlugin } from "@intlayer/webpack";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: ["@storybook/addon-essentials"],
  framework: {
    name: "@storybook/react-webpack5",
    options: {},
  },

  webpackFinal: async (baseConfig) => {
    baseConfig.plugins = [...(baseConfig.plugins ?? []), new IntlayerPlugin()];
    return baseConfig;
  },
};

export default config;
```

</Step>
<Step number={4} title="Добавление декоратора `IntlayerProvider` и переключателя языков">

Добавьте тот же декоратор и ту же глобальную переменную языка в `.storybook/preview.tsx`:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  decorators: [
    (Story, context: StoryContext) => {
      const locale = context.globals.locale ?? "en";
      return (
        <IntlayerProvider locale={locale}>
          <Story />
        </IntlayerProvider>
      );
    },
  ],

  globalTypes: {
    locale: {
      description: "Активный язык",
      defaultValue: "en",
      toolbar: {
        title: "Язык",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "fr", title: "Français" },
          { value: "es", title: "Español" },
        ],
        dynamicTitle: true,
      },
    },
  },
};

export default preview;
```

</Step>
</Steps>
</Tab>
</Tabs>

## Объявление контента

Создайте файл `*.content.ts` рядом с каждым компонентом. Intlayer подхватит его при компиляции.

```typescript fileName="src/components/CopyButton/CopyButton.content.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { type Dictionary, t } from "intlayer";

const copyButtonContent = {
  key: "copy-button",
  content: {
    label: t({
      en: "Copy content",
      fr: "Copier le contenu",
      es: "Copiar contenido",
    }),
  },
} satisfies Dictionary;

export default copyButtonContent;
```

> Остальные форматы и функции описаны в документации по объявлению контента.

- [документации по объявлению контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)

## Использование `useIntlayer` в компоненте

```tsx fileName="src/components/CopyButton/index.tsx" codeFormat="typescript"
"use client";

import { type FC } from "react";
import { useIntlayer } from "react-intlayer";

type CopyButtonProps = {
  content: string;
};

export const CopyButton: FC<CopyButtonProps> = ({ content }) => {
  const { label } = useIntlayer("copy-button");

  return (
    <button
      onClick={() => navigator.clipboard.writeText(content)}
      aria-label={label.value}
      title={label.value}
    >
      Копировать
    </button>
  );
};
```

`useIntlayer` возвращает словарь для языка ближайшего `IntlayerProvider`. Смена языка в панели инструментов перерисовывает историю с этим переводом.

## Написание историй для интернационализированных компонентов

С настроенным декоратором истории менять не нужно. Панель инструментов задает язык всего холста:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
  argTypes: {
    content: { control: "text" },
  },
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

/** История по умолчанию - переключите язык в панели инструментов, чтобы просмотреть переводы. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Отрисовывает кнопку внутри блока кода - распространенный случай использования. */
export const InsideCodeBlock: Story = {
  render: (args) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <pre style={{ background: "#1e1e1e", color: "#fff", padding: "1rem" }}>
        <code>{args.content}</code>
      </pre>
      <div style={{ position: "absolute", top: 8, right: 8 }}>
        <CopyButton content={args.content} />
      </div>
    </div>
  ),
  args: {
    content: "npx intlayer init",
  },
};
```

> Истории наследуют глобальный параметр `locale` из панели инструментов, поэтому каждый язык можно проверить, не трогая код историй.

## Тестирование переводов в историях

Используйте функции `play` в Storybook, чтобы проверять переведенный текст, отображаемый для заданного языка:

```tsx fileName="src/components/CopyButton/CopyButton.stories.tsx" codeFormat="typescript"
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "@storybook/test";
import { CopyButton } from ".";

const meta: Meta<typeof CopyButton> = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof CopyButton>;

export const AccessibleLabel: Story = {
  args: { content: "Hello World" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole("button");

    // Проверяем, что у кнопки есть непустое доступное имя
    await expect(button).toHaveAccessibleName();
    // Проверяем, что кнопка не отключена
    await expect(button).not.toBeDisabled();
    // Проверяем доступность клавиатуры
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Часто задаваемые вопросы

<FAQ>

<Question title="Как просматривать языки с письмом справа налево, например арабский, в Storybook?">

Добавьте локаль в `intlayer.config.ts` и в `items` тулбара, а затем задайте направление текста в декораторе с помощью `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Почему переводы не отображаются в Storybook?">

Проверьте, что плагин Intlayer добавлен в `viteFinal` или `webpackFinal`. Затем убедитесь, что файлы `*.content.*` соответствуют шаблону `content` в `intlayer.config.ts` (`/src/**` в этом руководстве) и что каждое значение тулбара объявлено как локаль. Stories также нужен декоратор `IntlayerProvider`.

</Question>

<Question title="Можно ли использовать общий переведённый контент в приложении и в Storybook дизайн-системы?">

Да. Каждый компонент хранит контент в файле `.content.ts` рядом с собой, и Storybook читает его тем же хуком `useIntlayer`, что и приложение. Stories не нужна копия переводов: тулбар передаёт локаль в `IntlayerProvider`, и компонент перерисовывается с соответствующим текстом. В монорепозитории положите `intlayer.config.ts` в пакет дизайн-системы.

</Question>

</FAQ>

## Дополнительные ресурсы

- [Справочник по конфигурации Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/configuration.md)
- [Документация по объявлению контента](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/dictionary/content_file.md)
- [Документация CLI Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/ru/cli/index.md)
- [Документация Storybook](https://storybook.js.org/docs)
