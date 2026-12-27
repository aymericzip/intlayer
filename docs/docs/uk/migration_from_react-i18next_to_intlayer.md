---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з react-i18next на Intlayer"
description: "Покроково перенесіть застосунок React чи Next.js з react-i18next на Intlayer, почавши з адаптерів сумісності, щоб нічого не зламати."
keywords:
  - react-i18next
  - i18next
  - intlayer
  - migration
  - internationalization
  - i18n
  - Next.js
  - React
  - JavaScript
slugs:
  - doc
  - migration
  - react-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Міграція з react-i18next / i18next на Intlayer

## Чому варто перейти з react-i18next / i18next на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не цілі JSON-файли. У статичній збірці TanStack Start (React) бібліотека `react-intlayer` важить **4,8 КіБ** у gzip проти 20,0 КіБ у `react-i18next` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/tanstack.md)).

![Розмір бібліотеки в TanStack Start (React), gzip: 4,8 КіБ у react-intlayer, 3,7 у lingui, 13,0 у use-intl і 20,0 у react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle-react.svg?raw=true)

</Accordion>
<Accordion header="Легкість обслуговування">

Контент з областю видимості **спрощує підтримку** великих застосунків: дублюйте або видаляйте папку фічі, не переглядаючи всю codebase контенту. Intlayer також **повністю типізований**, що допомагає зберігати контент точним.

Intlayer також має **найактивнішу розробку** в екосистемі i18n: швидкі виправлення, регулярні нові адаптери для фреймворків і core API, що вдосконалюється за відгуками з продакшену.

</Accordion>
<Accordion header="AI Agent">

