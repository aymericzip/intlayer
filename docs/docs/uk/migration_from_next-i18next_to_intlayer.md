---
createdAt: 2026-06-05
updatedAt: 2026-12-26
priority: 7
title: "Міграція з next-i18next на Intlayer"
description: "Покроково перенесіть застосунок Next.js з next-i18next на Intlayer, почавши з адаптера @intlayer/next-i18next, щоб нічого не зламати."
keywords:
  - next-i18next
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
  - next-i18next
history:
  - version: 10.0.0
    date: 2026-12-19
    changes: "Файли повідомлень читаються правилом контенту замість плагіна `syncJSON` / `syncPO`"
  - version: 9.0.0
    date: 2026-06-05
    changes: "Init history"
author: aymericzip
---

# Перехід від next-i18next до Intlayer

## Чому мігрувати з next-i18next на Intlayer?

<AccordionGroup>
<Accordion header="Розмір bundle">

Завантажуйте лише той контент, який потрібен сторінці, а не цілі JSON-файли. У статичній збірці Next.js бібліотека `next-intlayer` важить **5,2 КіБ** у gzip проти 21,3 КіБ у `next-i18next` ([бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/nextjs.md)).

![Розмір бібліотек у gzip у статичній збірці Next.js: next-intlayer 5,2 КіБ, lingui 12,2, next-intl 13,2, next-i18next 21,3](https://github.com/aymericzip/intlayer/blob/main/docs/assets/readme/bundle.svg?raw=true)

</Accordion>
<Accordion header="Зручність супроводження">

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

Використовуйте автоматизацію для перекладу у вашому CI/CD pipeline, використовуючи LLM на ваш вибір за вартість вашого AI-провайдера. Intlayer також пропонує **компілятор** для автоматизації екстракції контенту, а також [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md) для допомоги в **перекладі у фоновому режимі**.

- [веб-платформу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
<Accordion header="Продуктивність">

Підключення великих JSON-файлів до компонентів може призвести до проблем із продуктивністю та реактивністю. Intlayer оптимізує завантаження вашого контенту під час збирання.

</Accordion>
<Accordion header="Масштабування з non-dev">

**[Візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) на власному сервері** та **[Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)** дають змогу перекладачам, копірайтерам і колегам керувати багатомовним контентом у **реальному часі**. Контент можна зберігати локально, віддалено або і так, і так.

- [редактор інтерфейсу](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)

</Accordion>
</AccordionGroup>

> Щоб зрозуміти, звідки взялися ці бібліотеки, прочитайте історію i18n у JavaScript.

- [Історія i18n у JavaScript](https://github.com/aymericzip/intlayer/blob/main/docs/blog/uk/history_of_i18n.md)

## Стратегії міграції

Оскільки `next-i18next` обертає `react-i18next` та `i18next`, існують дві взаємодоповнювальні стратегії для міграції на Intlayer:

1. **Адаптер сумісності (рекомендується для існуючих додатків)**: Встановіть `@intlayer/next-i18next`, `@intlayer/react-i18next` та `@intlayer/i18next`. Ці пакети експортують **точно такий же API**, як їхні аналоги, але делегують всю роботу перекладу Intlayer під капотом. Ви зберігаєте існуючі виклики `useTranslation`, `appWithTranslation`, `serverSideTranslations` та маршрутизацію Next.js Pages без змін, єдиною змінею є ініціалізація.

2. **Повна міграція**: Поступово замініть API `next-i18next` на нативні гаки Intlayer (`useIntlayer`) та розташуйте контент у файлах `.content.ts` поряд з вашими компонентами.

Цей посібник спочатку охоплює **Стратегію 1** (адаптер типу "plug-and-play"), а потім проводить вас через опціональну повну міграцію.

## Зміст

<TOC/>

## Швидка міграція

Наступні кроки - це мінімум, необхідний для запуску вашого існуючого додатка Next.js Pages Router на Intlayer без змін коду в ваших сторінках та компонентах.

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

Вона знаходить `next-i18next` і підключає Intlayer за нею, не змінюючи ваші компоненти:

- встановлює Intlayer і адаптери `@intlayer/next-i18next`, `@intlayer/react-i18next` і `@intlayer/i18next`
- переносить `next-i18next` до `devDependencies`, бо адаптер займає її місце в бандлі
- створює `intlayer.config.ts` з [правилом контенту](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/content_rules.md), що вказує на ваші наявні файли повідомлень
- обгортає `next.config.ts` у плагін адаптера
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
npm install intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="pnpm"
pnpm add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="yarn"
yarn add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

```bash packageManager="bun"
bun add intlayer next-intlayer react-intlayer @intlayer/next-i18next @intlayer/react-i18next @intlayer/i18next
```

> Залиште `next-i18next`, `react-i18next` та `i18next` встановленими: адаптери вказують їх як peer dependencies і використовують їхні типи (достатньо `devDependencies`).

</Step>
<Step number={3} title="Налаштування Intlayer">

Команда `intlayer init` створює початковий файл `intlayer.config.ts`. Оновіть його, вказавши ваші поточні локалі, і спрямуйте правило контенту на файли повідомлень `next-i18next` (зазвичай у `public/locales`):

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
      // відповідає синтаксису заповнювачів i18next: {{name}}
      format: "i18next",
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
    },
  ],
};

