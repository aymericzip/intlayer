---
createdAt: 2026-11-23
updatedAt: 2026-12-27
priority: 7
title: "Міграція з Lingui на Intlayer"
description: "Покроково перенесіть React-застосунок з Lingui на Intlayer. Макроси Lingui, useLingui та <Trans> продовжують працювати з compat adapter @intlayer/lingui."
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
    changes: "Налаштування макросів через `@rolldown/plugin-babel` для `@vitejs/plugin-react` 6. Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.8.5
    date: 2026-11-23
    changes: "Init history"
author: aymericzip
---

# Міграція з Lingui на Intlayer

## Навіщо переходити з Lingui на Intlayer?

<AccordionGroup>
<Accordion header="Розмір бандла">

Lingui завантажує один скомпільований каталог на локаль з усіма повідомленнями застосунку. Intlayer розбиває контент за словниками й віддає лише те, що використовує кожна сторінка.

У статичній збірці TanStack Start (React) сторінка завантажує **135,0 КБ** JavaScript у gzip з `react-intlayer` проти 181,6 КБ з Lingui. Якщо контент розбито за сторінками та локалями, сторінка з Lingui легша: 121,8 КБ проти 127,8 КБ ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)).

</Accordion>
<Accordion header="Підтримуваність">

Словники Intlayer **повністю типізовані** й можуть лежати поруч із компонентами, які їх використовують. Не потрібно пам'ятати про крок `compile`: словники збирає плагін бандлера, а файлам `.content.ts` не потрібен і `extract`.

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

1. **Compat adapter (рекомендовано для наявних застосунків)**: встановіть `@intlayer/lingui`. Він надає той самий API, що й `@lingui/core` та `@lingui/react` (`i18n`, `setupI18n`, `I18nProvider`, `useLingui`, `Trans`), і віддає повідомлення зі словників Intlayer. Ваші макроси (`` t`…` ``, `<Trans>`, `msg`, `plural`) компілюються так само, як і раніше.
2. **Повна міграція**: поступово замінюйте виклики Lingui на `useIntlayer` і файли `.content.ts` поруч із компонентами.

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

Вона знаходить Lingui і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптер `@intlayer/lingui`
- переносить Lingui до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- перенаправляє імпорт Vite-плагіна Lingui на `@intlayer/lingui/plugin`
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, щоб завершити швидку міграцію.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть пакети Intlayer та адаптер сумісності:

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

> Залиште встановленими `@lingui/core`, `@lingui/react` (≥ 6.3) і плагін макросів (`@lingui/babel-plugin-lingui-macro` або `@lingui/swc-plugin`). Макроси й далі виконуються, а packages Lingui надають типи TypeScript.

</Step>
<Step number={3} title="Налаштування Intlayer">

Intlayer читає ваші каталоги Lingui як джерело істини. За стандартної структури Lingui (`src/locales/{locale}/messages.po`) спрямуйте на них правило контенту:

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

<Accordion header="Використання JSON-каталогів">

З `@lingui/format-json` спрямуйте правило на JSON-файли:

```typescript fileName="intlayer.config.ts"
// ...
content: {
  format: "lingui",
  content: ({ key, locale }) => `./src/locales/${locale}/${key}.json`,
},
```

</Accordion>

> Використовуйте явні id повідомлень (`t({ id: "hero.title", message: "Welcome" })` або `<Trans id="hero.title">`). Id, згенеровані з вихідного тексту, не зіставляються з каталогами.

</Step>
<Step number={4} title="Заміна Vite-плагіна Lingui">

Замініть `@lingui/vite-plugin` на `@intlayer/lingui/plugin`. Ім'я залишається `lingui()`: плагін запускає збірку Intlayer і створює аліаси `@lingui/core` та `@lingui/react` на `@intlayer/lingui`, без змін у вихідних файлах.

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

> Залиште плагін макросів у React-плагіні (Babel або `@lingui/swc-plugin`), щоб макроси компілювалися у виклики `i18n._()` до того, як Intlayer їх обробить.

