---
createdAt: 2026-03-20
updatedAt: 2026-12-26
priority: 6
title: "Storybook i18n - Повний посібник з перекладу вашого застосунку"
description: "Налаштування Intlayer у Storybook: багатомовні декоратори історій і зміна локалі з тим самим типізованим контентом, що й у застосунку."
keywords:
  - Інтернаціоналізація
  - Документація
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
    changes: "Правила контенту замість `contentDir` і `compiler.output`"
  - version: 8.9.0
    date: 2026-05-04
    changes: "Оновлення використання API useIntlayer у Solid для прямого доступу до властивостей"
  - version: 8.4.5
    date: 2026-03-20
    changes: "Init doc"
author: aymericzip
---

# Intlayer зі Storybook

## Зміст

<TOC/>

## Чому варто обрати Intlayer, а не альтернативи?

Порівняно з `storybook-react-i18next` або `i18next`, Intlayer має такі вбудовані оптимізації:

<AccordionGroup>
<Accordion header="Повна підтримка Storybook">

**Багатомовні декоратори історій**, **перемикання локалі** та все необхідне для масштабування інтернаціоналізації (i18n) на всю дизайн-систему.

</Accordion>
<Accordion header="Розмір бандлу">

Замість великих файлів JSON сторінки завантажують лише потрібний вміст, що допомагає **зменшити розмір бандлу і сторінок**.

</Accordion>
<Accordion header="Підтримуваність">

Вміст розділений за функціями, що **полегшує підтримку** великих застосунків: копіюйте або видаляйте папку функції, не переглядаючи всю кодову базу вмісту. Крім того, вміст **повністю типізований**.

</Accordion>
<Accordion header="Агент AI">

Розміщення вмісту поруч із компонентами **зменшує контекст**, потрібний великій мовній моделі (LLM). **CLI** для перевірки відсутніх перекладів, а також **LSP**, **MCP** і **agent skills** роблять роботу (DX) для агентів ШІ зручнішою.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

Перекладайте у своєму CI/CD-конвеєрі за допомогою обраної LLM за тарифами вашого постачальника ШІ. **Компілятор** автоматизує екстракцію вмісту, а Intlayer Studio допомагає **перекладати у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Великі файли JSON, підключені до компонентів, можуть погіршувати продуктивність і реактивність. Intlayer оптимізує завантаження вмісту під час збірки.

</Accordion>
<Accordion header="Співпраця з не-розробниками">

**Візуальний редактор із самостійним хостингом** та **Intlayer Studio** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним вмістом разом із вами в **реальному часі**. Вміст можна зберігати локально та/або віддалено.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

![Візуальний редактор: вибраний у додатку текст і його значення англійською, французькою та іспанською в бічній панелі](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/editor.svg?raw=true)

</Accordion>
</AccordionGroup>

## Чому варто використовувати Intlayer зі Storybook?

Storybook слугує для ізольованої розробки та документування UI-компонентів. З Intlayer ви можете:

- **Переглядати кожну локаль** у канвасі за допомогою перемикача на панелі інструментів.
- **Виявляти відсутні переклади** до продакшну.
- **Документувати багатомовні компоненти** з типізованим вмістом замість захардкоджених рядків.

## Покрокове налаштування

<Tabs>
<Tab value="Vite Setup">

<Steps>
<Step number={1} title="Встановлення залежностей">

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

| Пакет            | Роль                                                        |
| ---------------- | ----------------------------------------------------------- |
| `intlayer`       | Ядро - конфігурація, компіляція вмісту, CLI                 |
| `react-intlayer` | Зв’язки React - `IntlayerProvider`, хук `useIntlayer`       |
| `vite-intlayer`  | Плагін Vite - відстежує та компілює файли декларації вмісту |

</Step>
<Step number={2} title="Створення конфігурації Intlayer">

Створіть `intlayer.config.ts` у корені проєкту (або пакета вашої дизайн-системи):

```typescript fileName="intlayer.config.ts" codeFormat="typescript"
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // додайте більше локалей за потреби
    ],
    defaultLocale: Locales.ENGLISH,
  },
  // Необов'язково: шукати файли *.content.ts лише в ./src
  content: [{ content: "/src/**/*.content.*" }],
};

export default config;
```

> Усі опції описані в довіднику з конфігурації.

