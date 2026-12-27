---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Міграція з react-intl (FormatJS) на Intlayer"
description: "Покроково перенесіть React-застосунок з react-intl на Intlayer. useIntl, FormattedMessage і всі компоненти Formatted* продовжують працювати з compat adapter @intlayer/react-intl."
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
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Міграція з react-intl (FormatJS) на Intlayer

## Навіщо переходити з react-intl на Intlayer?

<AccordionGroup>
<Accordion header="Розмір бандла">

У react-intl усі повідомлення локалі передаються в `IntlProvider`, тож кожна сторінка несе весь каталог. Intlayer завантажує лише той контент, який потрібен сторінці. У застосунку TanStack Start (React) з 10 сторінками та 10 мовами у статичному режимі сторінка завантажує **135,0 КБ** JavaScript (gzip) з `react-intlayer` проти 196,7 КБ з `react-intl` і 117,3 КБ без i18n-бібліотеки. Якщо контент розділено за сторінками та мовами, різниця скорочується до 127,8 проти 132,9 КБ ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)). Ці цифри стосуються нативного API `react-intlayer` (крок 7). Адаптер `@intlayer/react-intl` не вимірювався, а виміряні адаптери інших бібліотек (`@intlayer/use-intl`, `@intlayer/lingui`, `@intlayer/react-i18next`) таких значень не досягають.

![JavaScript, завантажений на сторінку, для 13 варіантів i18n у TanStack Start, static і scoped dynamic: від 120,8 КБ з lingo.dev до 199,3 КБ з @intlayer/use-intl, проти 117,3 КБ без i18n](https://github.com/aymericzip/intlayer/blob/main/docs/assets/benchmark/page_weight_tanstack.svg?raw=true)

</Accordion>
<Accordion header="Підтримуваність">

Id повідомлень **типізовані** за вашими словниками, коли ви імпортуєте з `@intlayer/react-intl` (крок 6): хибний id не проходить перевірку типів. Контент можна розміщувати поруч із компонентами, які його використовують.

</Accordion>
<Accordion header="ШІ-агент">

Контент поруч із компонентами **зменшує потрібний контекст** для LLM. Intlayer постачається з **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP-сервером](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**.

</Accordion>
<Accordion header="Автоматизація">

Перекладайте відсутні повідомлення в CI/CD-пайплайні за допомогою обраної вами LLM або у фоні через [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md).

</Accordion>
<Accordion header="Масштабування з не-розробниками">

Intlayer надає self-hosted **[візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)** і **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)**, щоб перекладачі й копірайтери редагували контент у реальному часі.

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки з'явилися ці бібліотеки, прочитайте [історію i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md).

## Стратегії міграції

1. **Compat adapter (рекомендовано для наявних застосунків)**: встановіть `@intlayer/react-intl`. Він надає той самий API, що й `react-intl` (`IntlProvider`, `useIntl`, `FormattedMessage`, `FormattedNumber`, `FormattedDate`, `defineMessages`, `createIntl`…), і віддає повідомлення зі словників Intlayer. ICU MessageFormat, множина, select і rich text-теги працюють як раніше.
2. **Повна міграція**: поступово замінюйте виклики react-intl на `useIntlayer` і файли `.content.ts` поруч із компонентами.

## Зміст

<TOC/>

## Швидка міграція

<Steps>
<Step number={1} title="Швидке налаштування з `intlayer init`">

Запустіть команду `init` у корені вашого проєкту:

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

Вона знаходить `react-intl` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/react-intl`
- переносить `react-intl` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає `reactIntl()` до `vite.config.ts`
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, а потім переходьте до кроку 5.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети Intlayer та адаптер сумісності:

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

> Залиште `react-intl` встановленим: адаптер вказує його як peer dependency і використовує його типи (достатньо `devDependencies`).

</Step>
<Step number={3} title="Налаштування Intlayer">

Спрямуйте правило контенту на ваші наявні файли повідомлень. Каталоги react-intl це плоскі map з id через крапку:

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
      // ICU MessageFormat. 'home.title' → словник `home`, ключ `title`
      format: "react-intl",
      content: ({ locale }) => `./src/lang/${locale}.json`,
    },
  ],
};

export default config;
```

> Перший сегмент кожного id (`home`) стає словником Intlayer, тож кожна сторінка завантажує лише потрібні їй словники. Коли Intlayer записує переклади назад, файл зберігає пласку структуру.

</Step>
<Step number={4} title="Додавання Vite-плагіна">

`reactIntl()` запускає збірку Intlayer і створює аліас `react-intl` на `@intlayer/react-intl`, без змін у вихідних файлах.