У `@vitejs/plugin-react` 6 (Vite 8) немає опції `babel`. Натомість запускайте плагін макросів через `@rolldown/plugin-babel`:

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

> Плагін макросів читає `lingui.config.js` і без нього завершується помилкою: збережіть цей файл, навіть якщо `lingui compile` більше не потрібен.

</Step>
</Steps>

Ваші компоненти продовжують працювати без змін:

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

Зміна локалі, як і раніше, виконується через `i18n.activate(locale)`, який оновлює всіх споживачів `useLingui()`.

## Повна міграція

<Steps>
<Step number={5} title="Видалення завантаження каталогів у runtime" isOptional={true}>

Тепер повідомлення беруться зі словників Intlayer, скомпільованих під час збірки. Виклики `i18n.load()` / `i18n.loadAndActivate()` слугують лише fallback, а `i18n.load()` виводить попередження в режимі розробки. Замініть їх на `i18n.activate(locale)` і приберіть крок `lingui compile`. Залиште `lingui extract` для збирання нових id повідомлень.

</Step>
<Step number={6} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Vite-плагін уже налаштовує аліаси. Щоб зробити залежність явною:

| До                                                 | Після                                                 |
| -------------------------------------------------- | ----------------------------------------------------- |
| `import { i18n } from '@lingui/core'`              | `import { i18n } from '@intlayer/lingui'`             |
| `import { setupI18n } from '@lingui/core'`         | `import { setupI18n } from '@intlayer/lingui'`        |
| `import { I18nProvider } from '@lingui/react'`     | `import { I18nProvider } from '@intlayer/lingui'`     |
| `import { useLingui, Trans } from '@lingui/react'` | `import { useLingui, Trans } from '@intlayer/lingui'` |

</Step>
<Step number={7} title="Перенесення контенту у файли .content.ts" isOptional={true}>

Нові компоненти можуть використовувати нативний контент Intlayer поруч із наявними викликами Lingui:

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

Заповнені переклади записуються назад у ваші каталоги Lingui. Налаштування ШІ описано в [документації CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md).

</Step>
</Steps>

## Що можна видалити після міграції

| Файл / шаблон                                   | Чому більше не потрібен                                   |
| ----------------------------------------------- | --------------------------------------------------------- |
| `i18n.load()` / динамічні імпорти каталогів     | Словники компілює й завантажує Intlayer.                  |
| `lingui compile` і скомпільовані `.js`-каталоги | Intlayer збирає словники безпосередньо з ваших каталогів. |
| `@lingui/vite-plugin`                           | Замінено на `lingui()` з `@intlayer/lingui/plugin`.       |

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

<Question title="Чому мої повідомлення Lingui показують вихідний текст після міграції на Intlayer?">

Найчастіше повідомлення не має явного id. Id, які Lingui генерує з вихідного тексту, не резолвляться за каталогами, тому адаптер повертає вихідне повідомлення. Напишіть `t({ id: "hero.title", message: "Welcome" })` або `<Trans id="hero.title">`, а потім запустіть `lingui extract`, щоб оновити каталоги.

</Question>

<Question title="Чи потрібні ще lingui extract і lingui compile після міграції?">

Залиште `lingui extract`: він і далі збирає нові id повідомлень у ваші каталоги. `lingui compile` приберіть, оскільки Intlayer будує словники безпосередньо з каталогів PO або JSON. Також залиште `lingui.config.js` та плагін макросів, бо макроси все одно мають компілюватися у виклики `i18n._()`.

</Question>

<Question title="Як використовувати @intlayer/lingui з Vite 8 та @vitejs/plugin-react 6?">

Версія 6 `@vitejs/plugin-react` прибрала опцію `babel`, тому запускайте плагін макросів Lingui через `@rolldown/plugin-babel` і додайте після нього `lingui()` з `@intlayer/lingui/plugin`:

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

- [Compat adapter для Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md)
- [Правила контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md)
- [Intlayer з Vite та React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [Візуальний редактор Intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