- [довіднику з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Step>
<Step number={3} title="Додавання плагіна Vite до Storybook">

Розширте конфігурацію Vite у Storybook плагіном `intlayer()` через хук `viteFinal`:

```typescript fileName=".storybook/main.ts" codeFormat="typescript"
import type { StorybookConfig } from "@storybook/react-vite";
import { defineConfig, mergeConfig } from "vite";
import { intlayer } from "vite-intlayer";

const config: StorybookConfig = {
  stories: ["../src/**/*.stories.@(js|jsx|ts|tsx)"],
  addons: [
    "@storybook/addon-essentials",
    // …інші аддони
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

`intlayer()` відстежує ваші файли `*.content.ts` і перебудовує словники, коли вони змінюються.

</Step>
<Step number={4} title="Додавання декоратора `IntlayerProvider` та панелі інструментів локалей">

У файлі `preview` обгорніть кожну історію в `IntlayerProvider` і додайте перемикач локалей на панель інструментів:

```tsx fileName=".storybook/preview.tsx" codeFormat="typescript"
import type { Preview, StoryContext } from "@storybook/react";
import { IntlayerProvider } from "react-intlayer";

const preview: Preview = {
  // Обгортаємо кожну історію в IntlayerProvider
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

  // Додаємо перемикач локалей на панель інструментів Storybook
  globalTypes: {
    locale: {
      description: "Активна локаль",
      defaultValue: "en",
      toolbar: {
        title: "Локаль",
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

> Значення `locale` повинні відповідати локалям, оголошеним у вашому `intlayer.config.ts`.

</Step>
</Steps>
</Tab>
<Tab value="Webpack Setup">
<Steps>
<Step number={1} title="Встановлення залежностей">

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
<Step number={2} title="Створення конфігурації Intlayer">

Створіть `intlayer.config.ts` у корені вашого проекту:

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
<Step number={3} title="Налаштування Webpack для Storybook">

Зі збирачем Webpack (наприклад, `@storybook/react-webpack5`) додайте плагін Intlayer через `webpackFinal`:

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
<Step number={4} title="Додавання декоратора `IntlayerProvider` та панелі інструментів локалей">

Додайте той самий декоратор і ту саму глобальну змінну локалі в `.storybook/preview.tsx`:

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
      description: "Активна локаль",
      defaultValue: "en",
      toolbar: {
        title: "Локаль",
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

## Оголошення вмісту

Створіть файл `*.content.ts` поруч із кожним компонентом. Intlayer знайде його під час компіляції.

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

> Інші формати та функції описані в документації з оголошення вмісту.

- [документацію з оголошення вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

## Використання `useIntlayer` у компоненті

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
      Копіювати
    </button>
  );
};
```

`useIntlayer` повертає словник для локалі найближчого `IntlayerProvider`. Зміна локалі на панелі інструментів перемальовує історію з цим перекладом.

## Написання історій (Stories) для інтернаціоналізованих компонентів

З налаштованим декоратором історії не потрібно змінювати. Панель інструментів задає локаль усього канвасу:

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

/** Стандартна історія - змініть локаль на панелі інструментів, щоб переглянути переклади. */
export const Default: Story = {
  args: {
    content: "npm install intlayer react-intlayer",
  },
};

/** Відображає кнопку всередині блоку коду, поширений випадок використання в реальному житті. */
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

> Історії успадковують глобальну змінну `locale` з панелі інструментів, тож кожну локаль можна перевірити, не чіпаючи код історій.

## Тестування перекладів в історіях

Використовуйте функції `play` у Storybook, щоб перевіряти перекладений текст, що відображається для певної локалі:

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

    // Перевірка, чи має кнопка непусту доступну назву
    await expect(button).toHaveAccessibleName();
    // Перевірка, чи кнопка не заблокована
    await expect(button).not.toBeDisabled();
    // Перевірка доступності з клавіатури
    button.focus();
    await expect(button).toHaveFocus();
  },
};
```

## Поширені запитання

<FAQ>

<Question title="Як переглянути мови з письмом справа наліво, як-от арабську, у Storybook?">

Додайте локаль в `intlayer.config.ts` та в `items` панелі інструментів, а потім задайте напрямок тексту у своєму decorator через `getHTMLTextDir`:

```tsx fileName=".storybook/preview.tsx"
import { getHTMLTextDir } from "intlayer";

<IntlayerProvider locale={locale}>
  <div dir={getHTMLTextDir(locale)}>
    <Story />
  </div>
</IntlayerProvider>;
```

</Question>

<Question title="Чому мої переклади не відображаються в Storybook?">

Переконайтеся, що плагін Intlayer додано в `viteFinal` або `webpackFinal`. Потім перевірте, що ваші файли `*.content.*` відповідають шаблону `content` в `intlayer.config.ts` (`/src/**` у цьому посібнику) і що кожне значення панелі інструментів є оголошеною локаллю. Stories також потребують decorator з `IntlayerProvider`.

</Question>

<Question title="Чи можна спільно використовувати перекладений контент у застосунку та Storybook дизайн-системи?">

Так. Кожен компонент зберігає контент у файлі `.content.ts` поруч, а Storybook читає його тим самим hook `useIntlayer`, що й застосунок. Stories не потребують копії перекладів: панель інструментів передає локаль в `IntlayerProvider`, і компонент перерендерюється з відповідним текстом. У monorepo розмістіть `intlayer.config.ts` у пакеті дизайн-системи.

</Question>

</FAQ>

## Додаткові ресурси

- [Довідник з конфігурації Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)
- [Документація з оголошення вмісту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)
- [Документація Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Документація Storybook](https://storybook.js.org/docs)