export default config;
```

> **`content`** зіставляє локаль і namespace (`key`) зі шляхом до їхнього JSON-файлу від кореня проєкту. Intlayer відстежує ці файли під час розробки. Опція `format: 'i18next'` гарантує коректний розбір плейсхолдерів для `next-i18next`.

</Step>
<Step number={4} title="Оновлення конфігурації Next.js">

Обгорніть ваш існуючий `next.config.ts` (або `.js`) за допомогою `createNextI18nPlugin` з `@intlayer/next-i18next/plugin`. Цей обгортач складає `withIntlayer` **та** впроваджує псевдоніми `next-i18next` / `react-i18next` / `i18next` → `@intlayer/*`, тому ваші існуючі виклики `import { useTranslation } from 'next-i18next'` прозоро перенаправляються під час компіляції. Жодних змін вихідного кода не потрібно.

```typescript fileName="next.config.ts" codeFormat={["typescript", "esm", "commonjs"]}
import type { NextConfig } from "next";
import { createNextI18nPlugin } from "@intlayer/next-i18next/plugin";
// Pages Router: залиште вбудований блок i18n, він маршрутизує локалі
import { i18n } from "./next-i18next.config";

const withIntlayer = createNextI18nPlugin();

const nextConfig: NextConfig = { i18n };

export default withIntlayer(nextConfig);
```

> **Зберігайте `next-i18next.config.js`, поки `next.config.ts` імпортує з нього блок `i18n`**: Pages Router маршрутизує за ним локалі, а плагін читає з файлу `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` та `interpolation.escapeValue`. Завантаження словників не потребує налаштування: Intlayer компілює всі словники під час **компіляції**.
>
> Надаєте перевагу простому `withIntlayer` з `next-intlayer/server`? Він компілює ваші словники, але **не** додає псевдоніми `next-i18next` / `react-i18next` / `i18next`, тоді вам потрібно буде вручну перейменувати імпорти на `@intlayer/*` (див. крок 5).

</Step>

</Steps>

Ось і все для швидкої міграції. Ваш додаток Next.js тепер працює на Intlayer, зберігаючи цілісність всіх викликів `useTranslation`, `serverSideTranslations` та `appWithTranslation`.

> **Типізовані ключі перекладів.** Після компіляції словників імпортуйте `useTranslation` з `@intlayer/next-i18next` та ваш екземпляр i18next (для `getFixedT`) з `@intlayer/i18next` (див. крок 5), щоб типізувати їх за вашим контентом: IDE автодоповнює ключі, а хибні шляхи дають помилки TypeScript під час збірки. Незмінені імпорти з `next-i18next` / `react-i18next` / `i18next` зберігають типи оригінальної бібліотеки. Інше налаштування не потрібне.
>
> ```tsx
> // Pages Router, 'about' це зареєстрований ключ словника
> const { t } = useTranslation("about");
> t("counter.label"); // ✓ автозавершення
> t("does.not.exist"); // ✗ помилка TypeScript
>
> // getStaticProps / getServerSideProps (екземпляр i18next)
> const tAbout = i18n.getFixedT(null, "about");
> tAbout("counter.label"); // ✓ типізовано
> ```

## Повна міграція

Наведені нижче кроки є необов'язковими та можуть виконуватися поступово. Вони розблоковують повний набір функцій Intlayer: візуальний редактор, Intlayer Studio, типізовані файли вмісту, AI-потужний переклад та інше.

<Steps>
<Step number={5} title="Явне перейменування імпортів (необов'язково)" isOptional={true}>

Плагін Intlayer вже обробляє aliasing на рівні bundler. Якщо ви надаєте перевагу явному позначенню залежності у вихідних файлах, ви можете вручну перейменувати імпорти:

| Раніше                                                                         | Тепер                                                             |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `import { serverSideTranslations } from 'next-i18next/serverSideTranslations'` | `import { serverSideTranslations } from '@intlayer/next-i18next'` |
| `import { appWithTranslation } from 'next-i18next'`                            | `import { appWithTranslation } from '@intlayer/next-i18next'`     |
| `import { useTranslation } from 'next-i18next'`                                | `import { useTranslation } from '@intlayer/next-i18next'`         |
| `import { useTranslation } from 'react-i18next'`                               | `import { useTranslation } from '@intlayer/react-i18next'`        |

Це **повнофункціональні замінники**, не потрібні жодні зміни в сигнатурах функцій, аргументах або типах повернення.

</Step>
<Step number={6} title="Включення автоматизації перекладу на основі AI" isOptional={true}>

Після підключення Intlayer використовуйте його CLI для автоматичного заповнення відсутніх перекладів:

```bash packageManager="npm"
# Тест на відсутні переклади (додати в CI)
npx intlayer test

# Заповніть відсутні переклади за допомогою AI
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
      content: ({ key, locale }) => `./public/locales/${locale}/${key}.json`,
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

Після того як адаптер сумісності буде на місці, наступний boilerplate `next-i18next` можна видалити:

| Файл / pattern                              | Чому він більше не потрібен                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `next-i18next.config.js`                    | Завантаження словників переходить до `intlayer.config.ts`. Залиште файл заради блоку маршрутизації `i18n` або runtime-опцій, як-от `fallbackNS`. |
| `next-i18next` з `package.json`             | Перенесіть у `devDependencies`: `@intlayer/next-i18next` займає його місце в бандлі, але досі вказує його як peer dependency.                    |
| JSON мовні пакети (`public/locales/*.json`) | JSON-бандли потрібні лише доти, доки їх читає правило контенту. Після переходу на файли `.content.ts` папку з JSON можна видалити.               |

Крім того, Intlayer **знаходить усі файли `.content.ts` і `.content.json`** у вашій codebase (будь-де в проєкті, крім `node_modules` і результатів збірки). Покладіть `my-component.content.ts` поруч з `MyComponent.tsx`, і його буде враховано під час збірки: без налаштування, імпортів, реєстрації та центрального індексу.

## Налаштування TypeScript

Intlayer використовує module augmentation для забезпечення повної TypeScript intellisense для ваших ключів перекладу. Переконайтесь, що ваш файл `tsconfig.json` включає автоматично згенеровані типи:

```json5 fileName="tsconfig.json"
{
  // ... Ваші існуючі конфігурації TypeScript
  "include": [
    // ... Ваші існуючі конфігурації TypeScript
    ".intlayer/**/*.ts", // Включити автоматично згенеровані типи
  ],
}
```

## Git Configuration

Додайте згенеровану Intlayer директорію до вашого `.gitignore`:

```plaintext fileName=".gitignore"
# Ignore the files generated by Intlayer
.intlayer
```

## Поширені запитання

<FAQ>

<Question title="Чи можна мігрувати з next-i18next без переходу на App Router?">

Так. Залиште Pages Router, свої `getStaticProps` та `appWithTranslation` і обгорніть `next.config.ts` у `createNextI18nPlugin()`. URL локалей залишаться тими самими, бо їх і далі маршрутизує вбудований блок `i18n` Next.js. Міграція на App Router це окремий проєкт, який можна запланувати пізніше.

</Question>

<Question title="Чи потрібен ще serverSideTranslations після міграції з next-i18next?">

Виклики можна залишити. Версія адаптера більше не завантажує JSON-файли: вона повертає структуру props, яку очікує `appWithTranslation`, і застосовує перевизначення конфігурації, якщо ви його передали. Під час розробки вона пише в лог, що з Intlayer цей виклик не потрібен. Новим сторінкам він не потрібен, щоб отримати свої словники.

</Question>

<Question title="Чи працює next-i18next.config.js після міграції на Intlayer?">

Частково. Плагін читає з нього `defaultNS`, `fallbackNS`, `keySeparator`, `nsSeparator` та `interpolation.escapeValue`, а Pages Router і далі використовує його блок `i18n`. Завантаження повідомлень переходить в `intlayer.config.ts`, тому оголосіть там ті самі локалі та вкажіть правилом контенту на `public/locales`.

</Question>

</FAQ>

## Йдіть далі

- [Intlayer Visual Editor](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)
- [Intlayer Studio](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_studio.md)
- [Intlayer VS Code Extension](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- [Intlayer CLI](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/index.md)
- [Intlayer with Next.js (Pages Router)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_with_nextjs_page_router.md)
