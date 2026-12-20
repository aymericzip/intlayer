---
createdAt: 2024-08-12
updatedAt: 2026-12-12
priority: 8
title: "Як працює Intlayer: огляд архітектури"
description: Дізнайтеся, як Intlayer працює всередині. Зрозумійте архітектуру та компоненти, що роблять Intlayer потужним.
keywords:
  - Intlayer
  - Як це працює
  - Архітектура
  - Компоненти
  - Внутрішні механізми
slugs:
  - doc
  - concept
  - how-works-intlayer
history:
  - version: 9.11.0
    date: 2026-12-12
    changes: "Використовувати `await getIntlayer` замість застарілого `getIntlayerAsync`"
  - version: 9.10.0
    date: 2026-12-07
    changes: "Додано адаптери сумісності, згруповано пакети за категоріями, оновлено граф залежностей, @intlayer/editor-react об'єднано з @intlayer/design-system"
  - version: 5.5.10
    date: 2025-06-29
    changes: "Ініціалізація історії"
author: aymericzip
---

# Як працює Intlayer

## Зміст

<TOC/>

## Огляд

Головна ідея Intlayer, застосувати керування контентом на рівні компонентів. Іншими словами, Intlayer дозволяє вам декларувати контент будь-де у вашому codebase, наприклад у тій самій директорії, що й компонент.

```bash
.
└── Components
    └── MyComponent
        ├── index.content.ts
        └── index.tsx
```

Для цього роль Intlayer полягає в тому, щоб знайти всі ваші `content declaration files` у всіх доступних форматах у проєкті, а потім згенерувати з них `dictionaries`.

Отже, є два основні етапи:

- Етап побудови
- Етап інтерпретації

### Етап побудови словників

Етап побудови можна виконати трьома способами:

- за допомогою CLI з `npx intlayer build`
- використовуючи [розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)
- за допомогою плагінів застосунку, таких як [пакет `vite-intlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/vite-intlayer/exports.md), або їхніх еквівалентів для [Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/next-intlayer/exports.md). Коли ви використовуєте один із цих плагінів, Intlayer автоматично збирає ваші словники під час запуску (dev) або збірки (prod) застосунку.

1. Оголошення файлів контенту
   - Файли контенту можна визначати в різних форматах, таких як TypeScript, ECMAScript, CommonJS або JSON.
   - Файли контенту можуть бути визначені в будь-якому місці проєкту, що дозволяє кращу підтримку та масштабованість. Важливо дотримуватися конвенцій щодо розширень файлів контенту. Це розширення за замовчуванням, `*.content.{js|cjs|mjs|ts|tsx|json}`, але його можна змінити у [файлі конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

2. Генерація `dictionaries`
   - Словники генеруються з файлів контенту. За замовчуванням словники Intlayer створюються в директорії `.intlayer/dictionaries` проєкту.
   - Ці словники генеруються в різних форматах, щоб задовольнити всі потреби та оптимізувати продуктивність застосунку.

3. Генерація типів словників

На основі ваших `dictionaries` Intlayer згенерує типи, щоб зробити їх доступними у вашому застосунку.

- Типи словників генеруються з файлів оголошень вмісту Intlayer (`content declaration files`). За замовчуванням типи словників Intlayer генеруються в директорії `.intlayer/types` проєкту.

- Intlayer [module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html), це можливість TypeScript, яка дозволяє визначати додаткові типи для Intlayer. Це спрощує досвід розробки, підказуючи доступні або обов'язкові аргументи.
  Серед згенерованих типів, типи словників Intlayer або навіть типи конфігурації мов додаються до файлу `types/intlayer.d.ts` і використовуються іншими пакетами. Для цього необхідно, щоб файл `tsconfig.json` був налаштований на включення директорії `types` проекту.

### Крок інтерпретації словників

За допомогою Intlayer ви будете отримувати доступ до вашого контенту в застосунку, використовуючи хук `useIntlayer`.

```tsx
const MyComponent = () => {
  const content = useIntlayer("my-component");
  return <div>{content.title}</div>;
};
```

Цей хук керуватиме визначенням локалі за вас і повертатиме контент для поточної локалі. Використовуючи цей хук, ви також зможете інтерпретувати markdown, керувати pluralization та багато іншого.

> Щоб побачити всі можливості Intlayer, ви можете прочитати [документацію словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md).

- [документацію словників](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dictionary/content_file.md)

## Віддалений контент

Intlayer дозволяє оголошувати контент локально, а потім експортувати його до CMS, щоб зробити його редагованим для вашої нетехнічної команди.

Таким чином ви зможете відправляти (push) та отримувати (pull) контент між CMS та вашим додатком, подібно до того, як ви працюєте з Git для вашого коду.

Для зовнішніх словників, які використовують CMS, Intlayer виконує базову операцію fetch для отримання віддалених словників і об'єднує їх з локальними. Якщо це налаштовано в проекті, Intlayer автоматично керуватиме отриманням контенту з CMS під час запуску додатка (dev) або під час збірки (prod).

## Візуальний редактор

Intlayer також надає візуальний редактор, щоб дозволити редагувати ваш контент у візуальний спосіб. Цей [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md) доступний у зовнішньому пакеті `intlayer-editor`.

- [візуальний редактор](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_visual_editor.md)

![visual editor](https://github.com/aymericzip/intlayer/blob/main/docs/assets/visual_editor.gif?raw=true)

- Сервер, це проста Express-аплікація, яка прослуховує запити від клієнта та отримує вміст вашого застосунку, такий як `dictionaries`, і конфігурацію, щоб зробити їх доступними на стороні клієнта.
- З іншого боку, клієнт, це React-аплікація, яка використовується для взаємодії з вашим контентом за допомогою візуального інтерфейсу.

Коли ви викликаєте свій контент за допомогою `useIntlayer` і редактор увімкнений, він автоматично обгортає ваші рядки об'єктом Proxy з ім'ям `IntlayerNode`. Цей вузол використовує `window.postMessage` для зв'язку з вкладеним iframe, що містить інтерфейс візуального редактора.
На стороні редактора він прослуховує ці повідомлення та імітує реальну взаємодію з вашим контентом, дозволяючи редагувати текст безпосередньо в контексті вашого додатку.

## Оптимізація збірки додатку

Щоб оптимізувати розмір бандлу вашого додатку, Intlayer надає два плагіни для оптимізації збірки: `@intlayer/babel` та `@intlayer/swc`.

Плагіни Babel та SWC працюють шляхом аналізу абстрактного синтаксичного дерева (AST) вашого додатка, щоб замінити виклики функцій Intlayer на оптимізований код. Цей процес робить ваш фінальний bundle легшим у production, забезпечуючи імпорт лише тих словників, які фактично використовуються, оптимізуючи chunking та зменшуючи розмір bundle.

У режимі розробки Intlayer використовує централізований статичний імпорт словників, щоб спростити досвід розробки.

Активувавши опцію `importMode = "dynamic"` у [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md), Intlayer використовуватиме динамічний імпорт для завантаження словників. Ця опція вимкнена за замовчуванням, щоб уникнути асинхронної обробки під час рендерингу додатка.

- [configuration](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

> `@intlayer/babel` доступний за замовчуванням у пакеті `vite-intlayer`,

> `@intlayer/babel` доступний за замовчуванням у пакеті `vite-intlayer`,
>
> `@intlayer/swc` не встановлений за замовчуванням у пакеті `next-intlayer`, оскільки плагіни SWC все ще експериментальні в Next.js.

Щоб дізнатися, як налаштувати збірку вашого застосунку, ви можете прочитати [документацію з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [документацію з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

## Пакети

Intlayer складається з кількох пакетів, кожен із яких має конкретну роль у процесі перекладу. Нижче, графічне зображення структури цих пакетів:

<Tabs group="framework">
  <Tab label="React" value="react">

![пакети intlayer: React](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_react.svg?raw=true)

  </Tab>
  <Tab label="Next.js" value="nextjs">

![пакети intlayer: Next.js](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_nextjs.svg?raw=true)

  </Tab>
  <Tab label="Vue" value="vue">

![пакети intlayer: Vue](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vue.svg?raw=true)

  </Tab>
  <Tab label="Svelte" value="svelte">

![пакети intlayer: Svelte](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_svelte.svg?raw=true)

  </Tab>
  <Tab label="Solid" value="solid">

![пакети intlayer: Solid](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_solid.svg?raw=true)

  </Tab>
  <Tab label="Angular" value="angular">

![пакети intlayer: Angular](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_angular.svg?raw=true)

  </Tab>
  <Tab label="Astro" value="astro">

![пакети intlayer: Astro](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_astro.svg?raw=true)

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

![пакети intlayer: Vanilla JS](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_vanilla.svg?raw=true)

  </Tab>
  <Tab label="Бекенд" value="backend">

![пакети intlayer: Бекенд](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_backend.svg?raw=true)

  </Tab>
  <Tab label="Інструменти розробки" value="dev-tools">

![пакети intlayer: Інструменти розробки](https://github.com/aymericzip/intlayer/blob/main/docs/assets/packages_dependency_graph_dev-tools.svg?raw=true)

  </Tab>
</Tabs>

### intlayer

Пакет `intlayer` використовується в застосунках для оголошення контенту у файлах контенту.

### Фронтенд-фреймворки

<Tabs group="framework">
  <Tab label="React" value="react">

Пакет `react-intlayer` використовується для інтерпретації словників Intlayer і робить їх придатними для використання в React-застосунках.

  </Tab>
  <Tab label="Next.js" value="nextjs">

Пакет `next-intlayer` використовується як шар поверх `react-intlayer`, щоб зробити словники Intlayer придатними для використання в Next.js-застосунках. Він інтегрує необхідні функції для роботи Intlayer у середовищі Next.js, такі як translation middleware, маршрутизація або конфігурація файлу `next.config.js`.

  </Tab>
  <Tab label="Vue" value="vue">

Пакет `vue-intlayer` використовується для інтерпретації словників Intlayer і робить їх придатними для використання у Vue-застосунках.

  </Tab>
  <Tab label="Nuxt" value="nuxt">

Пакет `nuxt-intlayer` є модулем Nuxt, який робить словники Intlayer доступними в застосунках Nuxt. Він інтегрує основні можливості для роботи Intlayer у середовищі Nuxt, такі як middleware перекладу, маршрутизація або конфігурація файлу `nuxt.config.js`.

  </Tab>
  <Tab label="Svelte" value="svelte">

Пакет `svelte-intlayer` використовується для інтерпретації словників Intlayer і їх використання в застосунках Svelte.

  </Tab>
  <Tab label="Solid" value="solid">

Пакет `solid-intlayer` використовується для інтерпретації словників Intlayer і їх використання в застосунках Solid.js.

  </Tab>
  <Tab label="Preact" value="preact">

Пакет `preact-intlayer` використовується для інтерпретації словників Intlayer і їх використання в застосунках Preact.

  </Tab>
  <Tab label="Angular" value="angular">

Пакет `angular-intlayer` використовується для інтерпретації словників Intlayer та забезпечення їхнього використання в додатках Angular.

  </Tab>
  <Tab label="Astro" value="astro">

Пакет `astro-intlayer` надає необхідні інструменти для інтеграції Intlayer у додатки Astro. Він налаштовує маршрутизацію на основі локалі та керування словниками.

  </Tab>
  <Tab label="Remix" value="remix">

Пакет `remix-intlayer` надає необхідні інструменти для інтеграції Intlayer у додатки Remix. Він налаштовує маршрутизацію на основі локалі, контекст на стороні сервера та керування словниками.

  </Tab>
  <Tab label="React Native" value="react-native">

Пакет `react-native-intlayer` надає інструменти для інтеграції плагінів, щоб Intlayer працював з бандлером Metro.

  </Tab>
  <Tab label="Lit" value="lit">

Пакет `lit-intlayer` надає інструменти та компоненти для інтерпретації та використання словників Intlayer у програмах Lit.

  </Tab>
  <Tab label="Vanilla JS" value="vanilla">

Пакет `vanilla-intlayer` надає інструменти для інтеграції Intlayer у програми на чистому JavaScript, HTML або PHP.

  </Tab>
</Tabs>

### Бекенд-фреймворки

<Tabs group="backend">
  <Tab label="Express" value="express">

Пакет `express-intlayer` використовується для застосування Intlayer на бекенді Express.js.

  </Tab>
  <Tab label="Fastify" value="fastify">

Пакет `fastify-intlayer` надає плагін для додатків на Fastify для роботи з інтернаціоналізацією. Він визначає локаль користувача та декорує об'єкт запиту (request).

  </Tab>
  <Tab label="Hono" value="hono">

Пакет `hono-intlayer` надає проміжне програмне забезпечення (middleware) для додатків Hono для обробки інтернаціоналізації. Він виявляє локаль користувача та заповнює об'єкт контексту.

  </Tab>
  <Tab label="Elysia" value="elysia">

Пакет `elysia-intlayer` надає плагін для додатків на Elysia для роботи з інтернаціоналізацією. Він визначає локаль користувача та впроваджує об'єкт `intlayer` у контекст маршруту.

  </Tab>
  <Tab label="AdonisJS" value="adonis">

Пакет `adonis-intlayer` надає проміжне ПЗ для додатків AdonisJS для обробки інтернаціоналізації. Він визначає локаль користувача та надає функції перекладу.

  </Tab>
</Tabs>

### Адаптери сумісності

Адаптери сумісності зберігають API наявної i18n-бібліотеки й обслуговують його зі словників Intlayer, тож ви можете мігрувати, не переписуючи свої компоненти.

- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

<Tabs group="compat">
  <Tab label="i18next" value="i18next">

- Пакет `@intlayer/i18next` надає API `i18next` (`init`, `t`, `changeLanguage`). Див. [адаптер i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/i18next.md).
- Пакет `@intlayer/react-i18next` надає API `react-i18next` (`useTranslation`, `Trans`, `I18nextProvider`). Див. [адаптер react-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-i18next.md).
- Пакет `@intlayer/next-i18next` надає API `next-i18next` (`appWithTranslation`, `serverSideTranslations`, `useTranslation`). Див. [адаптер next-i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-i18next.md).

  </Tab>
  <Tab label="next-intl" value="next-intl">

- Пакет `@intlayer/next-intl` надає API `next-intl` (`useTranslations`, `getTranslations`, `NextIntlClientProvider`). Див. [адаптер next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/next-intl.md).
- Пакет `@intlayer/use-intl` надає API `use-intl` (`useTranslations`, `useFormatter`, `IntlProvider`). На ньому побудовано `@intlayer/next-intl`.

  </Tab>
  <Tab label="react-intl" value="react-intl">

Пакет `@intlayer/react-intl` надає API `react-intl` (`useIntl`, `FormattedMessage`, `IntlProvider`). Див. [адаптер react-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/react-intl.md).

  </Tab>
  <Tab label="vue-i18n" value="vue-i18n">

Пакет `@intlayer/vue-i18n` надає API `vue-i18n` (`createI18n`, `useI18n`). Див. [адаптер vue-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/vue-i18n.md).

  </Tab>
  <Tab label="@nuxtjs/i18n" value="nuxtjs-i18n">

Пакет `@intlayer/nuxtjs-i18n` надає API `@nuxtjs/i18n` (`useI18n`, `useLocalePath`, `NuxtLinkLocale`). Див. [адаптер @nuxtjs/i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/nuxtjs-i18n.md).

  </Tab>
  <Tab label="svelte-i18n" value="svelte-i18n">

Пакет `@intlayer/svelte-i18n` надає API `svelte-i18n` (`_`, `locale`, `format`). Див. [адаптер svelte-i18n](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/svelte-i18n.md).

  </Tab>
  <Tab label="Lingui" value="lingui">

Пакет `@intlayer/lingui` надає API `Lingui` (`useLingui`, `Trans`, `I18nProvider`). Див. [адаптер Lingui](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/lingui.md).

  </Tab>
  <Tab label="ngx-translate" value="ngx-translate">

Пакет `@intlayer/ngx-translate` надає API `ngx-translate` (`TranslateService`, `TranslatePipe`, `provideTranslateService`). Див. [адаптер ngx-translate](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/ngx-translate.md).

  </Tab>
</Tabs>

### Внутрішні пакети

Ці пакети забезпечують роботу інших пакетів Intlayer. Зазвичай їх не потрібно встановлювати вручну.

<Tabs group="internal">
  <Tab label="@intlayer/core" value="core">

Пакет `@intlayer/core` є основним пакетом Intlayer. Він містить функції перекладу та керування словниками. `@intlayer/core` є багатоплатформним і використовується іншими пакетами для виконання інтерпретації словників.

  </Tab>
  <Tab label="@intlayer/cli" value="cli">

Пакет `@intlayer/cli` є NPM-пакетом, який використовується для оголошення скриптів, пов’язаних із командними інтерфейсами Intlayer. Він забезпечує узгодженість усіх CLI-команд Intlayer. Цей пакет, зокрема, використовується пакетами [intlayer-cli](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer-cli/exports.md) та [intlayer](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer/exports.md).

  </Tab>
  <Tab label="@intlayer/engine" value="engine">

Пакет `@intlayer/engine` використовується для моніторингу файлів контенту та перегенерації зміненого словника при кожній модифікації.

  </Tab>
  <Tab label="@intlayer/dictionaries-entry" value="dictionaries-entry">

Пакет `@intlayer/dictionaries-entry` повертає шлях entry словників Intlayer: об'єднані словники з кореня, а також необ'єднані, віддалені, динамічні та fetch-словники з підшляхів `/unmerged`, `/remote`, `/dynamic` та `/fetch`. Оскільки з браузера неможливо виконувати пошук по файловій системі, використання bundler-ів, таких як Webpack або Rollup, для отримання шляху entry словників неможливе. Пакет та його підшляхи розроблені для того, щоб їх можна було alias-ити, що дозволяє оптимізувати bundling для різних збирачів, таких як Vite, Webpack та Turbopack.

  </Tab>
  <Tab label="@intlayer/config" value="config">

Пакет `@intlayer/config` використовується для налаштування параметрів Intlayer, таких як доступні мови, параметри middleware Next.js або налаштування інтегрованого редактора.

  </Tab>
  <Tab label="@intlayer/types" value="types">

Пакет `@intlayer/types` містить типи TypeScript, спільні для пакетів Intlayer.

  </Tab>
  <Tab label="@intlayer/api" value="api">

Пакет `@intlayer/api` є API SDK для взаємодії з бекендом.

  </Tab>
  <Tab label="@intlayer/backend-contract" value="backend-contract">

Пакет `@intlayer/backend-contract` описує маршрути й схеми API бекенда Intlayer. Його використовують бекенд, `@intlayer/api` і документація OpenAPI.

  </Tab>
  <Tab label="@intlayer/editor" value="editor">

Пакет `@intlayer/editor` надає утиліти, пов'язані з редактором словників. Зокрема, він містить API для з'єднання застосунку з редактором Intlayer, а також утиліти для роботи зі словниками. Цей пакет є кросплатформним.

  </Tab>
  <Tab label="@intlayer/design-system" value="design-system">

Пакет `@intlayer/design-system` містить спільні UI-компоненти CMS і візуального редактора. Він також надає React-стани, контексти й хуки, які з'єднують застосунок із візуальним редактором, через `@intlayer/design-system/editor`.

  </Tab>
</Tabs>

### Devtools

Інструменти для терміналу, редактора коду, лінтера й AI-агентів.

<Tabs group="devtools">
  <Tab label="intlayer-cli" value="intlayer-cli">

Пакет `intlayer-cli` можна використовувати для генерації словників за допомогою команди `npx intlayer dictionaries build`. Якщо `intlayer` вже встановлено, CLI встановлюється автоматично і цей пакет не є необхідним.

  </Tab>
  <Tab label="@intlayer/mcp" value="mcp">

Пакет `@intlayer/mcp` забезпечує сервер MCP (Model Context Protocol), який надає підтримку IDE на базі ШІ, адаптовану до екосистеми Intlayer. Він автоматично завантажує документацію та інтегрується з Intlayer CLI.

  </Tab>
  <Tab label="@intlayer/lsp" value="lsp">

Пакет `@intlayer/lsp` надає сервер Language Server Protocol (LSP), адаптований для Intlayer. Він забезпечує функції IDE, такі як перехід до визначення, пошук посилань, попередній перегляд при наведенні, автодоповнення ключів словника та діагностичні попередження.

  </Tab>
  <Tab label="eslint-plugin-intlayer" value="eslint-plugin-intlayer">

Пакет `eslint-plugin-intlayer` надає правила ESLint та oxlint для виявлення неперекладених рядків, перевірки визначень словників та дотримання найкращих практик i18n.

  </Tab>
  <Tab label="prettier-plugin-intlayer" value="prettier-plugin-intlayer">

Пакет `prettier-plugin-intlayer` форматує ваші файли декларації контенту: сортує локалі в `t()`, категорії в `plural()` і умови в `enu()`. Див. [плагін Prettier](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/prettier.md).

  </Tab>
</Tabs>

### Пакети розширень

Необов'язкові пакети, які додають можливості Intlayer або оптимізують ваш бандл.

<Tabs group="extensions">
  <Tab label="intlayer-editor" value="intlayer-editor">

Пакет `intlayer-editor` використовується для забезпечення можливості використання візуального редактора. Цей пакет є опціональним, його можна встановити в застосунках, і він буде використовуватися пакетом `react-intlayer`.
Він складається з двох частин: сервера та клієнта.

Клієнт містить UI-елементи, які будуть використовуватися `react-intlayer`.

Сервер, на базі Express, використовується для отримання запитів від візуального редактора та керування або модифікації файлів контенту.

  </Tab>
  <Tab label="@intlayer/ai" value="ai">

Пакет `@intlayer/ai` надає можливості SDK для програм Intlayer, уможливлюючи автоматизований переклад і генерацію контенту за допомогою ШІ.

  </Tab>
  <Tab label="@intlayer/analytics" value="analytics">

Пакет `@intlayer/analytics` надає інструменти для збору метрик показів контенту, аналітики на рівні сторінок/локалей та вузлів, а також забезпечує A/B-тестування контенту.

  </Tab>
  <Tab label="@intlayer/babel" value="babel">

Пакет `@intlayer/babel` надає інструменти, що оптимізують bundling словників для застосунків на основі Vite та Webpack.

  </Tab>
  <Tab label="@intlayer/swc" value="swc">

Пакет `@intlayer/swc` надає інструменти, що оптимізують bundling словників для застосунків Next.js.

  </Tab>
  <Tab label="@intlayer/vue-compiler" value="vue-compiler">

Пакет `@intlayer/vue-compiler` дає змогу компілятору Intlayer і команді `extract` обробляти файли Vue.

  </Tab>
  <Tab label="@intlayer/svelte-compiler" value="svelte-compiler">

Пакет `@intlayer/svelte-compiler` дає змогу компілятору Intlayer і команді `extract` обробляти файли Svelte.

  </Tab>
</Tabs>

### Пакети сумісності з фреймворками

Ці пакети інтегрують Intlayer з вашим бандлером.

<Tabs group="bundlers">
  <Tab label="vite-intlayer" value="vite-intlayer">

Містить плагін Vite для інтеграції Intlayer з [бандлером Vite](https://vite.dev/guide/why.html#why-bundle-for-production), а також middleware для визначення пріоритетної локалі користувача, керування cookie та обробки перенаправлень URL.

  </Tab>
  <Tab label="@intlayer/webpack" value="webpack">

Пакет `@intlayer/webpack` використовується для надання конфігурації Webpack, щоб застосунок на основі Webpack працював з Intlayer. Пакет також надає плагін, який можна додати до наявного застосунку Webpack.

  </Tab>
  <Tab label="react-scripts-intlayer" value="react-scripts-intlayer">

Містить команди та плагіни `react-scripts-intlayer` для інтеграції Intlayer з додатком на базі Create React App. Ці плагіни засновані на [craco](https://craco.js.org/) і включають додаткову конфігурацію для бандлера [Webpack](https://webpack.js.org/).

  </Tab>
</Tabs>

### Плагіни

Плагіни додаються в поле `plugins` вашого файлу конфігурації.

<Tabs group="plugins">
  <Tab label="@intlayer/sync-json-plugin" value="sync-json-plugin">

Пакет `@intlayer/sync-json-plugin` синхронізує ваші JSON-файли перекладів зі словниками Intlayer. Див. [плагін sync JSON](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md).

  </Tab>
  <Tab label="@intlayer/sync-po-plugin" value="sync-po-plugin">

Пакет `@intlayer/sync-po-plugin` робить те саме для файлів gettext `.po`. Див. [плагін sync PO](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md).

  </Tab>
</Tabs>

## Чат з нашою розумною документацією

- [Задавайте свої питання нашій розумній документації](https://intlayer.org/doc/chat)

## Поширені запитання

<FAQ>

<Question title="Коли будуються словники: під час збирання чи під час виконання?">

Під час збирання. Плагін Intlayer сканує файли `.content.ts`, компілює їх в оптимізовані словники та записує до теки `.intlayer`. У середовищі розробки цей процес виконується миттєво при кожному збереженні файлу.

</Question>
<Question title="Скільки i18n додає до розміру бандла?">

Значно менше, ніж рішення на основі просторів імен (namespaces), оскільки сторінка ніколи не завантажує каталог, який вона не рендерить. Розмітка, що рендериться на сервері, отримує свій контент безпосередньо на сервері, а компілятор під час збирання замінює виклики `useIntlayer` точними записами словника, які використовує компонент, тому невикористані ключі та мови видаляються. [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md) розділяють залишок за окремими локалями. У порівнянні зі звичними альтернативами Intlayer зменшує розмір бандла та сторінки до 50%. Див. [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md) та [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md).

- [Динамічні словники](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/dynamic_dictionaries/index.md)
- [оптимізацію бандла](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/bundle_optimization.md)
- [бенчмарк](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/benchmark/index.md)

</Question>
<Question title="Чи можу я мігрувати з i18next, next-intl або react-i18next без переписування моїх компонентів?">

Так, і для цього є два шляхи. Ви можете переносити контент поступово, користуючись [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md) або [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md). Або ви можете повністю зберегти свій поточний API: [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md) надають абсолютно той самий інтерфейс, що й `i18next`, `react-i18next`, `next-intl`, `next-i18next`, `react-intl`, `use-intl`, `vue-i18n` та `Lingui`, але дані беруться зі словників Intlayer, завдяки чому змінюються лише імпорти, а код компонентів залишається незмінним.

- [посібником з міграції з i18next](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_i18next_to_intlayer.md)
- [посібником з міграції з next-intl](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/migration_from_next-intl_to_intlayer.md)
- [адаптери сумісності](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compat/index.md)

</Question>
<Question title="Чи можу я зберігати мої існуючі JSON файли перекладів?">

Так. [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md) зберігає ваші файли `/messages/{locale}/{namespace}.json` як джерело істини та генерує словники Intlayer з них в обох напрямках. [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md) робить те ж саме для gettext каталогів, а [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md) дозволяють розділити контент за мовами замість групування локалей в один файл.

- [sync JSON плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-json.md)
- [sync PO плагін](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/plugins/sync-po.md)
- [файли для окремих локалей](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/per_locale_file.md)

</Question>
<Question title="Чи потрібно переносити вміст ключ за ключем?">

Ні. Запустіть `npx intlayer extract`, і Intlayer прочитає ваші файли, витягне призначені для користувача рядки і створить файл `.content` поруч із кожним компонентом, завдяки чому ви переглядаєте diff замість копіювання рядків у каталог вручну. Див. [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md).

- [команду extract](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/extract.md)

Для повністю автоматизованого робочого процесу [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md) робить те саме під час збирання у коді JSX, TSX, Vue та Svelte, генеруючи словники під час кожної зміни, тому вручну підтримувати ключі не потрібно. Оскільки він працює через статичний аналіз, динамічні рядки середовища виконання залишаються поза його досяжністю.

- [Intlayer Compiler](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/compiler.md)

</Question>
<Question title="Які інструменти для редактора та AI агентів доступні?">

П'ять інструментів, усі опціональні:

- **[Розширення VS Code](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/vs_code_extension.md)**: перехід від ключа `useIntlayer` до файлу контенту, вилучення рядків із компонента та запуск build, fill, test, push і pull із палітри команд або вкладки Intlayer.
- **[LSP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/lsp.md)**: та сама функціональність у будь-якому редакторі з підтримкою LSP, включно з переходом до визначення, переглядом перекладеного значення під час наведення та автодоповненням ключів. Також підтримує виклики `i18next`, `react-i18next`, `next-intl` та `use-intl`.
- **[MCP сервер](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/mcp_server.md)**: надає документацію та CLI Intlayer для Cursor, VS Code, Claude Desktop, Claude Code та ChatGPT.
- **[Навички агента (Agent skills)](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/agent_skills.md)**: спеціалізовані навички `intlayer-config`, `intlayer-cli` та `intlayer-content`.
- **[Плагін ESLint](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/eslint.md)**: правило `no-raw-text` відстежує жорстко закодовані рядки.

</Question>
<Question title="Що таке тека .intlayer і чи слід комітити її в git?">

Це скомпільований результат: згенеровані словники та типи TypeScript. Вона повністю генерується з ваших файлів вмісту, тому її слід додати до `.gitignore` і збирати в CI/CD за допомогою команди `intlayer build`.

</Question>
<Question title="Як визначається активна локаль?">

З джерел, зазначених у `routing.storage`, за чергою: префікс URL, коли `routing.mode` його використовує, потім файл cookie, потім заголовок `Accept-Language`, і нарешті ваша мова за замовчуванням. Мова, яку користувач обрав явно, зберігається, тож вона залишається й під час наступного візиту. Дивіться [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md).

- [довідник з конфігурації](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/configuration.md)

</Question>
<Question title="У чому різниця між локальними та віддаленими словниками?">

Локальний словник оголошується у вашій кодовій базі та компілюється разом із додатком. Віддалений словник керується в [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_CMS.md) і обробляється під час виконання, тож він може змінюватися без розгортання. Обидва читаються через ті самі хуки, а віддалений вміст повертається до локального оголошення, коли він недоступний.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_CMS.md)

</Question>
<Question title="Чи працює Intlayer без TypeScript?">

Так. Файли вмісту можна писати на TypeScript, JavaScript, ESM, CommonJS або JSON. Проте саме TypeScript забезпечує строгу типізацію та автодоповнення ключів у вашому редакторі.

</Question>
<Question title="Як серверний рендеринг і клієнтський рендеринг ділять один і той самий контент?">

Сервер вирішує вміст компонентів, що рендеряться на стороні сервера, напряму, тому для них клієнту не відправляється жодних словників. Клієнтські компоненти отримують лише ті словники, які потрібні для інтерактивності в браузері.

</Question>
<Question title="Як Intlayer уникає помилок гідратації (hydration mismatch), пов'язаних із мовою?">

Мова визначається один раз на сервері й передається клієнтському провайдеру замість повторного визначення в браузері, що гарантує повну відповідність серверного та клієнтського HTML.

</Question>
<Question title="Чи можна використовувати Intlayer без глобального провайдера?">

Так. `getIntlayer` і `getDictionary` є звичайними функціями, яким не потрібен провайдер, і `useIntlayer` теж працює поза провайдером. Якщо локаль не передано, вони визначають на сервері локаль поточного запиту (через middleware Intlayer для Express, Fastify, Hono, AdonisJS, Elysia, Remix і Astro або `IntlayerProvider` у React Server Components), потім локаль, збережену в браузері вашим перемикачем мови, потім `defaultLocale`. З `await` функція `getIntlayer` також може дочекатися локалі запиту, коли її можна прочитати лише асинхронно, наприклад через `headers()` і `cookies()` у Next.js. Кожен запит визначає локаль за власними cookies і заголовками, тому одночасні користувачі ніколи не ділять одну локаль. Див. [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer/getIntlayer.md).

- [`getIntlayer`](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/packages/intlayer/getIntlayer.md)

Різниця стосується реактивності та вартості рендерингу, а не контенту:

- **З провайдером** локаль зберігається у стані фреймворку. Кожен `useIntlayer` підписаний на неї, тому зміна локалі перерендерює компоненти на місці, без перезавантаження. На сторінці із серверним рендерингом провайдер передає клієнту локаль, яку відрендерив сервер, тому розмітка завжди збігається. Ціна: код провайдера в бандлі та перерендеринг його споживачів під час кожної зміни.
- **Без провайдера** читання є мемоізованим викликом функції: без звернення до контексту, без підписки, і для тієї самої `key + locale` повертається той самий об'єкт. Під час зміни локалі нічого не перерендерюється: нова локаль з'являється під час наступного виклику, зазвичай після навігації або перезавантаження. Збережена локаль читається один раз і кешується до наступної зміни, що додає близько 100 байт (gzip) до бандла, який уже містить Intlayer. Компроміс стосується сторінок із серверним рендерингом поза будь-якою інтеграцією запитів: сервер рендерить `defaultLocale`, а браузер читає збережену, що може спричинити hydration mismatch.

Залиште провайдер для інтерактивних застосунків, які змінюють локаль на місці або рендеряться на сервері. Обходьтеся без нього в бекендах, скриптах, статичних сторінках, де локаль береться з URL (передавайте її явно), або в коді, який читає контент один раз.

</Question>
<Question title="Чи потрібно перезбирати додаток під час додавання перекладу?">

У режимі розробки ні: плагін відстежує ваші файли вмісту та перезбирає відповідні словники під час збереження. У продакшні словники є частиною збірки, якщо тільки вміст не віддалений - у такому разі [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_CMS.md) та [синхронізація в реальному часі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md) застосовують зміну без розгортання.

- [CMS](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/intlayer_CMS.md)
- [синхронізація в реальному часі](https://github.com/aymericzip/intlayer/blob/main/docs/docs/uk/cli/live.md)

</Question>

</FAQ>