Колокація контенту **зменшує контекст**, потрібний LLM. **CLI** для пошуку відсутніх перекладів, **[LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**, **[MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)** та **[agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)** також покращують досвід розробки з ШІ-агентами.

- [LSP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)
- [MCP](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)
- [agent skills](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)

</Accordion>
<Accordion header="Автоматизація">

Використовуйте автоматизацію для перекладу у вашому CI/CD pipeline, використовуючи LLM на ваш вибір за вартість вашого AI провайдера. Intlayer також пропонує **компілятор** для автоматизації видобутку вмісту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для допомоги **перекладу у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих JSON файлів до компонентів може привести до проблем продуктивності та реактивності. Intlayer оптимізує завантаження вашого вмісту під час збирання.

</Accordion>
<Accordion header="Масштабування з не-розробниками">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегії міграції

Існують дві взаємодоповнюючі стратегії для переходу з `react-i18next` / `i18next` на Intlayer:

1. **Compat adapter (рекомендується для існуючих додатків)**: Встановіть `@intlayer/react-i18next` (для React компонентів) та/або `@intlayer/i18next` (для основного екземпляра `i18n`). Ці пакети надають **той самий API**, що й `react-i18next` / `i18next`, але делегують всю роботу перекладу Intlayer під капотом. Ви зберігаєте існуючі виклики `useTranslation`, `Trans`, `withTranslation`, `i18next.t()`, єдиною змією є шлях імпорту.

2. **Повна міграція**: Поступово замінюйте `react-i18next` API на нативні хуки Intlayer (`useIntlayer`, `IntlayerProvider`) і розміщуйте вміст у файлах `.content.ts` поряд із ваші компонентами.

Цей посібник спочатку охоплює **Стратегію 1** (drop-in compat adapter), а потім розглядає необов'язкову повну міграцію.

## Зміст

<TOC/>

## Швидка міграція

Наступні кроки, мінімум необхідний для запуску вашої існуючої програми `react-i18next` на Intlayer без змін коду.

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

Вона знаходить `react-i18next` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптери `@intlayer/react-i18next` і `@intlayer/i18next`
- переносить `react-i18next` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- додає плагін адаптера до `vite.config.ts` або `next.config.ts`
- не чіпає ваші маршрути, провайдери та layouts

З прапорцем `--interactive` можна також додати додаткові інструменти: переклад за допомогою ШІ, workflows GitHub Actions, skills для агентів, MCP-сервер, розширення VS Code і Studio.

> ШІ-агенти та CI-завдання не можуть відповідати на запитання в терміналі: запускайте `npx intlayer init` без `--interactive`.

Команда пропускає те, що вже налаштовано, тож її можна безпечно запускати повторно. Усі опції та підкоманди описано в [довідці до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md).

- [Довідка до команди `init`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/init.md)

Якщо ви запустили `init`, кроки 2–4 уже виконано: перевірте створені файли, щоб завершити швидку міграцію.

</Step>
<Step number={2} title="Встановлення пакетів Intlayer">

Встановіть основні пакети Intlayer та адаптери сумісності:

```bash packageManager="npm"
npm install intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer react-intlayer @intlayer/react-i18next @intlayer/i18next
```

> Залиште `react-i18next` та `i18next` встановленими: адаптери вказують їх як peer dependencies і використовують їхні типи (достатньо `devDependencies`).

</Step>
<Step number={3} title="Налаштування Intlayer">

Команда `intlayer init` створює початковий файл `intlayer.config.ts`. Оновіть його, вказавши ваші поточні локалі, і спрямуйте правило контенту на ваші файли повідомлень:

```typescript fileName="intlayer.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { Locales, type IntlayerConfig } from "intlayer";

const config: IntlayerConfig = {
  internationalization: {
    locales: [
      Locales.ENGLISH,
      Locales.FRENCH,
      Locales.SPANISH,
      // Додайте всі ваші існуючі локалі тут
    ],
    defaultLocale: Locales.ENGLISH,
  },
  content: [
    {
      // відповідає синтаксису заповнювачів react-i18next: {{name}}
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль зі шляхом до її JSON-файлу від кореня проєкту. Intlayer відстежує ці файли під час розробки. Опція `format: 'i18next'` гарантує коректний розбір плейсхолдерів на кшталт `{{name}}`.

</Step>
<Step number={4} title="Додавання плагіна Intlayer до вашого Bundler">

Обгорніть вашу існуючу конфігурацію bundler за допомогою плагіна сумісності. Він компонує основний плагін Intlayer, налаштовує моніторинг вмісту та, що критично, **інжектує псевдоніми модулів** так, щоб ваші існуючі виклики `import … from 'react-i18next'` (та `'i18next'`) були прозоро перенаправлені на `@intlayer/react-i18next` / `@intlayer/i18next` під час побудови. Жодних змін вихідних файлів не потрібно.

**Для Vite:**

```typescript fileName="vite.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { reactI18nextVitePlugin } from "@intlayer/react-i18next/plugin";

export default defineConfig({
  plugins: [react(), reactI18nextVitePlugin()],
});
```

> `reactI18nextVitePlugin()` обгортає плагін `intlayer()` від `vite-intlayer` та додає псевдоніми `react-i18next` / `i18next`. Використання звичайного плагіна `intlayer()` від `vite-intlayer` компілює словники, але **не** додає ці псевдоніми, тоді вам потрібно було б вручну перейменувати імпорти на `@intlayer/*` (див. крок 5).

**Для Next.js:**

Якщо ви використовуєте `next-i18next` (інтеграція Pages Router), встановіть `@intlayer/next-i18next` та `next-intlayer`:

```bash packageManager="npm"
npm install @intlayer/next-i18next next-intlayer
```

Потім додайте плагін сумісності до вашого `next.config.ts` (він інжектує псевдоніми `next-i18next` / `react-i18next` / `i18next`):

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = {/* ваші параметри */};