```diff fileName="vite.config.ts"
  import { defineConfig } from "vite";
  import react from "@vitejs/plugin-react";
+ import { reactIntl } from "@intlayer/react-intl/plugin";

  export default defineConfig({
-   plugins: [react()],
+   plugins: [react(), reactIntl()],
  });
```

> Використовуєте інший бандлер? Перейменуйте імпорти на `@intlayer/react-intl` (див. крок 6) і використовуйте плагін Intlayer для вашого бандлера, наприклад `withIntlayer` з `next-intlayer/server` для Next.js.

</Step>
<Step number={5} title="Більше не передавайте повідомлення в IntlProvider">

`IntlProvider` продовжує працювати, але повідомлення тепер завантажує Intlayer. Видаліть prop `messages` та імпорт каталогу:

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

> Якщо `messages` усе ще передається, його буде проігноровано, а в режимі розробки з'явиться попередження.

</Step>
</Steps>

Ваші компоненти продовжують працювати без змін (про типізовані id див. крок 6):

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

## Повна міграція

<Steps>
<Step number={6} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Плагін Vite уже налаштовує аліаси. Перейменуйте імпорти, щоб зробити залежність явною та типізувати id повідомлень за вашими словниками:

| До                                              | Після                                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| `import { IntlProvider } from 'react-intl'`     | `import { IntlProvider } from '@intlayer/react-intl'`     |
| `import { useIntl } from 'react-intl'`          | `import { useIntl } from '@intlayer/react-intl'`          |
| `import { FormattedMessage } from 'react-intl'` | `import { FormattedMessage } from '@intlayer/react-intl'` |
| `import { defineMessages } from 'react-intl'`   | `import { defineMessages } from '@intlayer/react-intl'`   |
| `import { createIntl } from 'react-intl'`       | `import { createIntl } from '@intlayer/react-intl'`       |

</Step>
<Step number={7} title="Перенесення контенту у файли .content.ts" isOptional={true}>

Нові компоненти можуть використовувати нативний контент Intlayer поруч із наявними викликами react-intl:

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
<Step number={8} title="Увімкнення перекладу за допомогою ШІ" isOptional={true}>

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

Заповнені переклади записуються назад у ваші JSON-файли. Налаштування ШІ описано в [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

</Step>
</Steps>

## Що можна видалити після міграції

| Файл / шаблон                              | Чому більше не потрібен                                                |
| ------------------------------------------ | ---------------------------------------------------------------------- |
| Prop `messages` і завантаження каталогу    | Словники компілює й завантажує Intlayer.                               |
| Крок `formatjs compile`                    | Intlayer розбирає ICU-повідомлення безпосередньо з JSON-файлів.        |
| Генерація id через `babel-plugin-formatjs` | Використовуйте явні id через крапку, щоб кожен id відповідав словнику. |

## Налаштування TypeScript

Додайте згенеровані типи до `tsconfig.json`:

```diff fileName="tsconfig.json"
  {
    "include": [
      // ... your existing paths
+     ".intlayer/**/*.ts",
    ],
  }
```

## Налаштування Git

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чому мої повідомлення react-intl відсутні після міграції на Intlayer?">

Перевірте id повідомлень. Перший сегмент id до крапки називає словник, тож `home.title` читає `title` у `home`. Id, згенеровані `babel-plugin-formatjs`, це хеші, які не збігаються з жодним записом у ваших каталогах. Задайте кожному повідомленню явний id із крапками. Відсутнє повідомлення переходить на `defaultMessage`, а потім на id.

</Question>

<Question title="Чи можна мігрувати з react-intl у проєкті Next.js або Webpack?">

Так, з одним додатковим кроком. `reactIntl()` охоплює лише Vite, тому в інших випадках перейменуйте імпорти з `react-intl` на `@intlayer/react-intl` і додайте плагін Intlayer для вашого bundler, щоб будувати словники, наприклад `withIntlayer` з `next-intlayer/server` для Next.js.

</Question>

<Question title="Чи залишати IntlProvider після міграції з react-intl?">

Так. `IntlProvider` і далі дає компонентам локаль і налаштування форматування, тому передавайте `locale` та `defaultLocale`, як раніше. Зникає лише prop `messages`: Intlayer завантажує повідомлення зі своїх словників, ігнорує цей prop і попереджає під час розробки. Після цього можна видалити код, який імпортував по одному каталогу на локаль.

</Question>

</FAQ>

## Go Further

- [Compat adapter для react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md)
- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [Intlayer з Vite та React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [Міграція з react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_react-i18next_to_intlayer.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