export default withIntlayer(nextConfig);
```

> **Вам більше не потрібен `i18next.init()` або ручне завантаження провайдера.** Intlayer компілює всі словники під час **побудови**, тому немає кроку завантаження під час виконання. Провайдер з псевдонімом обробляє ініціалізацію за вас.

</Step>

</Steps>

Це все для швидкої міграції. Ваша програма тепер працює на Intlayer, зберігаючи кожний імпорт та API `react-i18next`.

> **Типізовані ключі перекладів.** Після компіляції словників імпортуйте `useTranslation` з `@intlayer/react-i18next` та ваш екземпляр i18next (для `getFixedT`) з `@intlayer/i18next` (див. крок 5), щоб типізувати їх за вашим контентом: IDE автодоповнює ключі, а хибні шляхи дають помилки TypeScript під час збірки. Незмінені імпорти з `react-i18next` / `i18next` зберігають типи оригінальної бібліотеки. Інше налаштування не потрібне.
>
> ```tsx
> // 'about', зареєстрований ключ словника → t() приймає лише правильні крапкові шляхи
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ автодоповнення
> t("does.not.exist"); // ✗ помилка TypeScript
>
> // На стороні сервера (екземпляр i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ типізовано
> ```

## Повна міграція

Наведені нижче кроки є необов'язковими і можуть виконуватися поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли вмісту, переклад з використанням AI та інше.

<Steps>
<Step number={5} title="Явне перейменування імпорту (необов'язково)" isOptional={true}>

Плагіни Intlayer вже обробляють aliasing на рівні bundler. Якщо ви віддаєте перевагу явній вказівці залежності у своїх файлах, ви можете перейменувати імпорти вручну:

| Раніше                                             | Після                                                        |
| -------------------------------------------------- | ------------------------------------------------------------ |
| `import { useTranslation } from 'react-i18next'`   | `import { useTranslation } from '@intlayer/react-i18next'`   |
| `import { Trans } from 'react-i18next'`            | `import { Trans } from '@intlayer/react-i18next'`            |
| `import { withTranslation } from 'react-i18next'`  | `import { withTranslation } from '@intlayer/react-i18next'`  |
| `import { I18nextProvider } from 'react-i18next'`  | `import { I18nextProvider } from '@intlayer/react-i18next'`  |
| `import { initReactI18next } from 'react-i18next'` | `import { initReactI18next } from '@intlayer/react-i18next'` |
| `import i18next from 'i18next'`                    | `import i18next from '@intlayer/i18next'`                    |
| `import { createInstance } from 'i18next'`         | `import { createInstance } from '@intlayer/i18next'`         |
| `import { t } from 'i18next'`                      | `import { t } from '@intlayer/i18next'`                      |

Для Next.js (`next-i18next`):

| Раніше                                                                         | Після                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |

</Step>
<Step number={6} title="Увімкнення автоматизованого перекладу з AI" isOptional={true}>

Коли Intlayer буде підключено, використовуйте його CLI для автоматичного заповнення відсутніх перекладів:

```bash packageManager="npm"
# Тест на відсутні переклади (додайте в CI)
npx intlayer test

# Заповнити відсутні переклади за допомогою AI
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

Додайте конфігурацію AI до `intlayer.config.ts`:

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
      format: "i18next",
      content: ({ locale }) => `./src/locales/${locale}.json`,
      splitKeys: true,
    },
  ],
};

export default config;
```

> Див. [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md) для всіх доступних опцій.

- [документацію Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)

</Step>

</Steps>

## Що можна видалити після міграції

Після того як адаптери сумісності будуть на місці, наступний boilerplate `react-i18next` / `i18next` можна видалити:

| Файл / шаблон                            | Чому більше це не потрібно                                                                                                         |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `i18next.init()` calls                   | Інтлейєр автоматично ініціалізує все; немає етапу завантаження під час виконання.                                                  |
| `I18nextProvider` / `initReactI18next`   | Плагін Intlayer обробляє впровадження та завантаження під капотом.                                                                 |
| JSON language bundles (`locales/*.json`) | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити. |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `my-component.content.ts` поруч з `MyComponent.tsx`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує модульне розширення для забезпечення повної TypeScript intellisense для ваших ключів перекладу. Переконайтесь, що ваш `tsconfig.json` включає автоматично генеровані типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включити автоматично генеровані типи
  ],
}
```

## Конфігурація Git

Додайте сформовану директорію Intlayer до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ігнорувати файли, генеровані Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Як зробити lazy loading перекладів після міграції з react-i18next?">

`i18next-http-backend` більше не потрібен, а `loadNamespaces()` в адаптері нічого не робить. Intlayer розділяє контент за словниками під час збирання. Щоб завантажувати кожну локаль на вимогу, задайте `dictionary.importMode` як `'dynamic'` в `intlayer.config.ts`. Динамічний режим спирається на Suspense, тому залиште межу `<Suspense>` навколо перекладених компонентів.

</Question>

<Question title="Чи можна використовувати useIntlayer та useTranslation з react-i18next в одному застосунку?">

Так. Коли адаптер підключено, обидва hooks читають словники Intlayer, тож можна мігрувати по одному компоненту. Наявні компоненти залишають `useTranslation`, а нові оголошують файл `.content.ts` і викликають `useIntlayer` з `react-intlayer`. Коли переносите простір імен, видаліть його записи з JSON, щоб кожен ключ оголошувало єдине джерело.

</Question>

<Question title="Чи перезапише AI-переклад мої наявні JSON-файли react-i18next?">

`intlayer fill` за замовчуванням працює в режимі `complete`: додає відсутнє та залишає наявні переклади без змін. Він записує у ваші JSON-файли та зберігає порядок ключів, вкладеність і відступи. `--mode review` також переглядає наявні ключі. Див. [команду `fill`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/fill.md).

</Question>

</FAQ>

## Йди далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Intlayer with React](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_vite+react.md)
- [Intlayer with Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_16.md)
